#!/usr/bin/env python3
"""Writes naipershe/index.html (Найперше / Of first importance), a page for pastors and preachers.

    python3 naipershe/build.py

All the words are in this file, always as T(Ukrainian, English): change both together, then run it.
VERSES: Ohienko 1962 and NASB 1995, copied from their text. Never change a letter of them from memory.
The page names no church and no denomination on purpose. Keep it that way.
"""
import html
from pathlib import Path

HERE = Path(__file__).resolve().parent
URL = "https://eku279.github.io/naipershe/"
TITLE = ("Найперше", "Of first importance")
DESC = ("Чи звучить Євангелія у ваших проповідях? Для пасторів і проповідників: як вона зникає, перевірка трьох останніх проповідей і план на чотири неділі",
        "Is the gospel in your preaching? For pastors and preachers: four ways it goes missing, a check of your last three sermons and a plan for four Sundays")

VERSES = {
    "1co15": ("1 Коринтян 15:3–4", "1 Corinthians 15:3–4",
              "Бо я передав вам найперш, що й прийняв, що Христос був умер ради наших гріхів за Писанням, і що Він був похований, і що третього дня Він воскрес за Писанням",
              "For I delivered to you as of first importance what I also received, that Christ died for our sins according to the Scriptures, and that He was buried, and that He was raised on the third day according to the Scriptures"),
    "gal2": ("Галатів 2:21", "Galatians 2:21",
             "Божої благодаті я не відкидаю. Бо коли набувається правда Законом, то надармо Христос був умер!",
             "I do not nullify the grace of God, for if righteousness comes through the Law, then Christ died needlessly."),
    "1pe3": ("1 Петра 3:18", "1 Peter 3:18",
             "Бо й Христос один раз постраждав був за наші гріхи, щоб привести нас до Бога, Праведний за неправедних",
             "For Christ also died for sins once for all, the just for the unjust, so that He might bring us to God"),
    "eph2": ("Ефесян 2:8–9", "Ephesians 2:8–9",
             "Бо спасені ви благодаттю через віру, а це не від вас, то дар Божий, не від діл, щоб ніхто не хвалився.",
             "For by grace you have been saved through faith; and that not of yourselves, it is the gift of God; not as a result of works, so that no one may boast."),
    "1co2": ("1 Коринтян 2:2", "1 Corinthians 2:2",
             "бо я надумавсь нічого між вами не знати, крім Ісуса Христа, і Того розп’ятого…",
             "For I determined to know nothing among you except Jesus Christ, and Him crucified."),
}


def T(uk, en, tag="span", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} lang="uk">{uk}</{tag}><{tag}{c} lang="en">{en}</{tag}>'


def P(uk, en, cls=""):
    return T(uk, en, "p", cls)


def quote(key):
    ru, re_, uk, en = VERSES[key]
    return ('<blockquote class="bible">' + P(f"«{uk}»", f"“{en}”") + f"<cite>{T(ru, re_)}</cite></blockquote>")


def read(path, uk, en):
    """A link to the reading on this site, in the reader's language."""
    return f'<a lang="uk" href="/{path}/">{uk}</a><a lang="en" href="/{path}/en/">{en}</a>'


def sheet(first, lines, label, cls=""):
    """Sermon notes. first: None for the empty line, or (uk, en)."""
    top = ('<li class="first empty"><b>1</b><i></i>' + T("порожній рядок", "empty line", cls="sr") + "</li>" if first is None
           else f'<li class="first"><b>1</b>{T(*first)}</li>')
    rest = "".join(f"<li><b>{i}</b>{T(*t)}</li>" for i, t in enumerate(lines, 2))
    return f'<div class="sheet {cls}"><p class="tag">{T(*label)}</p><ol>{top}{rest}</ol></div>'


