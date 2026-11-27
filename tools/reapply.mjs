#!/usr/bin/env node
// 游戏更新后重新把翻译注入点补回 bundle（chunk 文件名会变）
import fs from "node:fs";
import path from "node:path";

const SITE = process.argv[2] || "site";
const files = fs.readdirSync(SITE).filter(f => f.endsWith(".js"));
const report = [];

const read = (f) => fs.readFileSync(path.join(SITE, f), "utf8");
const write = (f, c) => fs.writeFileSync(path.join(SITE, f), c);

function patch(label, pick, oldS, newS) {
  let hit = 0, exist = 0;
  for (const f of files) {
    let c = read(f);
    if (!pick(c)) continue;
    if (c.includes(newS)) { exist++; continue; }
    if (!c.includes(oldS)) continue;
    write(f, c.split(oldS).join(newS));   // 全部替换，覆盖多副本
    hit++;
  }
  if (hit) report.push([label, hit + " 个文件", "已注入"]);
  else if (exist) report.push([label, exist + " 个文件", "已存在"]);
  else report.push([label, "-", "未找到目标文件"]);
}
// 1) 地图节点标签 yn()：text: a.join -> a.map(翻译)
patch("yn-地图标签",
  (c) => c.includes("Full Game") && c.includes("ExploreRandom") && (c.includes("kind:t,text:a.join") || c.includes("kind:t,text:a.map(x=>(window.__zhT")),
  "return{kind:t,text:a.join(`\n`),difficulty:Ve(e)}",
  "return{kind:t,text:a.map(x=>(window.__zhT||(y=>y))(x)).join(`\n`),difficulty:Ve(e)}");

// 2) 战斗遭遇标签 Lt()
patch("Lt-遭遇标签",
  (c) => c.includes("e.locationName} (${e.fightIndex+1}"),
  "return t&&e.fightIndex!==void 0?`${e.locationName} (${e.fightIndex+1}/${t})`:e.locationName",
  "return t&&e.fightIndex!==void 0?(window.__zhT||(x=>x))(`${e.locationName} (${e.fightIndex+1}/${t})`):(window.__zhT||(x=>x))(e.locationName)");

// 3) 漂浮物品文字 createFloatingText
patch("漂浮文字",
  (c) => c.includes("createFloatingText(e,t,o){"),
  "createFloatingText(e,t,o){if(!this.map||!this.floatingTextContainer)return;",
  "createFloatingText(e,t,o){if(window.__zhT&&e&&typeof e===\"object\"){e=Object.assign({},e);if(typeof e.name===\"string\")e.name=window.__zhT(e.name);if(typeof e.label===\"string\")e.label=window.__zhT(e.label)}if(!this.map||!this.floatingTextContainer)return;");

// 4) 主 bundle 的 rank 标签 ze$4
patch("ze-rank标签",
  (c) => /maxRank<=1\)return/.test(c),
  "{name:`${n.name} (${o}/${i(e.maxRank)})`}",
  "{name:(window.__zhT||(x=>x))(`${n.name} (${o}/${i(e.maxRank)})`)}");

// 5) Angular locale 日期格式（MMM d, y → y年M月d日）
patch("日期格式",
  (c) => c.includes("`MMM d, y`") || c.includes("`y年M月d日`"),
  "[`M/d/yy`,`MMM d, y`,`MMMM d, y`,`EEEE, MMMM d, y`]",
  "[`y/M/d`,`y年M月d日`,`y年M月d日`,`y年M月d日 EEEE`]");

for (const [a, b, c] of report) console.log(a.padEnd(16) + b.padEnd(26) + c);
const ok = report.filter(r => r[2] === "已注入" || r[2] === "已存在").length;
console.log("\n成功 " + ok + "/" + report.length);