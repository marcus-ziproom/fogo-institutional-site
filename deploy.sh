#!/usr/bin/env bash
set -euo pipefail

REPO="marcus-ziproom/fogo-institutional-site"
cd "$(dirname "$0")"

git add .
git commit -m "Update Fogo institutional site" || true
git push

echo "Ensure GitHub Pages source is set to main:/docs"
echo "Then visit: https://marcus-ziproom.github.io/fogo-institutional-site/"
