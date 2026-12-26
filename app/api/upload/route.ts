import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { requireUser } from "@/lib/auth";
import { dataDir } from "@/lib/database.mjs";
import { handle, rateLimit, readBytes, RequestError, sameOrigin } from "@/lib/http";

export function POST(req: Request) {
  return handle(async () => {
    sameOrigin(req);
    await requireUser("media");
    await rateLimit(req, "upload", 60);
    const type = req.headers.get("content-type");
    const video = type === "video/mp4";
    const pdf = type === "application/pdf";
    let bytes = await readBytes(req, (video ? 48 : 10) * 1024 * 1024);
    if (video) {
      if (bytes.toString("ascii", 4, 8) !== "ftyp") throw new RequestError("Tệp MP4 không hợp lệ.");
    } else if (pdf) {
      if (bytes.toString("ascii", 0, 5) !== "%PDF-" || !bytes.subarray(-2048).includes("%%EOF"))
        throw new RequestError("Tệp PDF không hợp lệ.");
    } else {
      try {
        const pipeline = sharp(bytes, { limitInputPixels: 32000000 });
        const meta = await pipeline.metadata();
        if (!["jpeg", "png", "webp"].includes(meta.format || "")) throw new Error();
        bytes = await pipeline
          .rotate()
          .resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 85 })
          .toBuffer();
      } catch {
        throw new RequestError("Chọn ảnh JPG, PNG, WebP tối đa 32 megapixel.");
      }
    }
    const file = randomUUID() + (video ? ".mp4" : pdf ? ".pdf" : ".webp");
    await mkdir(join(dataDir, "files"), { recursive: true, mode: 0o700 });
    await writeFile(join(dataDir, "files", file), bytes, { mode: 0o600, flag: "wx" });
    return Response.json({ src: "/files/" + file }, { status: 201 });
  });
}
