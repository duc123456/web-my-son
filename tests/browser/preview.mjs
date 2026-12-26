import { spawn } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
process.env.DATA_DIR = await mkdtemp(join(tmpdir(), "ms-ui-"));
process.env.DATABASE_URL = "";
const { database, hashPassword } = await import("../../lib/database.mjs");
const db = await database();
const password = randomBytes(20).toString("hex");
await db.query("INSERT INTO ms_users(id,email,password,role,active) VALUES(?,?,?,?,1)", [
  "admin",
  "qa@example.com",
  await hashPassword(password),
  "admin",
]);
await db.close();
const port = String(35000 + Math.floor(Math.random() * 18000));
const base = (process.env.CHECK_URL = process.env.SITE_URL = "http://127.0.0.1:" + port);
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  { windowsHide: true, stdio: ["ignore", "ignore", "inherit"] },
);
try {
  for (let i = 0; i < 60; i++) {
    try {
      const page = await fetch(base + "/sitemap.xml");
      if (page.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 180));
  }
  if (child.exitCode !== null) throw Error("Preview server unavailable");
  const mode = process.argv[2] || "ui";
  await import("node:fs/promises").then((fs) => fs.mkdir("test-results", { recursive: true }));
  if (mode === "screenshot") {
    const xml = await (await fetch(base + "/sitemap.xml")).text();
    const routes = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    console.log(routes.length + " public routes");
    await (await import("./screen.mjs")).capture([...routes, "/admin"], base);
  } else if (mode === "audit") await import("./audit.mjs");
  else if (mode === "ui") await (await import("./ui.mjs")).exercise(base, password);
  else if (mode === "lighthouse") await import("./lh.mjs");
  else throw Error("Use ui, audit, screenshot or lighthouse");
} finally {
  child.kill();
}
