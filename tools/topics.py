"""Build "Find by topic": topics/index.html and a page for each topic, in Ukrainian and (…/en/) in English.

    python3 tools/topics.py            write the pages (needs bible/passages.json from tools/passages.py)
    python3 tools/topics.py --check    change nothing; end with an error if a page is out of date

topics/topics.json says what belongs to a topic, one topic to a line:
    uk, en      [name, one line under it];  find: other words for the search box
    say         ["…", "…"], what people type in their own words, in Ukrainian and in English, with a comma after each phrase; topics/find.js
                does the searching, and "node tools/test_topics.mjs" tests it
    read        readings, "john 3" (chapters/) or "john 3-1" (sections/)
    see         other addresses on this site; their titles are looked up, so an address that doesn't exist stops the script
    doctrines   ids from doctrines/doctrines.json; the glossary words and catechism questions of each come along by themselves
    words       more ids from glossary/glossary.json
    library     {"topic": id} or {"uk": word, "en": word} for the Reformed Library;  near: related topics
It also writes topics/map.json, {address: [topic, …]}: next.js uses it to show the topic under a lesson, a question or a doctrine.
Never edit the pages by hand: this script writes them again.
"""
import json
import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from readings import FOOT, HOME, ROOT, crumbs, esc, read, said   # noqa: E402

SOS = {"uk": 'Якщо ти в небезпеці, дзвони <a href="tel:112">112</a>. Поговорити з кимось просто зараз: «Людина в біді», <a href="tel:0800210160">0&nbsp;800&nbsp;210&nbsp;160</a>, цілодобово, безкоштовно.',
       "en": 'If you are in danger, call your local emergency number (112 in Ukraine). To talk to someone right now in Ukraine: «Людина в біді», <a href="tel:0800210160">0&nbsp;800&nbsp;210&nbsp;160</a>, free, day and night.'}
# For the search box on the list, when what somebody types sounds as if they are being hurt at home. Numbers looked up on 28 December 2026.
SOS_HOME = {"uk": 'Якщо тебе б’ють, кривдять або тобі погрожують, ти в цьому не винен і не винна. У небезпеці дзвони <a href="tel:112">112</a>. Лінія допомоги при домашньому насильстві: <a href="tel:1547">15-47</a>, цілодобово, безкоштовно.',
            "en": 'If someone is hitting, abusing or threatening you, it is not your fault. In danger, call your local emergency number (112 in Ukraine). Domestic violence helpline in Ukraine: <a href="tel:1547">15-47</a>, free, day and night.'}
T = {
    "uk": dict(name="Знайти за темою", lead="Вибери тему. Побачиш, що про неї прочитати в Біблії, а також уроки, запитання, слова й відео з усіх сторінок.", find="Що шукаєш?", ph="Наприклад: не можу пробачити", none="За цими словами нічого не знайшлося. Спробуй одне слово, переглянь усі теми нижче або", hits="Можливо, ти шукаєш",
               bible="знайди за уривком Біблії", read="Прочитай у Біблії", learn="Уроки", ask="Чесні запитання", help="Допомога й матеріали", play="Ігри", teach="Чого навчає Біблія", cat="У катехизисах", w="Вестмінстерський", b="Баптистський",
               words="Слова", videos="Відео", vid="Відео українською в Реформатській бібліотеці", near="Близькі теми", all="Усі теми", count="Число праворуч показує, скільки матеріалів зібрано на цю тему."),
    "en": dict(name="Find by topic", lead="Pick a topic. You will see what to read on it in the Bible, and the lessons, questions, words and videos on it from every page.", find="What are you looking for?", ph="For example: I can’t forgive", none="Nothing came up for these words. Try a single word, look through all the topics below, or", hits="Closest topics",
               bible="find by Bible passage", read="Read in the Bible", learn="Lessons", ask="Honest questions", help="Help and materials", play="Games", teach="What the Bible teaches", cat="In the catechisms", w="Westminster", b="Baptist",
               words="Words", videos="Videos", vid="Videos and podcasts in the Reformed Library", near="Related topics", all="All topics", count="The number on the right shows how many things there are to open on that topic."),
}
SECTION = {"lesson": "learn", "study": "learn", "counsel": "learn", "practice": "learn", "talk": "ask", "answer": "ask", "tulip": "ask", "start": "ask", "grief": "help", "game": "play"}
LABEL = {"lesson": ("Рости у Христі", "Growing in Christ"), "study": ("Рости у Христі", "Growing in Christ"), "counsel": ("Одягнути нове", "Put on the new"), "practice": ("Як вивчати Біблію", "How to study the Bible"),
         "talk": ("Розмова на кухні", "Kitchen Talk"), "answer": ("Готові відповісти", "Ready to answer"), "tulip": ("Благодать від початку до кінця", "Grace from first to last"), "grief": ("Коли болить", "When it hurts")}
