"""Build apologetics/index.html from the texts in apologetics/*.txt and apologetics/template.html.

    python3 tools/apologetics.py

One conversation in a .txt file:
    ### id | group            core, hard, beliefs or ukraine
    v: Romans 1:20            the key verse; its text stands in VERSE below (NASB 1995, Ohienko)
    read: Romans 1:18–23; …   passages for a group, linked to /chapters/
    kt: proof                 a question of Kitchen Talk;  les: 1  a lesson of Growing in Christ
    other: /address/ | Ukrainian | English
    = en   then t title, w what may be behind it, p paragraphs, n better not to say, q a question to ask,
           who, 1f/2f what the other person says, 1+ 1~ 1- three replies "reply || why", g group questions
    = uk   the same
"""
import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from passages import EN, UK   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
HERE = ROOT / "apologetics"
VERSE = {
    "Romans 1:20": ("For since the creation of the world His invisible attributes, His eternal power and divine nature, have been clearly seen, being understood through what has been made, so that they are without excuse.", "Бо Його невидиме від створення світу, власне Його вічна сила й Божество, думанням про твори стає видиме. Так що нема їм виправдання."),
    "2 Peter 1:16": ("For we did not follow cleverly devised tales when we made known to you the power and coming of our Lord Jesus Christ, but we were eyewitnesses of His majesty.", "Бо ми сповістили вам силу та прихід Господа нашого Ісуса Христа, не йдучи за хитро видуманими байками, але бувши самовидцями Його величі."),
    "John 8:58": ("Jesus said to them, “Truly, truly, I say to you, before Abraham was born, I am.”", "Ісус їм відказав: Поправді, поправді кажу вам: Перш, ніж був Авраам, Я є."),
    "1 Corinthians 15:3-4": ("For I delivered to you as of first importance what I also received, that Christ died for our sins according to the Scriptures, and that He was buried, and that He was raised on the third day according to the Scriptures", "Бо я передав вам найперш, що й прийняв, що Христос був умер ради наших гріхів за Писанням, і що Він був похований, і що третього дня Він воскрес за Писанням"),
    "Acts 4:12": ("And there is salvation in no one else; for there is no other name under heaven that has been given among men by which we must be saved.", "І нема ні в кім іншім спасіння. Бо під небом нема іншого Ймення, даного людям, що ним би спастися ми мали."),
    "Genesis 50:20": ("As for you, you meant evil against me, but God meant it for good in order to bring about this present result, to preserve many people alive.", "Ви задумували були на мене зло, та Бог задумав те на добре, щоб зробити, як вийшло сьогодні, щоб заховати при житті великий народ!"),
    "John 3:36": ("He who believes in the Son has eternal life; but he who does not obey the Son will not see life, but the wrath of God abides on him.", "Хто вірує в Сина, той має вічне життя; а хто в Сина не вірує, той життя не побачить а гнів Божий на нім перебуває."),
    "Psalm 19:1": ("The heavens are telling of the glory of God; And their expanse is declaring the work of His hands.", "Небо звіщає про Божую славу, а про чин Його рук розказує небозвід."),
    "Genesis 18:25": ("Shall not the Judge of all the earth deal justly?", "Чи ж Той, Хто всю землю судить, не вчинить правди?"),
    "1 Peter 2:22": ("who committed no sin, nor was any deceit found in His mouth", "Не вчинив Він гріха, і не знайшлося в устах Його підступу!"),
    "Romans 2:15": ("in that they show the work of the Law written in their hearts, their conscience bearing witness and their thoughts alternately accusing or else defending them", "що виявляють діло Закону, написане в серцях своїх, як свідчить їм сумління та їхні думки, що то осуджують, то виправдують одна одну"),
    "Mark 10:45": ("For even the Son of Man did not come to be served, but to serve, and to give His life a ransom for many.", "Бо Син Людський прийшов не на те, щоб служили Йому, але щоб послужити, і душу Свою дати на викуп за багатьох."),
    "John 20:28": ("Thomas answered and said to Him, “My Lord and my God!”", "А Хома відповів і сказав Йому: Господь мій і Бог мій!"),
    "Isaiah 43:10": ("Before Me there was no God formed, And there will be none after Me.", "До Мене не зроблено Бога, і не буде цього по Мені!"),
    "Isaiah 8:19": ("When they say to you, “Consult the mediums and the spiritists who whisper and mutter,” should not a people consult their God? Should they consult the dead on behalf of the living?", "А коли вам скажуть: Запитуйте духів померлих та чародіїв, що цвірінькають та муркають, то відповісте: Чи ж народ не звертається до свого Бога? За живих питатися мертвих?"),
    "2 Timothy 3:16-17": ("All Scripture is inspired by God and profitable for teaching, for reproof, for correction, for training in righteousness; so that the man of God may be adequate, equipped for every good work.", "Усе Писання Богом надхнене, і корисне до навчання, до докору, до направи, до виховання в праведності, щоб Божа людина була досконала, до всякого доброго діла готова."),
    "1 Timothy 2:5": ("For there is one God, and one mediator also between God and men, the man Christ Jesus", "Один бо є Бог, і один Посередник між Богом та людьми, людина Христос Ісус"),
    "Acts 24:14": ("But this I admit to you, that according to the Way which they call a sect I do serve the God of our fathers, believing everything that is in accordance with the Law and that is written in the Prophets", "Але признаюсь тобі, що в дорозі оцій, яку звуть вони єрессю, я Богові отців служу так, що вірую всьому, що в Законі й у Пророків написане."),
    "John 1:12-13": ("But as many as received Him, to them He gave the right to become children of God, even to those who believe in His name, who were born, not of blood nor of the will of the flesh nor of the will of man, but of God.", "А всім, що Його прийняли, їм владу дало дітьми Божими стати, тим, що вірять у Ймення Його, що не з крови, ані з пожадливости тіла, ані з пожадливости мужа, але народились від Бога."),
    "Matthew 7:21": ("Not everyone who says to Me, ‘Lord, Lord,’ will enter the kingdom of heaven, but he who does the will of My Father who is in heaven will enter.", "Не кожен, хто каже до Мене: Господи, Господи! увійде в Царство Небесне, але той, хто виконує волю Мого Отця, що на небі."),
    "Romans 12:19": ("Never take your own revenge, beloved, but leave room for the wrath of God, for it is written, “Vengeance is Mine, I will repay,” says the Lord.", "Не мстіться самі, улюблені, але дайте місце гніву Божому, бо написано: Мені помста належить, Я відплачу, говорить Господь."),
}
VIDEO = {
    "god": "K4FgaZ_l6d4 CAnaeSclqQY / 9hI9NGLUT0I FjBLP9Y6KHY", "bible": "gmv34wTf1rc eY89GmO_x5U / qtdz7CVK94w e_TVUPFUAnE",
    "jesus": "GQPUbqfFslI oAliYa_eD6M / oZAsL0P0_P8 LEpsMkwO8Ko", "risen": "5ImmVxLonUo G1cmwkeuPfA / mMdRPPhLN8E Q_9YHnxx9N4",
    "only": "DTvYHyxbXjc CeZslPnxjaI / L83T7TpNlF0 05IWLyt55JU", "evil": "t4WtqpxXKac 1aQCQrVuAFs / JPWqCPc0dGs jGQ_4JJTt3A",
    "hell": "H4B9e9LYtH8 dafoteEXnTo / 6DHsW3n3bL8 RvG1CM8a8J0", "science": "dH0FNBFb2ks K4FgaZ_l6d4 / D0F6XDTVGI8 9hI9NGLUT0I",
    "violence": "Da9x_IJtLi0 -sj_YhnIlxE / dwVP4i9e2OM", "hypocrites": "wwH8znLqumE ENyT9m2Ksn8 / i-ayh8hwIoQ 8qK7K4263q0",
    "atheism": "ceTrQ3K5a08 / u7X6tAPmcyw", "islam": "5bu6C67Yz6I hU12rb5ESR4 / SaSF381jEys VwtO04KkBhs",
    "jw": "ThppmtyBQ9U / xYyDW-J0RP8", "mormons": "-eG-oi5JY0g / 6y2_-679lY4", "occult": "zT8hqUEay_A / q8CHm3iqUWk",
    "tradition": "d4eLqJvqIOM HRXFqkIwHEg / LvoYLFrQjcw Hdzokyjl3Vc", "icons": "638nDPyrNVM 3Oi6HibixF8 / _MMOkk-2dHE dqZDVRSUdEw",
    "sect": "aBWAQQg3KK4 / CZ290ZyzYCk", "baptized": "VbQ9bYBouM0 / mWDQqukuJxY", "russia": "n7rgYhA6aDU / EiSfTwXL7yU",
    "forgive": "2EXRx8cdjuM CouDxVAM-mw / FC6xxwG-7QU ZdgnkpTulWA", "*": "_9Dw5pbrqIY zXeh3Fq3up8 / k_5ZVtZdpmo GvO0ZrFKXEk",
}
GROUPS = [("core", "Основа віри", "The heart of the faith"), ("hard", "Важкі запитання", "Hard questions"), ("beliefs", "Інші переконання", "Other beliefs"), ("ukraine", "Часто чуємо в Україні", "Often heard in Ukraine")]
# Conversations about death and war: nobody who is grieving should have to act them out
CARE = {"risen", "evil", "occult", "russia", "forgive"}
CARE_NOTE = ("Ця розмова про втрату й війну. Заздалегідь дізнайтеся, чи в групі є хтось у горі, і нікого не просіть грати цю роль.", "This conversation is about loss and war. Find out beforehand whether anyone in the group is grieving, and don’t press anyone to play this part.")
e = lambda s: html.escape(s, quote=False)
both = lambda uk, en, tag="span": f'<{tag} lang="uk">{uk}</{tag}><{tag} lang="en">{en}</{tag}>'


