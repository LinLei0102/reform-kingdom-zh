#!/usr/bin/env node
// re:Form Kingdom 静态资源全量提取器（零依赖，Node 18+）
// 用法: node extract.mjs <输出目录> [站点根URL]
import fs from "node:fs";
import path from "node:path";

const OUT = process.argv[2] || "./mirror";
const BASE = (process.argv[3] || "https://reformkingdom.felfhenor.com").replace(/\/+$/, "");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) extraction";
const log = [];
const seen = new Set();

async function fetchBuf(p) {
  const r = await fetch(BASE + p, { headers: { "user-agent": UA }, redirect: "follow" });
  const ct = (r.headers.get("content-type") || "").toLowerCase();
  const buf = Buffer.from(await r.arrayBuffer());
  return { status: r.status, ct, buf };
}

// SPA 对任意未知路径都回 index.html(200)，所以 html 内容一律视为不存在（入口页除外）
async function save(p, allowHtml) {
  if (seen.has(p)) return null;
  seen.add(p);
  let r;
  try { r = await fetchBuf(p); } catch (e) { log.push({ path: p, note: "error " + e.message }); return null; }
  const isHtml = r.ct.includes("text/html");
  if (r.status !== 200 || (isHtml && !allowHtml)) { log.push({ path: p, status: r.status, note: isHtml ? "spa-fallback" : "miss" }); return null; }
  const file = path.join(OUT, p.replace(/^\//, "").replace(/\?.*$/, ""));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, r.buf);
  log.push({ path: p, status: r.status, bytes: r.buf.length, ct: r.ct });
  const textual = /json|javascript|css|text/.test(r.ct) && !/image|font/.test(r.ct);
  return { text: textual ? r.buf.toString("utf8") : null };
}

const idx = await save("/index.html", true);
await save("/game", true);
await save("/version.json");
const html = (idx && idx.text) || "";
const linked = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u) && !u.startsWith("data:") && !u.startsWith("#")).map(u => "/" + u.replace(/^\.?\//, ""));

// 1) JS 闭包：从入口出发，反复收集 chunk-*.js 动态 import，直到不再出现新文件
const doneJs = new Set();
const js = new Map();
let queue = [...new Set([...linked.filter(u => u.endsWith(".js")), ...[...html.matchAll(/chunk-[\w-]+\.js/g)].map(m => "/" + m[0])])];
while (queue.length) {
  const batch = [...new Set(queue.splice(0, 12))].filter(p => !doneJs.has(p));
  await Promise.all(batch.map(async (p) => {
    doneJs.add(p);
    const got = await save(p);
    if (!got || !got.text) return;
    js.set(p, got.text);
    for (const m of got.text.matchAll(/chunk-[\w-]{6,}\.js/g)) if (!doneJs.has("/" + m[0])) queue.push("/" + m[0]);
    for (const m of got.text.matchAll(/[.][\/](chunk-[\w-]{6,}\.js)/g)) if (!doneJs.has("/" + m[1])) queue.push("/" + m[1]);
  }));
}

// 2) CSS + 字体
for (const p of [...new Set(linked.filter(u => u.endsWith(".css")))]) {
  const got = await save(p);
  if (!got || !got.text) continue;
  for (const m of got.text.matchAll(/url\(\s*["]?(\.\/)?(media\/[^)"]+)["]?\s*\)/g)) await save("/" + m[2]);
}

// 3) 站点图标 / manifest
const mf = await save("/favicon/site.webmanifest");
if (mf && mf.text) { try { for (const i of JSON.parse(mf.text).icons || []) await save("/" + i.src.replace(/^\.?\//, "")); } catch (e) {} }
for (const p of ["/favicon/apple-touch-icon.png","/favicon/favicon-96x96.png","/favicon/favicon.ico","/favicon/web-app-manifest-192x192.png","/favicon/web-app-manifest-512x512.png"]) await save(p);

// 4) 游戏数据 + 图集索引
const all = await save("/json/all.json");
const maps = await save("/json/all-maps.json");
const atlasIdx = await save("/art/spritesheets/all.json");
let atlases = [];
if (atlasIdx && atlasIdx.text) {
  try { atlases = Object.keys(JSON.parse(atlasIdx.text)); } catch (e) {}
  await Promise.all(atlases.map(a => save("/art/spritesheets/" + a + ".webp")));
}

// 5) 战斗背景：文件名来自数据里的 background 字段
const bgs = new Set();
const scanBg = (o, d) => {
  if (!o || typeof o !== "object" || d > 24) return;
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === "string" && (k === "background" || k === "nodeBackground")) bgs.add(v);
    else scanBg(v, d + 1);
  }
};
for (const t of [all, maps]) if (t && t.text) { try { scanBg(JSON.parse(t.text), 0); } catch (e) {} }
await Promise.all([...bgs].map(b => save("/art/nodebg/" + b + ".webp")));

// 6) UI 贴图 + 王国图标（图标名从代码里的 icon: 常量 + 常见导航键收集后逐个试探）
for (const p of ["/asset/splash-dark.png","/asset/splash-game.png","/asset/texture-bg.png","/asset/texture-button.png"]) await save(p);
const iconTokens = new Set(["improvements","kingdom","reclass","remembrance","colosseum","storage","armory","astralprojector","museum","bestiary","workers","workshop","commissions","edicts"]);
for (const t of js.values()) for (const m of t.matchAll(/icon:\s*`([a-z0-9-]{2,30})`/g)) iconTokens.add(m[1]);
await Promise.all([...iconTokens].map(t => save("/asset/kingdom/" + t + ".png")));

// 7) 报告
const ok = log.filter(l => l.bytes);
const byExt = {};
for (const f of ok) { const e = path.extname(f.path) || "(none)"; byExt[e] = byExt[e] || { n: 0, b: 0 }; byExt[e].n++; byExt[e].b += f.bytes; }
const report = { site: BASE, extractedAt: new Date().toISOString(), out: path.resolve(OUT), files: ok.length, bytes: ok.reduce((a, b) => a + b.bytes, 0), jsFiles: doneJs.size, atlases: atlases.length, backgrounds: bgs.size, byExt, missing: log.filter(l => !l.bytes) };
fs.writeFileSync(path.join(OUT, "extract-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ files: report.files, MB: +(report.bytes / 1048576).toFixed(2), jsFiles: report.jsFiles, atlases: report.atlases, backgrounds: report.backgrounds, byExt }, null, 2));