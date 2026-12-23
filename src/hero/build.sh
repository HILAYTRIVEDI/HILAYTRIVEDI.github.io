#!/usr/bin/env bash
# Bundles src/hero/hero.js with three.js into assets/hero.min.js, the file the site loads.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund --no-package-lock
node_modules/.bin/esbuild hero.js --bundle --minify --format=iife --legal-comments=none --log-level=warning --outfile=../../assets/hero.min.js