WAYS = [
    dict(id="moral", t=("Просто бути доброю людиною", "Just be a good person"),
         hear=("«Прощайте, працюйте чесно, добре виховуйте дітей. Цього тижня старайтеся більше».",
               "“Forgive, work honestly, raise your children well. Try harder this week.”"),
         true=("Бог справді цього хоче, і християнин учиться Його слухатися.",
               "God does want this, and a Christian learns to obey Him."),
         gone=("Прощення і сили. Хто знову не впорався, іде додому з довшим списком обов’язків. Хто впорався, повертається сповнений гордості. Жоден із них не почув, що зробив Христос і що Святий Дух змінює серце.",
               "Pardon and power. The one who failed again goes home with a longer list of duties. The one who managed goes home proud. Neither has heard what Christ has done, or that the Holy Spirit changes the heart."),
         v="gal2", passage=("Ефесян 4:32, про прощення", "Ephesians 4:32, on forgiving"),
         a=("Простіть, бо християни не повинні тримати зла. Старайтеся більше.", "Forgive, because Christians must not hold grudges. Try harder."),
         b=("Бог у Христі простив вам усі ваші гріхи.", "In Christ God has forgiven you all your sins."),
         b2=("Тому простіть і ви тому, хто вас скривдив.", "So forgive the one who wronged you."),
         q=("Чи змінилося б щось у цій проповіді, якби Христос не помер і не воскрес?",
            "Would anything in this sermon change if Christ had not died and risen?")),
    dict(id="success", t=("Здоров’я і достаток", "Health and wealth"),
         hear=("«Вірте, жертвуйте, говоріть правильні слова, і Бог дасть зцілення, гроші й безпеку».",
               "“Believe, give, say the right words, and God will give you healing, money and safety.”"),
         true=("Бог добрий і чує молитву. Він може зцілити, і ми сміливо просимо в Нього хліба, роботи й здоров’я.",
               "God is good and He hears prayer. He is able to heal, and we freely ask Him for bread, work and health."),
         gone=("Самого Христа. Він стає засобом, щоб отримати щось інше. А коли син гине на фронті або хвороба повертається, мати може подумати, що їй забракло віри.",
               "Christ Himself. He becomes a way to get something else. And when a son is killed at the front or an illness comes back, a mother may think that her faith was too small."),
         v="1pe3", passage=("Филип’ян 4:13, «я все можу»", "Philippians 4:13, “I can do all things”"),
         a=("Ви все можете. Цього року Бог дасть вам прорив і достаток.", "You can do anything. This year God will give you a breakthrough and plenty."),
         b=("Павло пише це з ув’язнення. Він знав і голод, і достаток, і в усьому його зміцнював Христос.", "Paul writes this as a prisoner. He had known hunger and plenty, and in both Christ gave him strength."),
         b2=("Христос не покине вас і тоді, коли грошей немає.", "Christ will not leave you even when the money is gone."),
         q=("Що ця проповідь скаже вдові?", "What would this sermon say to a widow?")),
    dict(id="works", t=("Спасіння через діла або обряди", "Saved by works or rituals"),
         hear=("«Вас охрестили, ви ходите до церкви й дотримуєтеся правил. Отже, з Богом у вас усе гаразд».",
               "“You were baptized, you come to church and you keep the rules. So all is well between you and God.”"),
         true=("Хрещення і Господню Вечерю заповів Христос. І жива віра справді виявляється в добрих ділах.",
               "Christ commanded baptism and the Lord’s Supper. And living faith does show itself in good works."),
         gone=("Віри в самого лише Христа. Люди покладаються на те, що над ними звершили в церкві, або на те, що роблять самі. Дехто роками ходить на служіння і ще не чув, що йому треба народитися згори.",
               "Faith in Christ alone. People rely on what was done to them in church, or on what they do. Some have attended for years and have not yet heard that they must be born again."),
         v="eph2", passage=("Дії 16:25–34, в’язничний сторож", "Acts 16:25–34, the jailer"),
         a=("Сторож охрестився тієї ж ночі. Охрестіться, приєднайтеся до церкви, і спасетеся.", "The jailer was baptized that same night. Be baptized, join the church, and you will be saved."),
         b=("Він спитав, як спастися. Йому сказали вірувати в Господа Ісуса й розповіли про Нього.", "He asked how to be saved. They told him to believe in the Lord Jesus, and told him about Him."),
         b2=("Він повірив, охрестився і радів. Христос помер і за таких, як він.", "He believed, was baptized and rejoiced. Christ died for people like him."),
         q=("Якщо спитати десятьох членів церкви, чому Бог їх прийме, що вони назвуть найперше?",
            "If you asked ten members why God will accept them, what would they name first?")),
    dict(id="cause", t=("У центрі щось інше", "Something else at the centre"),
         hear=("Про країну, про допомогу людям, про наші цінності, про атмосферу на служінні. І так неділю за неділею.",
               "Our country, our aid work, our values, the atmosphere in the service. Sunday after Sunday."),
         true=("Під час війни церква молиться за свій народ, плаче з тими, хто плаче, і годує голодних. Любити ближнього заповів Бог.",
               "In wartime a church prays for its people, weeps with those who weep and feeds the hungry. God commanded us to love our neighbour."),
         gone=("Прощення гріхів. Людину можна нагодувати, втішити й надихнути, а вона все одно не примирена з Богом.",
               "The forgiveness of sins. A person can be fed, comforted and inspired, and still not be reconciled to God."),
         v="1co2", passage=("Марка 2:1–12, чоловік на ношах", "Mark 2:1–12, the man on the mat"),
         a=("Четверо людей принесли хворого. Носімо й ми одне одного.", "Four men carried a sick man. Let us carry one another too."),
         b=("Ісус спершу простив йому гріхи. А зціленням показав, що має владу прощати.", "Jesus first forgave his sins. By healing him He showed that He has authority to forgive."),
         b2=("Несімо людям ліки і хліб. І ведімо їх до Того, Хто прощає.", "Let us bring people medicine and bread. And let us bring them to the One who forgives."),
         q=("Якби війна закінчилася завтра, про що ми проповідували б далі?",
            "If the war ended tomorrow, what would we go on preaching?")),
]

