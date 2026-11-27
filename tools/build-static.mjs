#!/usr/bin/env node
// 生成纯静态发布版：dist/ 可直接托管（GitHub Pages / Cloudflare Pages / Netlify）
import fs from "node:fs";
import path from "node:path";

const SRC = "site";
const DIST = "dist";
const DICT = "zh/dict/dom.zh.json";
const DATA = "zh/dict/data.zh.json";

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 1. 复制静态资源
fs.cpSync(SRC, DIST, { recursive: true });

// 2. 字典供浏览器 fetch
fs.copyFileSync(DICT, path.join(DIST, "zh-dict.json"));

// 3. 改写 layer：字典路径相对化，未命中改为本地收集
let layer = fs.readFileSync("zh/layer.js", "utf8");
layer = layer.replace('var DICT_URL = "/_zh/dom.zh.json";', 'var DICT_URL = "./zh-dict.json";');
layer = layer.replace(
  'fetch("/_zh/miss", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(batch) });',
  'try { var k = "_zh_miss"; var old = JSON.parse(localStorage.getItem(k) || "{}"); batch.forEach(function (x) { old[x] = 1; }); localStorage.setItem(k, JSON.stringify(old)); } catch (e) {}');
fs.writeFileSync(path.join(DIST, "zh-layer.js"), layer);

// 4. index.html 注入 layer（放在 head 末尾，先于 app 启动）
const idxPath = path.join(DIST, "index.html");
let html = fs.readFileSync(idxPath, "utf8");
if (!html.includes("zh-layer.js")) {
  html = html.replace("</head>", '  <script src="./zh-layer.js"></script>\n</head>');
}
// base href 改为相对路径，使子路径部署（GitHub Pages 项目页）也能正确加载资源
html = html.replace(/<base href="[^"]*">/, '<base href="./">');
fs.writeFileSync(idxPath, html);
// 路由是 hash 模式，404 fallback 仅作保险
fs.copyFileSync(idxPath, path.join(DIST, "404.html"));

// 5. 预打补丁：把数据层译文写进 json（静态托管没有服务端 patch）
const dataZh = JSON.parse(fs.readFileSync(DATA, "utf8"));
const apply = (obj, kind) => {
  if (Array.isArray(obj)) return obj.forEach((x) => apply(x, kind));
  if (!obj || typeof obj !== "object") return;
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object") { apply(v, kind); continue; }
    if (typeof v !== "string") continue;
    const key = kind + "|" + (obj.id || "") + "|" + k;
    const hit = dataZh[key];
    if (hit && hit.s === v) obj[k] = hit.t;
  }
};
let patched = 0;
for (const file of ["all.json", "all-maps.json"]) {
  const p = path.join(DIST, "json", file);
  if (!fs.existsSync(p)) continue;
  const json = JSON.parse(fs.readFileSync(p, "utf8"));
  const before = JSON.stringify(json).length;
  apply(json, file.replace(".json", ""));
  fs.writeFileSync(p, JSON.stringify(json));
  patched++;
}

// 6. 写部署说明
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");
const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
walk(DIST);
const bytes = files.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log("dist 生成完成: " + files.length + " 个文件, " + (bytes / 1048576).toFixed(1) + " MB");
console.log("json 已打补丁: " + patched + " 个文件");