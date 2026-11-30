#!/usr/bin/env node
// 给主 bundle 的 rank 标签套上 __zhT（函数名/变量名随构建变化，用切片定位）
import fs from "node:fs";
const SITE = process.argv[2] || "site";
const BT = String.fromCharCode(96);
const END = "maxRank)})" + BT + "}";
const HEAD = "{name:" + BT;
let ok = null;
for (const f of fs.readdirSync(SITE).filter(x => x.endsWith(".js"))) {
  const p = SITE + "/" + f;
  let c = fs.readFileSync(p, "utf8");
  if (!c.includes(END) || c.includes("__zhT||(x=>x))(" + BT)) continue;
  const i = c.indexOf(END);
  const j = c.lastIndexOf(HEAD, i);
  if (j < 0 || i <= j) continue;
  const out = c.slice(0, j) + "{name:(window.__zhT||(x=>x))(" + BT
    + c.slice(j + HEAD.length, i + END.length - 2) + BT + ")}"
    + c.slice(i + END.length);
  fs.writeFileSync(p, out);
  ok = f;
  break;
}
console.log(ok ? "rank标签 已注入: " + ok : "rank标签 未找到目标");