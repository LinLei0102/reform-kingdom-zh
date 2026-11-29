#!/usr/bin/env node
// 等价于游戏内「Check Translation」：缺失 / 仍为英文 / 英文已变更
import fs from "node:fs";
import path from "node:path";

const EN = "modkit/my-translation/i18n";
const ZH = "mod/zh-CN/i18n";

// 按「条目名|字段名」解析，避免字段名里的点号与层级混淆
function leaves(file) {
  const out = new Map();
  if (!fs.existsSync(file)) return out;
  let entry = null, inEn = false;
  for (const ln of fs.readFileSync(file, "utf8").split("\n")) {
    if (!ln.trim() || /^\s*#/.test(ln)) continue;
    const top = ln.match(/^('([^']*)'|"([^"]*)"|([^\s#][^:]*)):\s*$/);
    if (top) {
      entry = top[1].replace(/^['"]|['"]$/g, "").trim();
      inEn = false;
      continue;
    }
    if (/^\s{2}_en:\s*$/.test(ln)) { inEn = true; continue; }
    if (inEn) continue;
    const f = ln.match(/^\s{2}([A-Za-z0-9_.]+):\s?(.*)$/);
    if (!f || !entry) continue;
    const v = f[2].replace(/^['"]|['"]$/g, "").trim();
    if (v) out.set(entry + "|" + f[1], v);
  }
  return out;
}

const problems = { missing: [], sameAsEnglish: [] };

function check(label, enPath, zhPath) {
  const en = leaves(enPath), zh = leaves(zhPath);
  for (const [k, v] of en) {
    const t = zh.get(k);
    if (t === undefined) problems.missing.push(label + " :: " + k);
    else if (t === v) problems.sameAsEnglish.push(label + " :: " + k + " = " + JSON.stringify(v.slice(0, 60)));
  }
  return { en: en.size, zh: zh.size };
}

// ui / nodes 用嵌套结构，单独处理
function nested(file) {
  const out = new Map(); const stack = [];
  if (!fs.existsSync(file)) return out;
  for (const ln of fs.readFileSync(file, "utf8").split("\n")) {
    if (!ln.trim() || /^\s*#/.test(ln)) continue;
    const m = ln.match(/^(\s*)([A-Za-z0-9_]+):\s?(.*)$/);
    if (!m) continue;
    const depth = Math.floor(m[1].length / 2);
    stack[depth] = m[2]; stack.length = depth + 1;
    const v = m[3].replace(/^['"]|['"]$/g, "");
    if (v) out.set(stack.join("."), v);
  }
  return out;
}

const enUi = nested(EN + "/ui.yml"), zhUi = nested(ZH + "/ui.yml");
for (const [k, v] of enUi) {
  const t = zhUi.get(k);
  if (t === undefined) problems.missing.push("ui :: " + k);
  else if (t === v) problems.sameAsEnglish.push("ui :: " + k + " = " + JSON.stringify(v.slice(0, 60)));
}
const enNodes = nested(EN + "/nodes.yml"), zhNodes = nested(ZH + "/nodes.yml");
for (const [k, v] of enNodes) {
  const t = zhNodes.get(k);
  if (t === undefined) problems.missing.push("nodes :: " + k);
  else if (t === v) problems.sameAsEnglish.push("nodes :: " + k);
}

let contentEn = 0;
for (const f of fs.readdirSync(EN + "/content")) {
  if (!f.endsWith(".yml")) continue;
  const r = check("content/" + f, path.join(EN, "content", f), path.join(ZH, "content", f));
  contentEn += r.en;
}

console.log("== Check Translation (等价检查) ==");
console.log("ui      条目 " + enUi.size);
console.log("nodes   条目 " + enNodes.size);
console.log("content 条目 " + contentEn);
console.log("");
console.log("缺失 (Missing):        " + problems.missing.length);
console.log("仍为英文 (Same as EN): " + problems.sameAsEnglish.length);
if (problems.missing.length) { console.log("\n-- 缺失 --"); problems.missing.slice(0, 30).forEach((x) => console.log("  " + x)); }
if (problems.sameAsEnglish.length) { console.log("\n-- 仍为英文 --"); problems.sameAsEnglish.slice(0, 60).forEach((x) => console.log("  " + x)); }