CHECKS = [
    (("Бог святий, і ми відповідаємо перед Ним за своє життя", "God is holy, and we answer to Him for our lives"),
     ("Перш ніж давати поради, скажіть, Хто такий Бог. Почніть з Ісаї 6:1–7.", "Before you give advice, say who God is. Start with Isaiah 6:1–7.")),
    (("Мій гріх — це провина перед Богом, і я заслуговую на Його суд", "My sin makes me guilty before God, and I deserve His judgment"),
     ("Назвіть гріх так, як його називає уривок, і кажіть «ми». Прочитайте Римлян 3:9–20.", "Name sin the way the passage names it, and say “we”. Read Romans 3:9–20.")),
    (("Христос помер замість грішників", "Christ died in the place of sinners"),
     ("Поясніть одним простим реченням, навіщо Він помер. Допоможуть Ісаї 53:4–6 і 1 Петра 2:24.", "Say in one plain sentence why He died. Isaiah 53:4–6 and 1 Peter 2:24 will help.")),
    (("Христос воскрес і живий", "Christ rose and is alive"),
     ("Кажіть про це й у звичайну неділю. Прочитайте 1 Коринтян 15:12–22.", "Say this on ordinary Sundays too. Read 1 Corinthians 15:12–22.")),
    (("Мене закликають покаятися й повірити в Нього", "I am called to repent and believe in Him"),
     ("Закінчіть закликом прийти до самого Христа: відвернутися від гріха й довіритися Йому. Марка 1:15; Дії 17:30–31.", "End by calling people to Christ Himself: turn from sin and trust Him. Mark 1:15; Acts 17:30–31.")),
    (("Бог приймає мене заради Христа й дає Свого Духа, тому я хочу Його слухатися", "God accepts me because of Christ and gives me His Spirit, and so I want to obey Him"),
     ("Шукайте в уривку слова «тож», «отож» або «бо»: вони пов’язують те, що зробив Бог, із тим, що робити нам. Римлян 12:1; Ефесян 4:1; Тита 2:11–14.", "Look in the passage for “therefore” or “for”: these words link what God has done with what we do. Romans 12:1; Ephesians 4:1; Titus 2:11–14.")),
]

SUNDAYS = [
    (("1 Коринтян 15:1–11", "1 Corinthians 15:1–11"), "sections/1-corinthians-15-1",
     ("Христос помер за наші гріхи й воскрес. На цьому стоїть церква.", "Christ died for our sins and rose. The church stands on this."),
     ("Що Христос зробив для нас?", "What did Christ do for us?")),
    (("Луки 18:9–14", "Luke 18:9–14"), "sections/luke-18-9",
     ("Бог виправдав грішника, який просив милості, а не того, хто покладався на власну праведність.", "God justified the sinner who begged for mercy, and not the man who trusted in his own righteousness."),
     ("На чию молитву схожа моя?", "Whose prayer is mine like?")),
    (("Римлян 3:21–26", "Romans 3:21–26"), "sections/romans-3-21",
     ("Бог лишається справедливим і виправдовує того, хто вірує в Ісуса, бо Христос узяв покарання на Себе.", "God remains just and justifies the one who believes in Jesus, because Christ took the punishment on Himself."),
     ("Чому Бог не може просто не зважати на гріх?", "Why can’t God simply overlook sin?")),
    (("Ефесян 2:1–10", "Ephesians 2:1–10"), "chapters/ephesians-2",
     ("Бог із благодаті оживляє мертвих у гріхах. Добрі діла йдуть слідом.", "By grace God makes alive those who were dead in sin. Good works come afterwards."),
     ("Що людина може додати до свого спасіння?", "What can a person add to their own salvation?")),
]

REPLIES = [
    (("«Наші люди вже знають Євангелію»", "“Our people already know the gospel”"),
     ("Павло прагнув звіщати її і вірянам у Римі (Римлян 1:15), а коринтянам нагадав про те, що вони вже прийняли (1 Коринтян 15:1). Попросіть кількох людей переказати її своїми словами. Тоді стане зрозуміло.",
      "Paul was eager to preach it to believers in Rome too (Romans 1:15), and he reminded the Corinthians of what they had already received (1 Corinthians 15:1). Ask a few people to tell it in their own words. Then it will be clear.")),
    (("«Людям потрібні практичні проповіді»", "“People need practical sermons”"),
     ("Так, потрібні. Павло пише і про шлюб, і про гроші, і про працю. Але в листі до ефесян він три розділи розповідає, що зробив Бог, і лише тоді каже, як жити (Ефесян 4:1).",
      "They do. Paul writes about marriage, money and work. But in Ephesians he spends three chapters on what God has done, and only then says how to live (Ephesians 4:1).")),
    (("«Якщо говорити про гріх, люди підуть»", "“If we talk about sin, people will leave”"),
     ("Дехто, може, й піде. Від Ісуса теж відходили, коли Його слова здавалися затяжкими. А Петро сказав, що йти нема до кого: у Нього слова вічного життя (Івана 6:60–68). Говоріть про гріх як той, кого самого помилувано: без зневаги.",
      "Some may. People left Jesus too when His words seemed too hard. But Peter said there was no one else to go to: He has the words of eternal life (John 6:60–68). Speak about sin as someone who has been shown mercy: without contempt.")),
    (("«Людям і так болить. Зараз не час»", "“People are hurting enough. This isn’t the time”"),
     ("Спершу посидьте поруч і поплачте разом із ними. Ісус теж плакав поруч із тими, хто оплакував Його друга (Івана 11:33–35). А коли людина питає про смерть, розкажіть їй про Того, Хто помер за грішників і переміг смерть.",
      "First sit with them and weep with them. Jesus too wept beside the people who mourned His friend (John 11:33–35). And when a person asks about death, tell them about the One who died for sinners and defeated death.")),
]

