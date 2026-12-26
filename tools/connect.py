"""Link the catechism and the daily reading to videos in the Reformed Library.

Reads the library's public list and writes two small files the pages load:
  catechism/videos.json  the hand-picked videos for each question (from videos-map.json)
  today/videos.json      every video on a passage in John, so each new day finds its own
A video that has left the library drops out here, so no page links to a dead video.

    python3 tools/connect.py [path to a local library.json]
"""
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIBRARY = "https://eku279.github.io/reformed-library/library.json"
JOHN = 43


def load(path=None):
    if path:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    with urllib.request.urlopen(LIBRARY, timeout=60) as r:
        return json.load(r)


def minutes(item):
    return max(1, round(item.get("n", 0) / 60))


def catechism(videos):
    folder = ROOT / "catechism"
    picks = json.loads((folder / "videos-map.json").read_text(encoding="utf-8"))
    baptist = json.loads((folder / "baptist-catechism-1695.uk.json").read_text(encoding="utf-8"))["questions"]
    same = {str(q["number"]): picks["w"].get(str(q["same_as_wsc"]), []) for q in baptist if q.get("same_as_wsc")}
    chosen = {"w": picks["w"], "b": {**same, **picks["b"]}}
    wanted = {v for part in chosen.values() for ids in part.values() for v in ids}
    gone = sorted(wanted - videos.keys())
    out = {k: {n: [v for v in ids if v in videos] for n, ids in sorted(part.items(), key=lambda x: int(x[0]))} for k, part in chosen.items()}
    out = {k: {n: ids for n, ids in part.items() if ids} for k, part in out.items()}
    out["v"] = {v: [videos[v]["t"], minutes(videos[v])] for v in sorted(wanted & videos.keys())}
    return out, gone


def john(items):
    """[video id, title, minutes, chapter, first verse, last verse] for each language."""
    out = {}
    for lang, source in (("en", 0), ("ua", 1)):
        rows = [[i["i"], i["t"], minutes(i), *r[1:]] for i in items if i["s"] == source for r in i.get("r", []) if r[0] == JOHN and len(r) == 4]
        out[lang] = sorted(rows, key=lambda r: (r[3:], r[0]))
    return out


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    items = load(*sys.argv[1:2])["items"]
    if len(items) < 5000:
        sys.exit(f"The library list has only {len(items)} items, so something is wrong with it. Nothing was changed.")
    cat, gone = catechism({i["i"]: i for i in items if i["s"] == 1})
    save(ROOT / "catechism/videos.json", cat)
    day = john(items)
    save(ROOT / "today/videos.json", day)
    print(f"catechism: {len(cat['w'])} + {len(cat['b'])} questions, {len(cat['v'])} videos; John: {len(day['ua'])} Ukrainian, {len(day['en'])} English")
    if gone:
        print("No longer in the library, left out:", ", ".join(gone))


if __name__ == "__main__":
    main()
