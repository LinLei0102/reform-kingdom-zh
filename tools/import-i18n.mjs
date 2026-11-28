#!/usr/bin/env node
// 把官方 i18n 模组的译文回灌到静态版字典（英文 → 中文）
import fs from "node:fs";

const EN_UI = "reform-kingdom-src/gamedata/i18n/en/ui.yml";
const ZH_UI = "mod/zh-CN/i18n/ui.yml";
const DICT = "zh/dict/dom.zh.json";

function leaves(file) {
  const out = [];
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const stack = [];
  for (const ln of lines) {
    if (!ln.trim() || /^\s*#/.test(ln)) continue;
    const m = ln.match(/^(\s*)([A-Za-z0-9_]+):\s?(.*)$/);
    if (!m) continue;
    const [, ind, key, raw] = m;
    const depth = Math.floor(ind.length / 2);
    stack[depth] = key;
    stack.length = depth + 1;
    const val = raw.replace(/^["\']|["\']$/g, "");
    if (!val) continue;
    out.push({ path: stack.join("."), val });
  }
  return out;
}

const en = leaves(EN_UI);
const zh = leaves(ZH_UI);
const zhMap = new Map(zh.map((x) => [x.path, x.val]));
const dict = JSON.parse(fs.readFileSync(DICT, "utf8"));
let added = 0, updated = 0, same = 0;
for (const e of en) {
  const t = zhMap.get(e.path);
  if (!t || t === e.val) { same++; continue; }
  if (dict[e.val] === undefined) { dict[e.val] = t; added++; }
  else if (dict[e.val] !== t) { dict[e.val] = t; updated++; }
}
fs.writeFileSync(DICT, JSON.stringify(dict, null, 1));
console.log("官方 ui.yml 叶子: " + en.length + " | 有译文: " + (en.length - same));
console.log("字典新增: " + added + " | 覆盖: " + updated + " | 无译文: " + same);
console.log("字典总量: " + Object.keys(dict).length);