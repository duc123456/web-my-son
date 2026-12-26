import { z } from "zod";
import { database } from "@/lib/database.mjs";
import { handle, rateLimit, readJSON, RequestError } from "@/lib/http";

export function POST(req: Request) {
  return handle(async () => {
    const result = z.object({ id: z.string().max(180) }).safeParse(await readJSON(req, 512));
    if (!result.success) throw new RequestError("Thiếu mã bài viết.");
    await rateLimit(req, "view", 120);
    await (
      await database()
    ).query("UPDATE ms_content SET views=views+1 WHERE id=? AND kind='article' AND published=1", [
      result.data.id,
    ]);
    return new Response(null, { status: 204 });
  });
}
