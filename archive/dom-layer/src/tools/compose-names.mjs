// 名字组合器：用词表把英文名按规则拼成中文，供 DOM 层字典批量生成
import fs from "node:fs";
const D = "zh/dict";
const rj = (p, d) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return d; } };
const W = rj(D + "/words.json", {});
export const ROMAN = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;

function isNum(w) { return /^\d+$/.test(w) || ROMAN.test(w); }
function tr(w) {
  if (isNum(w)) return w;
  return W[w] || null;
}

// 数字/罗马数字两侧留空格，其余中文字符直接相连
function joinCN(tokens) {
  let s = "";
  for (const t of tokens) {
    if (isNum(t)) s += " " + t + " ";
    else s += t;
  }
  return s.replace(/\s+/g, " ").trim();
}

export function compose(name) {
  let s = name.trim();
  // 剥离尾部罗马数字/等级编号，翻译完再贴回
  let suffix = "";
  const m = s.match(/\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)$/);
  if (m) { suffix = m[1]; s = s.slice(0, m.index).trim(); }

  // "Reach <Tradeskill> Level N" / "Reach Level N"
  let mm = s.match(/^Reach (.+) Level (\d+)$/);
  if (mm) {
    const what = compose(mm[1]);
    return what ? "达到 " + mm[2] + " 级" + what : null;
  }
  mm = s.match(/^Reach Level (\d+)$/);
  if (mm) return "达到 " + mm[1] + " 级";

  // "Commission - X"
  if (s.startsWith("Commission - ")) {
    const rest = compose(s.slice(13));
    return rest ? "委托 - " + rest : null;
  }

  const VERBS = { Upgrade: "升级", Defeat: "击败", Gather: "采集", Train: "训练", Rescue: "营救", Visit: "拜访", Cast: "施放", Claim: "宣示", Earn: "获得", Collect: "收集", Craft: "制作", Kill: "击杀", Learn: "学习", Unlock: "解锁", Explore: "探索", Build: "建造", Recruit: "招募", Clear: "清剿" };
  const parts = s.split(/\s+/).filter(Boolean);
  // 分类前缀：Weapon: Wergen Staff → 武器：韦尔根法杖
  const PREFIX = { Power: "力量", Enhance: "强化", Ward: "护佑", Weapon: "武器", Accessory: "饰品", Offhand: "副手", Artifact: "法器", Collectible: "收藏品", Material: "材料", Armor: "护甲", Ammo: "弹药", Trinket: "小饰物", Consumable: "消耗品", Tool: "工具", Ranger: "游侠", Explorer: "探险家", Oath: "誓约", Headgear: "头饰" };
  const pre = s.match(/^(\w+): (.+)$/);
  const plabel = pre && (PREFIX[pre[1]] || W[pre[1]]);
  if (pre && plabel) { const w = compose(pre[2]); return w ? plabel + "：" + w : null; }

  // 括号后缀：Forest (Ice) → 森林（冰）
  const paren = s.match(/^(.+?)\s*\((.+)\)$/);
  if (paren) {
    const a = compose(paren[1]), b = compose(paren[2]);
    if (a && b) return a + "（" + b + "）";
    return null;
  }
  // Tradeskill Level Requirement: Tailoring 26
  const req = s.match(/^Tradeskill Level Requirement: (.+?) (\d+)$/);
  if (req) { const w = compose(req[1]); return w ? w + "等级要求 " + req[2] : null; }
  // Combat Stat: Basic Damage Reflection
  if (s.startsWith("Combat Stat: ")) { const w = compose(s.slice(13)); return w ? "战斗属性：" + w : null; }
  // Rumor of a X
  if (/^of /.test(s)) { const w = compose(s.slice(3).replace(/^(a|an|the) /, "")); return w ? w + "之" : null; }
  if (VERBS[parts[0]]) {
    const obj = compose(parts.slice(1).filter((w) => w !== "the" && w !== "The").join(" "));
    return obj ? VERBS[parts[0]] + obj : null;
  }
  const ofIdx = parts.indexOf("of");
  if (ofIdx > 0) {
    const left = compose(parts.slice(0, ofIdx).join(" "));
    const right = compose(parts.slice(ofIdx + 1).filter((w) => w !== "the" && w !== "The").join(" "));
    if (!left || !right) return null;
    return right + "之" + left + (suffix ? " " + suffix : "");
  }

  const out = [];
  for (const p of parts) {
    if (p === "the" || p === "The" || p === "a" || p === "an") continue;
    const t = tr(p);
    if (t === null) return null;
    out.push(t);
  }
  if (!out.length) return null;
  return joinCN(out) + (suffix ? " " + suffix : "");
}

// CLI: node tools/compose-names.mjs [--dry]
if (process.argv[1] && process.argv[1].endsWith("compose-names.mjs")) {
  const DRY = process.argv.includes("--dry");
  const pending = rj(D + "/pending.names.json", {});
  const dom = rj(D + "/dom.zh.json", {});
  const NOISE = /(deprecated|cannot|Error|failed|Unknown|DevTools|pointer|SDK|Invalid|queue|SSR|SSG|Symbol|events sent|M0 0h|EEEE|MMMM|MMM d|getPredicted|Observable|blockedURI|iframe|fullscreen|Alt\+|F11|US Dollar|Anno Domini|OS X)/;
  const names = Object.keys(pending).map((x) => x.trim()).filter((n) => !dom[n] && !NOISE.test(n) && /\s/.test(n));
  const gen = {}, miss = [];
  for (const n of names) { const r = compose(n); if (r) gen[n] = r; else miss.push(n); }
  fs.writeFileSync(D + "/generated.names.json", JSON.stringify(gen, null, 1));
  fs.writeFileSync(D + "/unmatched.names.json", JSON.stringify(miss, null, 1));
  console.log(JSON.stringify({ total: names.length, generated: Object.keys(gen).length, unmatched: miss.length, dry: DRY }));
  if (!DRY) { for (const [k, v] of Object.entries(gen)) dom[k] = v; fs.writeFileSync(D + "/dom.zh.json", JSON.stringify(dom, null, 1)); console.log("已合并进 dom.zh.json，共 " + Object.keys(dom).length + " 条"); }
}