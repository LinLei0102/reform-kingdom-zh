#!/usr/bin/env node
// 从官方 gamedata/*.yml 提取内容清单，找出 data.zh.json 缺失或过期的条目
import fs from "node:fs";
import path from "node:path";

const GD = "reform-kingdom-src/gamedata";
const DATA = JSON.parse(fs.readFileSync("zh/dict/data.zh.json", "utf8"));

function parseEntries(file) {
  const out = [];
  let cur = null;
  for (const ln of fs.readFileSync(file, "utf8").split("\n")) {
    const idm = ln.match(/^- id:\s*(.+)$/);
    if (idm) { if (cur && cur.id) out.push(cur); cur = { id: idm[1].trim() }; continue; }
    if (!cur) continue;
    const nm = ln.match(/^\s{2}name:\s*(.+)$/);
    if (nm) { cur.name = nm[1].replace(/^["\']|["\']$/g, "").trim(); continue; }
    const dm = ln.match(/^\s{2}description:\s*(.*)$/);
    if (dm) { cur.description = dm[1].replace(/^["\']|["\']$/g, "").trim(); continue; }
  }
  if (cur && cur.id) out.push(cur);
  return out;
}

const missing = [], stale = [], total = { count: 0 };
for (const type of fs.readdirSync(GD)) {
  const dir = path.join(GD, type);
  if (!fs.statSync(dir).isDirectory() || type === "i18n") continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".yml")) continue;
    for (const e of parseEntries(path.join(dir, f))) {
      if (!e.description) continue;
      total.count++;
      const key = type + "|" + e.id + "|description";
      const hit = DATA[key];
      if (!hit) missing.push({ type, id: e.id, name: e.name, en: e.description });
      else if (hit.s !== e.description) stale.push({ type, id: e.id, name: e.name, en: e.description, old: hit.s });
    }
  }
}
console.log("官方 description 总数: " + total.count);
console.log("缺失: " + missing.length + " | 英文已变更: " + stale.length);
fs.writeFileSync(".cache/missing-desc.json", JSON.stringify({ missing, stale }, null, 1));
console.log("\n缺失样例:");
missing.slice(0, 12).forEach((m) => console.log("  " + m.type + " | " + m.name + " | " + m.en.slice(0, 70)));
console.log("\n变更样例:");
stale.slice(0, 8).forEach((m) => console.log("  " + m.type + " | " + m.name));