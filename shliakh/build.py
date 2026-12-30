"""Build both languages in-place. Run with python3 shliakh/build.py."""
from html import escape
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
SUBJECTS = {
    "faith": ("Віра", "Faith"),
    "ukr": ("Українська мова", "Ukrainian"),
    "eng": ("Англійська мова", "English"),
    "mat": ("Математика", "Maths"),
    "sci": ("Природа й наука", "Nature and science"),
    "his": ("Історія і світ", "History and the world"),
    "art": ("Музика, малювання та ремесла", "Music, art and making"),
    "lif": ("Життя й характер", "Life and character"),
}
# Pairs of language-specific paths are only needed for the site's separate editions.
EN = {"/catechism/", "/chytannia/", "/uroky/", "/english/", "/koly/", "/topics/children/"}
TITLES = {
    "/doma/#week": ("Приклад тижня", "A sample week"),
    "/doma/#official": ("Як оформити навчання вдома", "Registering in Ukraine"),
    "/topics/children/": ("Усе про дітей", "More for parents"),
    "/oblik/": ("Військовий облік", "Military registration"),
    "/uroky/": ("Уроки в укритті", "Shelter lessons"),
}
for band, end in ((3, 6), (6, 10), (10, 15), (15, 18)):
    TITLES[f"/doma/#age-{band}"] = (f"Готові уроки на {band}–{end} років", f"Ready lessons for ages {band}–{end}")


def both(uk, en):
    return f'<u-a lang="uk">{uk}</u-a><e-n lang="en">{en}</e-n>'


def pair(words):
    return both(*map(escape, words))


def icon(key):
    return f'<svg class="icon" aria-hidden="true"><use href="#i-{key}"/></svg>'


def link(url):
    uk, en = TITLES[url]
    ua_url = "/books/uk/" if url == "/books/" else url
    en_url = url + "en/" if url in EN else url
    if url in ("/rezume/", "/oblik/"):
        en_url += "?l=en"
    return both(f'<a href="{ua_url}">{escape(uk)}</a>', f'<a href="{en_url}">{escape(en)}</a>')


def age_label(n):
    return pair(("Від народження", "Birth to one") if n == 0 else
                (f"{n} " + ("рік" if n == 1 else "роки" if n < 5 else "років"), f"Age {n}"))


def grade(y):
    g = y["grade"]
    if g:
        return pair((f"{g} клас", f"Grade {g}"))
    if y["age"] == 18:
        return pair(("Випуск", "Graduation"))
    return ""


def mark(y):
    n = y["age"]
    # First steps are farther apart. Marks are slightly crooked like real pencil strokes.
    length = (54, 41, 49, 37, 44, 53, 39)[n % 7]
    slope = (1, -2, 2, -1, 0)[n % 5]
    line = f'<svg class="stroke" viewBox="0 0 58 12" aria-hidden="true"><path d="M0 5L{length} {5+slope}l-5 1L0 8Z M1 9l{length-8} {slope-1}L0 10Z"/></svg>'
    ring = '<svg class="ring" viewBox="0 0 50 36" aria-hidden="true"><path d="M40 5C27 -1 3 5 3 19S42 40 47 19C51 3 25 -1 9 9"/></svg>'
    return f'''<li style="--grow:{1 + 0.98 * (1 - n/18)**4:.2f};--tilt:{slope}deg">
<a href="#{n}">{line}<b>{n}{ring}</b><span>{grade(y)}</span></a></li>'''


def strand(y, key):
    sid = f'{key}-{y["age"]}'
    item = y[key]
    return f'''<section class="strand {key}" data-key="{key}">
<h3>{icon(key)}{pair(SUBJECTS[key])}</h3>
<div><p>{pair(item["goal"])}</p><p id="{sid}" class="how">{pair(item["how"])}</p></div>
</section>'''


def year(y):
    n = y["age"]
    title = age_label(n)
    if grade(y):
        title += ' <span class="grade">' + grade(y) + '</span>'
    timing = pair(y["minutes"])
    if 3 <= n < 18:
        timing += ' ' + pair(("на день", "a day"))
    ticks = "".join(f'<li><label><input type="checkbox" data-tick="{n}-{i}"><span>{pair(item)}</span></label></li>'
                    for i, item in enumerate(y["ready"]))
    links = "".join(f'<li>{link(u)}</li>' for u in y["links"])
    subjects = "\n".join(strand(y, key) for key in SUBJECTS)
    note = f'<p class="note">{pair(y["note"])}</p>' if "note" in y else ""
    return f'''<article class="year" id="{n}" tabindex="-1">
<div class="intro">
<h2>{title}</h2>
<p class="time">{icon("clock")}<span>{timing}</span><i></i><span>{pair(y["stage"])}</span></p>
<p class="heart">{pair(y["heart"])}</p>{note}
<aside class="minimum">{icon("sun")}<div><h3>{pair(("Якщо сил обмаль", "On a hard day"))}</h3><p>{pair(y["minimum"])}</p></div></aside>
</div>
<h3 class="return"><a href="#{n}">{title}</a></h3>
<div class="strands">{subjects}</div>
<div class="after">
<h3>{pair(("Що вже вдається", "What your child can do"))}</h3>
<p class="small">{pair(("Орієнтири на кінець року. Позначайте те, що помічаєте, у своєму темпі.", "These are guides for the end of the year. Tick what you notice in your own time."))}</p>
<ul class="ticks">{ticks}</ul>
<div class="advice"><section><h3>{pair(("А якщо ще ні?", "Not yet?"))}</h3><p>{pair(y["notyet"])}</p></section>
<section><h3>{pair(("На крок уперед", "Looking ahead"))}</h3><p>{pair(y["ahead"])}</p></section></div>
<section class="links"><h3>{pair(("Стане в пригоді", "Useful this year"))}</h3><ul>{links}</ul></section>
</div>
</article>'''


def main():
    js = (HERE.parent / "next.js").read_text(encoding="utf-8").split("const NAME = {")[1].split("const NEXT = {")[0]
    for url, uk, en in re.findall(r"\['(/[^']*)', '([^']+)', '([^']+)'", js):
        TITLES.setdefault(url, (uk, en))
    years = json.loads((HERE / "years.json").read_text(encoding="utf-8"))
    assert [y["age"] for y in years] == list(range(19))
    options = "".join(f'<a href="#subject-{k}">{pair(v)}</a>' for k, v in SUBJECTS.items())
    months = ("Січень Лютий Березень Квітень Травень Червень Липень Серпень Вересень Жовтень Листопад Грудень",
              "January February March April May June July August September October November December")
    select = both(*('''<select class="month" aria-label="''' + label + '''"><option value="">—</option>''' +
                    "".join(f'<option value="{i}">{m}</option>' for i, m in enumerate(names.split(), 1)) + '</select>'
                    for names, label in zip(months, ("Місяць народження", "Birth month"))))
    rows = "".join(f'<li><a href="#{g+5}">{pair((f"{g} клас", f"Grade {g}"))}</a><output></output></li>'
                   for g in range(1, 13))
    template = (HERE / "template.html").read_text(encoding="utf-8")
    html = re.sub(r"{{([^{}|]+)\|([^{}|]+)}}", lambda m: both(*m.groups()), template)
    html = re.sub(r"{{link:([^}]+)}}", lambda m: link(m[1]), html)
    for key, value in dict(marks="\n".join(mark(y) for y in reversed(years)),
                           years="\n".join(year(y) for y in years), subjects=options,
                           months=select, grades=rows).items():
        html = html.replace("{{" + key + "}}", value)
    assert "{{" not in html
    (HERE / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    main()
