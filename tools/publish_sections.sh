#!/bin/bash
# Put finished passages of sections/ on the live site, also while others are publishing.
#   tools/publish_sections.sh "Genesis 11 to 24" genesis        (book ids = file names in sections/data)
# Takes only those books from the working folder, puts them on the newest main, rebuilds the lists and pushes.
set -e
cd "$(dirname "$0")/.."
msg="$1"; shift
git fetch -q origin main
git cat-file -e origin/main:sections/index.html 2>/dev/null || { echo "The page is not on main yet. Nothing was changed; try again later."; exit 2; }
keep=$(mktemp -d)
for b in "$@"; do cp "sections/data/$b.json" "$keep/"; done
for try in 1 2 3 4 5 6; do
  git fetch -q origin main
  git checkout -q -B main origin/main -f
  cp "$keep"/*.json sections/data/
  python3 tools/sections.py --index
  python3 tools/passages.py
  python3 tools/topics.py
  python3 tools/readings.py
  python3 tools/sitemap.py
  git add -A chapters sections topics bible/passages.json sitemap.xml sitemap-main.xml
  git commit -qm "Passages: $msg" || { echo "Nothing new"; exit 0; }
  git push -q origin main && { echo "Published: $msg"; exit 0; }
  sleep $((RANDOM % 15 + 5))
done
echo "Could not push after 6 tries; the books are in $keep"; exit 1
