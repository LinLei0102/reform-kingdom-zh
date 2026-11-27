// 汉化反代：本地镜像优先（秒开），上游只在缺文件时兜底
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const PORT = Number(arg("--port", 8788));
const BASE = (arg("--base", "https://reformkingdom.felfhenor.com")).replace(/\/+$/, "");
const ROOT = process.cwd();
const SITE = path.resolve(ROOT, arg("--site", "site"));
const DICT = path.join(ROOT, "zh", "dict");
const CACHE = path.join(ROOT, ".cache", "zh");
const JS_PATCH = process.env.ZH_JS_PATCH === "1" || args.includes("--js-patch");
const REMOTE_ONLY = args.includes("--remote");
const DQ = String.fromCharCode(34);
const SQ = String.fromCharCode(39);
const BT = String.fromCharCode(96);

fs.mkdirSync(CACHE, { recursive: true });

const readJson = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } };
const sha = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 16);

let dataZh = {}, uiZh = {}, rules = { regex: [], skip: [] }, terms = {};
let enums = new Set(), dictSig = "";

function refreshDict() {
  const files = ["ui.zh.json", "data.zh.json", "rules.json", "terms.json", "enums.json"];
  const parts = files.map((f) => {
    try { const st = fs.statSync(path.join(DICT, f)); return f + ":" + st.mtimeMs + ":" + st.size; } catch (e) { return f + ":-"; }
  });
  const sig = sha(parts.join("|"));
  if (sig === dictSig) return;
  dictSig = sig;
  uiZh = readJson(path.join(DICT, "ui.zh.json"), {});
  dataZh = readJson(path.join(DICT, "data.zh.json"), {});
  rules = readJson(path.join(DICT, "rules.json"), { regex: [], skip: [] });
  terms = readJson(path.join(DICT, "terms.json"), {});
  enums = new Set(readJson(path.join(DICT, "enums.json"), []));
  console.log("[zh] 字典载入 数据 " + Object.keys(dataZh).length + " / DOM " + Object.keys(uiZh).length + " / 枚举 " + enums.size);
}
refreshDict();

const stats = { local: 0, remote: 0, jsonPatched: 0, jsonHits: 0, jsonSkipped: 0, jsPatched: 0, notFound: 0 };

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/vnd.microsoft.icon", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ttf": "font/ttf", ".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".map": "application/json",
};
const mimeOf = (p) => MIME[path.extname(p).toLowerCase()] || "application/octet-stream";

function patchData(node, kind, id) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) { for (const it of node) patchData(it, kind, it && it.id); return; }
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === "string") {
      const e = dataZh[kind + "|" + id + "|" + k];
      if (e && e.s === v && e.t) { node[k] = e.t; stats.jsonHits++; }
      else if (e && e.s !== v) stats.jsonSkipped++;
    } else if (v && typeof v === "object") {
      if (Array.isArray(v)) {
        v.forEach((s, i) => {
          if (typeof s !== "string") return;
          const e = dataZh[kind + "|" + id + "|" + k + "[" + i + "]"];
          if (e && e.s === s && e.t) { v[i] = e.t; stats.jsonHits++; }
        });
      } else patchData(v, kind, id);
    }
  }
}

function patchAllJson(text) {
  const j = JSON.parse(text);
  for (const [kind, obj] of Object.entries(j)) if (Array.isArray(obj)) patchData(obj, kind, undefined);
  stats.jsonPatched++;
  return JSON.stringify(j);
}

const uiIndex = () => {
  const m = new Map();
  for (const [src, t] of Object.entries(uiZh)) {
    const k = src.trim();
    if (!k || !t) continue;
    if (enums.has(k) || enums.has(src)) continue;
    m.set(k, t);
  }
  return m;
};

