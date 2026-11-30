#!/usr/bin/env node
// 覆盖率报告：直接读 sync-report.json（分母来自全量候选，分子来自字典命中）
import fs from "node:fs";
const DICT = "zh/dict";
const rj = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } };
const sync = rj(DICT + "/sync-report.json", {});
const dataZh = rj(DICT + "/data.zh.json", {});
const dom = rj(DICT + "/dom.zh.json", {});
const pct = (a, b) => (b ? (a / b * 100).toFixed(1) : "100.0") + "%";

const d = sync.data || { total: 0, translated: 0, pending: 0, stale: 0 };
const domTotal = (sync.dom && sync.dom.total) || 0;
const domHit = (sync.dom && sync.dom.translated) || Object.keys(dom).length;
const skipN = rj(DICT + "/skip.names.json", []).length;
const skipU = rj(DICT + "/skip.ui.json", []).length;

const md = [];
md.push("# re:Form Kingdom 汉化覆盖率");
md.push("");
md.push("基线版本: " + ((sync.baseline && sync.baseline.version) || "未知"));
md.push("");
md.push("## 总览");
md.push("");
md.push("| 层 | 作用位置 | 候选 | 已译 | 覆盖率 |");
md.push("| --- | --- | --- | --- | --- |");
md.push("| 数据层 | json/all.json 长文本 | " + d.total + " | " + d.translated + " | " + pct(d.translated, d.total) + " |");
md.push("| DOM 层 | 页面所有显示文本 | " + domTotal + " | " + domHit + " | " + pct(domHit, domTotal) + " |");
md.push("");
md.push("归档不译（技术告警/内部键）：名字 " + skipN + " 条，界面 " + skipU + " 条");
md.push("");
md.push("## 数据层分项");
md.push("");
const kinds = {};
for (const k of Object.keys(dataZh)) { const kind = k.split("|")[0]; kinds[kind] = (kinds[kind] || 0) + 1; }
md.push("| kind | 已译 |");
md.push("| --- | --- |");
for (const [k, v] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) md.push("| " + k + " | " + v + " |");
md.push("");
if (d.stale) {
  md.push("## 原文漂移（需人工复核）");
  md.push("");
  for (const s of (sync.staleDetail || []).slice(0, 30)) md.push("- `" + s.key + "`：" + JSON.stringify(s.was) + " → " + JSON.stringify(s.now));
  md.push("");
}
fs.writeFileSync("zh/report.md", md.join("\n"));
console.log(md.slice(0, 14).join("\n"));
console.log("... 完整报告: zh/report.md");