import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { current } from "@/lib/auth";
import { uploaded } from "@/lib/content";
import { contentStore } from "@/lib/storage";
import { dataDir } from "@/lib/database.mjs";
import { allowed } from "@/lib/model";

export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const path = "/files/" + file;
  if (!uploaded.test(path)) return new Response(null, { status: 404 });
  const db = await contentStore();
  const [visible] = await db.query("SELECT id FROM ms_content WHERE published=1 AND payload LIKE ? LIMIT 1", [
    "%" + path + "%",
  ]);
  if (!visible) {
    const user = await current();
    if (!user || !allowed(user.role, "media")) return new Response(null, { status: 404 });
  }
  const fileData = await readFile(join(dataDir, "files", file)).catch(() => null);
  if (!fileData) return new Response(null, { status: 404 });
  const video = file.endsWith(".mp4"),
    pdf = file.endsWith(".pdf");
  const headers: Record<string, string> = {
    "Content-Type": video ? "video/mp4" : pdf ? "application/pdf" : "image/webp",
    "Content-Disposition": pdf ? 'attachment; filename="my-son-' + file + '"' : "inline",
    "Cache-Control": visible ? "public,max-age=300" : "private,no-store",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  };
  if (video) {
    headers["Accept-Ranges"] = "bytes";
    const range = req.headers.get("range")?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      const start = Number(range[1]),
        end = Math.min(Number(range[2] || fileData.length - 1), fileData.length - 1);
      if (start > end)
        return new Response(null, {
          status: 416,
          headers: { "Content-Range": "bytes */" + fileData.length },
        });
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + fileData.length;
      headers["Content-Length"] = String(end - start + 1);
      return new Response(fileData.subarray(start, end + 1), { status: 206, headers });
    }
  }
  return new Response(fileData, { headers });
}
