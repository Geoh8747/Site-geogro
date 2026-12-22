#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
  echo "Baixando as dependencias da NovaPlay..."
  npm install
fi
npm run dev
