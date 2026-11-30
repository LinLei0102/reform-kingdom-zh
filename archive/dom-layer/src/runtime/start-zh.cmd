@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 启动汉化层: http://127.0.0.1:8789/game
node server/zh-server.mjs --port 8789
pause