def said(t, l):
    """The title as somebody's words; a note in brackets at the end stays outside the quotation marks."""
    m = re.match(r"(.*?)(?: \((.*)\))?$", t[l]["t"])
    a, b = ("«", "»") if l == "uk" else ("“", "”")
    return a + e(m[1]) + b + (f' <span class="kind">{e(m[2][0].upper() + m[2][1:])}</span>' if m[2] else "")


def parse():
    out = []
    for f in sorted(HERE.glob("[0-9]-*.txt")):
        for part in re.split(r"^### ", f.read_text(encoding="utf-8"), flags=re.M)[1:]:
            head, *langs = re.split(r"^= (en|uk)\n", part, flags=re.M)
            first, *rest = head.strip().split("\n")
            t = dict(x.split(": ", 1) for x in rest)
            t["id"], t["group"] = first.split(" | ")
            for l, body in zip(langs[::2], langs[1::2]):
                d = {"p": [], "g": []}
                for line in body.strip().split("\n"):
                    k, v = line.split(": ", 1)
                    d[k].append(v) if k in "pg" else d.__setitem__(k, v)
                t[l] = d
            keys = {"t", "w", "p", "n", "q", "who", "g", *(a + b for a in "12" for b in "f+~-")}
            for l in ("en", "uk"):
                assert set(t[l]) == keys, (t["id"], l, set(t[l]) ^ keys)
            assert len(t["en"]["p"]) == len(t["uk"]["p"]) and len(t["en"]["g"]) == len(t["uk"]["g"]) == 3, t["id"]
            out.append(t)
    return out


