"""Put the words of a page that is drawn by its script into the page itself, as plain HTML, for readers and search tools that run no scripts.

    python3 tools/plain_text.py            writes the text into every page listed in PAGES
    python3 tools/plain_text.py --check    only says whether the text still matches the page's data

Run it after every change to the words of one of these pages; if somebody forgets, GitHub does it (.github/workflows/readings.yml). The text is taken from the page's own data, never typed here. It stands between
<!--plain--> and <!--/plain--> in the element that the script fills, so the script replaces it when it starts. While the scripts load, it isn't shown:
nobody sees two versions or the wrong language for a moment. If the page's script breaks, the text appears.
Ukrainian is given in full; the other languages only as a list of titles, because the page has to stay light on a phone.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
START, END = "<!--plain-->", "<!--/plain-->"
HEAD = ("<script>{const c=document.documentElement.classList;c.add('scripted');addEventListener('error',e=>{if(e.message)c.remove('scripted')})}</script>"
        "<style>.scripted .plain{display:none}.plain{max-width:42em;margin:auto;padding:24px 18px 48px}.plain :is(h1,h2,h3){margin:1.4em 0 .4em}.plain :is(p,ul,ol,blockquote){margin:.6em 0}"
        ".plain :is(ul,ol){padding-left:1.4em}.plain blockquote{border-left:4px solid;padding-left:14px}.plain cite{display:block;font-style:normal}</style>")


def tag(name, inner, attrs=""):
    return f"<{name}{attrs}>{inner}</{name}>" if inner else ""


def items(name, rows):
    return tag(name, "".join(tag("li", r) for r in rows))


def label(page, name):
    """A label of the Ukrainian texts in the page's script, such as  myth:'Поширена помилка'."""
    m = re.search(r"\b%s:(['\"])(.*?)\1" % name, page)
    if not m:
        sys.exit(f"plain_text.py: the label “{name}” is not in the page any more")
    return m[2]


def doctrines(page):
    data = json.JSONDecoder().raw_decode(page[page.index("const G=") + 8:])[0]
    uk, en = page[page.index("\nuk:{title:"):page.index("\nen:{title:")], page[page.index("\nen:{title:"):]
    keys = {k: re.search(r"\b%s:\['(.*?)'" % k, uk[uk.index("keys:{"):])[1] for k in ("all", "prot", "ref", "diff")}
    foot = lambda part: re.search(r"foot:`(.*?)`", part, re.S)[1].replace("${SITE}", "https://eku279.github.io").replace("\n", "")
    out = [tag("h1", label(uk, "title")), tag("p", label(uk, "lead")), tag("p", label(uk, "draft"))]
    for g in data:
        out += [tag("h2", g["uk"][0]), tag("p", g["uk"][1])]
        for d in g["items"]:
            x = d["uk"]
            out += [f'<article id="{d["id"]}">', tag("h3", x["title"]), tag("p", f"{keys[d['level']]}. {x['summary']}"), tag("blockquote", x["verse"] + tag("cite", x["key"])),
                    *(tag("p", p) for p in x["text"]),
                    tag("p", f"<b>{label(uk, 'myth')}: {x['misunderstanding'][0]}</b> {x['misunderstanding'][1]}"), tag("p", f"<b>{label(uk, 'why')}.</b> {x['why']}"),
                    tag("p", x["differ"] and f"<b>{label(uk, 'differ')}.</b> {x['differ']}"), tag("p", f"<b>{label(uk, 'read')}:</b> {'; '.join(x['read'])}"),
                    tag("p", f"<b>{label(uk, 'ask')}.</b>"), items("ul", x["ask"]), "</article>"]
    out += [foot(uk), '<div lang="en">', tag("h2", label(en, "title")), tag("p", label(en, "draft")),
            items("ul", (f"<b>{d['en']['title']}</b>: {d['en']['summary']}" for g in data for d in g["items"])), foot(en), "</div>"]
    return "".join(out)


def growing(page):
    data = json.JSONDecoder().raw_decode(page[page.index("const D=") + 8:])[0]
    uk = page[page.index("\nua:{name:"):page.index("\nconst Q=")]
    foot = re.search(r"\bua:\[(.*?)\]\}", page[page.index("foot:{en:"):], re.S)[1]
    insta = re.search(r"\bIG='(.*?)'", page)[1]
    foot = [m.replace("'+IG+'", insta) for m in re.findall(r"'((?:'\+IG\+'|[^'])*)'", foot)]
    steps = re.findall(r"'(.*?)'", re.search(r"steps:\[(.*?)\]", uk)[1])
    out = [tag("h1", label(uk, "name")), tag("p", re.search(r'<meta name="description" content="(.*?\.) ', page)[1])]
    for n, l in enumerate(data["L"], 1):
        x = l["ua"]
        out += [f'<article id="lesson-{n}">', tag("h2", f"{label(uk, 'lesson')} {n}. {x['t']}"), tag("p", x["s"]),
                tag("p", f"<b>{label(uk, 'read')}:</b> {'; '.join(r[0] for r in x['read'])}"),
                tag("p", f"<b>{steps[2]}.</b> {x['ctx']}"), tag("p", x["look"]), items("ul", (f"{v}: {s}" for v, s in x["parts"])),
                tag("p", f"<b>{steps[3]}.</b> {x['idea']}"), tag("p", f"<b>{steps[4]}.</b> {x['gospel']}"), tag("p", f"<b>{label(uk, 'first')}.</b> {x['them']}"),
                tag("h3", label(uk, "more")), *(tag("p", f"<b>{h}.</b> {p}") for h, p in x["teach"]),
                tag("blockquote", l["verse"]["ua"] + tag("cite", l["verse"]["refua"])),
                items("ul", x["q"]), tag("p", f"<b>{label(uk, 'do')}.</b> {x['do']}"), "</article>"]
    out += [tag("h2", foot[0]), *(tag("p", f) for f in foot[1:])]
    for lang, key in (("en", "en"), ("zh-Hans", "zh")):
        name = re.search(r"\b%s\W{1,4}name:['\"](.*?)['\"]" % key, page)[1]
        out += [f'<div lang="{lang}">', tag("h2", name), items("ol", (f"<b>{l[key]['t']}</b> {l[key]['s']}" for l in data["L"])), "</div>"]
    return "".join(out)


PAGES = {"doctrines": doctrines, "growing": growing}


def main():
    old = []
    for name, build in PAGES.items():
        path = ROOT / name / "index.html"
        page = path.read_text(encoding="utf-8")
        if page.count(START) != 1 or page.count(END) != 1:
            sys.exit(f"{name}: {START}{END} has to stand once in the page, inside the element that its script fills")
        before, rest = page.split(START)
        inside, after = rest.split(END)
        new = f'{HEAD}<div class="plain" lang="uk">{build(before + after)}</div>'
        words = len(re.sub(r"<(script|style)\b.*?</\1>|<[^>]+>", " ", new, flags=re.S).split())
        if "undefined" in new or "${" in new or "'+" in new:
            sys.exit(f"{name}: a piece of code got into the text")
        if new == inside:
            print(f"{name}: {words} words, up to date")
        elif "--check" in sys.argv:
            old.append(name)
        else:
            path.write_text(before + START + new + END + after, encoding="utf-8")
            print(f"{name}: wrote {words} words")
    if old:
        sys.exit(f"The plain text is older than the page: {', '.join(old)}. Run python3 tools/plain_text.py")


if __name__ == "__main__":
    main()
