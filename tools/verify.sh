#!/usr/bin/env bash
cd "/d/自制产物/ReForm Kingdom 汉化"
sleep 2
echo "== status =="
curl -sS http://127.0.0.1:8788/_zh/status; echo
echo "== html 注入 =="
curl -sS http://127.0.0.1:8788/game | grep -oE "<html[^>]*>|layer\.(js|css)" | head -5
echo "== 数据层替换 =="
curl -sS http://127.0.0.1:8788/json/all.json -o /tmp/zh-all.json
node -e "const j=require('/tmp/zh-all.json');const eq=Object.values(j.equipment).filter(e=>/净化短刺|魔金链镰|霜钢/.test(e.name));console.log(eq.slice(0,3).map(e=>e.name).join(" | "));console.log("equipment 总数",j.equipment.length)"
echo "== 界面层替换（chunk 字面量）=="
curl -sS http://127.0.0.1:8788/main-PJJ6SC4C.js -o /tmp/zh-main.js
grep -c "世界与地图\|战斗指令\|进入城镇" /tmp/zh-main.js || true
echo "== 未替换的对照 =="
grep -c "World & Maps" /tmp/zh-main.js || true