CSS = """
/* Sermon notes with an empty first line (1 Corinthians 15:3, "of first importance"). The amber line is the gospel and nothing else on the page is amber. */
:root{color-scheme:light dark;--bg:light-dark(#fff,#0d1716);--ink:light-dark(#14211f,#e9f1ef);--soft:light-dark(#4b5c59,#a9bab7);--deep:#0b4f4a;--pale:light-dark(#e9f3f1,#142523);--line:light-dark(#bfd2ce,#35504c);--link:light-dark(#0b5f58,#8fd6cb);--amber:#ffcf5c;--paper:light-dark(#fff,#f4f7f6);--pen:#1c3a66}
*{box-sizing:border-box;min-width:0}html{-webkit-text-size-adjust:100%;scroll-padding-top:16px}
body{margin:0;background:var(--bg);color:var(--ink);font:400 19px/1.6 'Golos Text',system-ui,sans-serif;overflow-x:clip}
[data-l=uk] body [lang=en]:not(.keep),[data-l=en] body [lang=uk]:not(.keep){display:none!important}
h1,h2,h3{line-height:1.15;margin:0;font-weight:800;text-wrap:balance}p{margin:0}ul,ol{margin:0;padding:0;list-style:none}
button{font:inherit;color:inherit;cursor:pointer}a{color:var(--link);text-underline-offset:4px}[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--link);outline-offset:3px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.in{max-width:1060px;margin:auto;padding-inline:max(20px,4vw)}
.deep{background:var(--deep);color:#fff}.deep a{color:#fff}.deep :focus-visible{outline-color:#fff}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-block:10px}.bar a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;font-size:17px;white-space:nowrap}
.lang{display:flex;border:2px solid #fff;border-radius:8px;overflow:hidden;flex:none}.lang button{border:0;background:none;color:#fff;min-height:44px;padding:0 10px;font-size:15px}.lang button[aria-pressed=true]{background:#fff;color:var(--deep);font-weight:600}
.hero .in{display:grid;gap:34px;padding-block:24px 48px}.hero h1{font-size:clamp(46px,13vw,92px);line-height:1;letter-spacing:-.02em;margin-bottom:18px}.hero p{max-width:40ch}.hero .ask{font-size:clamp(21px,5vw,26px);line-height:1.35;font-weight:600;margin-bottom:16px}
@media(min-width:820px){.hero .in{grid-template-columns:1.05fr 1fr;align-items:center;gap:56px;padding-block:44px 72px}}
.btn{display:inline-flex;align-items:center;min-height:52px;padding:8px 22px;border:0;border-radius:8px;background:var(--deep);color:#fff;font-weight:600;text-decoration:none}.hero .btn{background:#fff;color:var(--deep);margin-top:24px}.btn.line{background:none;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.sheet{background:var(--paper);color:var(--pen);border-radius:4px;padding:16px 18px 20px;box-shadow:0 1px 0 #0003,0 14px 30px -18px #0009;font:600 27px/1.22 Caveat,cursive}
.sheet .tag{font:600 16px/1.35 'Golos Text',sans-serif;color:#4b5c59;padding-bottom:10px}
.sheet li{display:flex;gap:10px;align-items:baseline;border-top:1.5px solid #b9d3e0;padding:9px 0 8px;min-height:50px}.sheet li:last-child{border-bottom:1.5px solid #b9d3e0}
.sheet b{flex:none;width:1em;font-weight:600;opacity:.75}.sheet .first span:not(.sr){background:var(--amber);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:.02em .2em;margin-left:-.2em}
.sheet .empty i{flex:1;align-self:stretch;min-height:34px;border:2px dashed #b27a00;border-radius:4px}
.hero .sheet{font-size:clamp(29px,7.4vw,37px);transform:rotate(1.4deg);padding:20px 22px 26px}.cap{margin-top:22px;font-size:17px}
section{padding-block:clamp(44px,7vw,76px)}h2{font-size:clamp(30px,6.4vw,44px);margin-bottom:14px;letter-spacing:-.01em}.lead{max-width:62ch;color:var(--soft)}.pale{background:var(--pale)}
.bible{margin:24px 0;max-width:60ch;font:400 clamp(21px,4.8vw,25px)/1.5 Literata,Georgia,serif}.bible cite{display:block;font:600 16px/1.5 'Golos Text',sans-serif;margin-top:8px;color:var(--soft)}
.four{display:grid;gap:0;max-width:74ch;margin:8px 0 22px}.four li{padding:15px 0;border-top:1px solid var(--line)}.four li:last-child{border-bottom:1px solid var(--line)}.four strong{font-weight:800}
.way{padding-top:34px;margin-top:38px;border-top:3px solid var(--deep)}.way h3{font-size:clamp(25px,5.4vw,33px);margin-bottom:18px}
dl{margin:0;display:grid;gap:2px;max-width:74ch}dt{font-weight:800}dd{margin:0 0 14px}
@media(min-width:720px){dl{grid-template-columns:190px 1fr;gap:14px 24px}dd{margin:0}}
.pair{margin-top:26px}.pair>p{font-weight:600;margin-bottom:14px}.sheets{display:grid;gap:18px}@media(min-width:720px){.sheets{grid-template-columns:1fr 1.15fr;align-items:start;gap:26px}}.pale .sheet,.way .sheet{box-shadow:0 0 0 1px light-dark(#c9dcd8,#35504c),0 12px 24px -18px #0008}
.q{margin-top:24px;font-weight:600;font-size:clamp(20px,4.6vw,23px);line-height:1.4;max-width:46ch}.q small{display:block;font-size:16px;font-weight:600;color:var(--soft)}
.check{margin:26px 0 0;max-width:760px}.check label{display:flex;gap:14px;align-items:flex-start;padding:15px 0;border-top:1px solid var(--line);cursor:pointer}.check li:last-child label{border-bottom:1px solid var(--line)}.check input{flex:none;width:28px;height:28px;margin:1px 0 0;accent-color:var(--deep)}
.out{margin-top:24px;max-width:760px}.out h3{font-size:22px;margin-bottom:10px}.out li{padding:12px 0;border-top:1px solid var(--line)}.out li strong{display:block}.out ul{margin-top:12px}
.acts{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.ok{min-height:1.6em;font-weight:600;margin-top:10px}
.stack>*+*{margin-top:16px}.stack p{max-width:66ch}.self h2{max-width:20ch}.self .btn{background:#fff;color:var(--deep)}.self .btn.line{background:none;color:#fff}
.sun{counter-reset:s;margin-top:28px;display:grid;gap:30px 48px}@media(min-width:760px){.sun{grid-template-columns:1fr 1fr}}.sun li{counter-increment:s;padding-top:16px;border-top:3px solid var(--deep)}.sun h3{font-size:23px;margin-bottom:8px}.sun .n{display:block;font-size:16px;color:var(--soft);font-weight:600}.sun p+p{margin-top:8px}
details{border-top:1px solid var(--line);max-width:800px}details:last-of-type{border-bottom:1px solid var(--line)}summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:16px;align-items:center;min-height:64px;padding:10px 0;font-weight:800;font-size:clamp(19px,4.6vw,22px);line-height:1.3}summary::-webkit-details-marker{display:none}summary::after{content:"+";flex:none;font-size:30px;font-weight:400;line-height:1}details[open]>summary::after{content:"–"}details p{padding:0 0 22px;max-width:66ch}
footer .in{padding-block:34px 44px;display:grid;gap:14px;font-size:17px}footer p{max-width:72ch}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
@media print{@page{margin:15mm}.bar,.hero,footer,.noprint,.say,summary::after{display:none!important}body{font-size:11pt;background:#fff;color:#000}section{padding-block:10px}.deep,.pale{background:none;color:#000}.self{display:none}.sheet{box-shadow:0 0 0 1px #999!important;font-size:16pt;break-inside:avoid}.sheet .first span:not(.sr){-webkit-print-color-adjust:exact;print-color-adjust:exact}.way,.sun li,.four li,.check li,details,blockquote{break-inside:avoid}h2,h3{break-after:avoid}}
"""

