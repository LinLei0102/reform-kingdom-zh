#!/usr/bin/env node
// 汉化层同步：抓上游 -> 抽取待译文本 -> 与 dom.zh.json 比对（新增/漂移）
// 用法: node tools/sync.mjs [--base URL] [--site DIR] [--refresh]
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const REFRESH = args.includes("--refresh");
const BASE = (arg("--base", "https://reformkingdom.felfhenor.com")).replace(/\/+$/, "");
const SITE = arg("--site", "site");
const CACHE = ".cache";
const DICT = "zh/dict";

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(DICT, { recursive: true });

const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } };
const writeJson = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1)); };
const norm = (s) => String(s).replace(/\s+/g, " ").trim();

async function grab(p) {
  const local = path.join(CACHE, p.replace(/^\/+/, "").replace(/\//g, "__"));
  if (!REFRESH && fs.existsSync(local)) return fs.readFileSync(local, "utf8");
  const r = await fetch(BASE + p);
  if (r.status !== 200) throw new Error("fetch fail " + p + " " + r.status);
  const t = await r.text();
  fs.writeFileSync(local, t);
  return t;
}

const version = JSON.parse(await grab("/version.json"));
const baseline = { version: version.raw, at: new Date().toISOString() };

const cfg = readJson("zh/fields.json", {});
const TEXT_FIELDS = cfg.textFields || ["description", "flavor", "flavorText", "lore", "whisper", "caption", "subtitle", "hint", "tooltip", "text"];
const DOM_ONLY = cfg.domOnlyFields || ["name", "label", "title", "family", "type", "kind", "rarity"];
const isHumanText = (s) => typeof s === "string" && s.length > 1 && /[A-Za-z]/.test(s) && !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(s) && !/^https?:\/\//.test(s) && !/^[a-z0-9_-]+$/.test(s);

const enums = new Set();
const jsSkip = new Set();
const names = new Set();
const dataCand = {};

function walk(node, cb) {
  if (Array.isArray(node)) { node.forEach((x) => walk(x, cb)); return; }
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === "string") cb(k, v);
    else walk(v, cb);
  }
}

for (const f of ["/json/all.json", "/json/all-maps.json"]) {
  const j = JSON.parse(await grab(f));
  walk(j, (k, v) => {
    if (TEXT_FIELDS.includes(k)) { if (isHumanText(v) && v.length <= 400) { enums.add(v); } }
    else if (v.length <= 60) { jsSkip.add(v); }
    if (DOM_ONLY.includes(k) && v.length <= 60 && /[A-Za-z]/.test(v)) names.add(v);
  });
  for (const [kind, arr] of Object.entries(j)) {
    if (!Array.isArray(arr)) continue;
    for (const rec of arr) {
      if (!rec || typeof rec !== "object") continue;
      const id = rec.id || rec.name || "?";
      for (const [k, v] of Object.entries(rec)) {
        if (!TEXT_FIELDS.includes(k)) continue;
        if (typeof v === "string" && isHumanText(v)) dataCand[kind + "|" + id + "|" + k] = v;
        else if (Array.isArray(v)) v.forEach((s, i) => { if (isHumanText(s)) dataCand[kind + "|" + id + "|" + k + "[" + i + "]"] = s; });
      }
    }
  }
}

// ---------- 界面文本：三个来源 ----------
const TECH = /^(Pixi|WebGL|Canvas|Sprite|Texture|Render|Graphics|Mesh|Rollbar|GameAnalytics|XHR|JSON|HTML|CSS|SVG|UTF|API|SDK|DOM|NaN|[A-Z_]{3,})/;
const isLabelWord = (t) => /^[A-Z][A-Za-z.\u0027\u2019-]{2,24}$/.test(t) && !/[a-z][A-Z]/.test(t) && !TECH.test(t);
const looksLikeUiText = (t) => {
  if (t.length < 3 || t.length > 300) return false;
  if (!/^[A-Za-z0-9 "\u0027\u2019?!.,:;%()\-\/&+$#*\[\]]+$/.test(t)) return false;
  if (!/[A-Za-z]/.test(t)) return false;
  if (!/^[a-z0-9-]+( [a-z0-9-]+)*$/.test(t)) {
    if (t.split(/\s+/).filter(Boolean).length >= 2) return true;
  }
  return false;
};

// 字符串字面量扫描器：比正则配对可靠，超长串不会打乱引号配对
function literals(src, maxLen) {
  const out = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === "/" && src[i + 1] === "/") { const e = src.indexOf("\n", i); i = e === -1 ? n : e; continue; }
    if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e === -1 ? n : e + 2; continue; }
    if (c === "\u0060" || c === '"' || c === "'") {
      const q = c;
      let j = i + 1, buf = "";
      while (j < n) {
        const d = src[j];
        if (d === "\\") { buf += d + (src[j + 1] || ""); j += 2; continue; }
        if (d === q) break;
        if (buf.length > maxLen * 2) break;
        buf += d; j++;
      }
      if (buf.length <= maxLen) out.push(buf);
      i = j + 1;
      continue;
    }
    i++;
  }
  return out;
}