LEARN, ASK = {"/start/", "/workbook/", "/line/", "/udvoh/", "/books/", "/dary/", "/vilni/", "/vira/"}, {"/pytannia/", "/apologetics/", "/rodyna/"}
# One line under the name of a whole page; the names themselves come from next.js.
PAGE = {
    "/start/": ("Короткі шляхи для тих, хто вперше відкриває Біблію", "Short paths for people who are new to the Bible"),
    "/workbook/": ("Розбери уривок крок за кроком", "Study a passage step by step"),
    "/line/": ("Вісім навичок вивчення Біблії", "Eight Bible study skills"),
    "/udvoh/": ("Дванадцять зустрічей для нового й зрілого вірянина", "Twelve meetings for a new believer and a mature one"),
    "/dary/": ("З чого почати служити й як розпізнати свій дар", "Where to start serving, and how to recognize your gift"),
    "/vilni/": ("Що робити, коли тягне, як кинути безпечно і як допомогти близькій людині", "What to do when the pull comes, how to quit safely and how to help someone you love"),
    "/vira/": ("Вісім причин, чому віра слабшає: уривок, молитва й один крок", "Eight reasons faith grows weak: a passage, a prayer and one step"),
    "/today/": ("Уривок і молитви на кожен день", "A passage and prayers for each day"),
    "/dvi-khvylyny/": ("Картки на телефоні, щоб почати розмову про віру", "Cards on your phone for starting a conversation about faith"),
    "/istoria/": ("П’ять запитань, щоб розповісти свою історію", "Five questions to help you tell your story"),
    "/pytannia/": ("12 чесних запитань, які можна надіслати другові", "12 honest questions you can send to a friend"),
    "/apologetics/": ("21 розмова для тренування", "21 conversations to practice"),
    "/rodyna/": ("Спокійні відповіді рідним", "Calm replies for your family"),
    "/nedilia/": ("Що буває на служінні і як розпізнати здорову церкву", "What happens in a service, and how to recognize a healthy church"),
    "/dopomoha/": ("Виплати, субсидії та інша допомога", "Payments, subsidies and other help"),
    "/rezume/": ("Скласти резюме й підготуватися до співбесіди", "Write a résumé and prepare for the interview"),
    "/dorosle/": ("Гроші, житло й перша робота", "Money, housing and a first job"),
    "/oblik/": ("Що змінюється у 17, 18 і 25 років і що зробити заздалегідь", "What changes at 17, 18 and 25, and what to do ahead of time"),
    "/napriam/": ("Професія в час ШІ", "Your profession in the age of AI"),
    "/shahrai/": ("Навчися розпізнавати шахраїв", "Learn to spot a scam"),
    "/veteran/": ("Як церкві зустріти ветерана та його родину", "How a church can welcome a veteran and their family"),
    "/dytyna/": ("Для дорослих, поруч із якими сумує дитина", "For adults beside a grieving child"),
    "/ne-naodyntsi/": ("План групи підтримки. Психолог його ще не перевірив", "A plan for a support group, not yet checked by a psychologist"),
    "/den/": ("Спокійніший день, коли вимикають світло", "A calmer day during power cuts"),
    "/dzvinok/": ("Щотижневі дзвінки самотнім літнім людям", "Weekly calls to lonely older people"),
    "/dokazy/": ("Якщо війна пошкодила чи забрала дім", "If the war damaged or took your home"),
    "/odesa/30/": ("Для тих, кого щойно евакуювали", "For people who have just been evacuated"),
    "/ukryttia/": ("Тихі ігри для дітей на 10, 20 чи 40 хвилин", "Quiet games for children for 10, 20 or 40 minutes"),
    "/doma/": ("Готові уроки для дітей 3–18 років", "Ready lessons for ages 3 to 18"),
    "/narody/": ("По одному народу на день: хто ці люди і як за них молитися", "One people a day: who they are and how to pray for them"),
    "/simia/": ("Чотирнадцять вечорів з Євангелієм від Луки", "Fourteen evenings in Luke’s Gospel"),
    "/shliakh/": ("Навчання вдома рік за роком, від народження до 18 років", "Learning at home year by year, from birth to 18"),
    "/books/": ("Біблійні історії для читання вголос", "Bible stories to read aloud"),
    "/dity/": ("Для церкви: як почати дитяче служіння", "For a church: how to start a children’s ministry"),
    "/klub/": ("Шість занять, щоб допомагати дітям з уроками", "Six sessions for a homework club"),
    "/chytannia/": ("Тренажер читання для підлітків", "Reading practice for teenagers"),
    "/naipershe/": ("Для проповідників: чи звучить Євангелія, перевірка трьох проповідей і план на чотири неділі", "For preachers: whether the gospel is heard, a check of three sermons and a plan for four Sundays"),
    "/pidtrymka/": ("Для місіонерів: як знайти людей, які молитимуться й підтримуватимуть служіння", "For missionaries: how to find people who will pray for the work and support it"),
    "/arminianism/": ("Як погляд на благодать змінює проповідь, молитву й опіку про людей", "How a view of grace changes preaching, prayer and care for people"),
    "/church/": ("Готові запити до ШІ для уроку чи оголошення", "Ready-made AI prompts for a lesson or an announcement"),
    "/interpreter/": ("Вірші й церковні слова двома мовами", "Verses and church words in two languages"),
    "/glossary/": ("400 слів українською, англійською та китайською", "400 words in English, Ukrainian and Chinese"),
    "/plakaty/": ("Для дошки в церкві, укритті чи гуртожитку", "For a board in a church, a shelter or a dorm"),
    "/susidy/": ("Аркуші, щоб навідувати одне одного без світла", "Sheets for looking in on each other in power cuts"),
    "/svitlo/": ("План церкви на випадок відключень", "A plan for a church during power cuts"),
    "/games/two-by-two/": ("Гра про Ноя, який повірив Богові", "A game about Noah, who believed God"),
    "/games/holy-war/": ("Захисти місто Мансоул", "Defend the town of Mansoul"),
}


