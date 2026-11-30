import puppeteer from "puppeteer-core";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const URL = "https://linlei0102.github.io/reform-kingdom-zh/";
const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ["--enable-gpu", "--use-gl=angle", "--ignore-gpu-blocklist", "--no-sandbox", "--mute-audio", "--window-size=1920,1080"],
  defaultViewport: { width: 1920, height: 1080 },
});
const page = await browser.newPage();
await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 60000 });
console.log("DOM 就绪");
for (const sec of [45, 90, 150, 220]) {
  const wait = sec - (sec === 45 ? 0 : 0);
  await new Promise((r) => setTimeout(r, sec === 45 ? 45000 : 0));
  break;
}
const marks = [45000, 90000, 150000, 220000];
let last = 0;
for (let i = 0; i < marks.length; i++) {
  await new Promise((r) => setTimeout(r, marks[i] - last));
  last = marks[i];
  const info = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    const txt = document.body.innerText.replace(/\s+/g, " ").trim();
    return { hasCanvas: !!c, cw: c ? c.width : 0, ch: c ? c.height : 0, text: txt.slice(0, 120), nodes: document.querySelectorAll("*").length };
  });
  console.log("[" + (marks[i] / 1000) + "s] canvas=" + info.cw + "x" + info.ch + " nodes=" + info.nodes + " text=" + JSON.stringify(info.text));
  await page.screenshot({ path: "shots/s" + (i + 1) + ".png" });
}
await browser.close();
console.log("完成");