JS = """
{
const R=document.documentElement,B=document.querySelectorAll('[data-s]'),TT=%TT%,U=%CHECKS%,N=[...document.querySelectorAll('.check input')],out=document.querySelector('.out');
const uk=()=>R.lang=='uk';
function show(){const k=N.filter(c=>c.checked).length,l=uk()?0:1,left=U.filter((_,i)=>!N[i].checked);out.hidden=!k&&!out.dataset.on;if(k)out.dataset.on=1;
const h=out.querySelector('h3'),ul=out.querySelector('ul'),p=out.querySelector('p');
h.textContent=uk()?`Прозвучало: ${k} з 6`:`Heard: ${k} of 6`;
p.textContent=left.length?(uk()?'У наступній проповіді почніть із цього:':'Start here in your next sermon:'):(uk()?'Дайте цей самий список двом слухачам. Вони могли почути щось інше.':'Now give the same list to two listeners. They may have heard something different.');
ul.replaceChildren(...left.map(x=>{const li=document.createElement('li'),b=document.createElement('strong');b.textContent=x[0][l];li.append(b,x[1][l]);return li}))}
function set(l){R.dataset.l=R.lang=l;document.title=TT[l]+(l=='uk'?': чи звучить Євангелія у ваших проповідях?':': is the gospel in your preaching?');B.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s==l));show()}
let l0='uk';try{const s=localStorage.getItem('site-lang');l0=s?(s=='uk'?'uk':'en'):'uk'}catch{}
const a=new URLSearchParams(location.search).get('l');if(a)l0=a=='uk'?'uk':'en';
B.forEach(b=>b.onclick=()=>set(b.dataset.s));N.forEach(c=>c.onchange=show);
let shut=[];addEventListener('beforeprint',()=>{shut=[...document.querySelectorAll('details:not([open])')];shut.forEach(d=>d.open=true)});addEventListener('afterprint',()=>shut.forEach(d=>d.open=false));
document.addEventListener('click',async e=>{
if(e.target.closest('[data-print]'))return print();
if(!e.target.closest('[data-copy]'))return;const l=uk()?0:1,o=document.querySelector('.ok'),t=(uk()?'Що почув слухач у трьох останніх проповідях?':'What did a listener hear in the last three sermons?')+'\\n'+U.map((x,i)=>`${i+1}. ${x[0][l]}`).join('\\n')+'\\n%URL%'+(uk()?'':'?l=en');
try{await navigator.clipboard.writeText(t);o.textContent=uk()?'Скопійовано. Можна надіслати служителям.':'Copied. You can send it to your fellow leaders.'}catch{o.textContent=uk()?'Не вдалося скопіювати. Виділіть текст вручну.':'Could not copy. Select the text by hand.'}});
set(l0);
}
"""


