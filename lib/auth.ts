import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { database, verifyPassword } from "./database.mjs";
import { type Account, type Section, allowed } from "./model";
import { RequestError, digest } from "./http";

const name = "ms_session";
const lifetime = 8 * 3600;
type Identity = Omit<Account, "active"> & { active: number };
export async function current(): Promise<Account | null> {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  const db = await database();
  const [row] = await db.query<Identity>(
    "SELECT u.id,u.email,u.role,u.active FROM ms_users u JOIN ms_sessions s ON s.uid=u.id WHERE s.token=? AND s.expires>? AND u.active=1",
    [digest(token), Date.now()],
  );
  return row ? { ...row, active: true } : null;
}
export async function requireUser(section: Section) {
  const user = await current();
  if (!user) throw new RequestError("Phiên làm việc đã hết. Vui lòng đăng nhập lại.", 401);
  if (!allowed(user.role, section)) throw new RequestError("Bạn không có quyền truy cập mục này.", 403);
  return user;
}
export async function login(email: string, password: string) {
  const db = await database();
  const [user] = await db.query("SELECT id,password FROM ms_users WHERE email=? AND active=1", [
    email.toLowerCase(),
  ]);
  const ok = await verifyPassword(
    password,
    user?.password || "00000000000000000000000000000000." + "0".repeat(128),
  );
  if (!user || !ok) throw new RequestError("Email hoặc mật khẩu chưa đúng.", 401);
  const token = randomBytes(32).toString("hex");
  await db.query("DELETE FROM ms_sessions WHERE expires<?", [Date.now()]);
  const sessions = await db.query(
    "INSERT INTO ms_sessions (token,uid,expires) SELECT ?,id,? FROM ms_users WHERE id=? AND active=1 AND password=? RETURNING uid",
    [digest(token), Date.now() + lifetime * 1000, user.id, user.password],
  );
  if (!sessions.length) throw new RequestError("Vui lòng đăng nhập lại.", 401);
  (await cookies()).set(name, token, {
    httpOnly: true,
    secure: process.env.SITE_URL?.startsWith("https:") || false,
    sameSite: "lax",
    maxAge: lifetime,
    path: "/",
  });
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(name)?.value;
  if (token) await (await database()).query("DELETE FROM ms_sessions WHERE token=?", [digest(token)]);
  jar.delete(name);
}
