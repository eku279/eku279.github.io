"""Write search.json, the list that the search box (search.js) looks through: every page of vsi/index.html, the topics, the talks of pytannia,
the lessons of counsel, the windows of koly, the doctrines and the games.

    python3 tools/search.py

GitHub runs it after a change in one of them (.github/workflows/readings.yml) and every Monday. Never edit search.json by hand.
WORDS holds more words that people may type for a page. Chapters of the Bible are not in the list: search.js reads chapters/data/index.json itself.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
read = lambda name: (ROOT / name).read_text(encoding="utf-8")
# The names of the books, without those that are everyday words too (Job, Mark, Дії). With a chapter number, search.js finds all of them.
BOOKS = " ".join(w for b in json.loads(read("chapters/data/index.json")) for w in (b["uk"], b["en"]) if w not in {"Job", "Mark", "Acts", "Numbers", "Judges", "James", "Дії", "Числа", "Вихід", "Суддів", "Пісня над піснями", "Song of Songs"})
WORDS = {
    "/today/": "щодня читання на день уривок дня вірш молитва daily devotional verse of the day prayer",
    "/topics/": "теми тема topics subject",
    "/bible/": "розділ вірш уривок chapter verse passage",
    "/chapters/": "біблія розділи псалми євангеліє bible psalms gospel " + BOOKS,
    "/reformed-library/": "відео подкаст проповідь бібліотека video podcast sermon library youtube",
    "/growing/": "нова віра увірував покаявся основи новонавернений new believer christian basics discipleship",
    "/nedilia/": "перший раз церква служіння неділя first time church service sunday what to wear",
    "/rodyna/": "батьки чоловік дружина рідні проти віри parents husband wife family against faith",
    "/dary/": "духовні дари служіння дар spiritual gifts serving volunteer",
    "/pytannia/": "сумнів атеїзм наука страждання чи є бог doubt atheism science suffering is there a god",
    "/doctrines/": "доктрина вчення богослов’я трійця doctrine theology trinity",
    "/tulip/": "кальвінізм кальвін обрання напередвизначення calvinism predestination election",
    "/catechism/": "катехізис вестмінстер catechism westminster baptist",
    "/english/": "англійська мова уроки курс граматика a1 a2 b1 b2 c1 english language course grammar lessons",
    "/chinese/": "китайська мова ієрогліфи chinese mandarin characters hsk",
    "/level/": "тест рівень перевірка test level placement",
    "/koly/": "горе втрата помер померла смерть самотність сон безсоння страх грусть grief loss died death lonely sleep insomnia fear panic",
    "/narody/": "недосягнуті народи місія місіонери молитва unreached peoples mission missionaries",
    "/vira/": "віра слабшає хитається сумнів сумніваюся далекий бог мовчить розчарування faith wavering weak doubt doubting god silent far dry",
    "/vilni/": "залежність алкоголь наркотики ставки казино порно ігри телефон п’ю addiction alcohol drinking drugs gambling betting porn phone",
    "/counsel/": "тривога гнів провина сором прощення шлюб звички anxiety worry anger guilt shame forgiveness marriage habits counseling",
    "/dytyna/": "дитина смерть похорон сумує child grief funeral",
    "/dopomoha/": "гроші виплати допомога субсидія пільги впо переселенець пенсія соціальна money benefits payments subsidy displaced idp welfare",
    "/posvidka/": "посвідка проживання іноземець іноземка віза міграційна служба дмс волонтер місіонер residence permit trp visa foreigner migration volunteer missionary posvidka",
    "/zuby-ochi/": "стоматолог зуб зуби очі окуляри офтальмолог лікар dentist tooth teeth eyes glasses doctor",
    "/rezume/": "робота резюме вакансія співбесіда роботодавець cv resume job work vacancy interview employer",
    "/oblik/": "військовий облік тцк повістка відстрочка призов 18 25 резерв military registration draft summons deferment",
    "/dokazy/": "зруйнований дім пошкоджене житло реєстр збитків компенсація damaged destroyed home war compensation register",
    "/shahrai/": "шахраї шахрайство дзвінок банк смс обман scam fraud call bank message",
    "/odesa/?g=ua": "одеса переїзд житло оренда впо школа лікар odesa moving housing rent displaced school",
    "/odesa/30/": "евакуація переїзд перші дні evacuation first days arrived",
    "/voda/": "вода бювет питна колодязь water drinking tap bottled",
    "/odesa/": "китай студент віза музика china chinese student visa music 敖德萨 留学生 中国",
    "/den/": "світло графік відключення електрика дтек блекаут power cut blackout electricity schedule outage",
    "/susidy/": "сусіди літні допомога блекаут neighbours elderly blackout",
    "/ukryttia/": "укриття тривога діти ігри shelter alarm children games",
    "/napriam/": "професія ші штучний інтелект кар’єра спеціальність ai career profession job future",
    "/dorosle/": "студент гуртожиток бюджет оренда договір student dorm budget rent contract adulting",
    "/naipershe/": "пастор проповідник проповідь євангелія моралізм процвітання перевірка проповіді pastor preacher sermon gospel preaching moralism prosperity check",
    "/pidtrymka/": "місіонер місіонерка підтримка фінансова збір коштів пожертви фандрейзинг бюджет спонсор лист до церкви податки missionary support raising fundraising donors budget letters taxes pidtrymka",
    "/church/": "ші штучний інтелект chatgpt промпт запит церква ai prompt church pastor",
    "/glossary/": "словник слово переклад термін glossary dictionary word translation term",
    "/interpreter/": "перекладач проповідь переклад interpreter translate sermon",
    "/udvoh/": "наставництво учнівство новий вірянин discipleship mentoring one to one",
    "/plakaty/": "плакат друк qr постер poster print qr",
    "/books/": "книжка дітям малюнки казка самуїл book children pictures bedtime",
    "/doma/": "домашнє навчання школа уроки homeschool school lessons",
    "/shliakh/": "домашнє навчання виховання дитина вік homeschool curriculum child age",
    "/simia/": "сім’я родина разом вечір family worship devotions together",
    "/games/": "гра ігри пограти game games play",
    "/koly/#sleep": "заснути спати сон безсоння не спиться прокидаюся ніч sleep insomnia awake night",
    "/koly/#fear": "страшно боюся страх тривога паніка вибухи afraid scared fear panic explosions",
    "/koly/#alone": "самотньо самотній самотня один одна lonely alone",
    "/napysaty/": "написати лист контакт зв’язок молитовне прохання запитати едісон write contact message prayer request ask email edison",
}


def plain(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()


def both(text):
    """Ukrainian and English from <span lang="uk">…</span><span lang="en">…</span>."""
    found = {lang: plain(words) for lang, words in re.findall(r'<(?:span|p) lang="(uk|en)"[^>]*>(.*?)</(?:span|p)>', text, re.S)}
    return [found.get("uk", ""), found.get("en", "")]


out, seen = [], set()


def add(kind, to, uk, en, find="", say="", id=""):
    if to in seen:
        return
    seen.add(to)
    row = {"id": id or to, "to": to, "uk": uk, "en": en, "find": find, "say": say, "kind": kind}
    folder, _, place = to.partition("#")
    if "?" not in folder and (ROOT / folder.strip("/") / "en/index.html").is_file():
        row["at"] = folder + "en/" + (place and "#" + place)
    out.append(row)


# What people say on the home page ("I'm looking for work") leads to the same pages here.
needs = {}
for to, words in re.findall(r'<li><a href="(/[^"]*)">(.*?)</a></li>', read("index.html")[:read("index.html").index('<div class="wall">')], re.S):
    needs.setdefault(to, []).extend(w for w in both(words) if w)

for to, body in re.findall(r'<li><a href="([^"]+)"><i class="d[^>]*></i>(.*?)</a></li>', read("vsi/index.html"), re.S):
    name, line = re.match(r"<b>(.*?)</b><span class=\"x\">(.*)</span>$", body, re.S).groups()
    (uk, en), (uk2, en2) = both(name), both(line)
    add("game" if to.startswith("/games/") and to != "/games/" else "", to, [uk, uk2], [en, en2], WORDS.get(to, ""), ",".join(w.replace(",", " ") for w in needs.get(to, [])))

for t in json.loads(read("topics/topics.json"))["topics"]:
    add("topic", f"/topics/{t['id']}/", t["uk"], t["en"], t["find"], ",".join(t["say"]), t["id"])
for name, body in re.findall(r'<article id="([\w-]+)" class="talk"[^>]*>(.*?)</article>', read("pytannia/index.html"), re.S):
    uk, en = both(re.search(r"<h2[^>]*>(.*?)</h2>", body, re.S)[1])
    if uk and en:
        add("talk", f"/pytannia/#{name}", [uk, ""], [en, ""])
rooms = [re.findall(r'<article id="([\w-]+)" class="room[^"]*"[^>]*>.*?<h2[^>]*>(.*?)</h2>', read(f"koly/{x}index.html"), re.S) for x in ("", "en/")]
for (name, uk), (_, en) in zip(*rooms):
    add("help", f"/koly/#{name}", [plain(uk), ""], [plain(en), ""], WORDS.get(f"/koly/#{name}", ""), ",".join(needs.get(f"/koly/#{name}", [])))
for x in json.loads(read("counsel/lessons.json")):
    add("lesson", f"/counsel/#{x['id']}", [x["t"]["uk"], ""], [x["t"]["en"], ""])
for x in json.loads(read("doctrines/doctrines.json"))["doctrines"]:
    add("doctrine", f"/doctrines/#{x['id']}", [x["uk"]["title"], x["uk"]["summary"]], [x["en"]["title"], x["en"]["summary"]])
for to, body in re.findall(r'<a class="game[^"]*" href="([^"]+)"(.*?)</a>', read("games/index.html"), re.S):
    name, line = re.search(r"<h3[^>]*>(.*?)</h3>", body, re.S), re.search(r"<p>(.*?)</p>", body, re.S)
    if to.startswith("/") and name and line and all(both(name[1])):
        (uk, en), (uk2, en2) = both(name[1]), both(line[1])
        add("game", to, [uk, uk2], [en, en2])

missing = [w for w in WORDS if w not in seen]
assert not missing, f"These addresses in WORDS are not on the site's lists: {missing}"
assert len(out) > 180 and all(x["uk"][0] and x["en"][0] for x in out), "Too little found: has a page changed its shape?"
assert len({x["id"] for x in out}) == len(out)
(ROOT / "search.json").write_text("[\n" + ",\n".join(json.dumps({k: v for k, v in x.items() if v or k in ("find", "say")}, ensure_ascii=False) for x in out) + "\n]\n", encoding="utf-8")
print(f"search.json: {len(out)} places to find")
