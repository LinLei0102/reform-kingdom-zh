#!/usr/bin/env node
// 把现有词典转换成官方 i18n mod（reform-modkit 的 my-translation 格式）
import fs from "node:fs";
import path from "node:path";

const MODKIT = process.argv[2] || "modkit/my-translation";
const OUT = process.argv[3] || "mod/zh-CN";
const DICT = JSON.parse(fs.readFileSync("zh/dict/dom.zh.json", "utf8"));
const DATA = JSON.parse(fs.readFileSync("zh/dict/data.zh.json", "utf8"));
const ALL = JSON.parse(fs.readFileSync("site/json/all.json", "utf8"));
// 运行时英文包（游戏实际加载的那份）：_en 快照以它为准，避免模板滞后导致误报「英文已变更」
const EN_JSON = (() => {
  for (const p of [".cache/en-json-0188.json", ".cache/en.json"]) {
    if (fs.existsSync(p)) {
      try { const j = JSON.parse(fs.readFileSync(p, "utf8")); if (j.ui) return j.ui; } catch (e) {}
    }
  }
  return {};
})();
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
  if (/^[\s>|*&!%@`{}\[\]#,]|[:#]\s|[:#]$|\s#|\s$/.test(s) || s.includes("\n")) {
    return JSON.stringify(s);
  }
  return s;
}

let stat = { ui: 0, uiHit: 0, nodes: 0, nodesHit: 0, content: 0, nameHit: 0, descHit: 0 };

// 1. ui.yml：两空格缩进的 key: value
const uiLines = fs.readFileSync(path.join(MODKIT, "i18n/ui.yml"), "utf8").split("\n");
let uiInEn = false;
// 追踪嵌套路径：v0.18.8 的 en.json 与 modkit 模板在某些键上占位符不一致，
// 只有拿到完整路径才能按游戏实际英文精确处理。
const uiStack = [];
const uiOut = uiLines.map((ln) => {
  // 顶层 _en: 段是英文原文快照，必须原样保留——游戏用它判断「哪些键需要翻译」
  if (/^_en:\s*$/.test(ln)) { uiInEn = true; return ln; }
  if (/^\S/.test(ln)) uiInEn = false;
  // _en 快照按运行时英文校正（模板可能落后一两个版本，否则会误报「英文已变更」）
  if (uiInEn) {
    const em = ln.match(/^(\s+)([A-Za-z0-9_.\- ]+):\s?(.*)$/);
    if (em) {
      const ek = em[2], ev = em[3].replace(/^["']|["']$/g, "");
      if (typeof EN_JSON[ek] === "string" && EN_JSON[ek] !== ev) {
        return em[1] + ek + ": " + yq(EN_JSON[ek]);
      }
    }
    return ln;
  }
  // 顶层键（无缩进）也要进路径栈，否则子键的完整路径拼不出来
  const top = ln.match(/^([A-Za-z0-9_]+):\s*$/);
  if (top) { uiStack.length = 0; uiStack[0] = top[1]; return ln; }
  const m = ln.match(/^(\s+)([A-Za-z0-9_.\- ]+):\s?(.*)$/);
  if (!m) return ln;
  const [, ind, key, rawVal] = m;
  const val = rawVal.replace(/^["']|["']$/g, "");
  if (!val) return ln;
  const uiDepth = Math.floor(ind.length / 2);
  uiStack[uiDepth] = key;
  uiStack.length = uiDepth + 1;
  const uiPath = uiStack.join(".");
  // 模板滞后于 v0.18.8：这两个键游戏侧已去掉占位符，这里跟随
  if (uiPath === "detailMonsterSummary.foundIn") return ind + key + ": 出现于：";
  if (uiPath === "detailMonsterSummary.source") return ind + key + ": 来源：";
  stat.ui++;
  const t = tr(val);
  if (t !== val) stat.uiHit++;
  return ind + key + ": " + yq(t);
});
fs.mkdirSync(path.join(OUT, "i18n/content"), { recursive: true });
fs.writeFileSync(path.join(OUT, "i18n/ui.yml"), uiOut.filter((l) => l !== null).join("\n"));

// v0.18.8 的 json/i18n/en.json 比 modkit 模板多出的键，手动补齐（主段 + _en 快照）
const EXTRA_UI = [
  ["worldNodes", "nameInRegion", "{{ name }}（{{ region }}）", "{{ name }} ({{ region }})"],
];
{
  const lines = fs.readFileSync(path.join(OUT, "i18n/ui.yml"), "utf8").split("\n");
  const enAt = lines.findIndex((l) => /^_en:\s*$/.test(l));
  const addMain = [], addEn = [];
  for (const [group, key, zh, en] of EXTRA_UI) {
    if (lines.some((l) => new RegExp("^\\s+" + key + ":").test(l))) continue;
    addMain.push("  " + key + ": " + yq(zh));
    addEn.push("  " + group + "." + key + ": " + yq(en));
  }
  if (addMain.length) {
    const gAt = lines.findIndex((l) => new RegExp("^" + EXTRA_UI[0][0] + ":\\s*$").test(l));
    if (gAt >= 0) lines.splice(gAt + 1, 0, ...addMain);
    if (enAt >= 0) lines.splice(lines.findIndex((l) => /^_en:\s*$/.test(l)) + 1, 0, ...addEn);
    fs.writeFileSync(path.join(OUT, "i18n/ui.yml"), lines.join("\n"));
    console.log("补充新键: " + addMain.length);
  }
}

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
  "id: reform-kingdom-zhcn",
  "name: 简体中文 (Simplified Chinese)",
  "version: 1.0.8",
  "kind: i18n",
  "author: LinLei0102",
  "description: re:Form Kingdom 简体中文汉化。翻译界面、物品、技能、地图节点等全部文本。",
  // modkit 模板常落后一个版本，这里以上游站点版本为准
  "gameVersion: \"0.18.8\"",
].join("\n") + "\n");
fs.writeFileSync(path.join(OUT, "i18n/language.yml"), "locale: zh-CN\nlanguageName: 简体中文\n");

console.log("ui.yml       " + stat.uiHit + "/" + stat.ui + " 已译");
console.log("nodes.yml    " + stat.nodesHit + "/" + stat.nodes + " 已译");
console.log("content      " + stat.content + " 条，name " + stat.nameHit + "，description " + stat.descHit);