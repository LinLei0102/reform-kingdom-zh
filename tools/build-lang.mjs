#!/usr/bin/env node
// 生成静态站点用的 i18n 语言包（en.json / zh-CN.json）
import fs from "node:fs";
import path from "node:path";

const EN_SRC = process.argv[2] || "/tmp/en.json";
const OUT = "site/json/i18n";

const en = JSON.parse(fs.readFileSync(EN_SRC, "utf8"));
fs.mkdirSync(OUT, { recursive: true });

// 英文原包直接落盘（静态站点需要它作为基准）
fs.writeFileSync(path.join(OUT, "en.json"), JSON.stringify(en));

// 加载翻译引擎
const DICT = JSON.parse(fs.readFileSync("zh/dict/dom.zh.json", "utf8"));
const I18N = fs.existsSync("zh/dict/i18n.zh.json") ? JSON.parse(fs.readFileSync("zh/dict/i18n.zh.json", "utf8")) : {};
const LAYER = fs.existsSync("zh/layer.js") ? "zh/layer.js" : "archive/dom-layer/src/runtime/layer.js";
const layerSrc = fs.readFileSync(LAYER, "utf8");
const seg = layerSrc.slice(layerSrc.indexOf("var MON ="), layerSrc.indexOf("function translate"));
let RULES = [];
function tr(v, dep) {
  dep = dep || 0;
  if (typeof v !== "string" || !v) return v;
  const k = v.replace(/\s+/g, " ").trim();
  if (!k) return v;
  if (I18N[v] !== undefined) return I18N[v];
  if (DICT[k] !== undefined) return DICT[k];
  if (dep < 3) {
    for (const r of RULES) {
      const mm = k.match(r.re);
      if (!mm) continue;
      const o = typeof r.to === "function" ? r.to.apply(null, mm) : k.replace(r.re, r.to);
      if (typeof o === "string" && o && o !== k) return o;
    }
  }
  return v;
}
globalThis.translate = tr;
globalThis.dict = Object.assign(Object.create(null), DICT);
RULES = new Function("return (function(){ " + seg + " return RULES; })()")();

// content / nodes 段：从 mod 的 yml 合成
const cn = fs.existsSync(".cache/i18n-content.json") ? JSON.parse(fs.readFileSync(".cache/i18n-content.json", "utf8")) : { content: {}, nodes: {} };
const zh = { locale: "zh-CN", languageName: "简体中文", content: cn.content, nodes: cn.nodes };
let hit = 0, total = 0;
const walk = (node) => {
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (v && typeof v === "object") { out[k] = walk(v); continue; }
    if (typeof v !== "string") { out[k] = v; continue; }
    total++;
    const t = String(tr(v)).trim();
    if (t !== v) hit++;
    out[k] = t;
  }
  return out;
};
// ui 段逐个翻译；content / nodes 用已合成的译文
for (const [k, v] of Object.entries(en)) {
  if (k === "locale" || k === "languageName") continue;
  if (k === "content" || k === "nodes" || k === "sources" || k === "uiSources") continue;
  zh[k] = (v && typeof v === "object") ? walk(v) : (typeof v === "string" ? tr(v) : v);
}
fs.writeFileSync(path.join(OUT, "zh-CN.json"), JSON.stringify(zh));

// 静态版：默认语言包（en.json）直接放中文，游戏启动即中文，无需设置
const zhAsDefault = Object.assign({}, zh, { locale: "en", languageName: "简体中文" });
fs.writeFileSync(path.join(OUT, "en.json"), JSON.stringify(zhAsDefault));

// 语言列表只保留一项，避免出现「English」却显示中文
fs.writeFileSync(path.join(OUT, "languages.json"), JSON.stringify([{ locale: "en", languageName: "简体中文" }]));

console.log("语言条目: " + total + " | 已译: " + hit + " (" + ((hit / total) * 100).toFixed(1) + "%)");
console.log("生成: en.json(中文默认) / zh-CN.json / languages.json");