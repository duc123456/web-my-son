import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { database, dataDir, hashPassword } from "../lib/database.mjs";

const email = z
  .email()
  .parse(process.argv[2] || "admin@myson.example")
  .toLowerCase();
const db = await database();
try {
  const password = randomBytes(21).toString("base64url");
  const hashed = await hashPassword(password);
  const file = join(dataDir, "admin-" + Date.now() + ".txt");
  await db.transaction(async (run) => {
    if ((await run("SELECT id FROM ms_users WHERE email=?", [email])).length) {
      throw new Error("Email đã có tài khoản. Hãy chọn email khác.");
    }
    await mkdir(dataDir, { recursive: true, mode: 0o700 });
    await writeFile(file, email + "\n" + password + "\n", { flag: "wx", mode: 0o600 });
    await run("INSERT INTO ms_users (id,email,password,role,active) VALUES (?,?,?,?,1)", [
      randomUUID(),
      email,
      hashed,
      "admin",
    ]);
  });
  console.log("Đã tạo quản trị viên. Thông tin đăng nhập ở " + file);
} finally {
  await db.close();
}
