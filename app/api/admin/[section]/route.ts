import { randomUUID } from "node:crypto";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { writeEntry } from "@/lib/content";
import { database, hashPassword } from "@/lib/database.mjs";
import { handle, readJSON, RequestError } from "@/lib/http";
import { type Account, type Section, roles, sections, statuses } from "@/lib/model";
import { contentStore, readEntries } from "@/lib/storage";

type Context = { params: Promise<{ section: string }> };
async function authorize(ctx: Context) {
  const { section } = await ctx.params;
  if (!Object.hasOwn(sections, section)) throw new RequestError("Không có mục này.", 404);
  const key = section as Section;
  return { user: await requireUser(key), key };
}
async function load(key: Section) {
  const db = await contentStore();
  if (key === "user") {
    const rows = await db.query("SELECT id,email,role,active FROM ms_users ORDER BY email");
    return { items: rows.map((r) => ({ ...r, active: !!r.active })) };
  }
  if (key === "lead") {
    const rows = await db.query("SELECT id,payload,status,created FROM ms_requests ORDER BY created DESC");
    return { items: rows.map(({ payload, ...row }) => ({ ...row, ...JSON.parse(payload) })) };
  }
  const entries = await readEntries(db.query);
  const parents = entries
    .filter((e) => e.kind === (key === "product" ? "group" : "topic"))
    .map((e) => ({ title: e.title, slug: e.slug }));
  const images = entries
    .filter((e) => e.kind === "media" && e.image?.endsWith(".webp"))
    .map((e) => ({ title: e.title, src: e.image }));
  const items = entries.filter((e) => e.kind === key).sort((a, b) => b.updated.localeCompare(a.updated));
  return { items, parents, images };
}

export function GET(_req: Request, ctx: Context) {
  return handle(async () => {
    const { key } = await authorize(ctx);
    return Response.json(await load(key), { headers: { "Cache-Control": "private, no-store" } });
  });
}

async function changeUser(actor: Account, input: Record<string, unknown>, remove: boolean) {
  const id = String(input.id || "");
  const db = await database();
  const record = z
    .object({
      email: z.email().max(160),
      role: z.enum(Object.keys(roles)),
      active: z.boolean(),
      password: z.string().max(180).default(""),
    })
    .safeParse(input);
  if (!remove && (!record.success || ((!id || record.data.password) && record.data.password.length < 12)))
    throw new RequestError("Kiểm tra email, vai trò và mật khẩu tối thiểu 12 ký tự.");
  const password = record.success && record.data.password ? await hashPassword(record.data.password) : null;
  await db.transaction(async (run) => {
    const [old] = await run("SELECT id,password,role,active FROM ms_users WHERE id=?", [id]);
    if (id && !old) throw new RequestError("Tài khoản không tồn tại.", 404);
    if (id === actor.id && (remove || !input.active || input.role !== "admin"))
      throw new RequestError("Bạn cần giữ quyền truy cập của chính mình.");
    if (remove) {
      await run("DELETE FROM ms_users WHERE id=?", [id]);
      return;
    }
    if (!record.success) throw new RequestError("Thông tin tài khoản không hợp lệ.");
    const { role, active } = record.data;
    const email = record.data.email.toLowerCase();
    if ((await run("SELECT id FROM ms_users WHERE email=? AND id<>?", [email, id])).length)
      throw new RequestError("Email đã được sử dụng.");
    if (old) {
      await run("UPDATE ms_users SET email=?,password=?,role=?,active=? WHERE id=?", [
        email,
        password || old.password,
        role,
        Number(active),
        id,
      ]);
      if (!active || password || old.role !== role) await run("DELETE FROM ms_sessions WHERE uid=?", [id]);
    } else {
      if (!password) throw new RequestError("Cần nhập mật khẩu.");
      await run("INSERT INTO ms_users (id,email,password,role,active) VALUES (?,?,?,?,?)", [
        randomUUID(),
        email,
        password,
        role,
        Number(active),
      ]);
    }
  });
}
async function write(req: Request, ctx: Context) {
  const { key, user } = await authorize(ctx);
  const parsed = z.record(z.string(), z.unknown()).safeParse(await readJSON(req, 320000));
  if (!parsed.success) throw new RequestError("Bản ghi không hợp lệ.");
  const input = parsed.data;
  const remove = req.method === "DELETE";
  if (remove && !input.id) throw new RequestError("Chưa chọn bản ghi.");
  if (key === "user") await changeUser(user, input, remove);
  else if (key === "lead") {
    const db = await database();
    if (remove) {
      if (user.role !== "admin") throw new RequestError("Chỉ quản trị viên được xóa yêu cầu.", 403);
      await db.query("DELETE FROM ms_requests WHERE id=?", [String(input.id)]);
    } else {
      const status = z.enum(statuses).safeParse(input.status);
      if (!status.success) throw new RequestError("Chọn trạng thái hợp lệ.");
      const changed = await db.query("UPDATE ms_requests SET status=? WHERE id=? AND status=? RETURNING id", [
        status.data,
        String(input.id),
        String(input.previous),
      ]);
      if (!changed.length) throw new RequestError("Yêu cầu này đã thay đổi. Vui lòng tải lại.", 409);
    }
  } else await writeEntry(key, input, remove);
  return Response.json({ saved: true });
}
export function POST(req: Request, ctx: Context) {
  return handle(() => write(req, ctx));
}
export function DELETE(req: Request, ctx: Context) {
  return handle(() => write(req, ctx));
}
