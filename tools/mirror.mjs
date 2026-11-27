#!/usr/bin/env node
// 全量镜像上游静态资源到 site/，跟随 js 的 import 与代码中的资源路径
import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] || "https://reformkingdom.felfhenor.com").replace(/\/+$/, "");
const SITE = process.argv[3] || "site";
const CONC = 8;

const queue = new Set();
const done = new Set();
const failed = [];
let bytes = 0;

const EXT = /\.(js|mjs|json|html|css|png|webp|jpg|jpeg|gif|ogg|mp3|wav|woff2?|ttf|otf|svg|ico|webmanifest|fnt|xml|atlas)$/i;
const REF = /["'`]((?:\.\/)?[\w\-./@%+]+?\.(?:js|mjs|json|html|css|png|webp|jpg|jpeg|gif|ogg|mp3|wav|woff2?|ttf|otf|svg|ico|webmanifest|fnt|xml|atlas))["'`]/g;

function add(p) {
  if (!p) return;
  let rel = p.replace(/^\.\//, "").replace(/^\//, "");
  if (!EXT.test(rel)) return;
  if (rel.startsWith("http")) return;
  if (queue.has(rel) || done.has(rel)) return;
  queue.add(rel);
}

// 种子：index.html + 现有镜像清单（保证资源全覆盖）
add("index.html");
if (fs.existsSync(SITE)) {
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else add(path.relative(SITE, full).replace(/\\/g, "/"));
    }
  };
  walk(SITE);
}

async function fetchOne(rel) {
  const url = BASE + "/" + rel;
  const r = await fetch(url);
  if (r.status !== 200) { failed.push(rel + " " + r.status); return; }
  const buf = Buffer.from(await r.arrayBuffer());
  const full = path.join(SITE, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, buf);
  bytes += buf.length;
  if (/\.(js|mjs|html|css|json)$/i.test(rel) && buf.length < 8e6) {
    const txt = buf.toString("utf8");
    let m;
    REF.lastIndex = 0;
    while ((m = REF.exec(txt))) add(m[1]);
  }
}

async function worker() {
  while (true) {
    const rel = queue.values().next().value;
    if (!rel) return;
    queue.delete(rel);
    if (done.has(rel)) continue;
    try { await fetchOne(rel); } catch (e) { failed.push(rel + " " + e.message); }
    done.add(rel);
  }
}

await Promise.all(Array.from({ length: CONC }, worker));
console.log("已同步 " + done.size + " 个文件, " + (bytes / 1048576).toFixed(1) + " MB, 失败 " + failed.length);
if (failed.length) console.log("失败样例: " + failed.slice(0, 10).join(" | "));