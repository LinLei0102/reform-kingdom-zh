#!/usr/bin/env node
// 把现有词典转换成官方 i18n mod（reform-modkit 的 my-translation 格式）
import fs from "node:fs";
import path from "node:path";

const MODKIT = process.argv[2] || "modkit/my-translation";
const OUT = process.argv[3] || "mod/zh-CN";
const DICT = JSON.parse(fs.readFileSync("zh/dict/dom.zh.json", "utf8"));
const DATA = JSON.parse(fs.readFileSync("zh/dict/data.zh.json", "utf8"));
const ALL = JSON.parse(fs.readFileSync("site/json/all.json", "utf8"));
const I18N = fs.existsSync("zh/dict/i18n.zh.json") ? JSON.parse(fs.readFileSync("zh/dict/i18n.zh.json", "utf8")) : {};

const D = Object.assign(Object.create(null), DICT);
// 加载 layer.js 的规则引擎，使其能处理 {{ }} 插值模板
const layerSrc = fs.readFileSync(fs.existsSync("zh/layer.js") ? "zh/layer.js" : "archive/dom-layer/src/runtime/layer.js", "utf8");
const seg = layerSrc.slice(layerSrc.indexOf("var MON ="), layerSrc.indexOf("function translate"));
let RULES = [];
function engine(v, dep) {
  dep = dep || 0;
  if (!v) return null;
  const k = v.replace(/\s+/g, " ").trim();
  if (!k || k.length < 2) return null;
  if (D[k] !== undefined) return D[k];
  if (dep < 3) {
    for (const r of RULES) {
      const mm = k.match(r.re);
      if (!mm) continue;
      const o = typeof r.to === "function" ? r.to.apply(null, mm) : k.replace(r.re, r.to);
      if (typeof o === "string" && o && o !== k) return o;
    }
  }
  return null;
}
globalThis.translate = engine;
globalThis.dict = D;
try { RULES = new Function("return (function(){ " + seg + " return RULES; })()")(); } catch (e) { RULES = []; }
function tr(s) {
  if (typeof s !== "string" || !s) return s;
  if (I18N[s] !== undefined) return I18N[s];
  const hit = engine(s);
  return hit || s;
}
function yq(s) {
  if (typeof s !== "string") return String(s);
  if (/^[\s>|*&!%@`{}\[\]#,]|[:#]\s|\s#|\s$/.test(s) || s.includes("\n")) {
    return JSON.stringify(s);
  }
  return s;
}

let stat = { ui: 0, uiHit: 0, nodes: 0, nodesHit: 0, content: 0, nameHit: 0, descHit: 0 };

// 1. ui.yml：两空格缩进的 key: value
const uiLines = fs.readFileSync(path.join(MODKIT, "i18n/ui.yml"), "utf8").split("\n");
let uiInEn = false;
const uiOut = uiLines.map((ln) => {
  // 顶层 _en: 段是英文原文快照，必须原样保留——游戏用它判断「哪些键需要翻译」
  if (/^_en:\s*$/.test(ln)) { uiInEn = true; return ln; }
  if (/^\S/.test(ln)) uiInEn = false;
  // _en 快照里的 museum.unmetTrader 同样丢弃：主段已不输出该键，
  // 留着会被 Check Translation 扫到并报占位符不一致。
  if (/^\s+museum\.unmetTrader:/.test(ln)) return null;
  if (uiInEn) return ln;
  const m = ln.match(/^(\s+)([A-Za-z0-9_.\- ]+):\s?(.*)$/);
  if (!m) return ln;
  const [, ind, key, rawVal] = m;
  // museum.unmetTrader：模板(`an unmet {{ category }} trader`) 与运行时英文(`an unmet trader`) 占位符不一致，
  // 任何一侧翻译都会触发占位符校验 error 而导致整包失效，故该条不输出、回退游戏英文。
  if (key === "unmetTrader") return null;
  const val = rawVal.replace(/^["']|["']$/g, "");
  if (!val) return ln;
  stat.ui++;
  const t = tr(val);
  if (t !== val) stat.uiHit++;
  return ind + key + ": " + yq(t);
});
fs.mkdirSync(path.join(OUT, "i18n/content"), { recursive: true });
fs.writeFileSync(path.join(OUT, "i18n/ui.yml"), uiOut.filter((l) => l !== null).join("\n"));

// 2. nodes.yml：平坦 key: value
const nodeLines = fs.readFileSync(path.join(MODKIT, "i18n/nodes.yml"), "utf8").split("\n");
const nodeOut = nodeLines.map((ln) => {
  const m = ln.match(/^([^:#\s][^:]*):\s?(.*)$/);
  if (!m) return ln;
  const [, key, val] = m;
  if (!val) return ln;
  stat.nodes++;
  const t = tr(val);
  if (t !== val) stat.nodesHit++;
  return key + ": " + yq(t);
});
fs.writeFileSync(path.join(OUT, "i18n/nodes.yml"), nodeOut.join("\n"));

// 3. content/<type>.yml
// 建立 英文名 -> id 映射（用于查 data.zh.json 的 description）
const nameToId = Object.create(null);
const idToKind = Object.create(null);
for (const [kind, arr] of Object.entries(ALL)) {
  if (!Array.isArray(arr)) continue;
  for (const o of arr) {
    if (!o || typeof o !== "object" || !o.id || !o.name) continue;
    nameToId[o.name] = { id: o.id, kind };
    idToKind[o.id] = kind;
  }
}

const contentDir = path.join(MODKIT, "i18n/content");
for (const file of fs.readdirSync(contentDir)) {
  if (!file.endsWith(".yml")) continue;
  const lines = fs.readFileSync(path.join(contentDir, file), "utf8").split("\n");
  const out = [];
  let curName = null, inEn = false;
  for (const ln of lines) {
    const top = ln.match(/^('(?:[^']|'')*'|"(?:[^"]|"")*"|[^\s#][^:]*):\s*$/);
    if (top) { curName = top[1].replace(/^['"]|['"]$/g, '').replace(/''/g, "'").trim(); inEn = false; out.push(ln); stat.content++; continue; }
    if (/^\s+_en:\s*$/.test(ln)) { inEn = true; out.push(ln); continue; }
    if (inEn) { out.push(ln); continue; }
    const f = ln.match(/^(\s{2})([A-Za-z0-9_.]+):\s?(.*)$/);
    if (f && curName) {
      const [, ind, field, rawVal] = f;
      const val = rawVal.replace(/^["\']|["\']$/g, "").replace(/''/g, "'");
      let t = val;
      const meta = nameToId[curName];
      const byId = meta ? DATA[meta.kind + "|" + meta.id + "|" + field] : null;
      if (byId && byId.s === val) {
        t = byId.t; stat.descHit++;
      } else {
        const t2 = tr(val);
        if (t2 !== val) { t = t2; stat.descHit++; }
      }
      out.push(ind + field + ": " + yq(t));
      continue;
    }
    out.push(ln);
  }
  fs.writeFileSync(path.join(OUT, "i18n/content", file), out.join("\n"));
}

// 4. mod.yml 与 language.yml
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "mod.yml"), [
  "id: reform-kingdom-zh",
  "name: 简体中文 (Simplified Chinese)",
  "version: 1.0.4",
  "kind: i18n",
  "author: LinLei0102",
  "description: re:Form Kingdom 简体中文汉化。翻译界面、物品、技能、地图节点等全部文本。",
  "gameVersion: \"" + (fs.readFileSync(path.join(MODKIT, "mod.yml"), "utf8").match(/gameVersion:\s*['"]?([\d.]+)/) || [, "0.18.6"])[1] + "\"",
].join("\n") + "\n");
fs.writeFileSync(path.join(OUT, "i18n/language.yml"), "locale: zh-CN\nlanguageName: 简体中文\n");

console.log("ui.yml       " + stat.uiHit + "/" + stat.ui + " 已译");
console.log("nodes.yml    " + stat.nodesHit + "/" + stat.nodes + " 已译");
console.log("content      " + stat.content + " 条，name " + stat.nameHit + "，description " + stat.descHit);