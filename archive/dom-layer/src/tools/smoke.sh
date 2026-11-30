#!/usr/bin/env bash
cd "/d/自制产物/ReForm Kingdom 汉化"
rm -rf .cache/zh .cache/verify
node server/zh-server.mjs --port 8788 > .cache/server.log 2>&1 &
SRV=$!
sleep 2
echo "== 版本/词条 =="
curl -sS http://127.0.0.1:8788/_zh/status; echo
echo "== 页面注入 =="
curl -sS http://127.0.0.1:8788/game | grep -oE "lang=\"zh-CN\"|layer\.js" | sort -u
echo "== 静态资源透传 =="
curl -sS -o /dev/null -w "splash %{http_code} %{size_download}\n" http://127.0.0.1:8788/asset/splash-game.png
curl -sS -o /dev/null -w "atlas  %{http_code} %{size_download}\n" http://127.0.0.1:8788/art/spritesheets/monster.webp
echo "== 二次访问命中缓存 =="
curl -sS -o /dev/null -w "again  %{http_code}\n" http://127.0.0.1:8788/asset/splash-game.png
curl -sS http://127.0.0.1:8788/_zh/status; echo
kill $SRV 2>/dev/null
tail -3 .cache/server.log