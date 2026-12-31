// Clicks through every step of every tour, on a desktop and a phone. Usage: npm run tour:test [-- --shots <folder>] [--url <base>]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ""; };
const shots = arg("--shots");
let base = arg("--url");
let server;
if (!base) {
  const dist = resolve(import.meta.dirname, "..", "dist");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
  server = createServer((q, r) => {
    let p = join(dist, decodeURIComponent(q.url.split("?")[0]));
    if (!p.startsWith(dist) || !existsSync(p) || statSync(p).isDirectory()) p = join(dist, "mehmaaan", q.url.split("?")[0] + ".html");
    if (!existsSync(p)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" });
    r.end(readFileSync(p));
  }).listen(0);
  await new Promise((ok) => server.on("listening", ok));
  base = `http://localhost:${server.address().port}`;
}

const SIZES = { desktop: { viewport: { width: 1366, height: 768 } }, phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
const browser = await chromium.launch();
/** Presses the highlighted control itself (not the guide's button) and moves on. */
async function run(size, slug, onScreen) {
  const page = await browser.newPage(SIZES[size]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && /Tour|did not load|Uncaught/.test(m.text())) errors.push(m.text()); });
  await page.goto(`${base}/tour/${slug}`);
  const next = page.locator(".tp-next");
  let total = 0;
  for (let i = 1; ; i++) {
    await page.waitForFunction((n) => document.querySelector(".tp-sheet") || (document.querySelector(".tp-next:not(:disabled)") && document.querySelector(".tp-count")?.textContent.startsWith(n + " of")), i, { timeout: 25000 });
    if (await page.locator(".tp-sheet").count()) break;
    total = Number((await page.locator(".tp-count").textContent()).split(" of ")[1]);
    await page.waitForTimeout(shots ? 900 : 650);
    if (shots) await page.screenshot({ path: join(shots, `${slug}-${size}-${String(i).padStart(2, "0")}.png`) });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.scrollingElement.scrollTop > 0);
    if (overflow) errors.push(`step ${i}: the page scrolls`);
    const ring = await page.evaluate(() => { const r = document.querySelector(".tp-ring"); const b = r.getBoundingClientRect(); return getComputedStyle(r).opacity > 0.5 ? [b.x + b.width / 2, b.y + b.height / 2] : null; });
    if (!ring && i < total) errors.push(`step ${i}: nothing is highlighted`);
    if (onScreen && ring) {
      await (size === "phone" ? page.touchscreen.tap(...ring) : page.mouse.click(...ring));
      const moved = await page.waitForFunction((n) => document.querySelector(".tp-next")?.disabled || document.querySelector(".tp-sheet") || !document.querySelector(".tp-count").textContent.startsWith(n + " of"), i, { timeout: 1500 }).catch(() => null);
      if (moved) continue;
      const title = await page.locator(".tp-card h2").textContent();
      if (!/Sign on the screen/.test(title)) errors.push(`step ${i} (${title}): a click on the highlight did nothing`);
    }
    await next.click();
  }
  const title = await page.locator(".tp-sheet h2").textContent();
  if (/didn’t load/.test(title)) errors.push("the tour stopped with an error");
  if (shots) { await page.waitForTimeout(500); await page.screenshot({ path: join(shots, `${slug}-${size}-99.png`) }); }
  await page.close();
  return { name: `${slug} on ${size}, ${onScreen ? "highlight" : "button"}`, total, errors };
}
if (shots) mkdirSync(shots, { recursive: true });
const jobs = [];
for (const size of Object.keys(SIZES)) for (const slug of (arg("--only") || "welcome,experience-book,crm").split(",")) for (const on of [false, true]) if (!shots || !on) jobs.push([size, slug, on]);
let failed = 0;
const work = async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const r = await run(...j).catch((e) => ({ name: j.join(" "), total: "?", errors: [String(e).split("\n")[0]] }));
    if (r.errors.length) failed++;
    console.log(`${r.errors.length ? "FAIL" : "ok  "} ${r.name}: ${r.total} steps${r.errors.map((e) => "\n     " + e).join("")}`);
  }
};
await Promise.all([work(), work(), work()]);
await browser.close();
server?.close();
process.exit(failed ? 1 : 0);
