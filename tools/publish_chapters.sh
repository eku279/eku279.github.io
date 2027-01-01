#!/bin/bash
# Put finished books of chapters/ on the live site, also while others are publishing.
#   tools/publish_chapters.sh "Psalms 1 to 20" psalms        (book ids = file names in chapters/data)
# Takes only those books from the working folder, puts them on the newest main, rebuilds the lists and pushes.
set -e
cd "$(dirname "$0")/.."
msg="$1"; shift
git fetch -q origin main
git cat-file -e origin/main:chapters/index.html 2>/dev/null || { echo "The page is not on main yet. Nothing was changed; try again later."; exit 2; }
keep=$(mktemp -d)
for b in "$@"; do cp "chapters/data/$b.json" "$keep/"; done
for try in 1 2 3 4 5 6; do
  git fetch -q origin main
  git checkout -q -B main origin/main -f
  cp "$keep"/*.json chapters/data/
  python3 tools/chapters.py --index
  python3 tools/passages.py
  python3 tools/topics.py
  python3 tools/readings.py
  python3 tools/sitemap.py
  git add -A chapters sections topics bible/passages.json sitemap.xml sitemap-main.xml
  git commit -qm "Chapters: $msg" || { echo "Nothing new"; exit 0; }
  git push -q origin main && { echo "Published: $msg"; exit 0; }
  sleep $((RANDOM % 15 + 5))
done
echo "Could not push after 6 tries; the books are in $keep"; exit 1
