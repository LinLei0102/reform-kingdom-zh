// re:Form Kingdom 汉化层 —— 浏览器端运行时
// 作用: 1) 设置语言/字体 2) DOM 文本兜底替换(处理编译后拼接的碎片文本) 3) 文本输入类属性替换
(function () {
  "use strict";
  var DICT_URL = "./zh-dict.json";
  // 地图标签在启动瞬间就要用，等不及字典 fetch —— 地名子集内联
  var ZH_INLINE = {"Mons Oblitus":"山遗忘","Glacis Oblitus":"斜堤遗忘","Pulvis Oblitus":"遗忘之尘","Lutum Oblitus":"泥遗忘","Arbor Oblitus":"遗忘之树","Forgetter's Fane":"遗忘者神殿","Field Ruins":"野外遗迹","Forest Ruins":"森林遗迹","Slimed Waystation":"黏液驿站","Spider Tower":"蜘蛛塔","Jelly Fields":"果冻原野","Copperpan Cave":"铜锅洞窟","S.S. Antigonus":"安提柯号","Gobsilk Forest":"哥布绸森林","Copperorc Retreat":"铜兽人营地","Fallen Elven Outpost":"陨落精灵前哨","Elven River Camp":"精灵河营地","Elven Training Grounds":"精灵训练场地","Felway Gate":"费尔路大门","Forgotten Bridge":"被遗忘的桥","Mired Ruins":"泥陷遗迹","Craggleorc Bluff":"嶙峋兽人崖","Mirefrog Marsh":"泥沼蛙沼泽","Ghostyard":"幽灵墓园","Spirit Nexus":"灵魂枢纽","Forgotten Grotto":"被遗忘的洞窟","Demon Foray":"恶魔突袭","Spiderwolf Forest":"蛛狼森林","Windwood Training":"风木训练","Demonelf Hideaway":"恶魔精灵藏身处","Demon's Den":"恶魔巢穴","Forgotten Grove":"被遗忘的林地","Koralin":"科拉林","Frostsoul Forest":"霜魂森林","Chillswept Snowfield":"寒风雪原","Frostcore Refinery":"霜核精炼坊","Frigid Graveyard":"严寒墓园","Forgotten Townstead":"被遗忘的镇子","Sharitsa":"沙里察","Taulen":"陶伦","Chiuni":"丘尼","Qualan":"夸兰","Diurtar":"迪乌尔塔","Forgotten Demonopolis":"被遗忘的恶魔之城","Deadwoods":"枯木林","Rolling Sands":"起伏沙地","Cimmerian Temple":"幽暗神殿","Ghostmirage Wreck":"幽灵蜃景残骸","Sandslime Mound":"沙史莱姆土丘","Forgotten Monastery":"被遗忘的修道院","Collapsed Temple":"坍塌的神殿","Duchy of Carrina":"卡琳娜之公爵领","Larsia Support Portal":"拉尔西亚支援传送门","Carrina Support Portal":"卡琳娜支援传送门","Carrina Cave":"卡琳娜洞窟","Craggled Cave":"嶙峋洞窟","Templar's Pathway":"圣殿骑士通途","Templar's Exit":"圣殿骑士出口","Felway Path":"费尔路小径","Carrina Path":"卡琳娜小径","Mire Traverse":"泥沼穿越","Larsian Traverse":"拉尔西安穿越","Elfway Entrance":"精灵路入口","Elfway Exit":"精灵路出口","Frostway Entrance":"霜路入口","Frostway Exit":"霜路出口","Mysterious Boat":"神秘船","Chronoport":"时港","Observatory Chronoport":"观测台时港","Carrina Chronoport":"卡琳娜时港","Wergen Woods":"韦尔根森林","Fieren Fields":"菲伦原野","Carrina Copper Mines":"卡琳娜铜矿","Elven Woods":"精灵森林","Miremetal Mines":"泥沼铁矿场","Swampfields":"沼泽原野","Elven Slash":"精灵斩击","Elfheim Royal Mines":"精灵乡皇家矿场","Silkleaf Glade":"丝叶林间空地","Chillwoods":"寒木林","Felfrost Cellar":"费尔霜地窖","Tainted Woods":"腐化森林","Felrock Quarry":"费尔岩采石场","Mescalin Expanse":"麦斯卡林旷野","Oasis Wellspring":"绿洲泉源","Wet Dry Forest":"湿干森林","Ghostlight Mines":"鬼火矿场","Carrina":"卡琳娜","Craggled Mire":"嶙峋泥沼","Templar's Retreat":"圣殿骑士营地","Larsian Desert":"拉尔西安沙漠","Erden Woodland":"厄登林地","Felway":"费尔路","Fel Summit":"费尔山顶","Astral Observatory":"星界观测台","Carrina Outpost":"卡琳娜前哨","Mired Outpost":"泥陷前哨","Erden Outpost":"厄登前哨","Fel Summit Outpost":"费尔山顶前哨","Felway Outpost":"费尔路前哨","Larsian Outpost":"拉尔西安前哨","Elfheim":"精灵乡","Larsia":"拉尔西亚","Shrine of the Founder":"创始者之神龛","Shrine of Izchak":"伊兹查克之神龛","Shrine of Parcilyte":"帕西莱特之神龛","Shrine of Culcula":"库尔库拉之神龛","Shrine of Lalal":"拉拉尔之神龛","Shrine of Medina":"梅迪娜之神龛","Founder's Blessed - Astral Observatory":"创始者受福者 - 星界观测台","Duchy Trading Caravan - Carrina":"公爵领贸易商队 - 卡琳娜","Elfheim Merchants - Carrina":"精灵乡商人 - 卡琳娜","Goblin Group Company - Carrina":"哥布林联合商号 - 卡琳娜","Orcwell Trading Group - Craggled Mire":"兽井贸易团 - 嶙峋泥沼","Elfheim Merchants - Erden Woodland":"精灵乡商人 - 厄登林地","Fel Smugglers - Felway":"费尔走私者 - 费尔路","Larsian Lizards - Larsia":"拉尔西亚蜥蜴帮 - 拉尔西亚","Duchy Trading Caravan - Templar's Retreat":"公爵领贸易商队 - 圣殿骑士营地","Full Game":"正式版","Beaten":"已清剿","Not Beaten":"未清剿","Developed":"已发展","Buyable":"可购入","Sellable":"可售出","Gather Time":"采集时间","Insect-harming":"杀虫","Insect-slaying":"屠虫","Copper Crossbow":"铜弩"};
  var dict = Object.assign(Object.create(null), ZH_INLINE);
  var reRules = [];
  var enabled = true;
  // 检测游戏当前语言是否由 MOD 提供：MOD 生效时关闭 DOM 替换，避免双重翻译
  function detectModLanguage() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key) continue;
        var raw = localStorage.getItem(key);
        if (!raw || raw.length > 60000 || raw.indexOf('"language"') < 0) continue;
        var obj;
        try { obj = JSON.parse(raw); } catch (e) { continue; }
        var lang = obj && (obj.language || (obj.value && obj.value.language) || (obj.state && obj.state.language));
        if (lang && typeof lang === 'object' && typeof lang.source === 'string') return lang;
      }
    } catch (e) {}
    return null;
  }

  var modLang = null;
  function syncEnabled() {
    var lang = detectModLanguage();
    var modActive = !!(lang && lang.source === 'mod');
    if (window.__zhForceEnable) modActive = false;
    if (window.__zhForceDisable) modActive = true;
    var want = !modActive;
    if (want === enabled) return;
    enabled = want;
    modLang = modActive ? lang : null;
    if (enabled) {
      console.log('[zh-layer] MOD 语言已取消，恢复 DOM 翻译');
      try { scan(); } catch (e) {}
    } else {
      console.log('[zh-layer] 检测到 MOD 语言（' + (lang.modId || lang.locale) + '），DOM 翻译已关闭');
      restoreOriginals();
    }
  }

  // 关闭时把已替换的文本还原，交回游戏渲染
  function restoreOriginals() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = tw.nextNode())) {
      if (n.__zhOrig !== undefined && n.__zhOrig !== n.nodeValue) {
        n.nodeValue = n.__zhOrig;
        delete n.__zhOrig;
      }
    }
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }

  // 动态内容规则：时间/日期/拼接选项，字典匹配不到的值走这里
  var MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  var UNIT = { XP: "经验", HP: "生命", EP: "能量", EXP: "经验", items: "件物品", recipes: "个配方", discovered: "项已发现", Rewards: "项奖励", monsters: "只怪物", Encounters: "场遭遇", Monsters: "只怪物" };

  var RULES = [
    // 交易确认：Buy Linen Hat for 188g? / Sell ... for ...?
    { re: /^Buy (.+?) for ([\d,.]+)g\?$/, to: function (m, w, g) { return "购买 " + (translate(w, 1) || w) + "，花费 " + g + " 金币？"; } },
    { re: /^Sell (.+?) for ([\d,.]+)g\?$/, to: function (m, w, g) { return "出售 " + (translate(w, 1) || w) + "，获得 " + g + " 金币？"; } },
    { re: /^Buy (.+?) for (\d+) Gold\?$/, to: function (m, w, g) { return "购买 " + (translate(w, 1) || w) + "，花费 " + g + " 金币？"; } },
    { re: /^Sell (.+?) for (\d+) Gold\?$/, to: function (m, w, g) { return "出售 " + (translate(w, 1) || w) + "，获得 " + g + " 金币？"; } },
    { re: /^(.+?) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/i, to: function (m, pre, mon, day, year) { var M = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 }; var k = mon.charAt(0).toUpperCase() + mon.slice(1).toLowerCase(); return pre + " " + year + " \u5e74 " + M[k] + " \u6708 " + day + " \u65e5"; } },
    { re: /^\u5f00\u59cb\u4e8e (.+)$/, to: function (m, d) { return "开始于 " + (translate(d, 1) || d); } },
    { re: /^此存档开始于 (.+?)\.?$/, to: function (m, d) { return "此存档开始于 " + (translate(d, 1) || d); } },
    { re: /^(.+?) · (.+)$/, to: function (m, a, b) { var ta = translate(a, 1) || translate("of " + a, 1), tb = translate(b, 1) || translate("of " + b, 1); if (!ta || !tb) return null; return ta + " · " + tb; } },
    { re: /^\u5c01\u5370\u4e8e (.+)$/, to: function (m, rest) { return "封印于 " + (translate(rest, 1) || rest); } },
    { re: /^(.+?) · (.+?) under par$/, to: function (m, a, b) { var ta = translate(a, 1) || a, tb = translate(b, 1) || b; return ta + " · " + tb + "，低于标准"; } },
    { re: /^(.+?) · (.+?) over par$/, to: function (m, a, b) { var ta = translate(a, 1) || a, tb = translate(b, 1) || b; return ta + " · " + tb + "，超出标准"; } },
    { re: /^(.+?) under par$/, to: function (m, w) { return w + "，低于标准"; } },
    { re: /^(.+?) over par$/, to: function (m, w) { return w + "，超出标准"; } },
    { re: /^(\d+) days?, (\d+) hours?, (\d+) minutes?$/, to: function (m, a, b, c2) { return a + " 天 " + b + " 小时 " + c2 + " 分"; } },
    { re: /^(\d+) days?, (\d+) hours?, (\d+) minutes?, (\d+) (?:seconds?|秒)$/, to: function (m, a, b, c2, d) { return a + " 天 " + b + " 小时 " + c2 + " 分 " + d + " 秒"; } },
    { re: /^This (.+?) is fully developed$/, to: function (m, w) { return "该" + (translate(w, 1) || w) + "已完全发展"; } },
    { re: /^(.+?) Regalia (\d+)$/, to: function (m, w, n) { var t = translate(w, 1) || w; return t + "徽记 " + n; } },
    { re: /^([A-Z][a-z]+) ([A-Z][a-z]+)$/, to: function (m, a, b) { var ta = translate(a, 1), tb = translate(b, 1); if (!ta || !tb || ta === a || tb === b) return null; return ta + " " + tb; } },
    { re: /^Material: (.+)$/, to: function (m, w) { return "材料：" + (translate(w, 1) || w); } },
    { re: /^(.+?) is crafting (.+)$/, to: function (m, who, what) { return (translate(who, 1) || who) + " 正在制作" + (translate(what, 1) || what); } },
    { re: /^(.+?) failed to craft (.+?)\.$/, to: function (m, who, what) { return (translate(who, 1) || who) + " 制作失败：" + (translate(what, 1) || what); } },
    { re: /^you have ([\d,]+)$/, to: function (m, v) { return "你有 " + v; } },
    { re: /^\(you have ([\d,]+)\/([\d,]+)\)$/, to: function (m, a, b) { return "（你有 " + a + "/" + b + "）"; } },
    { re: /^\(you have ([\d,]+)\)$/, to: function (m, v) { return "（你有 " + v + "）"; } },
    { re: /^(Low|Medium|High) risk$/, to: function (m, r) { return (translate(r, 1) || r) + "风险"; } },
    { re: /^Farm (.+?) until the party leaves$/, to: function (m, loc) { return "在" + (translate(loc, 1) || loc) + "持续刷取"; } },
    { re: /^Farm (.+?) until ([\d,]+)x (.+?) obtained( \(you have ([\d,]+)\))?$/, to: function (m, loc, n, item, _x, have) { var s = "在" + (translate(loc, 1) || loc) + "刷取，直至获得 " + n + "x " + (translate(item, 1) || item); return have ? s + "（你有 " + have + "）" : s; } },
    { re: /^Gather (.+?) from (.+?) until ([\d,]+) in storage( \(you have ([\d,]+)\))?$/, to: function (m, item, loc, n, _x, have) { var s = "从" + (translate(loc, 1) || loc) + "采集" + (translate(item, 1) || item) + "，直至库存 " + n; return have ? s + "（你有 " + have + "）" : s; } },
    { re: /^Gather (.+?) until ([\d,]+) in storage( \(you have ([\d,]+)\))?$/, to: function (m, item, n, _x, have) { var s = "采集" + (translate(item, 1) || item) + "，直至库存 " + n; return have ? s + "（你有 " + have + "）" : s; } },
    { re: /^(Finish unfinished areas|Defend towns from raids|Level up the party) \((.+?) risk\)$/, to: function (m, a, r) { return (translate(a, 1) || a) + "（" + (translate(r, 1) || r) + "风险）"; } },
    { re: /^([\d.]+)[x×] (LUK|STR|DEX|AGI|INT|VIT|CON|SPI|EP|RES)$/, to: function (m, v, s) { return v + " 倍" + (translate(s, 1) || s); } },
    { re: /^([\d.]+)[x×] (LUK|STR|DEX|AGI|INT|VIT|CON|SPI|EP|RES) (chance|multiplier|bonus)$/, to: function (m, v, s, w) { var ts = translate(s, 1) || s; var tw = w === "chance" ? "几率" : w === "multiplier" ? "倍率" : "加成"; return v + " 倍" + ts + tw; } },
    { re: /^([A-Z][A-Za-z '\-]{2,30}):\s*$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "：" : null; } },
    { re: /^([A-Z][A-Za-z '\-]{2,30}):$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "：" : null; } },
    { re: /^([A-Z][A-Za-z '\-]{2,30}): ([\s\S]*[\u4e00-\u9fa5][\s\S]*)$/, to: function (m, w, rest) { var t = translate(w, 1); return t && t !== w ? t + "：" + rest : null; } },
    { re: /^([A-Z][A-Za-z '\-]+) \(([A-Z]{2,4})\)$/, to: function (m, w, a) { var t = translate(w, 1); return t && t !== w ? t + "（" + a + "）" : null; } },
    { re: /^Simulate (\d+)$/, to: function (m, n) { return "模拟 " + n; } },
    { re: /^Fight (\d+)$/, to: function (m, n) { return "战斗 " + n; } },
    { re: /^(.+?) ([+\u2212\u2013-]?\d+(?:\.\d+)?)%$/, to: function (m, w, v) { var t = translate(w, 1); return t && t !== w ? t + " " + v + "%" : null; } },
    { re: /^([A-Z][A-Za-z ]{2,20}): ([\d,]+)$/, to: function (m, w, v) { var t = translate(w, 1); return t && t !== w ? t + "：" + v : null; } },
    { re: /^of Basic Health$/, to: "基础生命之" },
    { re: /^(\d+) fights?$/, to: function (m, n) { return n + " 场战斗"; } },
    { re: /^(\d+) items?$/, to: function (m, n) { return n + " 件物品"; } },
    { re: /^(\d+) slots?$/, to: function (m, n) { return n + " 个槽位"; } },
    { re: /^(\d+) affix(?:es)?$/, to: function (m, n) { return n + " 条词缀"; } },
    { re: /^Required: ([\d,]+)$/, to: function (m, v) { return "所需：" + v; } },
    { re: /^Have: ([\d,]+)$/, to: function (m, v) { return "持有：" + v; } },
    { re: /^Queueable: ([\d,]+)$/, to: function (m, v) { return "可排队：" + v; } },
    { re: /^Craftable: ([\d,]+)$/, to: function (m, v) { return "可制作：" + v; } },
    { re: /^the ([A-Z][A-Za-z\- ]{2,30})$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t : null; } },
    { re: /^(.+?) of (.+?) of (.+)$/, to: function (m, a, b, c) { var ta = translate(a, 1), tb = translate(b, 1), tc = translate(c, 1); if (!ta || !tb || !tc) return null; return tc.replace(/之$/, "") + "·" + tb.replace(/之$/, "") + "·" + ta.replace(/\s+/g, ""); } },
    { re: /^((?:[A-Z][\w'-]+ )+?)([A-Z][\w'-]+)$/, to: function (m, mods, noun) { var tn = translate(noun, 1); if (!tn || tn === noun) return null; var parts = mods.trim().split(" "), out = []; for (var i = 0; i < parts.length; i++) { var tp = translate(parts[i], 1); if (!tp || tp === parts[i]) return null; out.push(tp); } return out.join("") + tn; } },
    { re: /^(.+?) ([+\u2212\u2013-]?\d+(?:\.\d+)?)%? (RES|STR|DEX|AGI|INT|VIT|CON|LUK|SPI|EP|ACC|EVA)$/, to: function (m, w, v, a) { var t = translate(w, 1); if (!t || t === w) return null; return t + " " + v + (String(m).indexOf("%") >= 0 ? "% " : " ") + (translate(a, 1) || a); } },
    { re: /^(.+? Resist) ([+\u2212\u2013-]?\d+(?:\.\d+)?)%$/, to: function (m, w, v) { var t = translate(w, 1); return t && t !== w ? t + " " + v + "%" : null; } },
    { re: /^(.+?) ([+\u2212\u2013-]\d+)% (All Resist|Resist)$/, to: function (m, w, v) { return (translate(w, 1) || w) + " " + v + "% 抗性"; } },
    { re: /^([+\u2212\u2013-]\d+)%? (RES|STR|DEX|INT|VIT|CON|LUK|SPI|EP|ACC|EVA)$/, to: function (m, v, a) { return v + (String(m).indexOf("%") >= 0 ? "% " : " ") + (translate(a, 1) || a); } },
    { re: /^(.+?) ([+\u2212\u2013-]\d+)%? (RES|STR|DEX|INT|VIT|CON|LUK|SPI|EP|ACC|EVA)$/, to: function (m, w, v, a) { return (translate(w, 1) || w) + " " + v + (String(m).indexOf("%") >= 0 ? "% " : " ") + (translate(a, 1) || a); } },
    { re: /^(\d+) workers? busy$/, to: function (m, n) { return n + " 名工人忙碌"; } },
    { re: /^(\d+)% remembered$/, to: function (m, n) { return "已记起 " + n + "%"; } },
    { re: /^(\d+) spells? learned$/, to: function (m, n) { return "已学 " + n + " 个法术"; } },
    { re: /^(\d+) workers? ready to level up$/, to: function (m, n) { return n + " 名工人可升级"; } },
    { re: /^(\d+)\/(\d+) workers busy$/, to: function (m, a, b) { return a + "/" + b + " 名工人忙碌"; } },
    { re: /^(.+?) remaining$/, to: function (m, t) { return "剩余 " + t; } },
    { re: /^(\d+:\d+(?::\d+)?) remaining\)$/, to: function (m, t) { return "剩余 " + t + "）"; } },
    { re: /^\((\d+:\d+(?::\d+)?) remaining\)$/, to: function (m, t) { return "（剩余 " + t + "）"; } },
    { re: /^Crafting Material: (.+?) \((\d+:\d+(?::\d+)?) remaining\)$/, to: function (m, w, t) { return "制作材料：" + (translate(w, 1) || w) + "（剩余 " + t + "）"; } },
    { re: /^(\d+) stamina$/, to: function (m, v) { return v + " 体力"; } },
    { re: /^Power Lv\. (\d+)$/, to: function (m, n) { return "战力 等级 " + n; } },
    { re: /^Owned: ([\d,]+)$/, to: function (m, v) { return "拥有：" + v; } },
    { re: /^(\d+)\/(\d+) busy$/, to: function (m, a, b) { return a + "/" + b + " 忙碌"; } },
    { re: /^([\d.]+) (stamina|speed|capacity|power)$/, to: function (m, v, u) { return v + " " + (translate(u, 1) || u); } },
    { re: /^Hero (.+?): ([+\u2212\u2013-]?[\d.]+%?)$/, to: function (m, s, v) { return "英雄" + (translate(s, 1) || s) + "：" + v; } },
    { re: /^Enemy (.+?): ([+\u2212\u2013-]?[\d.]+%?)$/, to: function (m, s, v) { return "敌人" + (translate(s, 1) || s) + "：" + v; } },
    { re: /^All Debuff Resist: \+(\d+)%$/, to: function (m, v) { return "全部减益抗性：+" + v + "%"; } },
    { re: /^Monsters: ([\d.]+)% chance to drop regional crafted materials$/, to: function (m, v) { return "怪物：" + v + "% 几率掉落本地制作材料"; } },
    { re: /^Monsters: ([\d.]+)% chance to drop regional gear near their level$/, to: function (m, v) { return "怪物：" + v + "% 几率掉落相近等级的本地装备"; } },
    { re: /^Monsters: ([\d.]+)% chance to drop regional gathering materials$/, to: function (m, v) { return "怪物：" + v + "% 几率掉落本地采集材料"; } },
    { re: /^(.+?) start at \+(\d+)$/, to: function (m, w, n) { return (translate(w, 1) || w) + "从 +" + n + " 起"; } },
    { re: /^(.+?) are gone$/, to: function (m, w) { return (translate(w, 1) || w) + "已消失"; } },
    { re: /^Dying loses ([\d.]+)% of each of ([\d.]+)% of your material stacks$/, to: function (m, a, b) { return "死亡将失去 " + b + "% 材料堆叠中的各 " + a + "%"; } },
    { re: /^Dying loses ([\d.]+)% of Gold Coin and Crimson Lucre$/, to: function (m, v) { return "死亡将失去 " + v + "% 的金币与绯红掠夺品"; } },
    { re: /^(.+?) has been consumed\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已被消耗。"; } },
    { re: /^(.+?) has ran out\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已耗尽。"; } },
    { re: /^(.+?) has been upgraded\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已升级。"; } },
    { re: /^(.+?) has been repaired\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已修复。"; } },
    { re: /^(.+?) has broken\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已损坏。"; } },
    { re: /^(.+?) has worn off\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已失效。"; } },
    { re: /^(.+?) has expired\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已过期。"; } },
    { re: /^(.+?) has faded\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已消退。"; } },
    { re: /^\((\d+)g each\)$/, to: function (m, g) { return "（每个 " + g + " 金币）"; } },
    { re: /^How many (.+?) would you like to sell\?$/, to: function (m, w) { return "你要出售几个" + (translate(w, 1) || w) + "？"; } },
    { re: /^How many (.+?) would you like to buy\?$/, to: function (m, w) { return "你要购买几个" + (translate(w, 1) || w) + "？"; } },
    { re: /^How many (.+?) would you like to sell\? \((\d+)g each\)$/, to: function (m, w, g) { return "你要出售几个" + (translate(w, 1) || w) + "？（每个 " + g + " 金币）"; } },
    { re: /^How many (.+?) would you like to buy\? \((\d+)g each\)$/, to: function (m, w, g) { return "你要购买几个" + (translate(w, 1) || w) + "？（每个 " + g + " 金币）"; } },
    { re: /^Decree Clause Cap$/, to: "敕令条款上限" },
    { re: /^(.+?) Cap: ([+\u2212\u2013-]\d+)$/, to: function (m, w, v) { var t = translate(w, 1); return t && t !== w ? t + "上限：" + v : null; } },
    { re: /^Decree Clause Cap: ([+\u2212\u2013-]\d+)$/, to: function (m, v) { return "敕令条款上限：" + v; } },
    { re: /^Power at$/, to: "威力：" },
    { re: /^Skills at$/, to: "技能：" },
    { re: /^Stats at$/, to: "属性：" },
    { re: /^(.+?) Gather Yield ([+\u2212\u2013-][\d.]+)$/, to: function (m, w, v) { return (translate(w, 1) || w) + "采集产量 " + v; } },
    { re: /^Material Gather Yield ([+\u2212\u2013-][\d.]+)$/, to: function (m, v) { return "材料采集产量 " + v; } },
    { re: /^(.+?) Material Gather Yield$/, to: function (m, w) { return (translate(w, 1) || w) + "材料采集产量"; } },
    { re: /^(.+?) Material Gather Yield ([+\u2212\u2013-][\d.]+)$/, to: function (m, w, v) { return (translate(w, 1) || w) + "材料采集产量 " + v; } },
    { re: /^and heal$/, to: "并治疗" },
    { re: /^Return home \((.+?)\)$/, to: function (m, w) { return "返回据点（" + (translate(w, 1) || w) + "）"; } },
    { re: /^Return home \((.+?)\) and heal$/, to: function (m, w) { return "返回据点（" + (translate(w, 1) || w) + "）并治疗"; } },
    { re: /^reached level (\d+)!?$/, to: function (m, n) { return "升到 " + n + " 级！"; } },
    { re: /^gained (\d+) XP!?$/, to: function (m, n) { return "获得了 " + n + " 点经验！"; } },
    { re: /^gained (\d+) skill points?!?$/, to: function (m, n) { return "获得了 " + n + " 点技能点！"; } },
    { re: /^Secret Achievement:$/, to: "隐藏成就：" },
    { re: /^Achievement:$/, to: "成就：" },
    { re: /^Achievement unlocked!$/, to: "成就解锁！" },
    { re: /^Achievement unlocked:$/, to: "成就解锁：" },
    { re: /^Version (.+)$/, to: function (m, v) { return "版本 " + v; } },
    { re: /^Up to date \((.+)\)$/, to: function (m, v) { return "已是最新（" + v + "）"; } },
    { re: /^Update Available \((.+)\)$/, to: function (m, v) { return "有可用更新（" + v + "）"; } },
    { re: /^(.+?) of (.+)$/, to: function (m, base, mod) { if (/ \+\d+$/.test(m)) return null; var a = translate(base, 1), b = translate(mod, 1) || translate("of " + mod, 1); if (!a || !b || a === base || b === mod) return null; return String(a).replace(/\s+/g, "") + "·" + String(b).replace(/之$/, ""); } },
    { re: /^(.+?) (of .+)$/, to: function (m, base, suf) { if (/ \+\d+$/.test(m)) return null; var a = translate(base, 1), b = translate(suf, 1); return (b && a && b !== suf && a !== base) ? b + a : null; } },
    { re: /^(.+?) can.t be picked with the other edicts$/, to: function (m, w) { return (translate(w, 1) || w) + " 无法与其他敕令同时选择"; } },
    { re: /^Skill tree node (.+?) can.t be learned right now\.?$/, to: function (m, w) { return "技能树节点 " + w + " 目前无法学习。"; } },
    { re: /^You can.t craft this until (.+?) Lv\. (\d+)\.?$/, to: function (m, s, n) { return "需要" + (translate(s, 1) || s) + "等级达到 " + n + " 才能制作。"; } },
    { re: /^You can.t craft this until ?$/, to: "需要满足以下条件才能制作：" },
    { re: /^(\d+)% chance to gain tradeskill XP\. This will reduce in probability as your tradeskill level gets higher\.$/, to: function (m, n) { return n + "% 几率获得生产技能经验。生产技能等级越高，此几率越低。"; } },
    { re: /^This will reduce in probability as your tradeskill level gets higher\.?$/, to: "生产技能等级越高，此几率越低。" },
    { re: /^(\d+)% chance to gain tradeskill XP\.?$/, to: function (m, n) { return n + "% 几率获得生产技能经验。"; } },
    { re: /^(\d+)% chance to gain (.+)$/, to: function (m, n, w) { return n + "% 几率获得" + (translate(w, 1) || w); } },
    { re: /^Show Uncraftable\s*\(?\s*(\d*)\s*\)?$/, to: function (m, n) { return n ? "显示无法制作（" + n + "）" : "显示无法制作"; } },
    { re: /^Hide Uncraftable\s*\(?\s*(\d*)\s*\)?$/, to: function (m, n) { return n ? "隐藏无法制作（" + n + "）" : "隐藏无法制作"; } },
    { re: /^(.+?) has been defeated\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已被击败。"; } },
    { re: /^(.+?) has been cast\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已被施放。"; } },
    { re: /^(.+?) has been built\.?$/, to: function (m, w) { return (translate(w, 1) || w) + " 已建成。"; } },
    { re: /^(.+?) has been sealed! It took (.+)$/, to: function (m, w, t) { return (translate(w, 1) || w) + "已被封印！耗时 " + (translate(t, 1) || t); } },
    { re: /^has been sealed! It took (.+)$/, to: function (m, t) { return "已被封印！耗时 " + (translate(t, 1) || t); } },
    { re: /^has been built\.?$/, to: "已建成。" },
    { re: /^has been cast\.?$/, to: "已被施放。" },
    { re: /^Hero \w+: [+\u2212\u2013-]?[\d.]+(?:, Hero \w+: [+\u2212\u2013-]?[\d.]+)+$/, to: function (m) { return m.replace(/Hero (\w+): ([+\u2212\u2013-]?[\d.]+)/g, function (_, w, v) { return "英雄" + (translate(w, 1) || w) + "：" + v; }).replace(/, /g, "，"); } },
    { re: /^Hero (\w+): ([+\u2212\u2013-]?[\d.]+),? Hero (\w+): ([+\u2212\u2013-]?[\d.]+)$/, to: function (m, a, v1, b, v2) { return "英雄" + (translate(a, 1) || a) + "：" + v1 + "，英雄" + (translate(b, 1) || b) + "：" + v2; } },
    { re: /^Taught by (.+?) for$/, to: function (m, who) { var t = translate(who, 1) || who; return "由" + t + "传授，花费"; } },
    { re: /^for$/, to: "，花费" },
    { re: /^(enemy|ally) count ([<>=!]+) (\d+)$/, to: function (m, who, op, n) { return (who === "enemy" ? "敌人" : "盟友") + "数量 " + op + " " + n; } },
    { re: /^enemies below (\d+)% HP ([<>=!]+) (\d+)$/, to: function (m, p, op, n) { return "生命低于 " + p + "% 的敌人 " + op + " " + n; } },
    { re: /^allies below (\d+)% HP ([<>=!]+) (\d+)$/, to: function (m, p, op, n) { return "生命低于 " + p + "% 的盟友 " + op + " " + n; } },
    { re: /^enemy count ([<>=!]+) (\d+)$/, to: function (m, op, n) { return "敌人数量 " + op + " " + n; } },
    { re: /^Cast (.+?) \((.+?)\) if (.+)$/, to: function (m, skill, mod, cond) { return "施放" + (translate(skill, 1) || skill) + "（" + (translate(mod, 1) || mod) + "）若 " + (translate(cond, 1) || cond); } },
    { re: /^Cast (.+?) if (.+)$/, to: function (m, skill, cond) { return "施放" + (translate(skill, 1) || skill) + " 若 " + (translate(cond, 1) || cond); } },
    { re: /^if enemies below (\d+)% HP ([<>=!]+) (\d+)$/, to: function (m, p, op, n) { return "若生命低于 " + p + "% 的敌人 " + op + " " + n; } },
    { re: /^if allies below (\d+)% HP ([<>=!]+) (\d+)$/, to: function (m, p, op, n) { return "若生命低于 " + p + "% 的盟友 " + op + " " + n; } },
    { re: /^if enemy count ([<>=!]+) (\d+)$/, to: function (m, op, n) { return "若敌人数量 " + op + " " + n; } },
    { re: /^Taught by (.+?) for (.+)$/, to: function (m, who, cost) { var t = translate(who, 1) || who; return "由" + t + "传授，花费 " + cost; } },
    { re: /^Taught by (.+)$/, to: function (m, who) { var t = translate(who, 1) || who; return "由" + t + "传授"; } },
    { re: /^Based on (.+)$/, to: function (m, body) { var parts = body.split(" + ").map(function (x) { x = x.trim(); var t = translate(x, 2); return t || x; }); return "基于" + parts.join(" + "); } },
    { re: /^(\d+)% of the target[\u0027\u2019]s (.+?)$/, to: function (m, n, s) { return "目标" + (translate(s, 1) || s) + "的 " + n + "%"; } },
    { re: /^(\d+)% of the caster[\u0027\u2019]s (.+?)$/, to: function (m, n, s) { return "施法者" + (translate(s, 1) || s) + "的 " + n + "%"; } },
    // 加成构成：可含多个「N% of the caster's X」用 + 相连
    { re: /^(.+?) up$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "提升" : null; } },
    { re: /^(.+?) down$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "下降" : null; } },
    { re: /^Used by: (.+)$/, to: function (m, w) { return "使用者：" + w; } },
    { re: /^Use (.+?) \((.+)\)$/, to: function (m, a, b) { return "使用" + (translate(a, 1) || a) + "（" + (translate(b, 1) || b) + "）"; } },
    { re: /^Cast (.+?) \((.+)\)$/, to: function (m, a, b) { return (translate("Cast", 1) || "施放") + (translate(a, 1) || a) + "（" + (translate(b, 1) || b) + "）"; } },
    { re: /^Based on (\d+)% of the caster[\u0027\u2019]s (.+)$/, to: function (m, n, s) { return "基于施法者" + (translate(s, 1) || s) + "的 " + n + "%"; } },
    { re: /^per turn$/, to: "每回合" },
    { re: /^for \+(\d+) turns?\.?$/, to: function (m, n) { return "，持续 +" + n + " 回合。"; } },
    { re: /^Never misses$/, to: "必定命中" },
    { re: /^([+\u2212\u2013-]?\d+)% (.+) cost$/, to: function (m, n, w) { return n + "% " + (translate(w, 1) || w) + "消耗"; } },
    { re: /^([+\u2212\u2013-]?\d+)% EP cost$/, to: function (m, n) { return n + "% 能量消耗"; } },
    { re: /^([+\u2212\u2013-]?\d+)% chance$/, to: function (m, n) { return n + "% 几率"; } },
    { re: /^([+\u2212\u2013-]?\d+)% chance to ([a-z]+)$/, to: function (m, n, v) { return n + "% 几率" + (translate(v, 1) || v); } },
    { re: /^Generates (\d+) (.+)$/, to: function (m, n, w) { return "生成 " + n + " " + (translate(w, 1) || w); } },
    { re: /^Costs (\d+) (.+)$/, to: function (m, n, w) { return "消耗 " + n + " " + (translate(w, 1) || w); } },
    { re: /^Requires: (.+)$/, to: function (m, w) { return "需要：" + (translate(w, 1) || w); } },
    { re: /^Generates a$/, to: "生成 1 个" },
    { re: /^Costs a$/, to: "消耗 1 个" },
    { re: /^Costs a (\w+) charge$/, to: function (m, el) { return "消耗 1 个" + (translate(el, 1) || el) + "充能"; } },
    { re: /^([+\u2212\u2013-]\d+)% (.+)$/, to: function (m, v, k) { var t = translate(k, 1); return t && t !== k ? v + "% " + t : null; } },
    { re: /^([+\u2212\u2013-]\d+)% (reset time|duration)$/, to: function (m, v, k) { return v + "% " + (translate(k, 1) || k); } },
    { re: /^Generates a (\w+) charge$/, to: function (m, el) { return "生成 1 个" + (translate(el, 1) || el) + "充能"; } },
    { re: /^for (\d+) turns? on (\w+) hits$/, to: function (m, n, el) { return "，持续 " + n + " 回合（" + (translate(el, 1) || el) + "属性命中时）"; } },
    { re: /^\+(\d+) turns? of$/, to: function (m, n) { return "+" + n + " 回合"; } },
    { re: /^you haven.t confirmed\. If you leave now, they.ll be discarded\.$/, to: "未确认。若现在离开，这些改动将被丢弃。" },
    { re: /^(\d+) unconfirmed changes?$/, to: function (m, n) { return n + " 项未确认的改动"; } },
    { re: /^(.+?) has (\d+) skill tree changes? you haven.t confirmed\. If you leave now, they.ll be discarded\.$/, to: function (m, w, n) { return (translate(w, 1) || w) + " 有 " + n + " 项未确认的技能树改动。若现在离开，这些改动将被丢弃。"; } },
    { re: /^(\d+) turns?\.?$/, to: function (m, n) { return n + " 回合。"; } },
    { re: /^Covers allies below (\d+)% HP$/, to: function (m, n) { return "掩护生命低于 " + n + "% 的盟友"; } },
    { re: /^Enemies surrender when (\d+)\+ levels? under$/, to: function (m, n) { return "敌人等级低于我方 " + n + " 级以上时会投降"; } },
    { re: /^Cooldown: (\d+) turns?\.?$/, to: function (m, n) { return "冷却：" + n + " 回合。"; } },
    { re: /^Only if it lacks (.+)$/, to: function (m, w) { return "仅当缺少" + (translate(w, 1) || w) + "时"; } },
    { re: /^Grants (.+?) for (\d+) turns?\.?$/, to: function (m, w, n) { return "给予" + (translate(w, 1) || w) + "，持续 " + n + " 回合。"; } },
    { re: /^Rank (\d+)\/(\d+)$/, to: function (m, a, b) { return "等级 " + a + "/" + b; } },
    { re: /^(\d+) SP$/, to: function (m, n) { return n + " 技能点"; } },
    { re: /^([+\u2212\u2013-]?[\d.]+)x (.+?) scaling$/, to: function (m, v, s) { return v + " 倍" + (translate(s, 1) || s) + "加成"; } },
    { re: /^\u0027s$/, to: "的" },
    { re: /^has been developed to \+(\d+)\.?$/, to: function (m, n) { return "已发展至 +" + n + "。"; } },
    { re: /^to \+(\d+)\.?$/, to: function (m, n) { return "至 +" + n + "。"; } },
    { re: /^The party changed course for$/, to: "队伍改道前往" },
    { re: /^The party left for$/, to: "队伍已前往" },
    { re: /^The party has arrived at$/, to: "队伍已抵达" },
    { re: /^The party begins gathering at$/, to: "队伍开始在以下地点采集：" },
    { re: /^The party has begun building$/, to: "队伍开始建造" },
    { re: /^The party has begun developing$/, to: "队伍开始发展" },
    { re: /^\((\d+)% chance to hit\)$/, to: function (m, n) { return "（" + n + "% 命中率）"; } },
    { re: /^Takes effect after (\d+) turns?\.?$/, to: function (m, n) { return n + " 回合后生效。"; } },
    { re: /^\+(\d+) targets?$/, to: function (m, n) { return "+" + n + " 个目标"; } },
    { re: /^for (\d+) turns?\.?$/, to: function (m, n) { return "，持续 " + n + " 回合。"; } },
    
    { re: /^(.+?)\u0027s$/, to: function (m, w) { var t = translate(w, 1); return (t || w) + "的"; } },
    { re: /^(.+?) crafted!?$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "制作完成" : null; } },
    { re: /^(.+?) Recipe: (.+)$/, to: function (m, a, b) { var x = translate(a, 1) || a, y = translate(b, 1) || b; return x + "配方：" + y; } },
    { re: /^(.+?) gained (\d+) XP!?$/, to: function (m, w, n) { return (translate(w, 1) || w) + " 获得了 " + n + " 点经验！"; } },
    { re: /^(.+?) gained (\d+) skill points?!?$/, to: function (m, w, n) { return (translate(w, 1) || w) + " 获得了 " + n + " 点技能点！"; } },
    { re: /^(\d+) SP remaining$/, to: function (m, n) { return "剩余 " + n + " 点技能点"; } },
    { re: /^(\d+)% chance to inflict (.+?) for (\d+) turns?\.?$/, to: function (m, p, s, t) { return p + "% 几率施加" + (translate(s, 1) || s) + "，持续 " + t + " 回合。"; } },
    { re: /^([A-Z][A-Za-z ./&-]{2,32}): ([+\u2212\u2013-]?[\d.]+%?)$/, to: function (m, w, v) { var t = translate(w, 1); return t && t !== w ? t + "：" + v : null; } },
    { re: /^(.+?) has been developed to \+(\d+)[!.。]?$/, to: function (m, w, n) { return (translate(w, 1) || w) + " 已发展至 +" + n + "！"; } },
    { re: /^(.+?) \+(\d+)$/, to: function (m, w, n) { var t = translate(w, 1); return t && t !== w ? t + " +" + n : null; } },
    { re: /^(.+?) - (.+)$/, to: function (m, a, b) { var x = translate(a, 1) || a, y = translate(b, 1) || b; return (x === a && y === b) ? null : x + " - " + y; } },
    { re: /^Next Commissions in (.+)$/, to: function (m, t) { return "下批委托：" + t; } },
    { re: /^Currently developing \((.+)\)$/, to: function (m, t) { return "正在发展（" + t + "）"; } },
    { re: /^Legend of the (.+)$/, to: function (m, w) { return (translate(w, 1) || w) + "的传说"; } },
    { re: /^Crate of (.+)$/, to: function (m, w) { return (translate(w, 1) || w) + "之箱"; } },
    { re: /^For: (.+)$/, to: function (m, w) { return "用于：" + (translate(w, 1) || w); } },
    { re: /^The party has begun developing (\*{0,2})(.+?)\1 to \+(\d+)\.$/, to: function (m, mk, w, n) { return "队伍开始将" + mk + (translate(w, 1) || w) + mk + "发展至 +" + n + "。"; } },
    { re: /^The party has begun building (\*{0,2})(.+?)\1\.$/, to: function (m, mk, w) { return "队伍开始建造" + mk + (translate(w, 1) || w) + mk + "。"; } },
    { re: /^The party has prayed at (\*{0,2})(.+?)\1, gaining (\*{0,2})(.+?)\3\.$/, to: function (m, m1, a, m2, b) { return "队伍在" + m1 + (translate(a, 1) || a) + m1 + "祈祷，获得" + m2 + (translate(b, 1) || b) + m2 + "。"; } },
    { re: /^The party has fought enough (\*{0,2})(.+?)\1 to learn its strengths and weaknesses!$/, to: function (m, mk, w) { return "队伍已与" + mk + (translate(w, 1) || w) + mk + "交战足够次数，掌握了它的强弱！"; } },
    // —— 技能习得 / 成就播报 ——
    { re: /^\*\*(.+?)\*\* gained (\d+) XP!$/, to: function (m, w, n) { return "**" + (translate(w, 1) || w) + "** 获得了 " + n + " 点经验！"; } },
    { re: /^\*\*(.+?)\*\* learned \*\*(.+?)\*\* from \*\*(.+?)\*\*\.$/, to: function (m, a, b, c) { return "**" + (translate(a, 1) || a) + "** 从**" + (translate(c, 1) || c) + "**处学会了**" + (translate(b, 1) || b) + "**。"; } },
    { re: /^\*\*(.+?)\*\* gained (\d+) skill points?$/, to: function (m, w, n) { return "**" + (translate(w, 1) || w) + "** 获得了 " + n + " 点技能点"; } },
    { re: /^A new Astral Projector spell has been unlocked: \*\*(.+?)\*\*\.$/, to: function (m, w) { return "已解锁新的星界投影仪法术：**" + (translate(w, 1) || w) + "**。"; } },
    { re: /^Achievement unlocked: (.*)$/, to: function (m, w) { return "成就解锁：" + w; } },
    { re: /^Recipe "(.+?)" unlocked!$/, to: function (m, w) { return "配方「" + (translate(w, 1) || w) + "」已解锁！"; } },
    { re: /^You discovered (.+)!$/, to: function (m, w) { return "你发现了" + (translate(w, 1) || w) + "！"; } },
    { re: /^Level up the party \((\d+) risk\)$/, to: function (m, n) { return "升级队伍（风险 " + n + "）"; } },
    // —— 冒险播报（动态地名/物品名） ——
    { re: /^The party begins gathering at (.+?)\.$/, to: function (m, w) { return "队伍开始在" + (translate(w, 1) || w) + "采集。"; } },
    { re: /^The party changed course for (.+?)\.$/, to: function (m, w) { return "队伍改道前往" + (translate(w, 1) || w) + "。"; } },
    { re: /^The party has begun building \*\*(.+?)\*\*\.$/, to: function (m, w) { return "队伍开始建造**" + (translate(w, 1) || w) + "**。"; } },
    { re: /^The party has begun developing \*\*(.+?)\*\* to \+(\d+)\.$/, to: function (m, w, n) { return "队伍开始将**" + (translate(w, 1) || w) + "**发展至 +" + n + "。"; } },
    { re: /^The party has fought enough \*\*(.+?)\*\* to learn its strengths and weaknesses!$/, to: function (m, w) { return "队伍已与**" + (translate(w, 1) || w) + "**交战足够次数，掌握了它的强弱！"; } },
    { re: /^The party has prayed at \*\*(.+?)\*\*, gaining \*\*(.+?)\*\*\.$/, to: function (m, a, b) { return "队伍在**" + (translate(a, 1) || a) + "**祈祷，获得**" + (translate(b, 1) || b) + "**。"; } },
    { re: /^The party teleported from (.+?) to (.+?)\.$/, to: function (m, a, b) { return "队伍从" + (translate(a, 1) || a) + "传送至" + (translate(b, 1) || b) + "。"; } },
    { re: /^The party rescued (.+)!$/, to: function (m, w) { return "队伍救出了" + (translate(w, 1) || w) + "！"; } },
    { re: /^The party found (.+)!$/, to: function (m, w) { return "队伍找到了" + (translate(w, 1) || w) + "！"; } },
    { re: /^The memory of (.+?) is set in stone\.$/, to: function (m, w) { return (translate(w, 1) || w) + "的记忆已被铭刻。"; } },
    { re: /^Travel \([-–—]s?\)$/, to: "前往（未知）" },
    { re: /^Travel \(([\d.]+)s\)$/, to: function (m, n) { return "前往（" + n + " 秒）"; } },
    { re: /^([A-Z][A-Za-z ]{2,20}) \([-–—]s?\)$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t + "（未知）" : null; } },
    // —— 商人/采集点标签 ——
    { re: /^(\d+) (Buyable|Sellable)$/, to: function (m, n, w) { return n + " " + (translate(w, 1) || w); } },
    { re: /^Gather Time (\d+)s$/, to: function (m, n) { return "采集时间 " + n + " 秒"; } },
    { re: /^Stock: (\d+)$/, to: function (m, n) { return "库存：" + n; } },
    { re: /^Requested: (\d+)$/, to: function (m, n) { return "需求：" + n; } },
    { re: /^Off-Path Travel Speed: (.+)$/, to: function (m, v) { return "离路移动速度：" + v; } },
    { re: /^This merchant will be leaving in (.+?)\.?$/, to: function (m, t) { return "该商人将在 " + t + " 后离开。"; } },
    { re: /^(.+) \((\d+)\/(\d+)\)$/, to: function (m, w, a, b) { return (translate(w, 1) || w) + "（" + a + "/" + b + "）"; } },
    { re: /^(.+) \((\d+)\)$/, to: function (m, w, a) { return (translate(w, 1) || w) + "（" + a + "）"; } },
    { re: /^([A-Za-z ]+) \+ ([A-Za-z ]+)$/, to: function (m, a, b) { var x = translate(a, 1) || a, y = translate(b, 1) || b; return (x === a && y === b) ? null : x + " + " + y; } },
    { re: /^([^,!?;]{2,40}(?:, [^,!?;]{2,40})+)$/, to: function (m, list) { var parts = list.split(", "); var out = parts.map(function (x) { return translate(x.trim(), 2) || x.trim(); }); if (out.join("") === parts.join("")) return null; return out.join("，"); } },
    { re: /^Somewhere in (.+)$/, to: function (m, w) { return (translate(w, 1) || w) + "某处"; } },
    { re: /^(.+) \((.+?) Lv\. (\d+)\)$/, to: function (m, w, skill, lv) { return (translate(w, 1) || w) + "（" + (translate(skill, 1) || skill) + " 等级 " + lv + "）"; } },
    { re: /^Craft a (.+)$/, to: function (m, w) { return "制作" + (translate(w, 1) || w); } },
    // —— 前缀 + 动态值（Fl(`前缀`, 值) 结构） ——
    { re: /^Power Lv\.$/, to: "威力 等级" },
    { re: /^Stats at Lv\.$/, to: "属性 · 等级" },
    { re: /^Skills at Lv\.$/, to: "技能 · 等级" },
    { re: /^Trader Lv\.$/, to: "商人 等级" },
    { re: /^Gather Time$/, to: "采集时间" },
    { re: /^Next Commissions in$/, to: "下批委托：" },
    { re: /^This town was recently raided, it will craft slower for$/, to: "此城镇刚遭劫掠，制作变慢，持续" },
    { re: /^Currently developing \($/, to: "正在发展（" },
    { re: /^Developing \($/, to: "发展中（" },
    { re: /^Return home \($/, to: "返回据点（" },
    { re: /^Update Available \($/, to: "有可用更新（" },
    { re: /^This merchant will be leaving in$/, to: "该商人将在以下时间后离开：" },
    { re: /^Develop to \+$/, to: "发展至 +" },
    { re: /^For:$/, to: "用于：" },
    { re: /^Infuse Slot$/, to: "注能槽" },
    { re: /^No monsters remain\. Check back in$/, to: "没有剩余怪物。请稍后再来：" },
    { re: /^Last setup restored\. Removed since:$/, to: "已恢复上次配置。自以下时间起移除：" },
    { re: /^While this is your home, Deaths Door and Healing are$/, to: "以此处为据点时，死亡之门与治疗为" },
    { re: /^The next development unlocks teleporting to other \+$/, to: "下次发展解锁前往其他 +" },
    { re: /^You started playing this savefile$/, to: "此存档开始于" },
    { re: /^\)$/, to: "）" },
    { re: /^\($/, to: "（" },
    { re: /^:$/, to: "：" },
    { re: /^Source:$/, to: "来源：" },
    { re: /^Found in:$/, to: "出现于：" },
    { re: /^Crafting \((.+)\)$/, to: function (m, inner) { return "制作（" + (translate(inner, 1) || inner) + "）"; } },
    { re: /^Crafting \((.+?)\) \(Lv\. (\d+)\)$/, to: function (m, inner, lv) { return "制作（" + (translate(inner, 1) || inner) + " 等级 " + lv + "）"; } },
    { re: /^to\s+(\d+)$/, to: function (m, n) { return "，对 " + n; } },
    { re: /^(\d+) to (\d+)$/, to: function (m, a, b) { return a + " → " + b; } },
    { re: /^(\d+) FPS$/, to: function (m, n) { return n + " 帧"; } },
    { re: /^ui:$/, to: "界面：" },
    { re: /^world:$/, to: "世界：" },
    { re: /^(.+) whispers:$/, to: function (m, w) { return (translate(w, 1) || w) + "低语："; } },
    { re: /^(.+) whispers: (.*)$/, to: function (m, w, q) { return (translate(w, 1) || w) + "低语：" + q; } },
    { re: /^(.+?) (\d+) to (\d+) (\S.*)$/, to: function (m, pre, a, b, t) { var tn = (translate(t, 1) || t).replace(/\s+$/, ""); return (pre ? pre + "：" : "") + ("对 " + b + " " + tn + " 造成 " + a); } },
    // —— 描述后缀 / 数值行（整段拼接） ——
    { re: /^(.*) Does not stack\.$/, to: function (m, w) { return (translate(w, 1) || w) + "（不可叠加）"; } },
    { re: /^(.*) Stacks\.$/, to: function (m, w) { return (translate(w, 1) || w) + "（可叠加）"; } },
    { re: /^(\d+) to (\d+) (\S.*)$/, to: function (m, a, b, t) { var tn = (translate(t, 1) || t).replace(/\s+$/, ""); return ("对 " + b + " " + tn).replace(/\s+/g, " ") + " 造成 " + a; } },
    { re: /^: (.+)$/, to: function (m, w) { return "：" + w; } },
    // —— 相对时间 / 计数 / 事件片段 ——
    { re: /^(\d+) minutes? ago$/, to: function (m, n) { return n + " 分钟前"; } },
    { re: /^(\d+) hours? ago$/, to: function (m, n) { return n + " 小时前"; } },
    { re: /^(\d+) days? ago$/, to: function (m, n) { return n + " 天前"; } },
    { re: /^(\d+) weeks? ago$/, to: function (m, n) { return n + " 周前"; } },
    { re: /^reached level (\d+)!$/, to: function (m, n) { return "升到 " + n + " 级！"; } },
    { re: /^(.+) reached level (\d+)!$/, to: function (m, w, n) { return (translate(w, 1) || w) + " 升到 " + n + " 级！"; } },
    { re: /^has been defeated!$/, to: "已被击败！" },
    { re: /^has been burned!$/, to: "被灼烧了！" },
    { re: /^is burning for (\d+) (\w+) damage \[(\d+)\/(\d+) HP\] \[(\d+)\/(\d+) EP\]\.$/, to: function (m, d, el, hp, hpMax, ep, epMax) { return "正被灼烧，受到 " + d + " 点" + (translate(el, 1) || el) + "伤害 [" + hp + "/" + hpMax + " 生命] [" + ep + "/" + epMax + " 能量]。"; } },
    { re: /^No trainer teaches +heroes yet\.$/, to: "还没有导师教授任何英雄。" },
    { re: /^\u0027s Teachings$/, to: "的教导" },
    { re: /^Owned: ([\d,]+) \/ ([\d,]+)$/, to: function (m, a, b) { return "拥有：" + a + " / " + b; } },
    { re: /^Page (\d+) \/ (\d+)$/, to: function (m, a, b) { return "第 " + a + " / " + b + " 页"; } },
    { re: /^Found: (\d+)$/, to: function (m, n) { return "发现：" + n; } },
    { re: /^\(x(\d+)\)$/, to: function (m, n) { return "（×" + n + "）"; } },
    { re: /^x(\d+)-(\d+)$/, to: function (m, a, b) { return "×" + a + "-" + b; } },
    { re: /^You claimed$/, to: "你领取了" },
    { re: /^for completing$/, to: "，完成" },
    { re: /^Task complete:$/, to: "任务完成：" },
    { re: /^Claimed the reward for (.+)!$/, to: function (m, w) { return "已领取" + (translate(w, 1) || w) + "的奖励！"; } },
    { re: /^Analyze this foe in combat, or defeat (\d+) more, to learn its stats and skills\.$/, to: function (m, n) { return "在战斗中分析此敌人，或再击败 " + n + " 个，即可了解其属性与技能。"; } },
    { re: /^Travel instantly between outposts developed to \+(\d+)\.$/, to: function (m, n) { return "在已发展至 +" + n + " 的前哨之间瞬间移动。"; } },
    { re: /^Hero (\w+): \+(\d+)$/, to: function (m, s, n) { return "英雄 " + (translate(s, 1) || s) + "：+" + n; } },
    { re: /^Hero (\w+): \+(\d+), Hero (\w+): \+(\d+)$/, to: function (m, a, b, c, d) { return "英雄 " + (translate(a, 1) || a) + "：+" + b + "，英雄 " + (translate(c, 1) || c) + "：+" + d; } },
    { re: /^([-\u2212\u2013]?\d+) Fragments$/, to: function (m, n) { return n + " 块碎片"; } },
    { re: /^([A-Z]{3}) \(Lv\. (\d+)\)$/, to: function (m, c, lv) { return (translate(c, 1) || c) + "（等级 " + lv + "）"; } },
    { re: /^([A-Z]{3}(?: [A-Z]{3})+)$/, to: function (m, s) { return s.split(" ").map(function (x) { return translate(x, 2) || x; }).join(" "); } },
    // —— 事件播报 / 面板文案 ——
    { re: /^Task complete: (.+)$/, to: function (m, w) { return "任务完成：" + (translate(w, 1) || w); } },
    { re: /^The party has arrived at (.+)\.$/, to: function (m, w) { return "队伍已抵达" + (translate(w, 1) || w) + "。"; } },
    { re: /^The party left for (.+)\.$/, to: function (m, w) { return "队伍已前往" + (translate(w, 1) || w) + "。"; } },
    { re: /^The party found$/, to: "队伍找到了" },
    { re: /^The party gained (\d+) XP!$/, to: function (m, n) { return "队伍获得了 " + n + " 点经验！"; } },
    { re: /^A new Astral Projector spell has been unlocked:$/, to: "已解锁新的星界投影仪法术：" },
    { re: /^New Astral Projector spell unlocked: (.+)$/, to: function (m, w) { return "新星界投影仪法术已解锁：" + (translate(w, 1) || w); } },
    { re: /^Analytics: (On|Off)$/, to: function (m, s) { return "分析：" + (translate(s, 1) || s); } },
    { re: /^(.+) doesn\u0027t teach (.+) heroes\.$/, to: function (m, a, b) { return "这位导师不教授" + (translate(b, 1) || b) + "英雄。"; } },
    { re: /^No trainer teaches +(.+) heroes yet\.$/, to: function (m, b) { return "还没有导师教授" + (translate(b, 1) || b) + "英雄。"; } },
    { re: /^(.+?)\u0027s Teachings$/, to: function (m, w) { return (translate(w, 1) || w) + "的教导"; } },
    { re: /^Skill only usable with (.+)$/, to: function (m, w) { return "仅可与" + (translate(w, 1) || w) + "搭配使用的技能"; } },
    { re: /^Occupies: (.+)$/, to: function (m, w) { return "占据：" + (translate(w, 1) || w); } },
    { re: /^Owned: (\d+)$/, to: function (m, n) { return "拥有：" + n; } },
    { re: /^Quantity: (\d+)$/, to: function (m, n) { return "数量：" + n; } },
    { re: /^Craftable: (\d+)$/, to: function (m, n) { return "可制作：" + n; } },
    { re: /^Hide Uncraftable \((\d+)\)$/, to: function (m, n) { return "隐藏无法制作（" + n + "）"; } },
    { re: /^(\d+)% success rate$/, to: function (m, n) { return n + "% 成功率"; } },
    { re: /^\((\d+)% chance\)$/, to: function (m, n) { return "（" + n + "% 几率）"; } },
    { re: /^Encountering monster group #(\d+)\.\.\.$/, to: function (m, n) { return "正在遭遇怪物组 #" + n + "…"; } },
    { re: /^Version (v[\d.]+) \((.+)\)$/, to: function (m, v, h) { return "版本 " + v + "（" + h + "）"; } },
    { re: /^Lv\. (\d+)-(\d+) (.+) · (\d+) killed$/, to: function (m, a, b, w, k) { return "等级 " + a + "-" + b + " " + (translate(w, 1) || w) + " · 已击杀 " + k; } },
    { re: /^Lv\. (\d+)-(\d+)$/, to: function (m, a, b) { return "等级 " + a + "-" + b; } },
    { re: /^Source: (.+)$/, to: function (m, w) { return "来源：" + (translate(w, 1) || w); } },
    { re: /^Found in: (.+)$/, to: function (m, w) { return "出现于：" + (translate(w, 1) || w); } },
    { re: /^XP: (\d+)-(\d+)$/, to: function (m, a, b) { return "经验：" + a + "-" + b; } },
    { re: /^Travel \((\d+)s\)$/, to: function (m, n) { return "前往（" + n + " 秒）"; } },
    { re: /^x(\d+)$/, to: function (m, n) { return "×" + n; } },
    { re: /^\+(\d+)% (.+)$/, to: function (m, n, w) { return "+" + n + "% " + (translate(w, 1) || w); } },
    { re: /^Lv\. (\d+): \+(\d+)% (.+)$/, to: function (m, lv, n, w) { return "等级 " + lv + "：+" + n + "% " + (translate(w, 1) || w); } },
    { re: /^Lv\. (\d+): ([\d.]+)x (SPR|CON) per second$/, to: function (m, lv, v, s) { return "等级 " + lv + "：每秒 " + v + " 倍 " + s; } },
    { re: /^([\d.]+)x (SPR|CON) per second$/, to: function (m, v, s) { return "每秒 " + v + " 倍 " + s; } },
    { re: /^Inflicts (.+) for (\d+) turns$/, to: function (m, w, n) { return "施加" + (translate(w, 1) || w) + "，持续 " + n + " 回合"; } },
    { re: /^([\d.]+)x ([A-Z]+) per second$/, to: function (m, v, s) { return "每秒 " + v + " 倍 " + s; } },
    // —— 战斗日志 / 数值面板（动态拼接，靠字典无法覆盖） ——
    { re: /^for (\d+) (\w+) damage \[(\d+)\/(\d+) HP\] \[(\d+)\/(\d+) EP\]\.$/, to: function (m, dmg, el, hp, hpMax, ep, epMax) { return "造成 " + dmg + " 点" + (translate(el, 1) || el) + "伤害 [" + hp + "/" + hpMax + " 生命] [" + ep + "/" + epMax + " 能量]。"; } },
    { re: /^for (\d+) damage \[(\d+)\/(\d+) HP\] \[(\d+)\/(\d+) EP\]\.$/, to: function (m, dmg, hp, hpMax, ep, epMax) { return "造成 " + dmg + " 点伤害 [" + hp + "/" + hpMax + " 生命] [" + ep + "/" + epMax + " 能量]。"; } },
    { re: /^for (\d+) healing \[(\d+)\/(\d+) HP\] \[(\d+)\/(\d+) EP\]\.$/, to: function (m, h, hp, hpMax, ep, epMax) { return "治疗 " + h + " 点 [" + hp + "/" + hpMax + " 生命] [" + ep + "/" + epMax + " 能量]。"; } },
    { re: /^for (\d+) damage$/, to: function (m, d) { return "造成 " + d + " 点伤害"; } },
    { re: /^(.+) has been defeated!$/, to: function (m, w) { return (translate(w, 1) || w) + " 已被击败！"; } },
    { re: /^(.+) has been burned!$/, to: function (m, w) { return (translate(w, 1) || w) + " 被灼烧了！"; } },
    { re: /^Combat round (\d+)\.$/, to: function (m, n) { return "战斗第 " + n + " 回合。"; } },
    // —— 等级 / 装备 / 怪物标签 ——
    { re: /^(.+?) Lv\. (\d+) \[([A-Z])\]$/, to: function (m, w, lv, k) { return (translate(w, 1) || w) + " 等级 " + lv + " [" + k + "]"; } },
    { re: /^(.+?) Lv\. (\d+)$/, to: function (m, w, lv) { return (translate(w, 1) || w) + " 等级 " + lv; } },
    { re: /^Lv\. (\d+) (.+)$/, to: function (m, lv, w) { return "等级 " + lv + " " + (translate(w, 1) || w); } },
    { re: /^Lv\. (\d+)$/, to: function (m, lv) { return "等级 " + lv; } },
    { re: /^(\w+) Lv\. (\d+) \((idle)\)$/, to: function (m, w, lv) { return (translate(w, 1) || w) + " 等级 " + lv + "（空闲）"; } },
    { re: /^(\w+) Lv\. (\d+)$/, to: function (m, w, lv) { return (translate(w, 1) || w) + " 等级 " + lv; } },
    // —— 属性 / 倍率 / 增减 ——
    { re: /^([\d.]+)x (STR|INT|VIT|RES|AGI|LUK|CON|SPR)( \+)?$/, to: function (m, v, s, plus) { return v + " 倍 " + s + (plus || ""); } },
    { re: /^\+(\d+) (EXP|EP|HP)$/, to: function (m, n, u) { return "+" + n + " " + (UNIT[u] || u); } },
    { re: /^(\d+) (EP|HP|XP)$/, to: function (m, n, u) { return n + " " + (UNIT[u] || u); } },
    { re: /^\/ ?(\d+) (XP|HP|EP)$/, to: function (m, n, u) { return "/ " + n + " " + (UNIT[u] || u); } },
    // —— 进度 / 计数 ——
    { re: /^(\d+)\/(\d+) (items|recipes|discovered|Rewards|monsters)$/, to: function (m, a, b, w) { return a + "/" + b + " " + (UNIT[w] || w); } },
    { re: /^(\d+) Fragments$/, to: function (m, n) { return n + " 块碎片"; } },
    { re: /^([-\u2212\u2013]?\d+) Fragments · score [x×]([\d.]+)$/, to: function (m, n, s) { return n + " 块碎片 · 得分 ×" + s; } },
    { re: /^Score x([\d.]+)$/, to: function (m, s) { return "得分 ×" + s; } },
    { re: /^Step (\d+) of (\d+)$/, to: function (m, a, b) { return "第 " + a + " 步 / 共 " + b + " 步"; } },
    { re: /^(\d+) (material|materials) stored$/, to: function (m, n) { return "已存 " + n + " " + (m.indexOf("materials") > -1 ? "份材料" : "份材料"); } },
    { re: /^Encounter (\d+)\/(\d+)$/, to: function (m, a, b) { return "遭遇 " + a + "/" + b; } },
    { re: /^(\d+) Encounters$/, to: function (m, n) { return n + " 场遭遇"; } },
    { re: /^(\d+) Monsters$/, to: function (m, n) { return n + " 只怪物"; } },
    { re: /^(\d+) spell learned$/, to: function (m, n) { return "已学 " + n + " 个法术"; } },
    // —— 状态标签 / 区域 ——
    { re: /^(.+) · Incomplete$/, to: function (m, w) { return (translate(w, 1) || w) + " · 未完成"; } },
    { re: /^\[(.+)\]$/, to: function (m, w) { return "［" + (translate(w, 1) || w) + "］"; } },
    // —— 时间 / 时间戳 ——
    { re: /^(.+?) ·$/, to: function (m, w) { var t = translate(w, 1); return t ? t + " ·" : null; } },
    { re: /^just now$/, to: "刚刚" },
    { re: /^(\d+) seconds?$/, to: "$1 秒" },
    { re: /^(\d+) minutes?$/, to: "$1 分" },
    { re: /^(\d+) hours?$/, to: "$1 小时" },
    { re: /^(\d+) days?$/, to: "$1 天" },
    { re: /^(\d+) minutes?, (\d+) seconds?$/, to: "$1 分 $2 秒" },
    { re: /^(\d+) hours?, (\d+) minutes?$/, to: "$1 小时 $2 分" },
    { re: /^(\d+) hours?, (\d+) minutes?, (\d+) (?:seconds?|秒)$/, to: function (m, a, b, c2) { return a + " 小时 " + b + " 分 " + c2 + " 秒"; } },
    { re: /^(\d+) seconds? ago$/, to: "$1 秒前" },
    { re: /^Follow System \((On|Off)\)$/, to: function (m, s) { return "跟随系统（" + (s === "On" ? "开" : "关") + "）"; } },
    { re: /^(\w+) \((On|Off)\)$/, to: function (m, w, s) { var t = dict[norm(w)]; return t ? t + "（" + (s === "On" ? "开" : "关") + "）" : null; } },
    { re: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/, to: function (m, mon, d, y) { return y + "年" + MON[mon] + "月" + Number(d) + "日"; } },
    { re: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4}),? (\d{1,2}):(\d{2})(?::(\d{2}))? ?(AM|PM)$/,
      to: function (m, mon, d, y, h, mi, se, ap) {
        var H = Number(h) % 12; if (ap === "PM") H += 12;
        var pad = function (x) { return (x < 10 ? "0" : "") + x; };
        return y + "年" + MON[mon] + "月" + Number(d) + "日 " + pad(H) + ":" + mi + (se ? ":" + se : "");
      } },
    // 整句模板：日期与数字嵌在句子里，按片段匹配不到
    { re: /^You started playing this savefile (.+?)\.?$/, to: function (m, when) { return "此存档开始于 " + (translate(when, 1) || when); } },
    { re: /^A total of (.+?) have elapsed since you started playing\.?$/, to: function (m, dur) { return "总计已游玩 " + (translate(dur, 1) || dur); } },
    { re: /^The last (\d+) distinct versions of your savefile are backed up automatically before it is loaded, imported, or restored\. A backup is also taken every (\d+) minutes of play, keeping the last (\d+)\.?$/, to: function (m, n, mins, keep) { return "最近 " + n + " 个不同版本的存档会在加载、导入或还原之前自动备份。此外每 " + mins + " 分钟备份一次，保留最近 " + keep + " 个。"; } },
    { re: /^(\d+) minutes? of play, keeping the last$/, to: function (m, n) { return n + " 分钟一次，保留最近"; } },
    { re: /^The last$/, to: "最近" },
    { re: /^([A-Z][\w-]{2,30}) (.+)$/, to: function (m, a, b) { var ta = translate(a, 1), tb = translate(b, 1); if (!ta || !tb || ta === a || tb === b) return null; return ta + tb; } },
    { re: /^(.+?) \+(\d+)%$/, to: function (m, w, n) { var t = translate(w, 1); return t && t !== w ? t + " +" + n + "%" : null; } },
    // 复数回退：英文物品名复数在数据里是单数
    { re: /^(.{3,40}?)s$/, to: function (m, w) { var t = translate(w, 1); return t && t !== w ? t : null; } },
  ];

  function translate(value, depth) {
    var dep = depth || 0;
    if (!value) return null;
    var key = norm(value);
    if (!key || key.length < 2) return null;
    var hit = dict[key];
    if (hit !== undefined) return hit;
    // 大小写回退：日志里常见全小写（goblin nail / Goblin Nail）
    if (key !== key.toLowerCase() || /[a-z]/.test(key)) {
      var title = key.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
      if (title !== key && dict[title] !== undefined) return dict[title];
      var cap = key.charAt(0).toUpperCase() + key.slice(1);
      if (cap !== key && dict[cap] !== undefined) return dict[cap];
    }
    // 兜底子串：不受节点切分影响
    var subTo = key.replace(/(\d+)\s+to\s+(\d+)/g, "$1 → $2");
    if (subTo !== key) return subTo.replace(/\s+/g, " ");

    if (dep < 3) {
      for (var r = 0; r < RULES.length; r++) {
        var rule = RULES[r];
        var mm = key.match(rule.re);
        if (!mm) continue;
        var out2 = typeof rule.to === "function" ? rule.to.apply(null, mm) : key.replace(rule.re, rule.to);
        if (typeof out2 === "string" && out2 && out2 !== key) return out2;
      }
    }
    for (var i = 0; i < reRules.length; i++) {
      var r = reRules[i];
      var rmm = key.match(r.re);
    if (rmm) {
      var rout = typeof r.to === "function" ? r.to.apply(null, rmm) : key.replace(r.re, r.to);
      if (typeof rout === "string" && rout && rout !== key) return rout;
    }
    }
    return null;
  }

  // 只替换文本内容, 保留原有首尾空白, 避免破坏行内布局
  // 伤害行语序重排：[15] to [1 敌人] → [1 敌人] 造成 [15]
  function reorderTo(node) {
    if (!node || node.nodeType !== 3) return false;
    var tv = node.nodeValue.trim().toLowerCase();
    if (tv !== "to" && !/^to\s+\d+$/.test(tv)) return false;

    // 首次遇到时上报真实结构，便于排查
    if (!window.__zhToDumped) {
      window.__zhToDumped = true;
      try {
        var h0 = node.parentNode, up0 = h0 && h0.parentNode;
        window.__zhMiss["[DUMP] " + (up0 ? up0.outerHTML : h0.outerHTML).slice(0, 700)] = 1;
      } catch (e) {}
    }

    var parent = node.parentNode;
    if (!parent) return false;
    var inlineNum = (tv.match(/^to\s+(\d+)$/) || [])[1] || null;

    // 伤害值：向前找兄弟，跳过 Angular 注释节点与空白文本
    var ps = parent.previousSibling;
    while (ps && (ps.nodeType === 8 || (ps.nodeType === 3 && !(ps.textContent || "").trim()))) ps = ps.previousSibling;
    if (!ps) return false;
    var dmg = ps.nodeType === 1 ? (ps.textContent || "").trim() : (ps.nodeValue || "").trim();
    if (!/^\d+$/.test(dmg)) return false;

    var root = parent.parentNode;
    if (!root) return false;
    try {
      node.nodeValue = inlineNum ? ("：对 " + inlineNum + " ") : "：对 ";
      if (ps.nodeType === 1) { ps.textContent = ""; } else { ps.nodeValue = ""; }
      root.removeChild(ps);
      var tail = document.createTextNode("造成 " + dmg);
      var anchor = parent;
      while (anchor.nextSibling) anchor = anchor.nextSibling;
      root.insertBefore(tail, anchor.nextSibling);
      stats.hit++;
      return true;
    } catch (e) { return false; }
  }
  function applyText(node) {
    if (!enabled) return;
    if (window.__zhReorder === true && reorderTo(node)) return;
    var raw = node.nodeValue;
    if (!raw) return;
    var m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m || !m[2]) return;
    var t = translate(m[2]);
    if (t != null && t !== m[2] && node.__zhOrig === undefined) node.__zhOrig = node.nodeValue;
    if (t == null && /[\u4e00-\u9fa5]/.test(m[2])) {
      var s2 = m[2], ch2 = false;
      for (var wk in WORD_SUB) {
        if (s2.indexOf(wk) >= 0) { s2 = s2.split(wk).join(WORD_SUB[wk]); ch2 = true; }
      }
      if (ch2) {
        var pure2 = /^[\u4e00-\u9fa5，。！？：；、（）「」·…—\-\s]+$/.test(s2);
        node.nodeValue = (pure2 ? "" : m[1]) + s2 + (pure2 ? "" : m[3]);
        stats.hit++;
        return;
      }
      var s3 = localizeDate(m[2]);
      if (s3 !== m[2]) {
        var pure3 = /^[\u4e00-\u9fa5，。！？：；、（）「」·…—\-\s0-9年月日]+$/.test(s3);
        node.nodeValue = (pure3 ? "" : m[1]) + s3 + (pure3 ? "" : m[3]);
        stats.hit++;
        return;
      }
    }
    if (t == null) noteMiss(m[2]);
    if (t != null && t !== m[2]) {
      // 纯中文译文不带首尾空格，避免 "战斗 消息" 这种中文夹空格
      var pureCN = !/[A-Za-z]/.test(t);
      node.nodeValue = (pureCN ? "" : m[1]) + t + (pureCN ? "" : m[3]);
      stats.hit++;
      if (window.__zhMiss && window.__zhMiss[m[2].trim()]) delete window.__zhMiss[m[2].trim()];
    }
  }

  function applyAttrs(el) {
    if (!el.getAttribute) return;
    var names = ["placeholder", "title", "aria-label", "alt"];
    for (var i = 0; i < names.length; i++) {
      var v = el.getAttribute(names[i]);
      if (!v) continue;
      var t = translate(v);
      if (t != null && t !== v) el.setAttribute(names[i], t);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { var p = root.parentNode; if (!p || !SKIP_TAGS[p.nodeName]) applyText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (SKIP_TAGS[root.nodeName]) return; applyAttrs(root); }
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && SKIP_TAGS[n.nodeName]) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n = tw.nextNode();
    while (n) {
      try {
        if (n.nodeType === 3) { stats.text++; applyText(n); } else { stats.el++; applyAttrs(n); }
      } catch (e) { stats.err++; }
      n = tw.nextNode();
    }
  }

  // 诊断：把未命中的英文文本收集起来，window.__zhMiss 里可取
  window.__zhMiss = window.__zhMiss || {};
  function noteMiss(raw) {
    var t = raw.trim();
    if (t.length < 2) return;
    if (!/[A-Za-z]/.test(t)) return;
    if (/[\u4e00-\u9fa5]/.test(t)) return;
    if (Object.keys(window.__zhMiss).length >= 300) return;
    window.__zhMiss[t] = (window.__zhMiss[t] || 0) + 1;
  }

  var stats = { text: 0, el: 0, hit: 0, err: 0, sweeps: 0 };
  window.__zhStats = stats;
  // 探测暴露到全局的 Pixi 应用（有 stage + renderer 特征），用于地图标签覆盖层
  window.__zhFindPixi = function () {
    var out = [];
    var names = [];
    try { names = Object.getOwnPropertyNames(window); } catch (e) { return out; }
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (/^(webkit|moz|on|chrome|document|window|self|top|parent|frames|localStorage|sessionStorage)/.test(n)) continue;
      var v;
      try { v = window[n]; } catch (e) { continue; }
      if (!v || typeof v !== "object") continue;
      try {
        if (v.stage && v.renderer) out.push({ key: n, kind: "Application", hasStage: true, children: v.stage.children ? v.stage.children.length : 0 });
        else if (v._renderer && v.stage) out.push({ key: n, kind: "ApplicationLike" });
        else if (v.__PIXI_APP__) out.push({ key: n, kind: "pixiApp" });
        else if (v.application && v.application.stage) out.push({ key: n, kind: "wrapper" });
      } catch (e) {}
    }
    return out;
  };
  window.__zhDiag = function () {
    var shadows = (window.__zhShadows || []).length;
    var openSr = 0;
    var all = document.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) if (all[i].shadowRoot) openSr++;
    return {
      closedCaptured: shadows,
      openShadowRoots: openSr,
      canvases: document.querySelectorAll("canvas").length,
      scannedText: stats.text,
      replaced: stats.hit,
      errors: stats.err
    };
  };

  window.__zhFind = function (needle) {
    var out = [];
    try {
      var scan = function (root) {
        var all = root.querySelectorAll("*");
        for (var i = 0; i < all.length; i++) {
          var e = all[i];
          var t = e.textContent || "";
          if (t.indexOf(needle) >= 0 && t.length < 400) {
            var childHas = false;
            for (var k = 0; k < e.children.length; k++) {
              if ((e.children[k].textContent || "").indexOf(needle) >= 0) { childHas = true; break; }
            }
            if (!childHas) out.push(e.outerHTML.slice(0, 600));
          }
          if (e.shadowRoot) scan(e.shadowRoot);
        }
      };
      scan(document.body);
      (window.__zhShadows || []).forEach(function (sr) { try { scan(sr); } catch (e) {} });
    } catch (e) {}
    if (!out.length) out.push("[body innerHTML 中不存在该文字]");
    return out;
  };
  window.__zhScan = function () { try { walk(document.body); walkShadowRoots(); } catch (e) {} return stats; };

  // 中文搜索支持：把中文查询词反查成英文原文，再参与匹配
  var revDict = null;
  function buildRev() {
    if (revDict) return revDict;
    revDict = Object.create(null);
    for (var k in dict) {
      var v = dict[k];
      if (typeof v === "string" && v && v.length >= 2) {
        if (!revDict[v]) revDict[v] = [];
        revDict[v].push(k);
      }
    }
    return revDict;
  }
  window.__zhToEn = function (q) {
    var rv = buildRev(), out = [];
    for (var zh in rv) { if (zh.indexOf(q) >= 0) out = out.concat(rv[zh]); }
    return out;
  };
  // text 是游戏里的英文原文，q 是用户输入（可能是中文）
  // 英雄名输入安全过滤：只保留可安全序列化且能渲染的字符
  (function () {
    var NAME_OK = /[\u4e00-\u9fa5A-Za-z0-9 \-'.·]/g;
    var hooked = new WeakSet();
    function guard(inp) {
      if (hooked.has(inp)) return;
      hooked.add(inp);
      inp.addEventListener('input', function () {
        var v = inp.value, s = v.match(NAME_OK);
        var clean = s ? s.join('') : '';
        if (clean !== v) {
          var pos = inp.selectionStart;
          inp.value = clean;
          try { inp.setSelectionRange(Math.max(0, pos - (v.length - clean.length)), Math.max(0, pos - (v.length - clean.length))); } catch (e) {}
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }, true);
    }
    function scan() {
      var list = document.querySelectorAll('input[placeholder="Hero Name"], input[placeholder="英雄名字"]');
      for (var i = 0; i < list.length; i++) guard(list[i]);
    }
    window.__zhNameGuard = scan;
    setInterval(scan, 1500);
    scan();
  })();

  window.__zhMatch = function (text, q) {
    if (!q) return true;
    var t = String(text == null ? "" : text).toLowerCase();
    var k = String(q).trim().toLowerCase();
    if (t.indexOf(k) >= 0) return true;
    if (!/[\u4e00-\u9fa5]/.test(k)) return false;
    var ens = window.__zhToEn(k);
    for (var i = 0; i < ens.length; i++) { if (t.indexOf(String(ens[i]).toLowerCase()) >= 0) return true; }
    return false;
  };

  // 让 Angular DatePipe 等走中文区域设置（en-US 的 "Nov 28, 2026" → "2026年11月28日"）
  (function () {
    if (typeof Intl === "undefined" || !Intl.DateTimeFormat) return;
    var Orig = Intl.DateTimeFormat;
    function isEnglishLike(loc) {
      if (loc === undefined || loc === null || loc === "") return true;
      var s = Array.isArray(loc) ? loc[0] : loc;
      if (typeof s !== "string") return false;
      return /^en([-_]|$)/i.test(s);
    }
    function Patched(locales, options) {
      return new Orig(isEnglishLike(locales) ? "zh-CN" : locales, options);
    }
    Patched.prototype = Orig.prototype;
    Patched.supportedLocalesOf = Orig.supportedLocalesOf.bind(Orig);
    try { Intl.DateTimeFormat = Patched; window.__zhLocalePatch = true; } catch (e) {}
  })();

  var MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
  function localizeDate(s) {
    return s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s*(\d{4})/g,
      function (_, mon, day, year) { return year + " 年 " + MONTHS[mon] + " 月 " + day + " 日"; });
  }
  window.__zhDateSub = localizeDate;

  // 诊断探针：定位某段文本在 DOM 里的真实位置
  window.__zhProbe = function (kw) {
    kw = kw || 'Nov';
    var out = [];
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_ALL, null);
    var n;
    while ((n = tw.nextNode())) {
      var v = n.nodeType === 3 ? n.nodeValue : (n.nodeType === 1 ? n.getAttribute && n.getAttribute('title') : null);
      if (!v || String(v).indexOf(kw) < 0) continue;
      var p = n.parentNode;
      out.push({
        nodeType: n.nodeType,
        text: String(v).slice(0, 120),
        tag: p && p.nodeName,
        cls: p && p.className,
        inShadow: !!(p && p.getRootNode && p.getRootNode() instanceof ShadowRoot),
        translatable: null
      });
      if (out.length >= 8) break;
    }
    var cv = [], all = document.querySelectorAll('canvas');
    for (var i = 0; i < all.length; i++) cv.push({ w: all[i].width, h: all[i].height, cls: all[i].className });
    return { hits: out, canvas: cv, layerVer: (window.__zhT ? 'loaded' : 'missing') };
  };

  window.__zhT = function (x) { try { var t = translate(x); return t == null ? x : t; } catch (e) { return x; } };

  // 中英混排时按白名单替换个别术语（整串匹配失败的兜底）
  var WORD_SUB = {
    "Legacy": "传承", "Legacies": "传承",
    "Mods": "模组", "Mod": "模组", "mod.io": "mod.io",
    "Steam": "Steam", "Demo": "试玩版", "demo": "试玩版",
    "Discord": "Discord", "itch": "itch", "Galaxy": "Galaxy"
  };

  var pending = new Set();
  var scheduled = false;
  function schedule(node) {
    pending.add(node);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () {
      scheduled = false;
      var list = Array.from(pending);
      pending.clear();
      for (var i = 0; i < list.length; i++) { try { walk(list[i]); } catch (e) {} }
    });
  }

  function walkShadowRoots() {
    var all = document.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var sr = all[i].shadowRoot;
      if (sr) { try { walk(sr); } catch (e) {} }
    }
    // closed shadow root：只能靠 attachShadow 时留下的引用
    var cap = window.__zhShadows || [];
    for (var j = 0; j < cap.length; j++) {
      try { walk(cap[j]); } catch (e) {}
    }
  }

  function startObserver() {
    var mo = new MutationObserver(function (muts) {
      if (!enabled) return;
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "characterData") { schedule(m.target); continue; }
        for (var k = 0; k < m.addedNodes.length; k++) {
          var n = m.addedNodes[k];
          if (n.nodeType === 3 || n.nodeType === 1) schedule(n);
        }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label"] });
  }

  // 屏蔽遥测/错误上报：上游 api.gameanalytics.com、api.rollbar.com 在部分网络下会 504，
  // 白白拖慢启动（实测 +20s）并刷满控制台。只拦这两个域名，其余请求原样放行。
  function silenceTelemetry() {
    if (window.__zhNoTelemetry === false) return;
    var BLOCK = [/^https?:\/\/api[.]gameanalytics[.]com/i, /^https?:\/\/api[.]rollbar[.]com/i];
    var blocked = function (u) { return typeof u === "string" && BLOCK.some(function (r) { return r.test(u); }); };
    try {
      var open = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (method, url) {
        if (blocked(url)) { this.__zhBlocked = true; this.__zhUrl = url; }
        return open.apply(this, arguments);
      };
      var send = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.send = function () {
        if (this.__zhBlocked) { try { this.abort(); } catch (e) {} return; }
        return send.apply(this, arguments);
      };
    } catch (e) {}
    try {
      var of = window.fetch;
      if (of) window.fetch = function (input) {
        var u = typeof input === "string" ? input : (input && input.url) || "";
        if (blocked(u)) return Promise.resolve(new Response("{}", { status: 200, headers: { "content-type": "application/json" } }));
        return of.apply(this, arguments);
      };
    } catch (e) {}
  }
  silenceTelemetry();

  // 注销 Service Worker：它会缓存 /_zh/* 导致汉化层更新不生效
  try {
    if ("serviceWorker" in navigator && window.__zhKeepSW !== true) {
      navigator.serviceWorker.getRegistrations().then(function (rs) {
        rs.forEach(function (r) { try { r.unregister(); } catch (e) {} });
      }).catch(function () {});
    }
  } catch (e) {}

  // PIXI 若暴露到全局，直接拦 Text/BitmapText 的文本赋值
  (function () {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var P = window.PIXI;
      if (P && P.Text && !P.Text.__zhHooked) {
        try {
          var proto = P.Text.prototype;
          var desc = Object.getOwnPropertyDescriptor(proto, "text");
          if (desc && desc.set) {
            var origSet = desc.set, origGet = desc.get;
            Object.defineProperty(proto, "text", {
              configurable: true,
              get: origGet,
              set: function (v) {
                if (typeof v === "string") { var t = translate(v); if (t != null) v = t; }
                return origSet.call(this, v);
              }
            });
          }
          P.Text.__zhHooked = true;
        } catch (e) {}
      }
      if (tries > 60 || (window.PIXI && window.PIXI.Text && window.PIXI.Text.__zhHooked)) clearInterval(timer);
    }, 500);
  })();

  // 捕获 Shadow Root（含 mode: closed，外部查不到但能在创建时留住引用）
  window.__zhShadows = window.__zhShadows || [];
  (function () {
    try {
      var orig = Element.prototype.attachShadow;
      if (!orig || orig.__zhHooked) return;
      Element.prototype.attachShadow = function (init) {
        var sr = orig.apply(this, arguments);
        try { if (sr) window.__zhShadows.push(sr); } catch (e) {}
        return sr;
      };
      Element.prototype.attachShadow.__zhHooked = true;
    } catch (e) {}
  })();

  // canvas 文本：PixiJS 用 Canvas2D 绘制文字，DOM 层够不着，只能 hook 绘制调用
  function hookCanvasText() {
    try {
      var proto = CanvasRenderingContext2D.prototype;
      ["fillText", "strokeText"].forEach(function (k) {
        var orig = proto[k];
        if (!orig || orig.__zhHooked) return;
        proto[k] = function (text) {
          if (typeof text === "string" && text.length > 0) {
            try {
              window.__zhCanvasLog = window.__zhCanvasLog || [];
              if (window.__zhCanvasLog.length < 4000) window.__zhCanvasLog.push(text);
            } catch (e0) {}
          }
          if (typeof text === "string" && text.length > 1 && text.length < 200) {
            var t = translate(text);
            if (t != null && t !== text) arguments[0] = t;
            else if (/[A-Za-z]{3}/.test(text) && !/[\u4e00-\u9fa5]/.test(text)) {
              try {
                window.__zhCanvasMiss = window.__zhCanvasMiss || [];
                if (window.__zhCanvasMiss.indexOf(text) < 0 && window.__zhCanvasMiss.length < 300) window.__zhCanvasMiss.push(text);
              } catch (e2) {}
            }
          }
          return orig.apply(this, arguments);
        };
        proto[k].__zhHooked = true;
      });
    } catch (e) {}
  }
  hookCanvasText();

  function boot() {
    var VER = window.__zhV || String(Date.now());
    fetch(DICT_URL + "?v=" + VER, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        for (var k in j) { var key = norm(k); if (key) dict[key] = j[k]; }
        window.__zhLayer = { dict: dict, translate: translate, walk: walk, setEnabled: function (v) { enabled = !!v; if (v) walk(document.body); } };
        document.documentElement.setAttribute("lang", "zh-CN");
        try { document.title = "重塑王国"; } catch (e) {}
        walk(document.body);
        startObserver();

        // 把没匹配上的英文上报给本地代理，便于集中排查（只上报，不影响游戏）
        var reported = {};
        setInterval(function () {
          var miss = window.__zhMiss || {};
          var batch = {};
          var n = 0;
          for (var k in miss) {
            if (reported[k]) continue;
            batch[k] = miss[k];
            reported[k] = 1;
            if (++n >= 120) break;
          }
          if (!n) return;
          try {
            try { var k = "_zh_miss"; var old = JSON.parse(localStorage.getItem(k) || "{}"); batch.forEach(function (x) { old[x] = 1; }); localStorage.setItem(k, JSON.stringify(old)); } catch (e) {}
          } catch (e) {}
        }, 4000);

        // 兜底：Angular 高频重渲染时观察者可能漏事件，定时补扫
        var ticks = 0;
        setInterval(function () {
          ticks++;
          if (!enabled || !document.body) return;
          if (ticks > 85 && ticks % 7 !== 0) return; // 稳定后降频
          try { walk(document.body); walkShadowRoots(); } catch (e) {}
        }, 400);
        console.log("[zh-layer] 界面词条 " + Object.keys(dict).length + " 条");
      })
      .catch(function (e) { console.warn("[zh-layer] 字典加载失败", e); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();