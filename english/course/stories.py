#!/usr/bin/env python3
"""Writes stories.html, the story shelf: the reading text of every unit, all in one place, to listen to first and then read.

    python3 course/build.py      runs this at its end
    python3 course/stories.py    only the shelf

The stories stay in a0.txt … c2.txt (the lines "read:", "r:" and "v:" under "--- wrap"). Nothing is written here twice.
Like the other pages it comes in Ukrainian and, under en/, in English. The player is assets/stories.js.
It also puts the links to the shelf into the front page and under the story of each unit, between <!--shelf--> and <!--/shelf-->.
"""
import html, json, re, sys
import build, en_texts
from build import HERE, LEVELS, esc, rich, vocab, many

# A new sentence starts after . ! ? … (also with a closing quotation mark or bracket) before a capital letter or an opening mark.
CUT = re.compile(r"(?:(?<=[.!?…])|(?<=[.!?…][”’)]))\s+(?=[“‘(*]*[A-Z])")


def sentences(par):
    out = []
    for s in CUT.split(par):
        # “Why?” Jesus asked. / a bracket or a quotation that runs over several sentences stays readable either way
        if out and (out[-1].count("*") % 2): out[-1] += " " + s
        else: out.append(s)
    return out


def link(path, before, words):
    """Puts a link to the shelf before this place of a finished page, or renews the one that is there."""
    f = build.out() / path
    t = re.sub("<!--shelf-->.*?<!--/shelf-->", "", f.read_text(encoding="utf-8"), flags=re.S)
    if t.count(before) != 1: build.ERR.append(f"{path}: no place for the link to the story shelf"); return
    f.write_text(t.replace(before, f"<!--shelf-->{build.ui(words)}<!--/shelf-->{before}"), encoding="utf-8")


def main(lang):
    build.LANG = lang
    ipa = json.loads((HERE / "words-ipa.json").read_text(encoding="utf-8"))
    course = {lv: build.parse(lv) for lv in LEVELS}
    if lang == "en":
        for us in course.values(): en_texts.units(us)
    total = sum(len(us) for us in course.values())
    menu, shelves = "", ""
    for lv, units in course.items():
        L, rows = lv.upper(), ""
        for u in units:
            w = u["wrap"]; en, ua = w["read"]; sid = f"{lv}-{u['n']}"
            n = len(re.findall(r"[\w’'-]+", " ".join(w["r"])))
            text = "".join("<p>" + " ".join(f"<span>{rich(s)}</span>" for s in sentences(p)) + "</p>" for p in w["r"])
            sub = f'<small>{esc(ua)}</small>' if lang == "uk" and ua != en else ""
            rows += f"""<details class="story" id="{sid}"><summary><span class="t"><b lang="en">{esc(en)}</b>{sub}</span><span class="n">{many(n, "слово", "слова", "слів")}</span></summary>
<div class="in"><div class="tools play" hidden><button type="button" class="btn" data-go>⟦Слухати¦Listen⟧</button><button type="button" class="btn ghost" data-slow aria-pressed="false">⟦Повільніше¦Slower⟧</button><button type="button" class="btn ghost" data-text aria-expanded="false" aria-controls="{sid}-t">⟦Показати текст¦Show the text⟧</button></div>
<div class="bar" hidden><i></i></div>
<details class="new"><summary>⟦Нові слова¦New words⟧: {len(w['v'])}</summary>{vocab(w['v'], ipa)}</details>
<div class="reading" lang="en" id="{sid}-t">{text}</div><p class="note tip" hidden>⟦Торкнися речення, щоб почути його ще раз.¦Tap a sentence to hear it again.⟧</p>
<p class="tools end"><button type="button" class="btn ghost" data-ok aria-pressed="false" hidden>⟦Позначити як прочитане¦Mark as read⟧</button><a href="{lv}/unit-{u['n']}.html">⟦Запитання й письмо до історії¦Questions and writing for this story⟧</a></p></div></details>"""
        menu += f'<a class="{lv}" href="#{lv}">{L}</a>'
        shelves += f'<section class="lev {lv}" id="{lv}"><h2><span>{L}</span> {esc(build.level(lv)[0])}</h2>{rows}</section>'
    build.page("stories.html", "⟦Полиця історій | Англійська¦Story shelf | English⟧ A0–C2",
               f"{total} ⟦коротких історій англійською за рівнями, від A0 до C2. Спершу послухай, а тоді читай.¦short stories in English by level, from A0 to C2. Listen first, then read.⟧", f"""
<article class="sheet stories"><h1>⟦Полиця історій¦Story shelf⟧</h1>
<p class="goal">{total} ⟦коротких історій англійською, більшість із Біблії. Обери свій рівень.¦short stories in English, most of them from the Bible. Choose your level.⟧</p>
<p>⟦Спершу слухай без тексту. Не все зрозуміло? Послухай ще раз повільніше, а тоді відкрий текст.¦Listen without the text first. Didn’t catch everything? Listen again more slowly, then open the text.⟧</p>
<p class="note" id="nosound" hidden>⟦Цей браузер не вміє озвучувати текст, тому історії можна тільки читати.¦This browser can’t read aloud, so here you can only read the stories.⟧</p>
<nav class="levs" aria-label="⟦Рівні¦Levels⟧">{menu}</nav>
<p class="note">⟦Не знаєш свого рівня?¦Not sure of your level?⟧ <a href="placement.html">⟦Кілька запитань підкажуть¦A few questions will tell you⟧</a>.</p>
{shelves}</article>""")
    if build.ERR: print("\n".join(build.ERR)); sys.exit(1)
    css = "../assets/" if lang == "en" else "assets/"
    f = build.out() / "stories.html"; t = f.read_text(encoding="utf-8")
    t = t.replace(f'<link rel="stylesheet" href="{css}style.css">', f'<link rel="stylesheet" href="{css}style.css"><link rel="stylesheet" href="{css}stories.css">')
    t = t.replace(f'<script src="{css}app.js"></script>', f'<script src="{css}app.js"></script><script src="{css}stories.js"></script>')
    f.write_text(t, encoding="utf-8")
    link("index.html", build.ui("<section class=\"sheet how\"><h2>⟦Типові помилки¦Common mistakes⟧</h2>"), f"""<section class="sheet how"><h2>⟦Полиця історій¦Story shelf⟧</h2><p>⟦{total} коротких історій за рівнями, більшість із Біблії. Спершу послухай, а тоді відкрий текст.¦{total} short stories by level, most of them from the Bible. Listen first, then open the text.⟧</p><p class="tools"><a class="btn ghost" href="stories.html">⟦До полиці історій¦To the story shelf⟧</a></p></section>""")
    for lv, units in course.items():
        for u in units:
            link(f"{lv}/unit-{u['n']}.html", '<figure class="verse">', f'<a class="btn ghost" href="../stories.html#{lv}">⟦Більше історій рівня¦More stories at level⟧ {lv.upper()}</a>')
    if build.ERR: print("\n".join(build.ERR)); sys.exit(1)
    print(lang, total, "stories")


if __name__ == "__main__": main("uk"); main("en")
