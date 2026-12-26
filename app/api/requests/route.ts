import { z } from "zod";
import { database } from "@/lib/database.mjs";
import { handle, rateLimit, readJSON, RequestError } from "@/lib/http";
import { catalog } from "@/lib/catalog";
import { options } from "@/lib/model";

const field = z.string().trim().min(1).max(240);
const fields = {
  id: z.uuid(),
  name: field.min(2).max(100),
  company: z.string().trim().max(150).default(""),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9 .-]{8,18}$/)
    .refine((n) => /^\d{9,15}$/.test(n.replace(/\D/g, ""))),
  email: z.union([z.email().max(160), z.literal("")]).optional(),
  message: z.string().trim().max(3000).default(""),
  consent: z.literal("on"),
  website: z.literal("").optional(),
};
const delivery = {
  ...fields,
  company: field.max(150),
  destination: field,
  schedule: field.max(100),
  quantity: field.max(100),
};
const schema = z.discriminatedUnion("mode", [
  z.object({ ...fields, mode: z.literal("contact"), message: z.string().trim().min(1).max(3000) }),
  z.object({ ...delivery, mode: z.literal("quote"), interest: field, email: z.email().max(160) }),
  z.object({ ...delivery, mode: z.literal("transport"), pickup: field, cargo: field.max(150) }),
]);

export function POST(req: Request) {
  return handle(async () => {
    const result = schema.safeParse(await readJSON(req));
    if (!result.success) {
      const bad = result.error.issues[0].path[0];
      throw new RequestError(
        bad === "phone"
          ? "Vui lòng nhập số điện thoại có từ 9 đến 15 chữ số."
          : bad === "email"
            ? "Hãy kiểm tra lại địa chỉ email."
            : "Vui lòng điền đầy đủ thông tin và đồng ý với chính sách bảo mật.",
      );
    }
    const value = result.data;
    if (value.mode === "quote" && !options(await catalog()).includes(value.interest))
      throw new RequestError("Hãy chọn lại sản phẩm hoặc dịch vụ.");
    await rateLimit(req, "lead", 10);
    const db = await database();
    const payload = JSON.stringify(value);
    const saved = await db.query(
      "INSERT INTO ms_requests (id,payload,status,created) VALUES (?,?,?,?) ON CONFLICT DO NOTHING RETURNING id",
      [value.id, payload, "Mới", new Date().toISOString()],
    );
    if (!saved.length) {
      const [previous] = await db.query("SELECT id FROM ms_requests WHERE id=? AND payload=?", [
        value.id,
        payload,
      ]);
      if (!previous) throw new RequestError("Hãy tải lại trang trước khi gửi yêu cầu mới.", 409);
    }
    return Response.json({ saved: true }, { status: saved.length ? 201 : 200 });
  });
}
