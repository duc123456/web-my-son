import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

test("Private CMS, content publication and public request receipts", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "myson-qa-"));
  process.env.DATA_DIR = root;
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || "";
  const { database, hashPassword } = await import("../lib/database.mjs");
  const db = await database();
  const created = await db.query("SELECT id FROM ms_users LIMIT 1");
  assert.equal(created.length, 0, "Use a separate, empty test database");
  const password = randomBytes(20).toString("hex");
  const hash = await hashPassword(password);
  for (const role of ["admin", "editor", "sales"]) {
    await db.query("INSERT INTO ms_users (id,email,password,role,active) VALUES(?,?,?,?,1)", [
      randomUUID(),
      role + "@example.com",
      hash,
      role,
    ]);
  }
  await db.close();
  const port = String(35000 + Math.floor(Math.random() * 18000));
  const base = "http://127.0.0.1:" + port;
  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
    {
      windowsHide: true,
      env: { ...process.env, SITE_URL: base },
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
  t.after(() => child.kill());
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(base + "/robots.txt")).ok) break;
    } catch {}
    await wait(120);
  }
  const request = (path, cookie = "", body, method = body ? "POST" : "GET") =>
    fetch(base + path, {
      method,
      headers: { cookie, origin: base, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
  const login = async (role) => {
    const result = await request("/api/session", "", { email: role + "@example.com", password });
    assert.equal(result.status, 200);
    return result.headers.get("set-cookie").split(";")[0];
  };
  const admin = await login("admin"),
    editor = await login("editor"),
    sales = await login("sales");
  const list = async (key) => (await (await request("/api/admin/" + key, admin)).json()).items;
  await t.test("Role checks and session revocation", async () => {
    assert.equal((await request("/api/admin/lead")).status, 401);
    assert.equal((await request("/api/admin/lead", editor)).status, 403);
    assert.equal((await request("/api/admin/user", sales)).status, 403);
    assert.equal((await request("/api/admin/article", sales)).status, 403);
    assert.equal((await request("/api/admin/company", editor, {})).status, 403);
    assert.equal((await request("/api/admin/user", admin)).status, 200);
    const account = { email: "sales.other@example.com", role: "sales", active: true, password };
    assert.ok((await request("/api/admin/user", admin, account)).ok);
    const other = await login("sales.other");
    const user = (await list("user")).find((it) => it.email === account.email);
    assert.equal(user.password, undefined);
    assert.ok((await request("/api/admin/user", admin, { ...user, active: false })).ok);
    assert.equal((await request("/api/admin/lead", other)).status, 401);
  });
  await t.test("A request survives retries exactly once, even with concurrent delivery", async () => {
    const lead = {
      id: randomUUID(),
      mode: "quote",
      company: "QA",
      name: "Thử nghiệm",
      phone: "0900000000",
      email: "qa@example.com",
      interest: "Tro bay",
      quantity: "20 tấn",
      destination: "Trạm",
      schedule: "Đợt tới",
      consent: "on",
    };
    const responses = await Promise.all([
      request("/api/requests", "", lead),
      request("/api/requests", "", lead),
    ]);
    assert.deepEqual(responses.map((r) => r.status).sort(), [200, 201]);
    assert.equal((await request("/api/requests", "", { ...lead, phone: "a" })).status, 400);
    assert.equal((await request("/api/requests", "", { ...lead, consent: "" })).status, 400);
    assert.equal((await request("/api/requests", "", { ...lead, website: "bot" })).status, 400);
    assert.equal((await request("/api/requests", "", { ...lead, quantity: "10" })).status, 409);
    assert.equal((await list("lead")).length, 1);
    assert.ok(
      (await request("/api/admin/lead", sales, { id: lead.id, status: "Đang xử lý", previous: "Mới" })).ok,
    );
    assert.equal((await list("lead"))[0].status, "Đang xử lý");
    assert.equal((await request("/api/admin/lead", sales, { id: lead.id }, "DELETE")).status, 403);
    assert.ok(
      (
        await request("/api/requests", "", {
          ...lead,
          id: randomUUID(),
          mode: "transport",
          cargo: "Tro bay",
          pickup: "Nhà máy",
        })
      ).ok,
    );
    assert.ok(
      (await request("/api/requests", "", { ...lead, id: randomUUID(), mode: "contact", message: "Liên hệ" }))
        .ok,
    );
    assert.equal((await list("lead")).length, 3);
  });
  await t.test("Drafts, media access, HTML cleaning, stale updates, slug collisions", async () => {
    const upload = (body) =>
      fetch(base + "/api/upload", {
        method: "POST",
        headers: { origin: base, cookie: editor, "Content-Type": "image/webp" },
        body,
      });
    assert.equal((await upload(Buffer.from("invalid"))).status, 400);
    const { src } = await (await upload(await readFile("public/images/xi-mang.webp"))).json();
    assert.ok(src?.endsWith(".webp"));
    assert.equal((await request(src)).status, 404);
    const draft = {
      title: "Bài kiểm tra",
      slug: "bai-kiem-tra",
      summary: "Bản nháp",
      body: "<h2>Đầu bài</h2><p>Nội dung</p><script>unapproved()</script>",
      category: "tro-bay",
      author: "QA",
      date: "2026-01-01",
      image: src,
      published: false,
    };
    const path = "/api/admin/article";
    const post = "/tin-tuc/" + draft.slug;
    assert.ok((await request(path, editor, draft)).ok);
    const saved = (await list("article")).find((r) => r.slug === draft.slug);
    assert.doesNotMatch(saved.body, /unapproved/);
    assert.equal((await request(post)).status, 404);
    assert.doesNotMatch(await (await request("/sitemap.xml")).text(), /bai-kiem-tra/);
    assert.ok((await request(path, editor, { ...saved, published: true })).ok);
    assert.equal((await request(path, editor, saved)).status, 409);
    assert.equal((await request(path, editor, draft)).status, 409);
    assert.equal((await request(src)).status, 200);
    assert.equal((await request(post)).status, 200);
    assert.match(await (await request("/sitemap.xml")).text(), /bai-kiem-tra/);
    const live = (await list("article")).find((r) => r.slug === draft.slug);
    assert.ok((await request(path, editor, live, "DELETE")).ok);
    assert.equal((await request(src)).status, 404);
    assert.equal((await request(post)).status, 404);
  });
  await t.test("Dynamic products, projects and their search filters", async () => {
    const product = {
      title: "Mẫu thử",
      slug: "mau-thu",
      summary: "Minh họa",
      image: "/images/dau-nhon.webp",
      body: "<p>Mô tả</p>",
      published: true,
      specification: "Tên|Mẫu",
      brand: "QA",
      category: "dau-nhon",
      application: "Hộp số",
      packaging: "Phuy",
      type: "Dầu",
      viscosity: "test",
    };
    assert.ok((await request("/api/admin/product", editor, product)).ok);
    assert.equal((await request("/san-pham/mau-thu")).status, 200);
    assert.match(await (await request("/san-pham/dau-nhon?brand=QA")).text(), /href="\/san-pham\/mau-thu"/);
    assert.doesNotMatch(
      await (await request("/san-pham/dau-nhon?brand=XYZ")).text(),
      /href="\/san-pham\/mau-thu"/,
    );
    for (let i = 0; i < 7; i++) {
      assert.ok(
        (
          await request("/api/admin/project", editor, {
            ...product,
            slug: "project-" + i,
            category: "Tro bay",
            location: "Test",
            needs: "QA",
            scope: "QA",
            results: "QA",
          })
        ).ok,
      );
    }
    assert.equal((await request("/du-an/project-1")).status, 200);
    assert.match(await (await request("/du-an?q=test")).text(), /trang=2/);
    assert.doesNotMatch(await (await request("/du-an?q=missing")).text(), /href="\/du-an\/project-/);
    assert.ok((await request("/api/session", editor, {}, "DELETE")).ok);
    assert.equal((await request("/api/admin/article", editor)).status, 401);
  });
});
