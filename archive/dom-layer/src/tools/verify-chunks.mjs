import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const ROOT = process.cwd();
const PORT = process.argv[2] || "8788";
const files = fs.readdirSync(ROOT + "/site").filter((f) => f.endsWith(".js"));
const outDir = ROOT + "/.cache/verify";
fs.mkdirSync(outDir, { recursive: true });
let bad = [], changed = 0, i = 0;
const queue = [...files];
async function worker() {
  while (queue.length) {
    const f = queue.shift();
    const r = await fetch("http://127.0.0.1:" + PORT + "/" + f);
    const buf = Buffer.from(await r.arrayBuffer());
    const p = path.join(outDir, f.replace(/[.]js$/, ".mjs"));
    fs.writeFileSync(p, buf);
    const orig = fs.statSync(ROOT + "/site/" + f).size;
    if (buf.length !== orig) changed++;
    try { execFileSync(process.execPath, ["--check", p], { stdio: "pipe" }); }
    catch (e) { bad.push(f + " :: " + String(e.stderr || e.message).split("\n").slice(0, 2).join(" ")); }
    i++;
    if (i % 25 === 0) console.log("  ..." + i + "/" + files.length);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
console.log("检查完毕 " + files.length + " 个，改写 " + changed + " 个，语法错误 " + bad.length);
for (const b of bad.slice(0, 10)) console.log("  " + b);
const st = await (await fetch("http://127.0.0.1:" + PORT + "/_zh/status")).json();
console.log("stats " + JSON.stringify(st.stats));