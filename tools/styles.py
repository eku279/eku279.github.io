#!/usr/bin/env python3
"""Bring the public Style menu (/styles/ and /styles/uk/) up to date with Edison's private one.

    python3 tools/styles.py PRIVATE.json                               # what is new, and what is still missing
    python3 tools/styles.py PRIVATE.json --words W.json --img DIR --write

PRIVATE.json  styles.json of the private page.
W.json        public descriptions for new styles: {"<id>": {"en": "...", "uk": "..."}}.
              Also used to correct the description of a style that is already public.
DIR           pictures of the private page, <id>.jpg (only the new or changed ones are needed).
--skip a,b    pictures that must not be public (a credit is missing, for example).

What it takes care of:
- The marks "use more" and "not for me", the verdicts and where a style was used never leave the private page.
- A picture from a post that is not out yet waits until the day after its date.
- Styles already public stay, with their descriptions. Nothing is ever removed.
"""
import argparse, datetime, json, pathlib, re, shutil, struct, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "styles"
KEYS = ["id", "name", "kind", "family", "good", "img", "link"]
# names of Edison's own projects and tools: working notes, not for visitors
PRIVATE_WORDS = re.compile(
    r"edi2730|koly\.bolyt|english\.cherez|\bSuno\b|Outlier|Коли болить|Англійська через|Through the Bible|\bCREATE\b|"
    r"Pure in Heart|Lemo-?Opuscar|\bskills?\b|Edison|Едісон|Reformed Explainer|Реформований пояснювач|faith-reel-maker|Style menu\)|not for me|use more|Skinia|Скинія|\s…\W*$", re.I)


def load(path):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def save(path, rows):
    path.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows) + "\n]\n", encoding="utf-8")


def jpeg_size(data):
    i = 2
    while data[:2] == b"\xff\xd8" and i + 9 < len(data):
        marker, length = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        i += 2 + length
    return None


def waits(style, today):
    """Why this style's picture can't be public yet, or an empty string."""
    where = style.get("where") or ""
    dates = re.findall(r"20\d\d-\d\d-\d\d", where)
    if dates and max(dates) >= today:
        return "post of " + max(dates) + " is not out yet"
    if where and not dates:
        return "no date in 'where', so it is not clear whether the post is out"
    return ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("private")
    ap.add_argument("--words")
    ap.add_argument("--img")
    ap.add_argument("--skip", default="")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--today", default=(datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=2)).date().isoformat())
    a = ap.parse_args()

    private = load(a.private)
    words = load(a.words) if a.words else {}
    skip = {s.strip() for s in a.skip.split(",") if s.strip()}
    en, uk = load(PAGE / "styles.json"), load(PAGE / "uk" / "styles.json")
    if [s["id"] for s in en] != [s["id"] for s in uk]:
        sys.exit("ERROR: styles/styles.json and styles/uk/styles.json don't list the same styles")
    pub, pub_uk = {s["id"]: s for s in en}, {s["id"]: s for s in uk}
    ids = [s["id"] for s in private]
    if len(set(ids)) != len(ids) or not all(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", i) for i in ids):
        sys.exit("ERROR: an id in the private list is doubled or badly formed")
    lost = [i for i in pub if i not in ids]
    if lost:
        sys.exit("ERROR: public styles missing from the private list (was it read in full?): " + ", ".join(lost))
    unknown = [i for i in words if i not in ids]
    if unknown:
        sys.exit("ERROR: descriptions for unknown styles: " + ", ".join(unknown))

    config = (ROOT / "tools/twins/config.json").read_text(encoding="utf-8")
    errors, need_words, need_img, waiting, news, copies = [], [], [], [], [], []

    for i, w in words.items():
        for lang in ("en", "uk"):
            text = (w.get(lang) or "").strip()
            bad = PRIVATE_WORDS.search(text)
            if not text or not re.search(r"[.?!]$", text):
                errors.append(f"{i}: the {lang} description is empty or doesn't end with a full stop")
            elif bad:
                errors.append(f"{i}: the {lang} description names something private: {bad.group(0)}")
        if not re.search(r"[іїєґІЇЄҐа-яА-Я]", w.get("uk") or ""):
            errors.append(f"{i}: the uk description is not in Ukrainian")

    for s in private:
        i = s["id"]
        if i not in pub:
            if s.get("status") == "Retired" or "not for me" in (s.get("verdict") or ""):
                continue
            if i not in words:
                need_words.append(f"{i} | {s['name']} | {s['good']}")
                continue
            if PRIVATE_WORDS.search(s["name"]):
                errors.append(f"{i}: the name says something private")
            cover = s["type"] != "Style"
            row = {"id": i, "name": s["name"],
                   "kind": s["type"] if cover else {"Both": "Video and slides"}.get(s["medium"], s["medium"]),
                   "family": "" if cover else s["family"], "good": "", "img": "", "link": ""}
            pub[i], pub_uk[i] = dict(row), dict(row)
            news.append("new style: " + i)
            for label in (row["kind"], row["family"]):
                if label and f'\\"{label}\\"' not in config:
                    print(f'NOTE: "{label}" has no Ukrainian word yet. Add it to SHOW in tools/twins/config.json (entry "styles")')
        if i in words:
            for rows, lang in ((pub, "en"), (pub_uk, "uk")):
                if rows[i]["good"] != words[i][lang].strip():
                    rows[i]["good"] = words[i][lang].strip()
                    if "new style: " + i not in news:
                        news.append(f"new {lang} description: {i}")

        if not s.get("img"):
            continue
        source = pathlib.Path(a.img) / f"{i}.jpg" if a.img else None
        have = bool(source and source.exists())
        target = PAGE / "img" / f"{i}.jpg"
        if pub[i]["img"] and not (have and source.read_bytes() != target.read_bytes()):
            continue
        why = "left out with --skip" if i in skip else waits(s, a.today)
        if why:
            waiting.append(f"{i}: {why}")
            continue
        if not have:
            need_img.append(i)
            continue
        data = source.read_bytes()
        if jpeg_size(data) != (400, 500) or len(data) > 150_000:
            errors.append(f"{i}: the picture must be a JPEG of 400 x 500 under 150 KB")
            continue
        copies.append((source, target))
        news.append(("changed" if pub[i]["img"] else "new") + " picture: " + i)
        for rows in (pub, pub_uk):
            rows[i]["img"] = f"img/{i}.jpg"
            sample = s.get("sample") or ""
            if re.match(r"https://www\.instagram\.com/(p|reel)/", sample):
                rows[i]["link"] = sample

    for title, items in (("ERROR", errors), ("NEEDS A DESCRIPTION in both languages", need_words),
                         ("NEEDS ITS PICTURE in --img", need_img), ("PICTURE WAITS", waiting), ("CHANGE", news)):
        for x in items:
            print(f"{title}: {x}")
    if errors:
        sys.exit(1)
    if not news:
        print("Nothing new to publish" + (" yet: see what is needed above." if need_words or need_img else "."))
        return
    if not a.write:
        print("Nothing written yet: add --write.")
        return
    for source, target in copies:
        shutil.copyfile(source, target)
    for path, rows in ((PAGE / "styles.json", pub), (PAGE / "uk" / "styles.json", pub_uk)):
        save(path, [{k: rows[i][k] for k in KEYS} for i in ids if i in rows])
    print(f"Written: {len(pub)} styles, {sum(bool(s['img']) for s in pub.values())} with a picture.")


if __name__ == "__main__":
    main()
