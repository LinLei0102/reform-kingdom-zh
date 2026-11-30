#!/usr/bin/env node
// 汉化层自检：确认替换只发生在该发生的地方，没有破坏代码与查表 key
import fs from "node:fs";
import path from "node:path";
const PORT = process.argv[2] || "8788";
const ROOT = process.cwd();
const fails = [], oks = [];
const ok = (m) => oks.push(m);
const bad = (m) => fails.push(m);

const base = "http://127.0.0.1:" + PORT;
const st = await (await fetch(base + "/_zh/status")).json();
ok("服务在线 jsPatch=" + st.jsPatch + " 界面 " + st.ui + " 数据 " + st.data + " 枚举 " + st.enums);

// 1. JS 补丁关闭时，chunk 必须与上游逐字节一致（防止误改代码）
if (!st.jsPatch) {
  const files = fs.readdirSync(path.join(ROOT, "site")).filter((f) => /[.]js$/.test(f)).slice(0, 12);
  let diff = 0;
  for (const f of files) {
    const buf = Buffer.from(await (await fetch(base + "/" + f)).arrayBuffer());
    const orig = fs.readFileSync(path.join(ROOT, "site", f));
    if (!buf.equals(orig)) { diff++; bad("chunk 被改写: " + f); }
  }
  if (!diff) ok("抽查 " + files.length + " 个 chunk，与上游完全一致");
}

// 2. 数据层：长文本被替换，且 name 类保持英文（name 只走 DOM 层）
const all = await (await fetch(base + "/json/all.json")).json();
const zhDesc = all.skill.filter((s) => /[\u4e00-\u9fa5]/.test(s.description || "")).length;
zhDesc > 0 ? ok("数据层 description 已汉化 " + zhDesc + " 条") : bad("数据层 description 未生效");
const zhName = all.equipment.filter((e) => /[\u4e00-\u9fa5]/.test(e.name || "")).length;
zhName === 0 ? ok("equipment.name 保持英文（避免与查表 key 冲突）") : bad("equipment.name 被改写成中文，存在查表风险: " + zhName);

// 3. 关键枚举：EquipmentTypeToSlot 依赖的 type 值必须原样
const types = [...new Set(all.equipment.map((e) => e.type))];
const need = ["Cloth Armor", "Metal Armor", "Helm", "Sword"];
const missing = need.filter((t) => !types.includes(t));
missing.length ? bad("equipment.type 枚举被破坏: " + missing.join(",")) : ok("equipment.type 枚举完整: " + types.length + " 种");

// 4. DOM 字典可加载
const dom = await (await fetch(base + "/_zh/dom.zh.json")).json();
Object.keys(dom).length > 0 ? ok("DOM 字典 " + Object.keys(dom).length + " 条可加载") : bad("DOM 字典为空");

// 5. 页面注入
const html = await (await fetch(base + "/game")).text();
html.includes("/_zh/layer.js") && html.includes('lang="zh-CN"') ? ok("页面已注入 layer + lang") : bad("页面注入缺失");

console.log(oks.map((m) => "  PASS " + m).join("\n"));
if (fails.length) { console.log(fails.map((m) => "  FAIL " + m).join("\n")); process.exitCode = 1; }
console.log(fails.length ? "\n自检失败 " + fails.length + " 项" : "\n自检全部通过");