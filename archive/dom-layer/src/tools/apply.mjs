#!/usr/bin/env node
// 把 zh/inbox/*.tsv 里的译文合并进字典（翻译批次入口）
// TSV 格式: <source>	<target>   或   <kind|id|field>	<target>
// 用法: node tools/apply.mjs [--dry]
import fs from "node:fs";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const DICT = "zh/dict";
const INBOX = path.join(DICT, "inbox");
const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } };
const put = (p, o) => { if (!DRY) fs.writeFileSync(p, JSON.stringify(o, null, 1)); };

const uiZh = readJson(path.join(DICT, "ui.zh.json"), {});
const dataZh = readJson(path.join(DICT, "data.zh.json"), {});
const pendingUi = readJson(path.join(DICT, "pending.ui.json"), {});
const pendingData = readJson(path.join(DICT, "pending.data.json"), {});

if (!fs.existsSync(INBOX)) { console.log("没有 " + INBOX + " 目录，先建一个并放入 .tsv"); process.exit(0); }
const files = fs.readdirSync(INBOX).filter((f) => /[.]tsv$/.test(f));
const stat = { ui: 0, data: 0, bad: [], dup: 0, unknown: [] };

for (const f of files) {
  const lines = fs.readFileSync(path.join(INBOX, f), "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (!line.trim() || line.startsWith("#")) return;
    const parts = line.split("\t");
    if (parts.length < 2) { stat.bad.push(f + ":" + (idx + 1) + " 列数不足"); return; }
    const key = parts[0].trim();
    const target = parts.slice(1).join("\t").trim();
    if (!key || !target) return;
    if (pendingData[key]) { dataZh[key] = { s: pendingData[key], t: target }; stat.data++; return; }
    if (pendingUi[key] !== undefined) { uiZh[key] = target; stat.ui++; return; }
    if (uiZh[key] !== undefined) { uiZh[key] = target; stat.dup++; return; }
    stat.unknown.push(f + ":" + (idx + 1) + " " + JSON.stringify(key.slice(0, 60)));
  });
}

put(path.join(DICT, "ui.zh.json"), uiZh);
put(path.join(DICT, "data.zh.json"), dataZh);
console.log(JSON.stringify({ mode: DRY ? "dry-run" : "apply", ui: stat.ui, data: stat.data, overwritten: stat.dup, unknown: stat.unknown.length, bad: stat.bad.length }, null, 1));
for (const u of stat.unknown.slice(0, 10)) console.log("  未知键 " + u);
for (const b of stat.bad.slice(0, 10)) console.log("  坏行 " + b);