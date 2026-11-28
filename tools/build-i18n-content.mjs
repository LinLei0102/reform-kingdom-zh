#!/usr/bin/env node
// 把 mod 的 content/*.yml 与 nodes.yml 合成 i18n JSON 的 content / nodes 段
import fs from "node:fs";
import path from "node:path";

const MOD = "mod/zh-CN/i18n";

function parseContent(file) {
  const out = {};
  const lines = fs.readFileSync(file, "utf8").split("\n");
  let cur = null, inEn = false;
  for (const ln of lines) {
    const top = ln.match(/^([^\s#][^:]*):\s*$/);
    if (top) { cur = top[1].trim(); out[cur] = {}; inEn = false; continue; }
    if (/^\s+_en:\s*$/.test(ln)) { inEn = true; continue; }
    if (inEn) continue;
    const f = ln.match(/^\s{2}(name|description):\s?(.*)$/);
    if (f && cur) {
      const v = f[2].replace(/^["\']|["\']$/g, "").trim();
      if (v) out[cur][f[1]] = v;
    }
  }
  return out;
}

const content = {};
for (const f of fs.readdirSync(path.join(MOD, "content"))) {
  if (!f.endsWith(".yml")) continue;
  const type = f.replace(".yml", "");
  const parsed = parseContent(path.join(MOD, "content", f));
  if (Object.keys(parsed).length) content[type] = parsed;
}

const nodes = {};
for (const ln of fs.readFileSync(path.join(MOD, "nodes.yml"), "utf8").split("\n")) {
  const m = ln.match(/^([^:#\s][^:]*):\s?(.*)$/);
  if (!m) continue;
  const v = m[2].replace(/^["\']|["\']$/g, "").trim();
  if (v) nodes[m[1].trim()] = v;
}

fs.writeFileSync(".cache/i18n-content.json", JSON.stringify({ content, nodes }, null, 1));
const cCount = Object.values(content).reduce((s, t) => s + Object.keys(t).length, 0);
console.log("content 类型: " + Object.keys(content).length + " | 条目: " + cCount);
console.log("nodes: " + Object.keys(nodes).length);
console.log("示例 tradeskill:", JSON.stringify(content.tradeskill || {}).slice(0, 200));