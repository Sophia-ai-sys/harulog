@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 하루로그 (HaruLog) 로컬 서버를 시작합니다...
echo 브라우저가 열리면 http://localhost:8765 에서 이용하세요.
echo 종료하려면 이 창을 닫거나 Ctrl+C를 누르세요.
start "" "http://localhost:8765"
python -m http.server 8765
