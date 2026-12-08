#!/usr/bin/env node
/**
 * Site check: makes sure the things that bring in work still work after a design change.
 *
 *   npm run build && npm start          # in one terminal
 *   node scripts/qa/check-site.mjs      # in another (default http://localhost:3000)
 *   node scripts/qa/check-site.mjs https://some-preview.vercel.app
 *
 * Checks, on a phone (390px) and a desktop (1440px):
 *   - every public page loads with no JavaScript errors and no sideways scrolling
 *   - call (tel:), text (sms:) and Book online links are on every page and use the real number
 *   - the booking form fills in and submits            (the booking API is faked: nothing is booked)
 *   - the chatbot opens, sends a message, shows a reply (the chat API is faked: no AI cost)
 *   - every image has alt text
 * Set CHROME_PATH to use an installed Chrome instead of Playwright's own browser.
 */
import { chromium } from "playwright";

const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PHONE_DIGITS = "4056158414";
const PAGES = [
  "/", "/services", "/services/panel-upgrades", "/services/surge-protection", "/about", "/book",
  "/quote", "/contact", "/reviews", "/service-areas", "/service-areas/edmond", "/guides",
  "/guides/breaker-keeps-tripping",
];
const VIEWPORTS = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};
// Outside services the check can't or shouldn't reach (ads, analytics, stock photos).
const IGNORE_ERROR = /ERR_TUNNEL|ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|_vercel\/insights|googletagmanager|google-analytics|doubleclick|images\.unsplash|status of 404/;

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
let passed = 0;
const ok = () => passed++;
const check = (cond, where, what) => {
  if (cond) ok();
  else fail(where, what);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });

for (const [device, opts] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext(opts);
  // Don't let the coupon popup cover the page during the check
  await ctx.addInitScript(() => { try { localStorage.setItem("ebe-coupon-popup-seen", "1"); } catch {} });
  // Fake the APIs that would book a real job or spend money
  await ctx.route("**/api/book", (r) => r.fulfill({ json: { ok: true } }));
  await ctx.route("**/api/chat", (r) => r.fulfill({ json: { reply: "Test reply from the site check." } }));

  for (const path of PAGES) {
    const where = `${device} ${path}`;
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !IGNORE_ERROR.test(m.text())) errors.push(m.text()); });

    const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
    if (!res || res.status() !== 200) { fail(where, `status ${res?.status()}`); await page.close(); continue; }
    ok();

    const info = await page.evaluate(() => {
      const links = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href") || "");
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        tel: links.filter((h) => h.startsWith("tel:")),
        sms: links.filter((h) => h.startsWith("sms:")),
        book: links.filter((h) => h === "/book").length,
        noAlt: [...document.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).map((i) => i.src),
        h1: document.querySelectorAll("h1").length,
      };
    });
    check(info.overflow <= 1, where, `page scrolls sideways by ${info.overflow}px`);
    check(info.tel.length, where, "no call link");
    check(info.tel.every((t) => t.replace(/\D/g, "").endsWith(PHONE_DIGITS)), where, `wrong number in ${info.tel.join(", ")}`);
    check(info.book, where, "no Book online link");
    if (device === "phone") check(info.sms.length, where, "no text (sms:) link");
    check(!info.noAlt.length, where, `images without alt: ${info.noAlt.join(", ")}`);
    check(info.h1 === 1, where, `${info.h1} h1 headings (should be 1)`);
    check(!errors.length, where, `JS errors: ${errors.slice(0, 3).join(" | ")}`);
    await page.close();
  }

  // Booking form end to end (API faked above)
  {
    const where = `${device} booking`;
    const page = await ctx.newPage();
    await page.goto(BASE + "/book", { waitUntil: "networkidle" });
    try {
      const form = page.locator("form").filter({ has: page.getByRole("button", { name: /request appointment/i }) });
      const service = form.locator("select").first();
      const firstReal = await service.locator("option").evaluateAll((os) => os.map((o) => o.value).find((v) => v));
      await service.selectOption(firstReal);
      const fill = async (autocomplete, value) => form.locator(`input[autocomplete="${autocomplete}"]`).fill(value);
      await fill("given-name", "Test");
      await fill("family-name", "Check");
      await fill("tel", "4055551234");
      await fill("street-address", "1 Test St");
      await fill("address-level2", "Choctaw");
      await fill("postal-code", "73020");
      await form.getByRole("button", { name: /request appointment/i }).click();
      await page.getByText(/request received/i).waitFor({ timeout: 8000 });
      ok();
    } catch (e) {
      fail(where, `could not complete a booking: ${e.message.split("\n")[0]}`);
    }
    await page.close();
  }

  // Chatbot (API faked above)
  {
    const where = `${device} chat`;
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    try {
      await page.getByRole("button", { name: "Open chat" }).click();
      const box = page.getByPlaceholder(/type your question/i);
      await box.fill("Do you serve Edmond?");
      await page.getByRole("button", { name: "Send" }).click();
      await page.getByText("Test reply from the site check.").waitFor({ timeout: 8000 });
      ok();
    } catch (e) {
      fail(where, `chat did not answer: ${e.message.split("\n")[0]}`);
    }
    await page.close();
  }

  await ctx.close();
}
await browser.close();

console.log(`\n${passed} checks passed, ${failures.length} failed.`);
for (const f of failures) console.log("  FAIL  " + f);
process.exit(failures.length ? 1 : 0);
