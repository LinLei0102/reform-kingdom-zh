#!/usr/bin/env node
// 从公开的 sourcemap 还原 re:Form Kingdom 的原始 TypeScript/HTML/SCSS 源码
// 用法: node pull-sources.mjs <site目录> <输出源码目录> [站点根URL]
import fs from "node:fs";
import path from "node:path";

const SITE = process.argv[2] || "./site";
const OUT = process.argv[3] || "./src";
const BASE = (process.argv[4] || "https://reformkingdom.felfhenor.com").replace(/\/+$/, "");

const jsFiles = fs.readdirSync(SITE).filter(f => f.endsWith(".js"));
const written = new Set();
const stats = { maps: 0, mapBytes: 0, files: 0, bytes: 0, skippedNodeModules: 0, failed: [] };

function relSource(s) {
  return s.replace(/\\/g, "/").replace(/^\.\.\//, "").replace(/^\.\//, "");
}

function writeSource(name, content) {
  const rel = relSource(name);
  if (rel.startsWith("node_modules/")) { stats.skippedNodeModules++; return; }
  const full = path.join(OUT, rel);
  if (written.has(rel)) return;
  written.add(rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  stats.files++; stats.bytes += content.length;
}

let i = 0;
async function worker() {
  while (i < jsFiles.length) {
    const f = jsFiles[i++];
    const url = BASE + "/" + f + ".map";
    let map;
    try {
      const r = await fetch(url);
      if (r.status !== 200) { stats.failed.push(f + " " + r.status); continue; }
      const t = await r.text();
      stats.mapBytes += t.length;
      map = JSON.parse(t);
    } catch (e) { stats.failed.push(f + " " + e.message); continue; }
    stats.maps++;
    fs.mkdirSync(path.join(OUT, "..", "maps"), { recursive: true });
    fs.writeFileSync(path.join(OUT, "..", "maps", f + ".map"), JSON.stringify(map));
    const srcs = map.sources || [], cont = map.sourcesContent || [];
    for (let k = 0; k < srcs.length; k++) if (cont[k] != null) writeSource(srcs[k], cont[k]);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
console.log(JSON.stringify(stats, null, 2));