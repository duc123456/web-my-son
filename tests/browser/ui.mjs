import { chromium } from "playwright-core";
import assert from "node:assert/strict";
export async function exercise(base, password) {
  const browser = await chromium.launch({ channel: "chrome" });
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(8000);
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 230)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-200));
  });
  const btn = (name) => p.getByRole("button", { name, exact: true });
  const link = (name) => p.locator("main").getByRole("link", { name, exact: true });
  const go = async (path) => {
    await p.goto(base + path);
    await p.waitForLoadState("networkidle");
  };
  try {
    await go("/");
    await btn("Ảnh tiếp theo").click();
    assert.match(await p.locator("h1").innerText(), /Nguồn/);
    await btn("Ảnh trước").click();
    await p.locator(".choices button").last().click();
    assert.match(await p.locator(".use-cases dd").first().innerText(), /Thiết bị/);
    await p.locator(".desktop-nav").getByText("Sản phẩm", { exact: true }).hover();
    await p.locator(".mega a").first().click();
    await p.waitForURL("**/san-pham/tro-bay");
    await p.waitForLoadState("networkidle");
    await p.locator(".compact button").first().click();
    await btn("Mục tiếp theo").click();
    await p.keyboard.press("Escape");
    assert.ok(await p.locator(".compact button:first-child").evaluate((x) => document.activeElement === x));
    await link("Yêu cầu báo giá").click();
    await p.waitForURL("**/bao-gia?**");
    assert.equal(await p.locator('[name="interest"]').inputValue(), "Tro bay");
    const submit = async (mode) => {
      const form = p.locator(".request-form");
      for (const [k, v] of Object.entries({
        name: "QA Local",
        phone: "0900000000",
        email: "qa@example.com",
        company: "Test",
        message: mode,
        quantity: "30 tấn",
        destination: "Trạm thử",
        schedule: "Đợt 1",
        pickup: "A",
        cargo: "Tro bay",
      })) {
        const input = form.locator('[name="' + k + '"]');
        if (await input.count()) await input.fill(v);
      }
      await form.locator('[type="checkbox"]').check();
      await form.locator('button[type="submit"]').click();
      await p.locator(".success").waitFor();
    };
    await submit("quote");
    await go("/san-pham/dau-nhon");
    await p.locator('[name="brand"]').fill("Dầu QA");
    await btn("Tiếp tục báo giá").click();
    await p.waitForURL("**/bao-gia?**");
    assert.match(await p.locator('[name="message"]').inputValue(), /Dầu QA/);
    await go("/lien-he");
    await submit("contact");
    await go("/dich-vu/van-chuyen-xe-bon");
    await submit("transport");
    await go("/thu-vien");
    await p.locator(".gallery button").first().click();
    await p.keyboard.press("ArrowRight");
    await p.locator(".viewer img").waitFor();
    await p.keyboard.press("Escape");
    await go("/tin-tuc");
    await p.getByRole("searchbox").fill("tro bay");
    await btn("Tìm kiếm").click();
    await p.waitForURL("**/tin-tuc?q=**");
    assert.match(await p.locator(".news-lead").innerText(), /tro bay/i);
    await p.setViewportSize({ width: 375, height: 812 });
    await go("/");
    await btn("Mở menu").click();
    await btn("Danh mục Dịch vụ").click();
    await p.screenshot({ path: "test-results/drawer.png" });
    await p.locator('.drawer a[href="/dich-vu/van-chuyen-xe-bon"]').click();
    await p.waitForURL("**/van-chuyen-xe-bon");
    await p.setViewportSize({ width: 1440, height: 900 });
    await go("/admin");
    await p.locator('[name="email"]').fill("qa@example.com");
    await p.locator('[name="password"]').fill(password);
    await btn("Đăng nhập").click();
    await p.locator(".admin-list").waitFor();
    assert.equal(await p.locator(".admin-list button").count(), 3);
    await p.locator(".admin-list button").first().click();
    await p.locator(".edit-actions select").selectOption("Đã xử lý");
    await btn("Lưu thay đổi").click();
    await p.locator(".notice").waitFor();
    await p.locator(".admin-list").waitFor();
    await p.screenshot({ path: "test-results/requests.png" });
    await btn("Bài viết").click();
    await btn("Thêm mới").click();
    await p.getByLabel("Tiêu đề", { exact: true }).fill("Bài thử");
    await p.locator("[contenteditable=true]").fill("Ghi chú thử nghiệm");
    await btn("Lưu thay đổi").click();
    await p.locator(".notice").waitFor();
    await p.getByText("Bài thử", { exact: true }).click();
    await p.locator("[contenteditable=true]").waitFor();
    assert.match(await p.locator("[contenteditable=true]").innerText(), /Ghi chú/);
    await p.getByLabel("Mô tả ngắn", { exact: true }).fill("Mô tả");
    await p.getByRole("combobox", { name: "Danh mục" }).selectOption("tro-bay");
    await p.getByLabel("Chọn từ thư viện").first().selectOption({ index: 1 });
    await p.locator(".edit-actions select").selectOption("live");
    await p.screenshot({ path: "test-results/editor.png", fullPage: true });
    await btn("Lưu thay đổi").click();
    await p.locator(".notice").waitFor();
    await p.getByText("Bài thử", { exact: true }).waitFor();
    await btn("Đăng xuất").click();
    await btn("Đăng nhập").waitFor();
    await go("/tin-tuc/bai-thu");
    assert.equal(await p.locator("h1").innerText(), "Bài thử");
    console.log(
      "Checked slider, menu, focus, gallery, forms, inbox, search, mobile nav, admin and article publication",
    );
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log("UI errors", errors, p.url());
    console.log((await p.locator(".error").allInnerTexts()).join(" "));
    await p.screenshot({ path: "test-results/fail.png" });
    throw e;
  } finally {
    await browser.close();
  }
}
