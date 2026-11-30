import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({
  executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  headless: true, args: ["--no-sandbox"], defaultViewport: { width: 1280, height: 720 },
});
const page = await browser.newPage();
await page.goto("file:///D:/自制产物/ReForm Kingdom 汉化/shots/cover.html", { waitUntil: "load" });
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: "shots/cover-1280.png" });
await page.setViewport({ width: 1920, height: 1080 });
await new Promise(r => setTimeout(r, 800));
await page.screenshot({ path: "shots/cover-1920.png" });
await browser.close();
console.log("封面已生成");
