@echo off
rem Plan B: el juego corre en esta computadora y los celulares entran por el Wi-Fi de la casa.
cd /d "%~dp0"
py -3 server\bingo_server.py %* || python server\bingo_server.py %*
pause