function patchJs(text) {
  const dict = uiIndex();
  if (!dict.size) return text;
  const n = text.length;
  let out = "", i = 0;
  while (i < n) {
    const c = text[i];
    if (c === "/" && text[i + 1] === "/") { const e = text.indexOf("\n", i); const end = e === -1 ? n : e; out += text.slice(i, end); i = end; continue; }
    if (c === "/" && text[i + 1] === "*") { const e = text.indexOf("*/", i + 2); const end = e === -1 ? n : e + 2; out += text.slice(i, end); i = end; continue; }
    if (c === DQ || c === SQ || c === BT) {
      const q = c;
      let j = i + 1, body = "";
      while (j < n) {
        const d = text[j];
        if (d === "\\") { body += d + (text[j + 1] || ""); j += 2; continue; }
        if (d === q) break;
        body += d; j++;
      }
      const trimmed = body.trim();
      const target = dict.get(trimmed);
      let k = j + 1;
      while (k < n && /\s/.test(text[k])) k++;
      const isKey = text[k] === ":";
      if (target && !isKey && body.indexOf("\\") === -1) {
        const lead = body.match(/^\s*/)[0], trail = body.match(/\s*$/)[0];
        out += q + lead + target + trail + q;
      } else out += text.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    out += c; i++;
  }
  stats.jsPatched++;
  return out;
}

function injectHtml(html) {
  let ver = String(Date.now());
  try { ver = String(Math.round(fs.statSync(path.join(ROOT, "zh", "layer.js")).mtimeMs)); } catch (e) {}
  const tags = "<script>window.__zhV=\"" + ver + "\";</script><link rel=\"stylesheet\" href=\"/_zh/layer.css?v=" + ver + "\"><script src=\"/_zh/layer.js?v=" + ver + "\" defer></script>";
  let out = html.replace(/<html([^>]*)>/, (m, a) => "<html" + a.replace(/\slang="[^"]*"/, "") + " lang=\"zh-CN\">");
  out = out.replace("</head>", tags + "</head>");
  out = out.replace(/<script[^>]*static\.cloudflareinsights\.com[\s\S]*?<\/script>/g, "");
  return out;
}

const memCache = new Map();
function readLocal(file) {
  const st = fs.statSync(file);
  const key = file + ":" + st.mtimeMs + ":" + st.size;
  const hit = memCache.get(key);
  if (hit) return hit;
  const body = fs.readFileSync(file);
  const etag = DQ + sha(body) + DQ;
  const rec = { body: body, etag: etag };
  memCache.set(key, rec);
  if (memCache.size > 600) memCache.clear();
  return rec;
}

function sendFile(res, file, req) {
  try {
    const rec = readLocal(file);
    const inm = req && req.headers && req.headers["if-none-match"];
    if (inm && inm === rec.etag) { res.writeHead(304); return res.end(); }
    const bn = path.basename(file);
    // chunk/main 也要随改随生效：只对真正的静态资源用长缓存
    const longCache = /[.](webp|png|woff2?|ttf|ico)$/.test(bn);
    res.writeHead(200, {
      "content-type": mimeOf(file),
      "etag": rec.etag,
      "cache-control": longCache ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    });
    res.end(rec.body);
  } catch (e) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found");
  }
}

function safeJoin(base, rel) {
  const p = path.resolve(base, "." + rel);
  return p.startsWith(base) ? p : null;
}

async function fetchUpstream(p) {
  const r = await fetch(BASE + p, { redirect: "follow", headers: { "user-agent": "zh-layer/2.0" } });
  const body = Buffer.from(await r.arrayBuffer());
  return { status: r.status, ct: (r.headers.get("content-type") || "").toLowerCase(), body: body };
}

