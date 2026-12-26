import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.env.CHECK_URL;
const seen = new Set();
try {
  await Promise.all(
    [375, 1440].map(async (width) => {
      const ctx = await browser.newContext({ viewport: { width, height: 950 }, reducedMotion: "reduce" });
      const p = await ctx.newPage();
      for (const path of [
        "/",
        "/admin",
        "/bao-gia",
        "/gioi-thieu",
        "/san-pham",
        "/tin-tuc",
        "/tin-tuc/tro-bay-la-gi",
        "/thu-vien",
        "/nang-luc",
        "/san-pham/dau-nhon",
        "/du-an",
        "/dich-vu/van-chuyen-xe-bon",
        "/lien-he",
      ]) {
        await p.goto(base + path);
        const result = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        for (const issue of result.violations) {
          const note = issue.nodes[0].target.join(" ");
          if (!seen.has(issue.id + note))
            console.log(width, path, issue.id, note, issue.nodes[0].failureSummary.slice(0, 300));
          seen.add(issue.id + note);
        }
      }
      await p.close();
    }),
  );
  console.log("Distinct findings", seen.size);
  if (seen.size) process.exitCode = 1;
} finally {
  await browser.close();
}
