"""Build pidtrymka/index.html: verses come from interpreter/bible, letters from letters.json."""
from html import escape
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
BIBLE = HERE.parent / "interpreter/bible"
# Acts is not in the Ukrainian file of letters, so each book names its file.
FILES = {"ACT": {"uk": "gospels", "en": "history"}}


def verse(lang, book, chapter, number):
    for name in {FILES.get(book, {}).get(lang), "letters", "gospels", "history"} - {None}:
        path = BIBLE / f"{lang}-{name}.json"
        if path.exists():
            data = json.loads(path.read_text("utf-8"))
            if book in data:
                return " ".join(data[book]["v"][chapter][number].split())
    raise SystemExit(f"Verse not found: {lang} {book} {chapter}:{number}")


def both(match):
    book, chapter, first, last = match[1], match[2], int(match[3]), int(match[4] or match[3])
    out = []
    for tag, lang in (("u-a", "uk"), ("e-n", "en")):
        text = " ".join(verse(lang, book, chapter, str(n)) for n in range(first, last + 1))
        out.append(f"<{tag}>{escape(text, quote=False)}</{tag}>")
    return "".join(out)


def letter(item):
    def t(uk, en):
        return f"<u-a>{escape(uk, quote=False)}</u-a><e-n>{escape(en, quote=False)}</e-n>"
    i = item["id"]
    if item.get("only") == "en":
        body = f'<div class="txt" lang="en" id="t-{i}">{escape(item["ten"], quote=False)}</div>'
        body += f'<u-a><p class="gl">{escape(item["gloss"], quote=False)}</p></u-a>'
    else:
        body = "".join(f'<{tag}><div class="txt" lang="{lang}">{escape(item[key], quote=False)}</div></{tag}>'
                       for tag, lang, key in (("u-a", "uk", "tuk"), ("e-n", "en", "ten")))
    return (f'<details id="l-{i}"><summary><b>{t(item["uk"][0], item["en"][0])}</b>'
            f'<small>{t(item["uk"][1], item["en"][1])}</small></summary><div class="let">{body}'
            f'<button type="button" class="copy" hidden>{t("Скопіювати", "Copy")}</button></div></details>')


page = (HERE / "template.html").read_text("utf-8")
page = re.sub(r"\{\{V (\w+) (\d+):(\d+)(?:-(\d+))?\}\}", both, page)
page = page.replace("{{LETTERS}}", "\n".join(map(letter, json.loads((HERE / "letters.json").read_text("utf-8")))))
assert "{{" not in page, "a mark was left in the page"
(HERE / "index.html").write_text(page, "utf-8")
print("pidtrymka/index.html", len(page.encode()) // 1024, "KB")
