import { chromium } from "playwright-core";
import assert from "node:assert/strict";
export async function capture(routes, base) {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const widths = [375, 768, 1440, 1024, 1920];
  const issues = [];
  try {
    await Promise.all(
      widths.map(async (width) => {
        const p = await browser.newPage({
          viewport: { width, height: { 1440: 900, 768: 1024, 1920: 1080 }[width] || 812 },
          reducedMotion: "reduce",
        });
        p.on("pageerror", (e) => issues.push([width, e.message.slice(0, 260)]));
        p.on("console", (m) => {
          if (m.type() === "error") issues.push(m.text().slice(-720));
        });
        for (const path of [1024, 1920].includes(width) ? ["/"] : routes) {
          const url = base + path;
          const r = await p.goto(url, { waitUntil: "load", timeout: 60000 });
          const pathName = path === "/" ? "home" : path.slice(1).replaceAll("/", "-");
          if (!r.ok()) issues.push([r.status(), path]);
          if (width === 1440) {
            const links = await p.evaluate(() =>
              [...document.links].filter((a) => a.origin === location.origin).map((a) => a.pathname),
            );
            for (const target of links) if (!routes.includes(target)) issues.push([path, target]);
          }
          await p.evaluate(async () => {
            await document.fonts.ready;
            for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
              window.scrollTo(0, y);
              await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            }
            await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
            window.scrollTo(0, 0);
          });
          await p.waitForTimeout(300);
          const errors = await p.evaluate(() => ({
            overflow: document.documentElement.scrollWidth > innerWidth,
            imgs: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
            title: document.querySelectorAll("h1").length,
          }));
          if (errors.overflow || errors.imgs.length || errors.title !== 1) issues.push([path, width, errors]);
          await p.screenshot({
            path: "test-results/" + pathName + "-" + width + ".png",
            fullPage: true,
            caret: "initial",
          });
          if (path === "/")
            await p.screenshot({
              path: "test-results/cover-" + width + ".jpg",
              quality: 93,
              caret: "initial",
            });
        }
        await p.close();
      }),
    );
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
}
