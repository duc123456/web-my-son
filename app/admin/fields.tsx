"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { business, mediaGroups, pages, roles, lines, slugify, type Kind, type Section } from "@/lib/model";
import { fieldLabels, formFields, fileTypes, reserved, type Field, leadFields } from "@/lib/fields";
import { api, type Records, type Row } from "./client";

const Editor = dynamic(() => import("./editor"), { ssr: false });

type Props = {
  row: Row;
  section: Section;
  records: Records;
  update: (patch: Row) => void;
  loading: (value: boolean) => void;
};
function FileField({ field, row, records, loading, update }: Props & { field: Field }) {
  const [error, setError] = useState("");
  const key = field === "video" ? "image" : field;
  const multiple = field === "gallery";
  const srcs = lines(String(row[key] || ""));
  const image = !["video", "document"].includes(field);
  const add = (src: string) => update({ [key]: multiple ? [...new Set([...srcs, src])].join("\n") : src });
  async function upload(files: File[]) {
    if (!files.length) return;
    loading(true);
    setError("");
    try {
      const uploads: string[] = [];
      for (const file of files) {
        if (file.size > (field === "video" ? 48 : 10) * 1024 * 1024)
          throw new Error("Tệp quá lớn. Giới hạn 48 MB cho video và 10 MB cho ảnh hoặc PDF.");
        uploads.push((await api("upload", "POST", file)).src);
      }
      add(uploads.join("\n"));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      loading(false);
    }
  }
  return (
    <div className="file-field span">
      <div className="form-fields">
        <label>
          {fieldLabels[field]} · {field === "video" ? "48" : "10"} MB
          <input
            type="file"
            multiple={multiple}
            accept={fileTypes[field] || fileTypes.image}
            onChange={(e) => {
              void upload([...(e.target.files || [])]);
              e.target.value = "";
            }}
          />
        </label>
        {image && (
          <label>
            Chọn từ thư viện
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) add(e.target.value);
              }}
            >
              <option value="">Chọn ảnh có sẵn</option>
              {records.images?.map((it, i) => (
                <option key={i} value={it.src}>
                  {it.title}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="file-preview">
        {srcs.map((src, i) => (
          <div key={src + i}>
            {image ? (
              <img src={src} alt="Xem trước" />
            ) : (
              <a href={src} target="_blank" rel="noreferrer">
                Mở tệp
              </a>
            )}
            <button
              type="button"
              onClick={() => update({ [key]: srcs.filter((_, n) => n !== i).join("\n") })}
            >
              Gỡ
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EditorFields(props: Props) {
  const { section, row, records, update, loading } = props;
  if (section === "lead")
    return (
      <dl className="lead-info">
        {Object.entries(leadFields)
          .filter(([key]) => !!row[key])
          .map(([key, title]) => (
            <div key={key}>
              <dt>{title}</dt>
              <dd>{row[key]}</dd>
            </div>
          ))}
      </dl>
    );
  if (section === "user")
    return (
      <div className="form-fields">
        <label>
          Email
          <input
            required
            type="email"
            value={String(row.email || "")}
            autoComplete="off"
            onChange={(e) => update({ email: e.target.value })}
          />
        </label>
        <label>
          Mật khẩu {row.id ? "mới (tùy chọn)" : ""}
          <input
            type="password"
            minLength={12}
            required={!row.id}
            placeholder="Tối thiểu 12 ký tự"
            autoComplete="new-password"
            onChange={(e) => update({ password: e.target.value })}
          />
        </label>
        <label>
          Quyền
          <select value={String(row.role)} onChange={(e) => update({ role: e.target.value })}>
            {Object.entries(roles).map(([key, name]) => (
              <option value={key} key={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="agree">
          <input
            type="checkbox"
            checked={!!row.active}
            onChange={(e) => update({ active: e.target.checked })}
          />
          Cho phép đăng nhập
        </label>
      </div>
    );
  const kind = section as Kind;
  const choices = kind === "project" ? business : kind === "media" ? mediaGroups : null;
  function field(key: Field) {
    const title = fieldLabels[key];
    const value = String(row[key] || "");
    const change = (s: string) => {
      const next: Row = { [key]: s };
      if (key === "title" && !row.id && (!row.slug || row.slug === slugify(String(row.title || ""))))
        next.slug = slugify(s);
      if (key === "category" && kind === "media" && s !== value) {
        next.image = "";
        next.document = "";
      }
      update(next);
    };
    if (["image", "mobile", "video", "gallery", "document"].includes(key))
      return <FileField {...props} field={key} key={key} />;
    if (key === "body")
      return (
        <div key={key} className="span">
          <b>{kind === "page" ? "Nội dung bổ sung hoặc nội dung chính sách" : title}</b>
          <Editor value={value} change={change} loading={loading} />
        </div>
      );
    if (key === "category" && kind !== "partner") {
      const options = choices?.map((item) => ({ slug: item, title: item })) || records.parents;
      return (
        <label key={key}>
          {title}
          <select value={value} onChange={(e) => change(e.target.value)}>
            <option value="">Chọn danh mục</option>
            {options?.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.title}
              </option>
            ))}
          </select>
        </label>
      );
    }
    if (key === "link")
      return (
        <label key={key}>
          {title}
          <select value={value} onChange={(e) => change(e.target.value)}>
            <option value="">Chọn trang</option>
            {Object.entries(pages).map(([slug, [name]]) => (
              <option value={"/" + slug} key={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
      );
    if (key === "featured" || key === "demo")
      return (
        <label className="agree" key={key}>
          <input type="checkbox" checked={!!row[key]} onChange={(e) => update({ [key]: e.target.checked })} />
          {title}
        </label>
      );
    if (["summary", "seoDescription", "specification", "history", "scope", "needs", "results"].includes(key))
      return (
        <label className="span" key={key}>
          {title}
          <textarea rows={3} value={value} onChange={(e) => change(e.target.value)} />
        </label>
      );
    return (
      <label key={key}>
        {title}
        <input
          value={value}
          required={key === "title"}
          disabled={key === "slug" && reserved(row)}
          type={key === "date" ? "date" : key === "email" ? "email" : key === "order" ? "number" : "text"}
          onChange={(e) => change(e.target.value)}
        />
      </label>
    );
  }
  return <div className="form-fields">{formFields(kind, String(row.category || "")).map(field)}</div>;
}