const server = http.createServer(async (req, res) => {
  const rawUrl = req.url;
  const urlPath = decodeURIComponent(rawUrl.split("?")[0]);
  try {
    refreshDict();

    if (urlPath === "/_zh/layer.js") {
      const f = path.join(ROOT, "zh", "layer.js");
      const st = fs.statSync(f);
      res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store", etag: '"l' + st.mtimeMs + '"' });
      return res.end(fs.readFileSync(f));
    }
    if (urlPath === "/_zh/layer.css") return sendFile(res, path.join(ROOT, "zh", "layer.css"), req);
    if (urlPath === "/_zh/dom.zh.json") {
      const f = path.join(DICT, "dom.zh.json");
      const st = fs.statSync(f);
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", etag: '"d' + st.mtimeMs + '"' });
      return res.end(fs.readFileSync(f));
    }
    if (urlPath === "/_zh/ui.zh.json") return sendFile(res, path.join(DICT, "ui.zh.json"), req);
    if (urlPath === "/_zh/miss" && req.method === "POST") {
      let body = "";
      req.on("data", (c) => { body += c; if (body.length > 2e6) req.destroy(); });
      req.on("end", () => {
        try {
          const incoming = JSON.parse(body || "{}");
          const file = path.join(CACHE, "miss.json");
          const prev = readJson(file, {});
          for (const [k, v] of Object.entries(incoming)) {
            if (!k || typeof k !== "string") continue;
            prev[k] = (prev[k] || 0) + (Number(v) || 1);
          }
          fs.writeFileSync(file, JSON.stringify(prev, null, 1));
          res.writeHead(204);
          res.end();
        } catch (e) { res.writeHead(400); res.end("bad json"); }
      });
      return;
    }

    if (urlPath === "/_zh/status") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      return res.end(JSON.stringify({ stats: stats, dictSig: dictSig, jsPatch: JS_PATCH, ui: Object.keys(uiZh).length, data: Object.keys(dataZh).length, enums: enums.size, site: SITE, base: BASE }));
    }

    const isData = urlPath === "/json/all.json" || urlPath === "/json/all-maps.json";
    const isHtmlRoute = !path.extname(urlPath) || urlPath.endsWith(".html");

    if (isData) {
      const src = safeJoin(SITE, urlPath);
      let text = null;
      if (!REMOTE_ONLY && src && fs.existsSync(src)) { text = fs.readFileSync(src, "utf8"); stats.local++; }
      if (text === null) { const up = await fetchUpstream(rawUrl); text = up.body.toString("utf8"); stats.remote++; }
      const key = "data:" + sha(urlPath + ":" + text.length + ":" + dictSig);
      const cf = path.join(CACHE, key + ".json");
      let out;
      if (fs.existsSync(cf)) out = fs.readFileSync(cf, "utf8");
      else { out = patchAllJson(text); fs.writeFileSync(cf, out); }
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      return res.end(out);
    }

    if (isHtmlRoute) {
      const idx = path.join(SITE, "index.html");
      let html;
      if (!REMOTE_ONLY && fs.existsSync(idx)) { html = fs.readFileSync(idx, "utf8"); stats.local++; }
      else { const up = await fetchUpstream("/index.html"); html = up.body.toString("utf8"); stats.remote++; }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      return res.end(injectHtml(html));
    }

    const localFile = safeJoin(SITE, urlPath);
    if (!REMOTE_ONLY && localFile && fs.existsSync(localFile) && fs.statSync(localFile).isFile()) {
      stats.local++;
      if (JS_PATCH && /\.js$/.test(urlPath)) {
        const out = patchJs(fs.readFileSync(localFile, "utf8"));
        res.writeHead(200, { "content-type": mimeOf(urlPath), "cache-control": "no-store" });
        return res.end(out);
      }
      return sendFile(res, localFile, req);
    }

    const up = await fetchUpstream(rawUrl);
    stats.remote++;
    if (up.status === 200 && localFile && up.body.length) {
      try { fs.mkdirSync(path.dirname(localFile), { recursive: true }); fs.writeFileSync(localFile, up.body); } catch (e) {}
    }
    if (up.status === 404) stats.notFound++;
    res.writeHead(up.status, { "content-type": up.ct || mimeOf(urlPath) });
    res.end(up.body);
  } catch (e) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("zh-layer error: " + e.message);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("汉化层: http://127.0.0.1:" + PORT + "/game");
  console.log("静态源: " + SITE + " | 数据词条 " + Object.keys(dataZh).length + " | DOM 词条 " + Object.keys(uiZh).length);
  console.log("模式: " + (REMOTE_ONLY ? "全部回源" : "本地优先") + " | JS 补丁 " + (JS_PATCH ? "开" : "关"));
});