def names():
    """{address: (Ukrainian, English)} from the list NAME in next.js."""
    js = (ROOT / "next.js").read_text(encoding="utf-8")
    js = js[js.index("const NAME = {"):js.index("const NEXT = {")]
    return {u: (uk.replace("\\'", "'"), en) for u, uk, en in re.findall(r"\['(/[^']*)', '([^']+)', '([^']+)'", js)}


def rows(items):
    return "<ul>" + "".join(f'<li><a href="{u}">{f"<small>{esc(k)}</small>" if k else ""}<b>{esc(x)}</b>{f"<small>{esc(s)}</small>" if s else ""}</a></li>' for u, k, x, s in items) + "</ul>"


def head(lang, path, title, about, share):
    en = lang == "en"
    here = HOME + path + ("en/" if en else "")
    return f"""<!DOCTYPE html>
<html lang="{lang}"><head><meta charset="utf-8"><title>{esc(title)}</title>
<meta name="description" content="{esc(about)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{here}">
<link rel="alternate" hreflang="uk" href="{HOME}{path}"><link rel="alternate" hreflang="en" href="{HOME}{path}en/"><link rel="alternate" hreflang="x-default" href="{HOME}{path}">
<meta property="og:type" content="website"><meta property="og:url" content="{here}"><meta property="og:locale" content="{'en_US' if en else 'uk_UA'}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(about)}"><meta property="og:image" content="{HOME}{share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/chapters/read.css">
"""


def bar(lang, path, back, name):
    on = lambda l: ' aria-current="page"' if l == lang else ""   # noqa: E731
    return f'<div class="in bar"><a href="{back}">{name}</a><nav class="lang" aria-label="Мова / Language"><a href="{path}" lang="uk"{on("uk")}>Українська</a><a href="{path}en/" lang="en"{on("en")}>English</a></nav></div>'


