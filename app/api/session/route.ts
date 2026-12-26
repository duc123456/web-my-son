import { z } from "zod";
import { login, logout } from "@/lib/auth";
import { handle, readJSON, rateLimit, RequestError, sameOrigin } from "@/lib/http";

export function POST(req: Request) {
  return handle(async () => {
    const result = z
      .object({ email: z.email().max(160), password: z.string().min(1).max(180) })
      .safeParse(await readJSON(req, 2048));
    if (!result.success) throw new RequestError("Hãy kiểm tra lại email và mật khẩu.");
    await rateLimit(req, "login", 15, 300);
    await login(result.data.email, result.data.password);
    return Response.json({ ok: true });
  });
}
export function DELETE(req: Request) {
  return handle(async () => {
    sameOrigin(req);
    await logout();
    return Response.json({ ok: true });
  });
}
