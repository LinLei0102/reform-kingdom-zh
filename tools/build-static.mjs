#!/usr/bin/env node
// 生成可部署的静态站（纯 i18n 语言包驱动，无运行时覆盖层）
import fs from "node:fs";
import path from "node:path";

const SRC = "site";
const DIST = "dist";
const DATA = "zh/dict/data.zh.json";

if (!fs.existsSync(SRC)) {
  console.error("缺少 site/，先运行 node tools/mirror.mjs");
  process.exit(1);
}

// 0. 语言包（en.json 为中文默认，zh-CN.json 备用）
if (!fs.existsSync("site/json/i18n/en.json") || process.argv.includes("--lang")) {
  const { execSync } = await import("node:child_process");
  execSync("node tools/build-lang.mjs .cache/en.json", { stdio: "inherit" });
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 1. 复制静态资源
fs.cpSync(SRC, DIST, { recursive: true });

// 2. index.html：base href 相对化（子路径部署）
const idxPath = path.join(DIST, "index.html");
let html = fs.readFileSync(idxPath, "utf8");
html = html.replace(/<base href="[^"]*">/, '<base href="./">');
fs.writeFileSync(idxPath, html);
// 路由是 hash 模式，404 fallback 仅作保险
fs.copyFileSync(idxPath, path.join(DIST, "404.html"));

// 3. 数据层预补丁：把译文写进 json 的 description 等字段
let patchedFields = 0;
const dataZh = JSON.parse(fs.readFileSync(DATA, "utf8"));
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

// 4. CSS / JS / 内联样式里的绝对路径改相对，避免子路径部署 404
let relFiles = 0;
const rel = (file) => {
  let c = fs.readFileSync(file, "utf8");
  const o = c;
  c = c.replace(/url\(\/asset\//g, "url(./asset/")
       .replace(/url\("\/asset\//g, 'url("./asset/')
       .replace(/(["'])\/asset\//g, "$1./asset/")
       .replace(/(["'])\/art\//g, "$1./art/")
       .replace(/(["'])\/json\//g, "$1./json/")
       .replace(/(["'])\/mapdata\//g, "$1./mapdata/");
  if (c !== o) { fs.writeFileSync(file, c); relFiles++; }
};
for (const f of fs.readdirSync(DIST)) {
  const p = path.join(DIST, f);
  if (/.(css|js)$/.test(f)) rel(p);
  else if (/\.html$/.test(f)) rel(p);
}

// 5. .nojekyll（GitHub Pages 不忽略下划线目录）
fs.writeFileSync(path.join(DIST, ".nojekyll"), "");

const count = (dir) => {
  let n = 0, bytes = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const r = count(p); n += r.n; bytes += r.bytes; }
    else { n++; bytes += fs.statSync(p).size; }
  }
  return { n, bytes };
};
const tot = count(DIST);
console.log("dist 生成完成: " + tot.n + " 个文件, " + (tot.bytes / 1048576).toFixed(1) + " MB");
console.log("数据层补丁: " + patchedFields + " 个字段");
console.log("资源路径相对化: " + relFiles + " 个文件");
