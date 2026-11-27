import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const ROOT = process.argv[2] || "dist";
const PORT = Number(process.argv[3] || 8099);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".ogg": "audio/ogg", ".woff2": "font/woff2", ".ico": "image/x-icon" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  let f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, "index.html");
  try {
    const buf = fs.readFileSync(f);
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(buf);
  } catch (e) { res.writeHead(404); res.end("404"); }
}).listen(PORT, "127.0.0.1", () => console.log("static: http://127.0.0.1:" + PORT));