#!/bin/sh
# Plan B: el juego corre en esta computadora y los celulares entran por el Wi-Fi de la casa.
cd "$(dirname "$0")" && python3 server/bingo_server.py "$@"
