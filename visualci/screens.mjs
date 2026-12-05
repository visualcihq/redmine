// Screenshots of Redmine's main screens for VisualCI (fork only).
// Redmine runs on its own test fixtures (the eCookbook project); we sign in as the fixtures' admin.
import { chromium } from "playwright";
import { copyFileSync, mkdirSync } from "node:fs";

const base = process.env.REDMINE_URL ?? "http://127.0.0.1:3000";
const out = process.argv[2] ?? "visualci-out";
const screens = [
  ["home", "/"],
  ["projects", "/projects"],
  ["project-overview", "/projects/ecookbook"],
  ["issues", "/projects/ecookbook/issues"],
  ["issue", "/issues/1"],
  ["new-issue", "/projects/ecookbook/issues/new"],
  ["gantt", "/projects/ecookbook/issues/gantt"],
  ["calendar", "/projects/ecookbook/issues/calendar"],
  ["roadmap", "/projects/ecookbook/roadmap"],
  ["wiki", "/projects/ecookbook/wiki"],
  ["activity", "/projects/ecookbook/activity"],
  ["my-page", "/my/page"],
  ["administration", "/admin"],
];
const sizes = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

const browser = await chromium.launch();
for (const size of sizes) {
  const context = await browser.newContext({ viewport: size, reducedMotion: "reduce", timezoneId: "UTC", locale: "en-US" });
  const page = await context.newPage();
  await page.goto(`${base}/login`);
  await page.fill("#username", "admin");
  await page.fill("#password", "admin");
  await Promise.all([page.waitForNavigation(), page.click("#login-submit")]);
  for (const [name, path] of screens) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }" });
    const dir = `${out}/screenshots/${name}`;
    mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: `${dir}/${size.width}-light.png` });
    // Redmine has no dark theme; visualci-gallery 0.2.x needs both themes, so the same shot stands for dark too.
    copyFileSync(`${dir}/${size.width}-light.png`, `${dir}/${size.width}-dark.png`);
    console.log(`${name} ${size.width}`);
  }
  await context.close();
}
await browser.close();