def ref(r, link=True):
    """An English reference -> (Ukrainian, English), linked to the chapter."""
    book, rest = re.match(r"(.+?) (\d.*)$", r).groups()
    n = EN.index(book)
    uk = ("Псалом 18:2–7" if r == "Psalm 19:1–6" else "Псалом 18:2") if book == "Psalm" else f"{UK[n]} {rest}"
    pair = uk.replace("-", "–"), r.replace("-", "–")
    to = f'/chapters/{("Psalms" if book == "Psalm" else book).lower().replace(" ", "-")}-{rest.split(":")[0]}/'
    return tuple(f'<a href="{to}{l}">{x}</a>' for x, l in zip(pair, ("", "en/"))) if link else pair


def reads(t, link=True):
    return tuple("; ".join(x) for x in zip(*(ref(r, link) for r in t["read"].split("; "))))


def quote(t):
    """Ukrainian puts the full stop after the closing quotation mark."""
    return "«" + t.rstrip(".") + "»" + ("." if t.endswith(".") else "")


def videos(key, items):
    out = ""
    for l, ids in zip(("en", "uk"), VIDEO[key].split(" / ")):
        for v in ids.split():
            x = items[v]
            assert x["src"] == l, v
            out += f'<li lang="{l}"><a href="https://youtu.be/{v}" target="_blank" rel="noopener">{e(x["t"])}</a> <small>{max(1, round(x["sec"] / 60))} {"хв" if l == "uk" else "min"}</small></li>'
    return out


