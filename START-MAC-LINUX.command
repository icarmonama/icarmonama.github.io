#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
    exec python3 run_portfolio.py
fi
printf '%s\n' 'Python 3 is required: https://www.python.org/downloads/'
read -r answer
