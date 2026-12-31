#!/bin/sh
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "Node.js 18 or newer is needed: https://nodejs.org"; exit 1; }
exec node server.js