const uiCount = {};
const jsFiles = fs.existsSync(SITE) ? fs.readdirSync(SITE).filter((f) => /[.]js$/.test(f)) : [];
function stripQuotes(x) {
  let t = x.trim();
  while (t.length > 2 && ((t[0] === '"' && t[t.length - 1] === '"') || (t[0] === "\u0027" && t[t.length - 1] === "\u0027"))) {
    t = t.slice(1, -1).trim();
  }
  return t;
}

function bump(raw) {
  const k = stripQuotes(norm(raw));
  if (!k || k.length > 300) return;
  if (!looksLikeUiText(k) && !isLabelWord(k)) return;
  uiCount[k] = (uiCount[k] || 0) + 1;
}
for (const f of jsFiles) {
  const src = fs.readFileSync(path.join(SITE, f), "utf8");
  for (const m of src.matchAll(/GC\(\d+,`([^`\\]{0,200})`\)/g)) bump(m[1]);
  for (const m of src.matchAll(/(?:name|label|title|text|short|description):\s*`([^`]{1,60})`/g)) bump(m[1]);
  for (const lit of literals(src, 300)) { if (lit.indexOf("${") === -1) bump(lit); }
}

// ---------- 比对 ----------
const dom = readJson(DICT + "/dom.zh.json", {});
const dataZh = readJson(DICT + "/data.zh.json", {});
const skipN = new Set(readJson(DICT + "/skip.names.json", []));
const skipU = new Set(readJson(DICT + "/skip.ui.json", []));

const uiAll = Object.keys(uiCount).sort();
const uiPending = {};
for (const k of uiAll) if (!dom[k] && !skipU.has(k)) uiPending[k] = uiCount[k];

const namesAll = [...names].sort();
const namesPending = {};
for (const k of namesAll) if (!dom[k] && !skipN.has(k)) namesPending[k] = 1;

const dataAll = Object.keys(dataCand).length;
const dataPending = {};
const dataStale = [];
for (const [k, v] of Object.entries(dataCand)) {
  const cur = dataZh[k];
  if (!cur) dataPending[k] = v;
  else if (cur.s !== v) dataStale.push({ key: k, was: cur.s, now: v, t: cur.t });
}
for (const k of Object.keys(dataZh)) if (!dataCand[k]) dataStale.push({ key: k, was: dataZh[k].s, now: null, t: dataZh[k].t });

writeJson(DICT + "/all.ui.json", uiAll);
writeJson(DICT + "/all.names.json", namesAll);
writeJson(DICT + "/pending.ui.json", uiPending);
writeJson(DICT + "/pending.names.json", namesPending);
writeJson(DICT + "/pending.data.json", dataPending);
writeJson(DICT + "/enums.json", [...enums].sort());
writeJson(DICT + "/js-skip.json", [...jsSkip].sort());

const report = {
  baseline: baseline,
  data: { total: dataAll, translated: Object.keys(dataZh).length, pending: Object.keys(dataPending).length, stale: dataStale.length },
  dom: (() => {
    const all = [...new Set(uiAll.concat(namesAll))].filter((k) => !skipU.has(k) && !skipN.has(k));
    return { total: all.length, translated: all.filter((k) => dom[k]).length, pendingUi: Object.keys(uiPending).length, pendingNames: Object.keys(namesPending).length, archived: new Set(uiAll.concat(namesAll)).size - all.length };
  })(),
  staleDetail: dataStale.slice(0, 100),
};
writeJson(DICT + "/sync-report.json", report);
console.log("版本 " + baseline.version);
console.log("数据层 " + report.data.translated + "/" + report.data.total + "（待译 " + report.data.pending + "，漂移 " + report.data.stale + "）");
console.log("DOM 候选 " + report.dom.total + " | 字典 " + report.dom.translated + " | 待译 UI " + report.dom.pendingUi + " / 名字 " + report.dom.pendingNames);
console.log("枚举 " + enums.size + " | jsSkip " + jsSkip.size);