#!/bin/bash
# Put finished books of chapters/ on the live site, also while others are publishing.
#   tools/publish_chapters.sh "Psalms 1 to 20" psalms        (book ids = file names in chapters/data)
# Takes only those books from the working folder, puts them on the newest main, rebuilds the lists and pushes.
set -e
cd "$(dirname "$0")/.."
msg="$1"; shift
keep=$(mktemp -d)
for b in "$@"; do cp "chapters/data/$b.json" "$keep/"; done
for try in 1 2 3 4 5 6; do
  git fetch -q origin main
  git checkout -q -B main origin/main -f
  [ -f chapters/index.html ] || { cp "$keep"/*.json chapters-waiting/ 2>/dev/null || true; echo "The page is not on main yet. Nothing was published; the books are in $keep"; exit 2; }
  cp "$keep"/*.json chapters/data/
  python3 tools/chapters.py --index
  python3 tools/passages.py
  python3 tools/sitemap.py
  git add chapters/data bible/passages.json sitemap.xml
  git commit -qm "Chapters: $msg" || { echo "Nothing new"; exit 0; }
  git push -q origin main && { echo "Published: $msg"; exit 0; }
  sleep $((RANDOM % 15 + 5))
done
echo "Could not push after 6 tries; the books are in $keep"; exit 1