def way(w):
    return f"""<article class="way" id="{w['id']}"><h3>{T(*w['t'])}</h3><dl>
<dt>{T("Що чують люди", "What people hear")}</dt><dd>{T(*w['hear'])}</dd>
<dt>{T("Що тут правда", "What is true in it")}</dt><dd>{T(*w['true'])}</dd>
<dt>{T("Чого бракує", "What is missing")}</dt><dd>{T(*w['gone'])}</dd></dl>
{quote(w['v'])}
<div class="pair"><p>{T("Один уривок, дві проповіді. " + w['passage'][0], "One passage, two sermons. " + w['passage'][1])}</p><div class="sheets">{sheet(None, [w['a']], ("Без Євангелії", "Without the gospel"))}{sheet(w['b'], [w['b2']], ("З Євангелією", "With the gospel"))}</div></div>
<p class="q"><small>{T("Запитайте себе", "Ask yourself")}</small>{T(*w['q'])}</p></article>"""


def build():
    import json
    esc = html.escape
    t = f"{TITLE[0]} · {TITLE[1]}"
    d = f"{DESC[0]} · {DESC[1]}"
    hero = sheet(None, [("Прощати кривдникам", "Forgive those who hurt us"), ("Молитися за Україну", "Pray for Ukraine"), ("Допомогти сусідам", "Help the neighbours")],
                 ("Конспект, неділя", "Sermon notes, Sunday"))
    checks = "".join(f'<li><label><input type="checkbox">{T(*c[0])}</label></li>' for c in CHECKS)
    suns = "".join(f'<li><h3><span class="n">{T(f"Неділя {i}", f"Sunday {i}")}</span>{read(path, *ref)}</h3>{P(*main)}<p>{T("Запитання після служіння: " + q[0], "A question for after the service: " + q[1])}</p></li>'
                   for i, (ref, path, main, q) in enumerate(SUNDAYS, 1))
    reps = "".join(f"<details><summary>{T(*a)}</summary>{P(*b)}</details>" for a, b in REPLIES)
    js = JS.replace("%TT%", json.dumps({"uk": TITLE[0], "en": TITLE[1]}, ensure_ascii=False)).replace("%CHECKS%", json.dumps(CHECKS, ensure_ascii=False)).replace("%URL%", URL)
    page = f"""<!DOCTYPE html>
<html lang="uk" data-l="uk"><head><meta charset="utf-8"><title>{esc(t)}</title>
<!-- Written by naipershe/build.py: change the words there, not here. -->
<meta name="description" content="{esc(d)}">
<link rel="canonical" href="{URL}">
<meta property="og:type" content="website"><meta property="og:url" content="{URL}"><meta property="og:title" content="{esc(t)}"><meta property="og:description" content="{esc(d)}">
<meta property="og:image" content="{URL}share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230b4f4a'/%3E%3Crect x='6' y='7' width='20' height='6' rx='1' fill='%23ffcf5c'/%3E%3Cpath d='M6 19h20M6 25h20' stroke='%23fff' stroke-width='2'/%3E%3C/svg%3E">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/fonts/golos-text.css"><link rel="stylesheet" href="/fonts/caveat.css"><link rel="stylesheet" href="/fonts/literata.css">
<style>{CSS}</style></head><body>
<div class="deep"><div class="in bar"><a href="/">←&nbsp;{T("Усі сторінки", "All pages")}</a><div class="lang" role="group" aria-label="Мова / Language"><button type="button" data-s="uk" lang="uk" class="keep" aria-pressed="true">Українська</button><button type="button" data-s="en" lang="en" class="keep" aria-pressed="false">English</button></div></div></div>
<header class="hero deep"><div class="in"><div><h1>{T(*TITLE)}</h1>
{P("Незнайома людина прийшла до вашої церкви лише на одну неділю. Чи знатиме вона після служіння, як Бог спасає грішника?", "A stranger comes to your church for one Sunday only. Will they leave knowing how God saves a sinner?", "ask")}
{P("Це сторінка для пасторів і проповідників. Вона допоможе перевірити, чи звучить у ваших проповідях Євангелія, і почати заново, якщо її там немає.", "This page is for pastors and preachers. It will help you check whether the gospel is heard in your sermons, and begin again if it isn’t.")}
<a class="btn" href="#check">{T("Перевірити свої проповіді", "Check your sermons")}</a></div>
<div>{hero}{P("Усе в цьому конспекті добре. Порожній лише перший рядок.", "Everything in these notes is good. Only the first line is empty.", "cap")}</div></div></header>
<main>
<section id="gospel"><div class="in"><h2>{T("Що має стояти в першому рядку", "What belongs on the first line")}</h2>
{P("Слово «Євангелія» означає «добра звістка». Павло нагадує про неї церкві, яка вже її чула:", "“Gospel” means “good news”. Paul reminds a church that had already heard it:", "lead")}
{quote("1co15")}
<ol class="four">
<li>{T("<strong>Бог</strong> святий і добрий. Він створив нас, і ми відповідаємо перед Ним за своє життя.", "<strong>God</strong> is holy and good. He made us, and we answer to Him for our lives.")}</li>
<li>{T("<strong>Ми</strong> всі згрішили й заслуговуємо на Божий суд. Добрими ділами цієї провини не спокутувати.", "<strong>We</strong> have all sinned and deserve God’s judgment. Good deeds cannot make up for that guilt.")}</li>
<li>{T("<strong>Христос</strong>, Божий Син, став людиною, жив без гріха, узяв цей суд на Себе, помер замість грішників і третього дня воскрес.", "<strong>Christ</strong>, the Son of God, became a man, lived without sin, took that judgment on Himself, died in the place of sinners and rose on the third day.")}</li>
<li>{T("<strong>Покаяння і віра:</strong> Святий Дух оновлює серце, і людина відвертається від гріха й довіряється самому лише Христові. Кожного, хто так приходить, Бог прощає і заради Христа визнає праведним. Усе спасіння є Божим даром.", "<strong>Repentance and faith:</strong> the Holy Spirit makes the heart new, and a person turns from sin and trusts in Christ alone. God forgives everyone who comes this way and, because of Christ, declares them righteous. All of salvation is God’s gift.")}</li></ol>
{P("Без цього людина може почути багато корисного й усе ж не почути доброї звістки.", "Without this, a person can hear many useful things and still not hear the good news.")}</div></section>
<section class="pale" id="ways"><div class="in"><h2>{T("Як вона зникає з проповіді: чотири приклади", "How it goes missing from a sermon: four examples")}</h2>
{P("Євангелію рідко заперечують із кафедри. Частіше на її місце стає щось добре, а вона стає тим, що «всі й так знають».", "The gospel is rarely denied from the pulpit. More often something good takes its place, and it becomes the thing “everyone knows already”.", "lead")}
{"".join(way(w) for w in WAYS)}</div></section>
<section id="check"><div class="in"><h2>{T("Перевірте три останні проповіді", "Check your last three sermons")}</h2>
{P("Візьміть конспекти або записи. Позначте те, що слухач справді почув хоча б раз. Сторінка нічого не зберігає і нікуди не надсилає.", "Take your notes or recordings. Tick what a listener did hear at least once. The page saves nothing and sends nothing.", "lead")}
<ul class="check">{checks}</ul><div class="out" role="status" hidden><h3></h3><p></p><ul></ul></div>
<div class="stack" style="margin-top:24px">{P("Кожен уривок має свій наголос, тож не всі проповіді звучать однаково. Але якщо чогось немає в усіх трьох, церква не чула цього вже три тижні.", "Each passage has its own emphasis, so sermons will not all sound the same. But if something is missing from all three, the church has not heard it for three weeks.")}</div>
<div class="acts noprint"><button class="btn" type="button" data-copy>{T("Скопіювати список", "Copy the list")}</button><button class="btn line" type="button" data-print>{T("Надрукувати", "Print")}</button></div><p class="ok noprint" role="status"></p></div></section>
<section class="deep self" id="self"><div class="in stack"><h2>{T("А якщо рядок порожній у мене самого?", "What if the line is empty in me?")}</h2>
{P("Никодим навчав Ізраїль, але не розумів, що означає народитися згори, від Духа. Ісус прямо сказав йому, що це потрібно кожному. Він не прогнав Никодима, а розповів йому про Сина: хто вірує в Нього, має вічне життя (Івана 3:1–16).", "Nicodemus was a teacher of Israel, and he did not understand what it means to be born again, of the Spirit. Jesus told him plainly that everyone needs this. He did not send Nicodemus away but spoke to him about the Son: whoever believes in Him has eternal life (John 3:1–16).")}
{P("Можна роками вести церкву й самому ще не довіритися Христові. Якщо ви побачили це сьогодні, прийдіть до Нього так, як приходить кожен грішник. Визнайте свій гріх перед Богом, не покладайтеся на своє служіння і довіртеся Христові, Який помер за грішників і воскрес. А тоді скажіть про це вірянинові, який помолиться з вами.", "It is possible to lead a church for years and not yet have trusted Christ yourself. If you have seen that today, come to Him the way every sinner comes. Confess your sin to God, stop relying on your ministry, and trust in Christ, who died for sinners and rose again. Then tell a believer who will pray with you.")}
<div class="acts"><a class="btn" href="/growing/#lesson-1">{T("Почати з основ віри", "Start with the basics of the faith")}</a><a class="btn line" href="https://ig.me/m/edi2730">{T("Написати Едісонові, місіонеру в Одесі", "Write to Edison, a missionary in Odesa")}</a></div></div></section>
<section id="start"><div class="in"><h2>{T("Чотири неділі, щоб почати заново", "Four Sundays to begin again")}</h2><div class="stack">
{P("Спершу прочитайте за один раз лист до галатів: його написано церквам, які відходили від Євангелії. Розкажіть іншим служителям, що ви побачили. Скажіть це і церкві, просто й щиро:", "First read Galatians in one sitting: it was written to churches that were turning away from the gospel. Tell your fellow leaders what you have seen. Tell the church too, simply and honestly:")}
<p class="q">{T("«Я давав вам багато добрих порад і замало доброї звістки. Пробачте мені. Я хочу це змінити».", "“I have given you plenty of good advice and too little of the good news. Forgive me. I want to change that.”")}</p></div>
<ol class="sun">{suns}</ol>
<div class="stack" style="margin-top:34px">{P("Після четвертої неділі попросіть кількох людей пояснити своїми словами, як Бог спасає людину. Вислухайте й не виправляйте одразу. З відповідей стане ясно, про що проповідувати далі.", "After the fourth Sunday, ask several people to explain in their own words how God saves a person. Listen, and don’t correct them at once. Their answers will show you what to preach next.")}</div></div></section>
<section class="pale" id="replies"><div class="in"><h2>{T("Що вам можуть відповісти", "What people may say")}</h2><div style="margin-top:20px">{reps}</div>
<div class="stack" style="margin-top:34px"><h3>{T("Ви не пастор, але хочете показати цю сторінку своєму?", "Not a pastor, but want to show this page to yours?")}</h3>
{P("Спершу помоліться за нього. Потім поговоріть наодинці, подякуйте за його працю і запитайте, що він про це думає. Не надсилайте цю сторінку в спільний чат.", "Pray for him first. Then talk to him in private, thank him for his work and ask what he thinks. Don’t post this page in the group chat.")}</div></div></section>
</main>
<footer class="deep"><div class="in">
<p data-report></p>
{P("Сторінку написав ШІ (Claude) на прохання Едісона Ву, місіонера в Одесі. Тексти перечитав інший ШІ (Google Antigravity). Жоден пастор ще не перевіряв цієї сторінки. Вона не стосується якоїсь конкретної церкви й не судить, хто спасенний. Звіряйте все з Писанням.", "This page was written by AI (Claude) at the request of Edison Wu, a missionary in Odesa. A second AI (Google Antigravity) reviewed the texts. No pastor has checked the page yet. It is not about any particular church, and it does not judge who is saved. Test everything by Scripture.")}
{P("Біблійні цитати українською: переклад Івана Огієнка. Англійською: NASB 1995.", "Bible quotations in English: NASB 1995. In Ukrainian: Ivan Ohienko’s translation.")}
<p lang="en" class="keep">Scripture quotations taken from the (NASB®) New American Standard Bible®, Copyright © 1960, 1971, 1977, 1995 by The Lockman Foundation. Used by permission. All rights reserved. <a href="https://www.lockman.org">www.Lockman.org</a></p>
</div></footer>
<script>{js}</script><script src="/next.js" data-page="naipershe" defer></script><script src="/report.js" defer></script>
</body></html>
"""
    (HERE / "index.html").write_text(page, encoding="utf-8")
    print("naipershe/index.html", len(page) // 1024, "KB")


if __name__ == "__main__":
    build()
