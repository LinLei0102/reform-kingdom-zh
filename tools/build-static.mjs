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
// all.json 顶层是分类名（job/skill/monster…），元素带 id；key 格式为 「分类|id|字段」
let patchedFields = 0;
const pAll = path.join(DIST, "json", "all.json");
if (fs.existsSync(pAll)) {
  const json = JSON.parse(fs.readFileSync(pAll, "utf8"));
  for (const [kind, arr] of Object.entries(json)) {
    if (!Array.isArray(arr)) continue;
    for (const obj of arr) {
      if (!obj || typeof obj !== "object" || !obj.id) continue;
      for (const [field, val] of Object.entries(obj)) {
        if (typeof val !== "string") continue;
        const hit = dataZh[kind + "|" + obj.id + "|" + field];
        if (hit && hit.s === val) { obj[field] = hit.t; patchedFields++; }
      }
    }
  }
  fs.writeFileSync(pAll, JSON.stringify(json));
}
// 5b. CSS 里的绝对路径 /asset/... 在子路径部署会 404，改为相对
let cssFixed = 0;
for (const f of fs.readdirSync(DIST).filter((x) => x.endsWith(".css"))) {
  const p = path.join(DIST, f);
  let c = fs.readFileSync(p, "utf8");
  const before = c;
  c = c.replace(/url\(\/(asset|audio|art|media|fonts|favicon)\//g, "url(./$1/");
  if (c !== before) { fs.writeFileSync(p, c); cssFixed++; }
}

// 5b2. HTML 内联样式里的绝对路径
for (const f of fs.readdirSync(DIST).filter((x) => x.endsWith(".html"))) {
  const p = path.join(DIST, f);
  let c = fs.readFileSync(p, "utf8");
  const before = c;
  c = c.replace(/url\(\/(asset|audio|art|media|fonts|favicon|mapdata)\//g, "url(./$1/");
  if (c !== before) { fs.writeFileSync(p, c); cssFixed++; }
}

// 5c. JS/CSS 里其它以 / 开头的静态资源引用
for (const f of fs.readdirSync(DIST).filter((x) => /\.(js|css)$/.test(x))) {
  const p = path.join(DIST, f);
  let c = fs.readFileSync(p, "utf8");
  const before = c;
  c = c.replace(/(["'`(])\/(asset|audio|art|media|mapdata|summary|setup)\//g, "$1./$2/");
  if (c !== before) { fs.writeFileSync(p, c); cssFixed++; }
}

// 6. 写部署说明
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");
const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(p); } };
walk(DIST);
const bytes = files.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log("dist 生成完成: " + files.length + " 个文件, " + (bytes / 1048576).toFixed(1) + " MB");
console.log("数据层补丁: " + patchedFields + " 个字段");
console.log("资源路径相对化: " + cssFixed + " 个文件");