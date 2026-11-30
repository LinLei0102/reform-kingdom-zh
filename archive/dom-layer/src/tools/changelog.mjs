#!/usr/bin/env node
// 用 zh/dict/changelog.zh.json 把 CHANGELOG.en.md 生成为中文版 CHANGELOG.md
import fs from "node:fs";
import path from "node:path";

const SITE = process.argv[2] || "site";
const DICT = process.argv[3] || "zh/dict/changelog.zh.json";
const map = JSON.parse(fs.readFileSync(DICT, "utf8"));

function build(srcRel, outRel) {
  const src = path.join(SITE, srcRel);
  if (!fs.existsSync(src)) { console.log("跳过（无原文）: " + srcRel); return null; }
  const lines = fs.readFileSync(src, "utf8").split("\n");
  let hit = 0, miss = 0;
  const out = lines.map((ln) => {
    const t = ln.trim();
    if (!t || /^#+ \d+\.\d+\.\d+/.test(t)) return ln;
    if (map[t] !== undefined) { hit++; return ln.replace(t, map[t]); }
    if (/^(### |\* )/.test(t)) { miss++; }
    return ln;
  });
  fs.writeFileSync(path.join(SITE, outRel), out.join("\n"));
  return { hit, miss };
}

const a = build("CHANGELOG.en.md", "CHANGELOG.md");
const b = build("CHANGELOG-current.en.md", "CHANGELOG-current.md");
if (a) console.log("CHANGELOG: 已译 " + a.hit + " 条, 未译 " + a.miss + " 条");
if (b) console.log("CHANGELOG-current: 已译 " + b.hit + " 条, 未译 " + b.miss + " 条");