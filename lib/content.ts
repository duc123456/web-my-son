import { z } from "zod";
import { randomUUID } from "node:crypto";
import clean from "sanitize-html";
import { type Entry, type Kind, business, lines, mediaGroups, pages, slugify } from "./model";
import { type Field, fieldLabels, formFields, reserved } from "./fields";
import { contentStore, readEntries, routeKey, insertContent } from "./storage";
import { RequestError } from "./http";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { dataDir } from "./database.mjs";

export const uploaded = /^\/files\/[0-9a-f-]{36}\.(webp|pdf|mp4)$/;
function validFile(path: string, ext: string) {
  if (!path.endsWith("." + ext)) return false;
  if (uploaded.test(path)) return existsSync(join(dataDir, path));
  return /^\/images\/[a-z0-9-]+\.webp$/.test(path) && existsSync(join(process.cwd(), "public", path));
}
function richText(html: string) {
  return clean(html, {
    allowedTags: [
      "h2",
      "h3",
      "p",
      "strong",
      "em",
      "s",
      "u",
      "a",
      "ul",
      "ol",
      "li",
      "blockquote",
      "br",
      "table",
      "tbody",
      "tr",
      "th",
      "td",
      "thead",
      "img",
    ],
    allowedAttributes: {
      a: ["href", "rel"],
      img: ["src", "alt", "loading"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      a: clean.simpleTransform("a", { rel: "noopener noreferrer" }),
      img: clean.simpleTransform("img", { loading: "lazy" }),
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !validFile(frame.attribs.src || "", "webp"),
  });
}
function checkFields(kind: Kind, input: Record<string, unknown>, old?: Entry): Entry {
  const title = z.string().trim().min(1).max(180).safeParse(input.title);
  if (!title.success) throw new RequestError("Nhập tiêu đề từ 1 đến 180 ký tự.");
  const slug = String(input.slug || slugify(title.data));
  const entry: Entry = {
    kind,
    id: old?.id || randomUUID(),
    title: title.data,
    slug: old && reserved(old) ? old.slug : slug,
    published: !!(old && reserved(old)) || input.published === true,
    updated: new Date().toISOString(),
  };
  if (kind !== "page" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug))
    throw new RequestError("Slug chỉ dùng chữ thường không dấu, số và dấu gạch nối.");
  if (entry.slug.length > 180) throw new RequestError("Slug quá dài.");
  for (const key of formFields(kind, String(input.category || ""))) {
    if (key === "title" || key === "slug") continue;
    if (key === "demo" || key === "featured") {
      entry[key] = input[key] === true;
      continue;
    }
    const value = String(input[key === "video" ? "image" : key] || "").trim();
    if (!value) continue;
    if (value.length > (key === "body" ? 160000 : key === "gallery" ? 6000 : 3000))
      throw new RequestError(fieldLabels[key] + " quá dài.");
    if (key === "body") {
      entry.body = richText(value);
      continue;
    }
    if ((key === "social" || key === "source") && !z.url({ protocol: /^https?$/ }).safeParse(value).success)
      throw new RequestError(fieldLabels[key] + " cần URL đầy đủ.");
    if (key === "email" && !z.email().safeParse(value)) throw new RequestError("Địa chỉ email không hợp lệ.");
    if (key === "date" && !z.iso.date().safeParse(value)) throw new RequestError("Ngày đăng không hợp lệ.");
    if (key === "phone" && !/^[+\d .()-]{7,25}$/.test(value)) throw new RequestError("Hotline không hợp lệ.");
    if (key === "link" && (!value.startsWith("/") || !Object.hasOwn(pages, value.slice(1))))
      throw new RequestError("Chọn trang đích có trong website.");
    if (
      key === "specification" &&
      lines(value).some((line) => line.split("|").length !== 2 || line.split("|").some((val) => !val.trim()))
    )
      throw new RequestError("Mỗi thông số cần một tên và giá trị cách nhau bởi dấu |.");
    if (["image", "gallery", "mobile", "document", "video"].includes(key)) {
      const ext = key === "video" ? "mp4" : key === "document" ? "pdf" : "webp";
      const files = key === "gallery" ? lines(value) : [value];
      if (files.length > 24 || !files.every((f) => validFile(f, ext)))
        throw new RequestError("Kiểm tra tệp đã tải lên ở mục " + fieldLabels[key] + ".");
    }
    if (key === "video") entry.image = value;
    else entry[key] = value;
  }
  return entry;
}
const required: Record<Kind, Field[]> = {
  company: ["phone", "email", "address", "summary"],
  page: ["summary"],
  group: ["image", "summary", "body", "application", "packaging", "specification"],
  product: ["image", "summary", "body", "category", "application", "packaging", "specification"],
  article: ["image", "summary", "body", "category", "author", "date"],
  topic: [],
  project: ["image", "summary", "location", "category", "needs", "scope", "results"],
  partner: ["category", "image"],
  banner: ["summary", "image", "link", "action", "order"],
  media: ["category"],
};
function validatePublish(entry: Entry, records: Entry[]) {
  const missing = required[entry.kind].filter((field) => field !== "video" && !entry[field]);
  if (missing.length)
    throw new RequestError("Cần điền thêm " + missing.map((k) => fieldLabels[k]).join(", ") + ".");
  if (entry.body && required[entry.kind].includes("body") && !clean(entry.body, { allowedTags: [] }).trim())
    throw new RequestError("Nội dung còn trống.");
  if (entry.kind === "article" && entry.category === "thi-truong" && !entry.source)
    throw new RequestError("Tin thị trường cần đường dẫn nguồn.");
  if (entry.kind === "product" || entry.kind === "article") {
    const parentKind = entry.kind === "article" ? "topic" : "group";
    if (!records.some((r) => r.kind === parentKind && r.published && r.slug === entry.category))
      throw new RequestError("Chọn danh mục đã xuất bản.");
  }
  if (entry.kind === "media" && (!mediaGroups.includes(entry.category!) || (!entry.image && !entry.document)))
    throw new RequestError("Chọn loại tư liệu và tải tệp tương ứng.");
  if (entry.kind === "project" && !business.includes(entry.category!))
    throw new RequestError("Vui lòng chọn lĩnh vực.");
  if (entry.kind === "banner" && !/^\d{1,4}$/.test(entry.order!))
    throw new RequestError("Thứ tự phải là số nguyên từ 0 đến 9999.");
}
function checkReferences(old: Entry, records: Entry[], entry?: Entry) {
  if (
    old.kind === "banner" &&
    old.published &&
    !entry?.published &&
    !records.some((r) => r.kind === "banner" && r.id !== old.id && r.published)
  )
    throw new RequestError("Trang chủ cần ít nhất một banner đã xuất bản.");
  if (old.kind !== "topic" && old.kind !== "group") return;
  const child = old.kind === "topic" ? "article" : "product";
  const linked = records.some(
    (r) =>
      r.kind === child &&
      r.category === old.slug &&
      (!entry || entry.slug !== old.slug || (r.published && !entry.published)),
  );
  if (linked)
    throw new RequestError(
      "Hãy chuyển các nội dung thuộc danh mục này trước khi thay đổi đường dẫn, gỡ hoặc xóa.",
    );
}
export async function writeEntry(kind: Kind, input: Record<string, unknown>, remove = false) {
  const db = await contentStore();
  return db.transaction(async (run) => {
    const records = await readEntries(run);
    const old = records.find((r) => r.id === input.id && r.kind === kind);
    if (input.id && !old) throw new RequestError("Không tìm thấy bản ghi.", 404);
    if (old && input.updated !== old.updated)
      throw new RequestError("Bản ghi vừa thay đổi. Hãy tải lại trước khi lưu.", 409);
    if (remove) {
      if (!old || reserved(old)) throw new RequestError("Mục này cần được giữ để vận hành website.");
      checkReferences(old, records);
      await run("DELETE FROM ms_content WHERE id=?", [old.id]);
      return;
    }
    if (!old && (kind === "company" || kind === "page"))
      throw new RequestError("Trang cố định chỉ hỗ trợ cập nhật.");
    const record = checkFields(kind, input, old);
    if (records.some((r) => r.id !== old?.id && routeKey(r) === routeKey(record)))
      throw new RequestError("Đường dẫn đã được sử dụng.", 409);
    if (old) checkReferences(old, records, record);
    if (record.published) validatePublish(record, records);
    if (old)
      await run("UPDATE ms_content SET payload=?,published=?,updated=?,route=? WHERE id=?", [
        JSON.stringify(record),
        Number(record.published),
        record.updated,
        routeKey(record),
        record.id,
      ]);
    else await insertContent(run, record);
    return record;
  });
}
