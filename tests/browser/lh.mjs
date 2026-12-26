import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
const chrome = await chromeLauncher.launch({
  chromeFlags: ["--headless=new", "--disable-gpu", "--no-first-run", "--disable-extensions"],
});
try {
  for (const path of ["/", "/san-pham/tro-bay", "/tin-tuc", "/bao-gia"]) {
    const result = await lighthouse(process.env.CHECK_URL + path, {
      port: chrome.port,
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      logLevel: "error",
    });
    const { categories, audits } = result.lhr;
    console.log(
      path,
      Object.fromEntries(Object.entries(categories).map(([k, v]) => [k, Math.round(v.score * 100)])),
      audits["largest-contentful-paint"].displayValue,
      audits["cumulative-layout-shift"].displayValue,
    );
    for (const section of ["seo", "accessibility", "best-practices"])
      for (const ref of categories[section].auditRefs)
        if (audits[ref.id].score === 0 && ref.weight > 0) console.log(ref.id);
  }
} finally {
  await chrome.kill();
}
