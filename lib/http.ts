import { createHash } from "node:crypto";
import { database } from "./database.mjs";

export const digest = (text: string) => createHash("sha256").update(text).digest("hex");
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof RequestError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof SyntaxError) return Response.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    console.error("Yêu cầu thất bại", e instanceof Error ? e.name : "error");
    return Response.json({ error: "Hệ thống chưa xử lý được yêu cầu. Vui lòng thử lại." }, { status: 500 });
  }
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (
    !origin ||
    !host ||
    (origin !== "https://" + host && origin !== "http://" + host) ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new RequestError("Nguồn yêu cầu không hợp lệ.", 403);
}
export async function readBytes(req: Request, limit: number) {
  if (Number(req.headers.get("content-length") || 0) > limit)
    throw new RequestError("Dung lượng vượt giới hạn.", 413);
  const reader = req.body?.getReader();
  if (!reader) throw new RequestError("Thiếu dữ liệu.");
  const parts: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new RequestError("Dung lượng vượt giới hạn.", 413);
    }
    parts.push(value);
  }
  return Buffer.concat(parts);
}
export async function readJSON(req: Request, limit = 16384): Promise<unknown> {
  sameOrigin(req);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    throw new RequestError("Cần dữ liệu JSON.", 415);
  return JSON.parse((await readBytes(req, limit)).toString("utf8"));
}
export async function rateLimit(req: Request, scope: string, max: number, seconds = 600) {
  const db = await database();
  const ip =
    process.env.TRUST_PROXY === "1"
      ? req.headers.get("x-real-ip")
      : req.headers.get("x-forwarded-for")?.split(",").at(-1);
  const now = Date.now();
  const key = digest(scope + "|" + (ip?.trim() || "local") + "|" + Math.floor(now / (seconds * 1000)));
  await db.query("DELETE FROM ms_limits WHERE expires<?", [now]);
  const [result] = await db.query<{ hits: number }>(
    "INSERT INTO ms_limits (key_id,hits,expires) VALUES (?,1,?) ON CONFLICT (key_id) DO UPDATE SET hits=ms_limits.hits+1 RETURNING hits",
    [key, now + seconds * 1000],
  );
  if (result.hits > max)
    throw new RequestError("Bạn đã gửi nhiều yêu cầu. Vui lòng thử lại sau ít phút.", 429);
}
