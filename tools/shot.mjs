import puppeteer from "puppeteer-core";

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const URL = "https://linlei0102.github.io/reform-kingdom-zh/";

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--enable-gpu", "--use-gl=angle", "--ignore-gpu-blocklist", "--window-size=1920,1080", "--no-sandbox"],
  defaultViewport: { width: 1920, height: 1080 },
});
const page = await browser.newPage();
page.on("console", (m) => { const t = m.text(); if (/LoadI18n|error|Error/i.test(t)) console.log("[console] " + t.slice(0, 120)); });
await page.goto(URL, { waitUntil: "networkidle2", timeout: 120000 });
// 等游戏加载完（loading 界面消失，出现菜单）
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 1500));
  const txt = await page.evaluate(() => document.body.innerText.slice(0, 400));
  if (/继续游戏|新游戏|Continue|New Game/.test(txt)) { console.log("游戏就绪，用时约 " + ((i + 1) * 1.5).toFixed(0) + " 秒"); console.log("界面文本:\n" + txt); break; }
}
await new Promise((r) => setTimeout(r, 2500));
await page.screenshot({ path: "shots/menu.png" });
console.log("已截图 shots/menu.png");
await browser.close();