def main(library):
    items = {x["id"]: x for x in json.loads(Path(library).read_text(encoding="utf-8"))}
    talk = (ROOT / "pytannia/index.html").read_text(encoding="utf-8")
    grow = (ROOT / "growing/index.html").read_text(encoding="utf-8")
    lessons, _ = json.JSONDecoder().raw_decode(grow[grow.index("const D=") + 8:])
    T = parse()
    order = [t for g in GROUPS for t in T if t["group"] == g[0]]
    plan = arts = sheets = ""
    for i, (g, uk, en) in enumerate(GROUPS, 1):
        plan += f'<section class="coupe"><h3><small>{both(f"Купе {i}", f"Compartment {i}")}</small>{both(uk, en)}</h3><ul>'
        plan += "".join(f'<li><a class="berth" href="#{t["id"]}" data-id="{t["id"]}"><span class="q">{both(said(t, "uk"), said(t, "en"))}</span><i class="pillow" aria-hidden="true"></i></a></li>' for t in order if t["group"] == g) + "</ul></section>"
    for i, t in enumerate(order):
        u, n = t["uk"], t["en"]
        g = next(x for x in GROUPS if x[0] == t["group"])
        verse, (vu, vn) = VERSE[t["v"]], ref(t["v"])
        links = ""
        if "kt" in t:
            h = re.search(rf'<article id="{t["kt"]}" class="talk".*?<h2[^>]*>(.*?)</h2>', talk, re.S)[1]
            links += f'<li><a href="/pytannia/#{t["kt"]}">{both("Надіслати другові: Розмова на кухні", "To send to a friend: Kitchen Talk")}</a> <span class="sub">{h}</span></li>'
        L = lessons["L"][int(t["les"]) - 1]
        links += f'<li><a href="/growing/#lesson-{t["les"]}">{both(f"Рости у Христі, урок {t["les"]}", f"Growing in Christ, lesson {t["les"]}")}</a> <span class="sub">{both(e(L["ua"]["t"]), e(L["en"]["t"]))}</span></li>'
        if "other" in t:
            to, a, b = t["other"].split(" | ")
            links += f'<li><a href="{to}">{both(e(a), e(b))}</a></li>'
        ru, rn = reads(t)
        ps = "".join(both(e(a), e(b), "p") for a, b in zip(u["p"], n["p"]))
        gs = "".join(f"<li>{both(e(a), e(b))}</li>" for a, b in zip(u["g"], n["g"]))
        care = both(*CARE_NOTE, "p") if t["id"] in CARE else ""
        nxt = order[(i + 1) % len(order)]
        arts += f'''
<article id="{t["id"]}" class="talk"><header><div class="in"><a class="back" href="#plan">{both("Усі розмови", "All conversations")}</a><h2 tabindex="-1">{both(said(t, "uk"), said(t, "en"))}</h2></div></header>
<div class="in cols"><div class="say"><p class="behind">{both(e(u["w"]), e(n["w"]))}</p>{ps}<blockquote>{both(quote(verse[1]), "“" + verse[0].replace("“", "‘").replace("”", "’") + "”" if "“" in verse[0] else "“" + verse[0] + "”", "p")}<cite>{both(vu, vn)}</cite></blockquote></div>
<aside><div class="ask"><h3>{both("Запитай", "Ask")}</h3>{both("«" + e(u["q"]) + "»", "“" + e(n["q"]) + "”", "p")}</div><div class="not"><h3>{both("Краще не казати", "Better not to say")}</h3>{both(e(u["n"]), e(n["n"]), "p")}</div></aside></div>
<section class="try"><div class="in"><h3>{both("Спробуй у розмові", "Try the conversation")}</h3><p class="hint">{both("Обери відповідь. Помилитися тут не страшно: можна спробувати всі.", "Choose a reply. Mistakes cost nothing here, and you can try them all.")}</p><div class="chat" data-chat="{t["id"]}"></div></div></section>
<div class="in cols after"><section class="group"><h3>{both("Для групи", "For a group")}</h3><p>{both("Прочитайте разом: " + ru, "Read together: " + rn)}</p><ol>{gs}</ol>{care}<button type="button" class="print" data-print="{t["id"]}">{both("Надрукувати аркуш", "Print the sheet")}</button></section>
<section class="more"><h3>{both("Відео на цю тему", "Videos on this topic")}</h3><ul>{videos(t["id"], items)}</ul><h3>{both("Також на сайті", "Also on this site")}</h3><ul>{links}</ul></section></div>
<p class="follow"><a class="in" href="#{nxt["id"]}"><small>{both("Наступна розмова", "Next conversation")}</small>{both(said(nxt, "uk"), said(nxt, "en"))}</a></p></article>'''
        ru, rn = reads(t, False)
        vu, vn = ref(t["v"], False)
        def role(d, uk_):
            return (f'<b>{e(d["who"])}:</b> ' + ("«" if uk_ else "“") + e(d["1f"]) + ("»" if uk_ else "”"))
        sheets += f'''
<section class="sheet" data-sheet="{t["id"]}"><p class="top">{both("Готові відповісти. Аркуш для групи", "Ready to answer. Group sheet")}</p><h2>{both(said(t, "uk"), said(t, "en"))}</h2>
<p>{both(e(u["w"]), e(n["w"]))}</p><blockquote>{both("«" + verse[1].rstrip(".") + "» (" + vu + ")", "“" + (verse[0].replace("“", "‘").replace("”", "’")) + "” (" + vn + ")")}</blockquote>
<h3>{both("1. Прочитайте й обговоріть", "1. Read and discuss")}</h3><p>{both(ru, rn)}</p><ol>{"".join(f"<li>{both(e(a), e(b))}<i></i><i></i><i></i></li>" for a, b in zip(u["g"], n["g"]))}</ol>
<h3>{both("2. Розіграйте розмову вдвох", "2. Act out the conversation in pairs")}</h3><p>{both(role(u, 1), role(n, 0))}</p><p>{both("Один говорить за цю людину, другий відповідає дві хвилини. Потім поміняйтеся. Що допомогло? Що зачинило двері?", "One plays this person, the other answers for two minutes. Then switch. What helped? What closed the door?")}</p>{care}
<p>{both("<b>Можна запитати:</b> «" + e(u["q"]) + "»", "<b>You could ask:</b> “" + e(n["q"]) + "”")}</p>
<h3>{both("3. Моліться", "3. Pray")}</h3><p>{both("Назвіть перед Богом тих, хто ставить вам це запитання. Просіть лагідності для себе і відкритого серця для них.", "Name before God the people who ask you this. Ask for gentleness for yourself and an open heart for them.")}</p><p class="end">{both("Відповідь, відео і тренування", "Answer, videos and practice")}: eku279.github.io/apologetics/#{t["id"]}</p></section>'''
    data = {t["id"]: {l: {"who": t[l]["who"], "r": [{"f": t[l][a + "f"], "o": [[k, *t[l][a + k].split(" || ")] for k in "+~-"]} for a in "12"]} for l in ("uk", "en")} for t in order}
    page = (HERE / "template.html").read_text(encoding="utf-8")
    for k, v in {"PLAN": plan, "ARTICLES": arts, "SHEETS": sheets, "VIDEOS": videos("*", items), "DATA": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")}.items():
        assert f"[[{k}]]" in page, k
        page = page.replace(f"[[{k}]]", v)
    (HERE / "index.html").write_text(page, encoding="utf-8")
    print(len(order), "conversations,", len(page) // 1024, "KB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ROOT.parent / "eku279/reformed-library/data/items.json")
