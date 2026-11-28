#!/usr/bin/env node
// 从 mod/zh-CN/i18n/content/*.yml 的 _en 快照里找出未翻译的 description
import fs from "node:fs";
import path from "node:path";

const DIR = "mod/zh-CN/i18n/content";
const ALL = JSON.parse(fs.readFileSync("site/json/all.json", "utf8"));
const nameToId = Object.create(null);
for (const [kind, arr] of Object.entries(ALL)) {
  if (!Array.isArray(arr)) continue;
  for (const o of arr) if (o && o.id && o.name) nameToId[o.name] = { id: o.id, kind };
}

const missing = [];
for (const file of fs.readdirSync(DIR)) {
  if (!file.endsWith(".yml")) continue;
  const lines = fs.readFileSync(path.join(DIR, file), "utf8").split("\n");
  let cur = null, inEn = false, enDesc = null, zhDesc = null;
  const flush = () => {
    if (!cur) return;
    const en = enDesc, zh = zhDesc;
    if (en && zh && en === zh) missing.push({ file, name: cur, en });
    enDesc = null; zhDesc = null;
  };
  for (const ln of lines) {
    const top = ln.match(/^([^\s#][^:]*):\s*$/);
    if (top) { flush(); cur = top[1].trim(); inEn = false; continue; }
    if (/^\s+_en:\s*$/.test(ln)) { inEn = true; continue; }
    const d = ln.match(/^\s+description:\s?(.*)$/);
    if (d) {
      const v = d[1].replace(/^["\']|["\']$/g, "");
      if (inEn) enDesc = v; else zhDesc = v;
    }
  }
  flush();
}
console.log("未翻译 description: " + missing.length);
const byFile = {};
for (const m of missing) byFile[m.file] = (byFile[m.file] || 0) + 1;
console.log("分布: " + Object.entries(byFile).map(([f, c]) => f.replace(".yml", "") + ":" + c).join(" | "));
fs.writeFileSync(".cache/missing-desc2.json", JSON.stringify(missing, null, 1));
missing.slice(0, 20).forEach((m) => console.log("  " + m.file.replace(".yml", "") + " | " + m.name + " | " + m.en.slice(0, 70)));