def pages():
    src, p = read("topics/topics.json"), read("bible/passages.json")
    entry = {e[3]: e for e in p["entries"]}
    chap = {f"{b['id']} {c[0]}": (b, c) for b in read("chapters/data/index.json") for c in b["ch"]}
    sect = {f"{b['id']} {s[0]}": (b, s) for b in read("sections/data/index.json") for s in b["ch"]}
    doc = {d["id"]: d for d in read("doctrines/doctrines.json")["doctrines"]}
    word = {w["id"]: w for w in read("glossary/glossary.json")["terms"]}
    name, topic, out, where, size = names(), {t["id"]: t for t in src["topics"]}, {}, {}, {}
    for t in src["topics"]:
        for u in [*t["see"], *(f"/doctrines/#{d}" for d in t["doctrines"])]:
            if "#" in u:
                where.setdefault(u, []).append(t["id"])
    out["topics/map.json"] = json.dumps({"names": {t["id"]: [t["uk"][0], t["en"][0]] for t in src["topics"]}, "at": where}, ensure_ascii=False, separators=(",", ":")) + "\n"
    for lang in ("uk", "en"):
        en, x = lang == "en", T[lang]
        i, tail = int(en), "en/" if en else ""
        go = lambda t: f"/topics/{t['id']}/{tail}"   # noqa: E731
        for t in src["topics"]:
            part = {k: [] for k in ("read", "learn", "ask", "teach", "help", "play")}
            for r in t["read"]:
                passage = "-" in r.split()[1]
                b, c = (sect if passage else chap)[r]
                label = f"{b[lang]} {c[2 if en else 1]}" if passage else f"{b[lang]} {c[0] if en or len(c) < 4 else c[3]}"
                part["read"].append((f"/{'sections' if passage else 'chapters'}/{r.replace(' ', '-')}/{tail}", label, c[(4 if en else 3) if passage else (2 if en else 1)], ""))
            for u in t["see"]:
                if u in PAGE:
                    part["learn" if u in LEARN else "ask" if u in ASK else "play" if u.startswith("/games/") else "help"].append((u, "", name[u][i], PAGE[u][i]))
                    continue
                kind, uk, eng, _ = entry[u]
                if en and not eng:   # the grief page is in Ukrainian only: one link is enough
                    row = ("/koly/", "", "When it hurts (in Ukrainian)", "Simple advice and words to say to God")
                    if row not in part["help"]:
                        part["help"].append(row)
                    continue
                part[SECTION[kind]].append((u, LABEL[kind][i] if kind in LABEL else "", said(kind, u, (uk, eng)[i], en), ""))
            words, w, bq = dict.fromkeys(t["words"]), [], []
            size[t["id"], lang] = sum(map(len, part.values())) + len(t["doctrines"])
            for d in t["doctrines"]:
                part["teach"].append((f"/doctrines/#{d}", "", doc[d][lang]["title"], doc[d][lang]["summary"]))
                words.update(dict.fromkeys(doc[d]["glossary"]))
                w += [q for q in doc[d]["westminster_shorter"] if q not in w]
                bq += [q for q in doc[d]["baptist_1695"] if q not in bq]
            cat = "".join(f'<p class="cat">{x[k]}: ' + " ".join(f'<a href="/catechism/#{k}{q}">{q}</a>' for q in sorted(qs)) + "</p>" for k, qs in (("w", w), ("b", bq)) if qs)
            lib = t["library"]
            query = f"topic={lib['topic']}" if "topic" in lib else f"q={lib[lang]}" if lib else ""
            order = ("help", "read", "learn", "ask", "teach", "play") if t["group"] == "hard" else ("read", "learn", "ask", "teach", "help", "play")
            body = f'<section class="sos"><div class="in"><p>{SOS[lang]}</p></div></section>\n' if t["group"] == "hard" else ""
            for k in order:
                if part[k]:
                    body += f'<section class="rows"><div class="in"><h2>{x[k]}</h2>{rows(part[k])}{f"<h3 style={chr(34)}margin-top:22px{chr(34)}>{x["cat"]}</h3>{cat}" if k == "teach" and cat else ""}</div></section>\n'
            if words:
                body += f'<section class="rows"><div class="in"><h2>{x["words"]}</h2><p class="tags">' + "".join(f'<a href="/glossary/#{k}">{esc(word[k][lang])}</a>' for k in words) + "</p></div></section>\n"
            if query:
                body += f'<section class="rows"><div class="in"><h2>{x["videos"]}</h2>{rows([(f"/reformed-library/#lang={lang}&amp;{query}", "", x["vid"], "")])}</div></section>\n'
            body += f'<section class="more"><div class="in"><h2>{x["near"]}</h2><p class="tags">' + "".join(f'<a href="{go(topic[k])}">{esc(topic[k][lang][0])}</a>' for k in t["near"]) + f'</p><div class="nav" style="margin-top:22px"><a class="btn" href="/topics/{tail}">{x["all"]}</a></div></div></section>\n'
            scene = t["read"][0].split()[0]
            out[f"topics/{t['id']}/{tail}index.html"] = head(lang, f"/topics/{t['id']}/", f"{t[lang][0]}. {t[lang][1]}".rstrip("."), t[lang][1], f"/scenes/share/{scene}-{lang}.jpg") + crumbs([(x["name"], f"{HOME}/topics/{tail}"), (t[lang][0], f"{HOME}/topics/{t['id']}/{tail}")]) + f"""
</head><body>
<!-- Written by tools/topics.py from topics/topics.json. Change the list there, not here. -->
<header class="hero">
{bar(lang, f"/topics/{t['id']}/", f"/topics/{tail}", x['name'])}
<div class="in head"><h1 id="title">{esc(t[lang][0])}</h1><p>{esc(t[lang][1])}</p></div>
<img class="art" data-scene="{scene}" alt="">
</header>
<main>
{body}</main>
<footer><div class="in">{''.join(f'<p>{y}</p>' for y in FOOT[lang])}</div></footer>
<script src="/chapters/read.js" defer></script><script src="/report.js" defer></script><script src="/next.js" data-page="topics" defer></script>
</body></html>
"""
        groups = ""
        for num, (g, uk, eng) in zip(("I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"), src["groups"], strict=False):
            items = [t for t in src["topics"] if t["group"] == g]
            groups += f'<section class="rows wide" data-g><div class="in"><h2><i>{num}</i>{(uk, eng)[i]}</h2><ul>' + "".join(
                f'<li data-id="{t["id"]}" data-name="{esc(t["uk"][0] + " " + t["en"][0])}" data-line="{esc(t["uk"][1] + " " + t["en"][1])}" data-find="{esc(t["find"])}" data-say="{esc(", ".join(t["say"]))}"><a href="{go(t)}"><b data-n="{size[t["id"], lang]}">{esc(t[lang][0])}</b><small>{esc(t[lang][1])}</small></a></li>' for t in items) + "</ul></div></section>\n"
        # A reader who comes from another page of the site in English gets the English list.
        hop = "" if en else "<script>try{const l=localStorage.getItem('site-lang');if(l&&l!=='uk'&&document.referrer.startsWith(location.origin)&&!document.referrer.includes('/topics/'))location.replace('/topics/en/')}catch{}</script>\n"
        out[f"topics/{tail}index.html"] = head(lang, "/topics/", x["name"], x["lead"], "/topics/share.png") + f"""{hop}</head><body>
<!-- Written by tools/topics.py from topics/topics.json. Change the list there, not here. -->
<header class="hero">
{bar(lang, "/topics/", "/" if not en else "/#en", "Едісон Ву, Одеса" if not en else "Edison Wu, Odesa")}
<div class="in head"><h1 id="title">{x['name']}</h1><p>{x['lead']}</p></div>
<img class="art" data-scene="all" alt="">
</header>
<main class="toc">
<section class="choose" style="padding-block:22px"><div class="in"><label class="find">{x['find']}<input type="search" id="q" autocomplete="off" placeholder="{x['ph']}"></label><p id="none" role="status" style="margin-top:12px" hidden>{x['none']} <a href="/bible/">{x['bible']}</a>.</p><p class="count">{x['count']}</p></div></section>
<div role="status"><section class="sos" id="sos-life" hidden><div class="in"><p>{SOS[lang]}</p></div></section><section class="sos" id="sos-home" hidden><div class="in"><p>{SOS_HOME[lang]}</p></div></section></div>
<section class="rows wide" id="hits" hidden><div class="in"><h2>{x['hits']}</h2><ul id="list"></ul></div></section>
{groups}</main>
<footer><div class="in">{''.join(f'<p>{y}</p>' for y in FOOT[lang])}</div></footer>
<script src="/topics/find.js" defer></script>
<script src="/chapters/read.js" defer></script><script src="/report.js" defer></script><script src="/next.js" data-page="topics" defer></script>
</body></html>
"""
    return out


def main():
    want = pages()
    if sys.argv[1:] == ["--check"]:
        bad = [p for p, s in want.items() if not (ROOT / p).exists() or (ROOT / p).read_text(encoding="utf-8") != s]
        for p in bad[:10]:
            print("::error::Out of date:", p)
        sys.exit(bool(bad))
    for p in {x.parent for x in (ROOT / "topics").glob("*/index.html")}:
        if f"topics/{p.name}/index.html" not in want:
            shutil.rmtree(p)
    for p, s in want.items():
        (ROOT / p).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / p).write_text(s, encoding="utf-8")
    print(len(want) - 1, "topic pages")


if __name__ == "__main__":
    main()
