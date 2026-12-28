# How this site works

Notes for whoever changes the site: Edison, Claude and the correction agent. Read the part on a page before you edit it. The front page of the project, for visitors, is [README.md](README.md): keep it short, and put everything technical here.

The videos and podcast behind many of these pages have their own index, the [Reformed Library](https://eku279.github.io/reformed-library/) ([code](https://github.com/eku279/reformed-library)).

| Folder | Page |
|---|---|
| [`today`](https://eku279.github.io/today/) | Слово на сьогодні, a passage from John and prayers for each day |
| [`start`](https://eku279.github.io/start/) | З чого почати / Where to start: short reading paths for people who are new to the Bible. «Що в тебе зараз?» (What are you going through?, `#needs`) gives six readings for each of six feelings; what someone picks there is never stored. Both lists are in `start/paths.json`; the readings themselves are those of `chapters` and `sections` |
| [`topics`](https://eku279.github.io/topics/) | Знайти за темою / Find by topic: 39 topics, each with a page that joins readings, lessons, questions, doctrines, words, help and videos. To add or change a topic, edit `topics/topics.json`; `tools/topics.py` looks up the titles and writes the pages. The search box understands everyday sentences in both languages (`topics/find.js`): the phrases stand under `say` in `topics.json`, and `node tools/test_topics.mjs` tests it. What people type stays in their browser. Words about not wanting to live, or about violence at home, bring up a phone number first: keep that |
| [`chapters`](https://eku279.github.io/chapters/) | Біблія, розділ за розділом: a short devotional on each of the 1,189 chapters. The texts are in `chapters/data`, one file per book; `index.json` is the menu. Each chapter has its own address, `chapters/john-3/` and `chapters/john-3/en/`: those pages are written by `tools/readings.py`, so never edit them. How the texts are written: `chapters/GUIDE.md`; `tools/chapters.py` builds the data |
| [`sections`](https://eku279.github.io/sections/) | Біблія, уривок за уривком: the same, but one devotional for each headed passage (where the NASB 1995 begins a new heading; only the verse numbers are taken from it). A passage that is one whole chapter links to `chapters`. Each passage has its own address, `sections/john-3-1/` and `…/en/`, written by `tools/readings.py`. Rules: `sections/GUIDE.md`; `tools/sections.py` builds them |
| [`pytannia`](https://eku279.github.io/pytannia/) | Розмова на кухні, honest questions that keep people from believing, linked to the lessons. Ukrainian, English and a Chinese set for students (`#zh`) |
| [`apologetics`](https://eku279.github.io/apologetics/) | Готові відповісти / Ready to answer: 21 conversations that train believers to answer questions about the faith, with practice replies, videos and a printable group sheet each. The texts are in `apologetics/*.txt`, the look in `template.html`; `tools/apologetics.py` builds `index.html` (it needs `data/items.json` of the Reformed Library), so never edit `index.html` by hand. Keep the statements about other faiths true to their own official sources. Quotes single verses from NASB 1995 and Огієнко: keep the notice |
| [`growing`](https://eku279.github.io/growing/) | Рости у Христі, 12 short lessons. The two questions at the end of a lesson are for thinking and praying; their boxes stay folded until the reader asks for them (`wo`), because writing is optional. In Ukrainian, English and, since 28 December 2026, Chinese (`zh` beside every `en` and `ua`; `/growing/?l=zh` opens it): a change in one language needs the same change in the others. The Chinese was written by ChatGPT and checked by Claude and Gemini, not yet by a pastor or a native speaker. Its verses are the Union Version (和合本, 神 edition, public domain) with today’s spelling of 做 and 什么. Pages without Chinese are not linked in the Chinese view |
| [`rodyna`](https://eku279.github.io/rodyna/) | Нова віра, та сама родина / New faith, same family: calm replies for a new believer's relatives |
| [`nedilia`](https://eku279.github.io/nedilia/) | Моя перша неділя / My first Sunday: what happens in an evangelical church, and signs of a healthy or harmful one |
| [`udvoh`](https://eku279.github.io/udvoh/) | Удвох над Біблією / Two people, one Bible: twelve meetings alongside the lessons of `growing`; the ticks stay in the reader's own browser |
| [`arminianism`](https://eku279.github.io/arminianism/) | Непомітні небезпеки армініанства у служінні / The subtle dangers of Arminianism in ministry: seven dangers, the Arminian answers, faults of the Reformed, questions for a team. Reviewed by Gemini and opened to everyone on 27 December 2026. Quotes NASB 1995 and Ohienko: keep the notice |
| [`istoria`](https://eku279.github.io/istoria/) | Моя історія / My story: a tool for writing a short testimony. It must never save or send what people write |
| [`workbook`](https://eku279.github.io/workbook/) | Як читати уривок Біблії, a workbook that teaches the six study steps of `growing` on three passages, with a blank sheet and a print version |
| [`line`](https://eku279.github.io/line/) | Залишайся на лінії / Stay on the line: a trainer in the eight Bible study skills of the Charles Simeon Trust’s First Principles course, in Ukrainian and English. Each skill has an idea, an example, exercises and a passage to try alone; `#whole` uses all eight on Luke 18:9–14, `#group` is a plan for eight meetings. All the words are in `data.js`. The exercises are our own: never copy the Trust’s course material here. Answers and notes stay in the reader’s own browser |
| [`english`](https://eku279.github.io/english/) | English course for Ukrainian speakers, explained in Ukrainian; the same course explained in English under `english/en/` |
| [`chinese`](https://eku279.github.io/chinese/) | Chinese course in Ukrainian and English (more levels are being added) |
| [`level`](https://eku279.github.io/level/) | Level check in English and Chinese, about 10 minutes, with instructions in Ukrainian, English and Chinese and a result to send to a teacher. `#english` and `#chinese` open one test; `?l=zh`, `?l=en` or `?l=uk` before that chooses the instructions. Grammar and listening get a level each; the passing rules stand in `level/index.html` (GRAMMAR and HEAR). The questions come from the two courses; `level/source/exercises.txt` chooses the typed and word-order ones, and `level/source/listening-*.txt` holds the recordings’ texts. After a change run `tools/level.py`, and for a new or changed recording first `tools/level_voices.py` (needs voice models, see its first lines) |
| [`counsel`](https://eku279.github.io/counsel/) | Одягнути нове / Put on the new: 23 Bible lessons on personal struggles, in Ukrainian and English. The subjects follow the 24 chapters of John C. Broger's *Self-Confrontation*; the book is under copyright, so never paste or translate its text here. `lessons.json` holds the texts, and the same data stands inside `index.html` (`const D`): change both. The reader’s notes stay in their own browser, and the boxes under “My plan” stay folded until the reader asks for them (`wo`), because writing is optional. Keep the safety boxes and check their phone numbers |
| [`koly`](https://eku279.github.io/koly/) | Коли болить / When it hurts, help for grief and hard times. English: `koly/en`, with verses from the Berean Standard Bible |
| [`doctrines`](https://eku279.github.io/doctrines/) | У що вірять християни / What Christians believe: 30 doctrines in Ukrainian and English, as a page and as open data. Change `doctrines/doctrines.txt`, then run `tools/doctrines.py` |
| [`tulip`](https://eku279.github.io/tulip/) | Благодать від початку до кінця / Grace from first to last: the five points of Calvinism, with answers on 32 disputed verses, in Ukrainian and English. Change `tulip/texts.txt`, then run `tools/tulip.py`, which also lists any quotation it can’t find in `tulip/verses.json`. Two readings are shown where Reformed teachers differ, and the hardest verses say that they are hard: keep that |
| [`catechism`](https://eku279.github.io/catechism/) | Two Reformed catechisms in Ukrainian, as open data. `catechism/en` shows the English originals and can show the Ukrainian beside them |
| [`glossary`](https://eku279.github.io/glossary/) | Church glossary in English, Ukrainian and Chinese |
| [`interpreter`](https://eku279.github.io/interpreter/) | Sermon interpreter's helper, English and Ukrainian |
| [`church`](https://eku279.github.io/church/) | AI helper for churches |
| [`svitlo`](https://eku279.github.io/svitlo/) | A blackout plan for churches: what to prepare, a service without power, what to power first |
| [`den`](https://eku279.github.io/den/) | Plan your day around the power: a day planner for families in power cuts |
| [`susidy`](https://eku279.github.io/susidy/) | Printable neighbour check-in sheets for long power cuts |
| [`ukryttia`](https://eku279.github.io/ukryttia/) | Ігри в укритті / Games for the shelter: builds a plan of quiet games for 10, 20 or 40 minutes from a list of 24 (`G`, in the page's script); it opens without internet |
| [`ne-naodyntsi`](https://eku279.github.io/ne-naodyntsi/) | Не наодинці / Not alone: a leader's kit for a church grief support group, six meetings. No psychologist has checked it. Keep the notice at the top that asks churches not to run a group from it until one has |
| [`dytyna`](https://eku279.github.io/dytyna/) | Коли дитина сумує / When a child grieves: a guide for parents and Sunday school teachers. Keep the notice at the top that no child psychologist has checked it |
| [`skinia`](https://eku279.github.io/skinia/) | English Club: registration for the Skinia English Club, in Ukrainian and English; the QR code on the club’s flyer opens it (`/skinia/?qr`, so never rename the folder). `skinia/send.js` sends a registration to Edison’s private Google Form, and its answers land in his private Google Sheet, which Skinia Church sees too (the page and the level check say so: if anyone else gets access, change `data` in `T` and `reg` in `level/index.html` first); the result of the English level check can be added there with one tap (`clubBox` in `level/index.html`). The page keeps the name, a random code and the level in the visitor’s own browser. Nobody’s answers may ever be written into this repository. If the day, time or address changes: `T`, `meeting()` and the `<meta>` lines in `skinia/index.html`, `skinia/club.ics`, `skinia/share.png`, and `reg` in `level/index.html`. The time and address stand here because the flyer is public too; the page is kept out of Google |
| [`club`](https://eku279.github.io/club/) | Після заняття / After class: one page for each club and for the Chinese Bible study, in Ukrainian, English and Chinese, with the film, the reading and the lesson of the last meeting. `#skinia`, `#thursday`, `#friday` and `#chinese` open one group. For a new meeting add one line to `club/weeks.json`: `from` is when the class starts (Kyiv time; it shows from then on), `ref` the passage, `read` the folders in `sections`, and, only if there is one, `film` (the YouTube id) and `lesson` (the folder and number in `english`, and its English title). `?preview` shows the coming meetings too. The slides with the QR codes are `club/<group>.png`: the codes never change, so never rename a group. On purpose it isn't on the home page or in Google, because the films are unlisted. Never put names, times or addresses there |
| [`dzvinok`](https://eku279.github.io/dzvinok/) | Дзвінок щочетверга / A call every Thursday: a church kit for weekly calls to lonely older people. Paper only: it has no fields for names |
| [`voda`](https://eku279.github.io/voda/) | Drinking water in Odesa: the free city pump rooms, how much water to keep at home, and a notice to print. Repairs change often: see `voda/README.md` |
| [`rezume`](https://eku279.github.io/rezume/) | Résumé helper for job seekers, with a step for veterans: civilian words for military work (`MIL`), interview questions (`VQ`) and contacts (`VL`). No veteran has checked that step yet |
| [`napriam`](https://eku279.github.io/napriam/) | Find your direction: for Ukrainian university students, what AI changes in 15 fields and a plan for one month |
| [`dokazy`](https://eku279.github.io/dokazy/) | Evidence folder: claims to the Register of Damage for Ukraine (not checked by a lawyer) |
| [`dopomoha`](https://eku279.github.io/dopomoha/) | What help am I entitled to: payments, subsidies and other help for people on low incomes |
| [`shahrai`](https://eku279.github.io/shahrai/) | Це шахраї? / Is this a scam? Ten practice messages and calls, a sheet to print and a ten-minute group plan. The messages are in `Q`, in the page's script; links in them are never real addresses |
| [`dorosle`](https://eku279.github.io/dorosle/) | Adult life: a manual for Ukrainian university students, with a budget calculator, renting, first job, health and food. Figures and ticks stay in the reader's own browser |
| [`chytannia`](https://eku279.github.io/chytannia/) | Вчитайся / Read closely: a reading trainer for Ukrainian teenagers, six texts on three levels with a PDF for teachers. English: `chytannia/en`. The texts and questions are in `texts.js`. Answers stay in the reader's own browser |
| [`uroky`](https://eku279.github.io/uroky/) | Чверть години / A quarter of an hour: twelve 15-minute lessons for teachers in school shelters, with a PDF. English: `uroky/en`. They are in `lessons.js`. Keep the subjects calm |
| [`klub`](https://eku279.github.io/klub/) | Після уроків / After class: a kit for a church homework club, six sessions, safety rules and forms, with a PDF. English: `klub/en`. The sessions are in `sessions.js`. Keep the notice that no child protection specialist has checked the safety rules |
| [`plakaty`](https://eku279.github.io/plakaty/) | Плакати з QR-кодами / Posters with QR codes: twelve A4 posters with cards to cut out, for churches, shelters and dorms. The words are in `plakaty/posters.json`; `tools/posters.py` makes the PDFs, the previews and the list on the page. Printed codes can't be changed: never move or delete a page that has a poster. Before printing many, check the helpline number on the `koly` poster |
| [`doma`](https://eku279.github.io/doma/) | Школа вдома / School at home: a homeschool page for parents, ages 3 to 18 (not checked by a teacher). All the words (32 lessons, library, week) are in `lessons.js`, each as [Ukrainian, English]. Bible is its own subject; every other lesson has one optional note, `f`, on faith. Verses are paraphrased, not quoted; psalm numbers in the Ukrainian text follow Ohienko. The steps for registering home education come from Ministry order No. 8: check its newest version. Ticks stay in the reader’s own browser |
| [`books`](https://eku279.github.io/books/) | Bible picture books, in English and Ukrainian (`books/uk`). A new book needs both PDFs. The Ukrainian pages and books quote Ohienko and leave out the giving line |
| [`styles`](https://eku279.github.io/styles/) | Style menu: looks for Bible videos, slides and covers, in English and Ukrainian (`styles/uk`; its descriptions are in `styles/uk/styles.json`, the names stay in English). A public copy of Edison’s private page. His scheduled task “Style scout” brings it up to date after each run with `tools/styles.py`, whose first lines explain how: new styles need a description in both languages, a picture from a post that isn’t out yet waits, and his own marks and notes stay private. `styles.json` has one style per line, the pictures are in `img` (400 × 500). The list a visitor makes stays in their own browser. Linked from `church`. The footer names the Bible translations and the photographer whose work is in the pictures: keep it |
| [`pilgrim`](https://eku279.github.io/pilgrim/) | Подорож Пілігрима / The Pilgrim's Progress, a side-scrolling game after John Bunyan's book, in Ukrainian and English. One file; `#stage-6` opens one stage. The links shown after a stage are in `AFTER`, in the page's script. Each stage opens on a picture, `art/stage-1.webp` to `stage-12.webp` (820 × 820), made with Higgsfield. They show no one at the gate or the Interpreter's door and an empty cross: keep it that way. The moving strokes over them (embers, smoke, rays) are in `SCENES`, in the page's script |
| [`games`](https://eku279.github.io/games/) | A page with all the games. `play.js` and `play.css` are the word games of both courses (`english/games.html`, `chinese/#games`): the road, pairs, words from the sky, spelling, tones. They read the words, sentences and verses from the lessons, so new lessons need no work here. Music and sounds are in `games/audio`; the two tunes were made with Google Gemini. The music steps back while a word is spoken, a word waits until the chime is over, and the tone game has no music |
| [`games/bible`](https://eku279.github.io/games/bible/) | Пройди уривок / Walk the passage, nine short games on Bible passages, in Ukrainian and English. Each opens from the end of one lesson of `growing`: `#idols` (1), `#leap` (2), `#third` (3), `#turn` (4), `#fold` (5), `#stand` (9), `#gaza` (10), `#body` (11), `#come` (12). `engine.js` runs all nine, `art.js` draws, and each game’s words are in its own file, as [English, Ukrainian]. Five games have their own hymn tune, `audio/music-<game>.mp3`; the first four borrow one of those (`tune` in the game’s file). In `turn` the left button does nothing at first on purpose (`L.noLeft`): the player can’t turn until Ephesians 2:4–5. Linked from the home page, `games`, those lessons and the passage finder |
| [`games/road`](https://eku279.github.io/games/road/) | Світло на дорозі / Light on the road: 66 lamps, one for each book of the Bible, which the reader lights chapter by chapter, and the games on whole books. No points, no streaks; the lamps stay in the reader’s own browser. The games themselves (build the verse, fading verse, what came first, which chapter) are in `chapters/games.js`, which the chapter pages use too. They read `chapters/data`, so new chapters need no work here. The rules for hard chapters are at the top of that file |
| [`games/stories`](https://eku279.github.io/games/stories/) | Біблійні історії / Bible stories: Joseph, Ruth 2, Elijah and the widow, Jonah, Daniel 1 and 6, Esther 4–8 and Nehemiah 2–6, in Ukrainian and English. They run on `games/bible/engine.js`; `window.SET` in the page gives it their own words and links. Verses: Berean Standard Bible and Огієнко, checked by `tools/test_stories.py`. Never pictured: God, an angel, Jonah going into the sea, the gallows in Esther. The death of the widow’s son (1 Kings 17:17) and Jonah’s wish to die are left to the chapter pages |
| [`games/paul`](https://eku279.github.io/games/paul/) | Дорогами Павла / Paul’s journeys, on a map. `data.js` holds the towns, hints and texts; `land.js` is the coastline (Natural Earth, public domain) |
| [`games/timeline`](https://eku279.github.io/games/timeline/) | Що за чим? / What came when?. The events are one list in `game.js`, in the order in which they happened |
| [`games/promise`](https://eku279.github.io/games/promise/) | Обіцяно і сповнено / Promise and fulfilment: 27 promises and where the New Testament takes them up. Only pairs that the New Testament makes itself. `data.js` holds them; the verses are checked by `tools/test_stories.py`. The part about the cross makes no sound |
| [`games/christiana`](https://eku279.github.io/games/christiana/) | Подорож Християни / Christiana’s journey, nine short stages after Part Two of The Pilgrim’s Progress. It runs on `games/bible/engine.js` and `games/stories/kit.js`; `kit.js` holds the people and helpers, `one.js` stages 1–4, `two.js` stages 5–9. Never pictured: God, the Keeper of the gate, the Interpreter, an angel. Left out on purpose: the assault after the gate, the hanged men, the dead in Doubting Castle, Christiana’s longing to be gone. The last stage is about dying: it says so before it starts, it says that nobody chooses the day, and it ends without a bell. Keep that |
| [`games/catechism`](https://eku279.github.io/games/catechism/) | Запитання й відповіді / Questions and answers, on the two catechisms. It reads `catechism/*.json`. `games/shelf.js` and `shelf.css` are shared by these three pages |
| [`games/holy-war`](https://eku279.github.io/games/holy-war/) | Духовна війна / The Holy War, a tower defense game after John Bunyan’s book, in Ukrainian and English. `text.js` holds all the words, `art.js` the drawings, `game.js` the rules. No voices; the music was made with Gemini, the sounds are CC0. The torches, smoke and dust are in `fx-sheet.js`, made with [PixelFX](https://github.com/patch-gg/pixelfx) (MIT, see `fx-license.txt`) by `tools/holy_war_fx.mjs`; nothing in them may flash, and a torch’s light keeps one strength. Linked from the home page, lesson 9 of `growing` and the passage finder |
| [`games/nehemiah`](https://eku279.github.io/games/nehemiah/) | Мур Неемії / Nehemiah’s Wall, a small strategy game on Nehemiah 1–6, in Ukrainian and English. The pace (`R` in `game.js`) was set with automatic players: test again after changing it |
| [`games/joseph`](https://eku279.github.io/games/joseph/) | Йосип: сім років / Joseph: Seven Years, a story and grain-keeping game on Genesis 37–50, in Ukrainian and English. After “What would you do?” no answer counts as wrong, and the game shows what Joseph did: keep it that way |
| [`games/tyndale`](https://eku279.github.io/games/tyndale/) | Контрабандисти Тіндейла / Tyndale’s Smugglers, seven packing puzzles with the story of the first printed English New Testament, in Ukrainian and English. The voyages are in `rules.js`; each was checked to have an answer at its highest number of books. `text.js` ends with a page on the Bible in Ukrainian |
| [`games/voyage`](https://eku279.github.io/games/voyage/) | Усі дісталися берега / All Safe to Land, Paul’s voyage and shipwreck in eight scenes (Acts 27:1–28:2), in Ukrainian and English. Built by ChatGPT (GPT-6.3 Astra) in December 2026, checked by Claude and Gemini. One file: `words` holds all the words as [English, Ukrainian], `#scripture` the verses, `routes` the steps of each scene, `paint()` the drawings; the sounds are made by the page itself and start only with a tap. Keep: the number of people is always 276 and nobody can be lost, the ship is lost however well one plays (27:22), the score is about seamanship and never about faith, nothing flashes, and saved games (`voyage27-v1`) go on working. The last screen links to the reading on Acts 27. It has no music and no vibration yet |
| `games/kit` | What those three games share: people, scenery, the panel, story lines, sound (`kit.js`, `kit.css`). In each game `text.js` holds all the words, as [English, Ukrainian] |
| [`games/two-by-two`](https://eku279.github.io/games/two-by-two/) | Two by Two, a long pixel role-playing game about Noah (Genesis 6–9), in Ukrainian and English (it follows the site’s language switch, and has its own in the title menu and under Options). `data.js` holds the animals, moves, people, lands and verses with their English texts, `words.js` the Ukrainian ones: `UK` maps each English text to its Ukrainian one, so a changed English text needs its key changed there too, and `XEN`/`XUK` build the sentences with an animal’s name, `map.js` builds the lands, `battle.js` the contests, `game.js` the walking, menus and story, `ui.js` the screen and buttons, `art.js` every picture, `sound.js` the tunes. The tunes for the road, the camp and the contests were made with Google Gemini: they are in `audio/`, and their loop times are in `FILES` in `sound.js`. If one does not load, a built-in tune plays; the ending always plays Old Hundredth that way. The game saves in the player’s own browser. Linked from the home page, `games`, the topic on faith, the passage finder (and so from the readings on Genesis 6–9), `doma`, `books` and the other Bible games |
| [`games/yellow-cart`](https://eku279.github.io/games/yellow-cart/) | Yellow cart 12-in-1, three pixel games (a platformer, a tower defense and an undersea shooter) in four versions each, behind one menu, in the spirit of old 100-in-1 cartridges. One file, no lesson in it. The Ukrainian version is under `uk/`; its pixel letters are the `CYR` table in the script. To add a version, add a line to `LIST` in the page's script; to add a game, add a function to `GAMES`. The tunes are original and played by the page itself. Linked from `games` |
| [`silly`](https://eku279.github.io/silly/) | Silly games: a menu of pointless comedy games, in English and Ukrainian, with no lesson in them. Linked from the home page, the games page, `english`, `club` and `dorosle` (one game), and open to search engines. `/silly/?l=en` keeps every game in English, and `#group` opens the menu with only the three group games. Only the inner `game.html` files are marked `noindex,indexifembedded`, so that searches lead to the page with the bar. Each game is one file, `silly/<name>/game.html`; the `index.html` beside it shows it under a bar with “All games” and “Another one”. To add a game: its folder, a card in `silly/index.html`, a picture in `silly/pics` and its name in `silly/list.js`, then `tools/sitemap.py`. The Ukrainian menu is `silly/uk/`, and each game’s Ukrainian version is under its own `uk/`; both are written by `tools/twins.mjs` (see “Two languages on every page”) |
| [`odesa`](https://eku279.github.io/odesa/) | Guides to Odesa: for Chinese music students, for Ukrainians from other regions, and for English speakers from abroad |
| [`odesa/30`](https://eku279.github.io/odesa/30/) | Перші 30 днів в Одесі / Your first 30 days in Odesa: a calendar for people just evacuated, with a second tab for a church that welcomes a family. The tasks are in `P`, in the page's script. Sums, limits and phone numbers were checked on 26 December 2026; when they change in `dopomoha`, change them here too |
| [`odesa/power`](https://eku279.github.io/odesa/power/) | Blackout basics for newcomers in Odesa, in Chinese, English and Ukrainian (`UK` in the page's script) |
| [`bible`](https://eku279.github.io/bible/) | Find by Bible passage: everything on the site about a chapter |
| `tools` | Scripts that GitHub runs every Monday |

`tools/connect.py` links the catechism, the daily reading and the two courses to videos in the [Reformed Library](https://github.com/eku279/reformed-library). To change which videos stand under a catechism question, edit `catechism/videos-map.json`. `tools/check_links.py` looks for broken links. `tools/sitemap.py` writes `sitemap.xml`, the page list for Google.

After every change GitHub also runs the tests in `.github/workflows/tests.yml`. If one fails, it sends an email.

- `dokazy` and `dopomoha`: do they still give the right answers?
- `tools/test_pages.py`: slow and broken connections, the keyboard, screen reader lines, links that ask for a language, and what leaves the browser.
- `tools/test_offline.py`: the pages that open without internet.
- `tools/check_meta.py`: the address, the languages and the share picture of every page in the sitemap.
- `tools/check_links.py --here` and `tools/fonts.py --check`.

The jobs that write pages by themselves stop without saving if a step fails, so half a refresh is never published.

## Bible texts and pictures

- `today`, `chapters` and `sections` go through whole books of the Bible, so their English verses are from the Berean Standard Bible (public domain; the text is in `interpreter/bible`). The NASB may not be used there: its publisher allows up to 1,000 verses, but not a whole book.
- `growing`, `rodyna`, `nedilia`, `udvoh`, `istoria`, `workbook`, `line`, `pytannia`, `doctrines`, `tulip`, `apologetics` and `books` quote single passages from the NASB 1995. Keep the notice with the link to www.Lockman.org on those pages.
- `counsel` quotes the Berean Standard Bible in English and Biblica's Open New Ukrainian Translation in Ukrainian (CC BY-SA 4.0: keep the notice in its footer). That translation counts most psalms one lower.
- `games/bible` quotes single verses: NASB 1995 in English (keep the notice on its start page), Огієнко in Ukrainian. It never pictures God, Jesus or an angel: the Shepherd in John 10 is only heard, and only in words from that chapter.
- `games/nehemiah`, `games/joseph` and `games/tyndale` quote single verses: NASB 1995 in English (the notice is on each “About this game” page: keep it), Огієнко in Ukrainian. They never picture God. Each “About” page also says what the game adds to the Bible or to history.
- `games/voyage` holds the whole of Acts 27:1–28:2: Berean Standard Bible in English, Biblica’s Open New Ukrainian Translation in Ukrainian (CC BY-SA 4.0: keep both notices on its “About this game” page). The words are copied from `interpreter/bible`. God and the angel are never pictured, and nobody in the Bible says anything there that is not in the verses.
- `games/two-by-two` quotes single verses from the Berean Standard Bible in English and Ohienko in Ukrainian (Genesis 6:19 there, where the English has 6:20); the notes on the animals are paraphrases. It never pictures God and gives Him no words that are not in the Bible: keep it that way. Options → About says what the game adds to Genesis.
- `games/holy-war` quotes seven single verses: Berean Standard Bible in English, Огієнко in Ukrainian. It never pictures Emmanuel, only his banners and people around him: keep it that way.
- The music in those three games is in the public domain too, in Bach’s settings: Old Hundredth (`nehemiah`), “Aus tiefer Not” (`tyndale`) and “Was Gott tut, das ist wohlgetan” (`joseph`). `tools/music/stories.py` arranges it; the loop times are in `LOOP` at the top of each `game.js`.
- The hymn tunes in `games/bible` are in the public domain: "Der Herr ist mein getreuer Hirt" (`fold`), "A Mighty Fortress" (`stand`), "O Lamm Gottes, unschuldig" (`gaza`), "Praise to the Lord, the Almighty" (`body`) and the Genevan Psalm 42 (`come`), all in Bach's settings. `tools/music` arranges and plays them with free instruments (MuseScore_General, MIT). If a tune is rendered again, copy its new loop times into `TUNE` in `games/bible/engine.js`. The loop times of the word games are in `LOOP` in `games/play.js`.
- The `share.png` files (1200 × 630) are the pictures people see when someone shares a link.

## Looks from the Style Library

Some pages take their look from Edison's Style Library (a public copy is in `styles`). Keep to it when you change them.

- **The Bible's own words** stand in one typeface, Literata, on paper with red verse numbers: on every reading, on `today`, and in the verses of `games/paul`, `promise`, `timeline` and `catechism`. Our own words never use it for running text, so that a reader can see at once what is Scripture and what isn't. The font is on the site itself (`chapters/fonts`, 50 KB, OFL). The styles are in `chapters/read.css` (Rubric & Margin); `today/index.html` has a copy, and `games/shelf.css` loads the same font.
- **`topics`** is set as a contents page (`.toc` in `chapters/read.css`). `tools/topics.py` counts the number beside each topic: what it lists to read, learn, ask and use, without the catechism numbers, the words and the video link.
- **`glossary`**: each opened word is a dictionary entry (Lexicon Entry), and the name of the topic stays at the top of the screen.
- **Four game menus** open on a picture drawn by the page itself: a sea chart (`paul`; real coast, no depth numbers, because we have no source for them), two arches with matching passages (`promise`; Canon Tables), a picture scroll (`timeline`; pictures from `scenes`) and a library card with question 1 (`catechism`; Catalogue Card).

## Offers with an end date

The student offer from Google (`#aiyear` in `napriam` and `dorosle`) shows only until 31 December 2026; after that both blocks can be deleted. The programs for churches (`#free` in `church`) have no end date: check their rules again when you check the help pages.

## Fonts

The fonts are on the site itself, in `fonts/`, so no page waits for Google's font server or tells it who is reading. A page links to one small stylesheet for each family, such as `/fonts/onest.css`; the browser then loads only the alphabets it needs. The readings and topics take Geologica from `chapters/read.css`.

- For a new page, link to a family that is already there. For a new family, see the first lines of `tools/fonts.py`: it fetches nothing from Google and writes everything.
- Only `silly` and the Chinese fonts still come from Google. The Chinese ones load after the page is shown.

## An address for every reading and topic

`tools/readings.py` writes a page for each chapter and passage in both languages (5,654 in all), and `tools/topics.py` one for each topic, so that Google can list them and a shared link shows its own title and picture. The look of all of them is in `chapters/read.css` and `chapters/read.js`; the share pictures are in `scenes/share` (`tools/share_pictures.py`).

- After a change to the texts, GitHub writes the pages again by itself (`.github/workflows/readings.yml`), about a minute later.
- “More on this chapter” shows up to three pages on the same verses, chosen from `bible/passages.json`, and the topics of that reading.
- Old links such as `/chapters/#john-3` still work: the lists send them on. Don’t take that out, because people have shared such links.
- Titles that are somebody’s words (“Dead people don’t rise”) stand in quotation marks (`said` in `tools/readings.py`), so that an objection never looks like our own claim.

## Who has checked what

Edison took the draft labels off on 27 December 2026. The notices that say who has **not** checked a page yet (a pastor, a lawyer, a psychologist, a teacher, a native speaker), and that AI made it, are true and stay until somebody has.

## How the pages stay connected

Almost every page ends with `<script src="/next.js" data-page="..." defer></script>`. Keep that line when you edit or replace a page.

- **Where to go next:** `next.js` writes this block at the top of the footer. Its links are in one list, `NEXT`. If a page has more than seven, the first six show and the rest open with a tap, so put the best ones first.
- **Language:** a choice made on one page is saved as `site-lang` (`uk`, `en` or `zh`), and the other pages read it before they draw.
- **Bible chapters:** `<p data-verse="John 3:16" hidden></p>` turns into links to the reading on that chapter, to videos and to the passage page.
- **From the Reformed Library:** when somebody picks a chapter or a topic there, a line “To read” leads to the pages here. Its list for topics is `taxonomy/site_pages.json` in that repository: when a page here gets a new address, change it there too.
- **Songs:** a chapter page names the song on that chapter. `tools/connect.py` finds them in the Reformed Library: they are the Shorts titled like “Until the Rain (2 Samuel 21)”. New ones come in with the Monday check.
- **Bible passages:** `tools/passages.py` reads the references on every page and writes `bible/passages.json` for the passage page. Run it after adding lessons, or leave it to the Monday check.
- **Topics:** `<p data-topic="/counsel/#anger" hidden></p>` turns into links to the topic pages, from `topics/map.json`. Kitchen Talk, Ready to answer and «Коли болить» get such a line under each article by themselves.
- **Words:** `glossary/glossary.json` is the one word list. After changing it, run `python3 tools/words.py`. That updates the glossary page, the table files and the interpreter's helper, and checks the words in Growing in Christ.
- The résumé helper, the evidence folder and `dopomoha` promise to store nothing, so they don't load `next.js`: their links are in their own HTML, and `?l=en` opens them in English.
- Those three, `napriam`, `chytannia`, `klub`, `uroky` and the Odesa guide link only to practical pages, not to Bible pages.

- **A reading path** stands after `#` (`/chapters/john-11/#path=grief`), never after `?`: a browser doesn't send that part to anybody. `pick.js` then takes it out of the address too, so that a copied link doesn't tell what someone is going through; the tab itself remembers it. Older links with `?path=` still work. Keep it that way.
- **A link that asks for a language:** `?l=en` works on `growing` (also `?l=zh`), `bible`, `chapters`, `sections`, `chinese` and most practical pages, `#en` on the home page, `games` and `pytannia`, `?lang=en` on `glossary`. Use it in links from outside, such as the GitHub profile.
- **Choosing a reading:** `pick.js` draws the menus «Обери, що читати» (book, chapter, whole chapter or passage) on `today`, `chapters` and `sections`, from the two `data/index.json` files. New readings appear in the menus by themselves. The same script adds the share buttons, the paths of `start` (an address with `?path=john`) and «Продовжити» (Continue), which is kept only in the reader’s own browser. Keep `data-pick`, `data-topick`, `data-resume`, `data-way`, `data-share` and the `pick.js` line when you edit those pages.

## Two languages on every page

Every page exists in Ukrainian and English. Most pages hold both and have a switch. Some are written in one language, and `tools/twins.mjs` writes the other version at an address of its own: `klub`, `uroky`, `chytannia`, `catechism`, `koly` (English under `en/`), `books`, `styles`, `games/yellow-cart`, `silly`, `privacy.html` (Ukrainian under `uk/`, `privacy.uk.html`). The English course writes both of its versions itself: `english/course/build.py`.

- Never edit a page under those `en/` or `uk/` folders by hand. Change the original page, then its sentences in `tools/twins/<id>.json`, and run `node tools/twins.mjs`. Its first lines explain how to list and add sentences that have no translation yet.
- GitHub runs it too after a change (`.github/workflows/twins.yml`) and shows a warning when a sentence has no translation.
- In `config.json`, `base` names a second file of sentences that several entries share (`silly.json`), `fonts: true` swaps web fonts without Ukrainian letters for similar ones that have them, and `replace` changes bits of the finished page (word forms, single words, addresses). After a change in a silly game, open its Ukrainian version once and play it.
- A new page written in one language: put `<!--twin-->…<!--/twin-->` and the `<a class="twin">` link in it like in `klub/index.html`, and add it to `tools/twins/config.json`.
- `twin.js` opens the version the reader has chosen on another page. A shared link always opens as it is.
- The PDFs `klub/en/kit.pdf`, `uroky/en/lessons.pdf` and `chytannia/en/texts.pdf` are the printed versions of those pages: print them again after a change.

## Pages that open without internet

`svitlo`, `den`, `susidy`, `ukryttia` and `odesa/power` are needed most when the power and the internet are gone, so they load `/offline.js`. `chytannia`, `uroky` and `klub` do too, for lessons without internet. After one visit in Chrome or Safari the browser keeps a copy (`/sw.js` does it), and a line under the header says so. The page and its scripts are saved together or not at all, and the line appears only when all of them are there. With internet the reader always gets the newest page. The day planner also keeps the last schedule it loaded and shows when that was. Hours that somebody typed by hand stay until they press “Show the schedule for group …”: only they know what their own house has.

- To add a page: a line in `FILES` in `sw.js`, and `<script src="/offline.js" defer></script>` in the page. Don't add `rezume`, `dokazy` or `dopomoha`: they promise to store nothing.
- To switch it off: replace the whole of `sw.js` with `self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('offline ')).map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));` and take the `offline.js` line out of the pages. Don't just delete `sw.js`: phones that saved a page would keep the old keeper.
- `python3 tools/test_offline.py` opens each page, takes the site away and opens it again. GitHub runs it after every change.

## Behind the open door

The middle door of the courtyard on the home page leads to `#behind`: the newest reading of `today`, one question from `pytannia` and one game. The page picks the question and the game by the date in Kyiv, in the order of the lists, so nobody has to choose them. The colour of the door changes with them. To look at another day: `/?day=2027-01-05`.

- The lists are in `daily.json`. `tools/daily.py` writes it from `today/index.html`, `games/index.html` and `pytannia/index.html`; GitHub runs it after a change in one of them (`.github/workflows/readings.yml`) and every Monday. Never edit `daily.json` by hand.
- A new day, game or question therefore gets there by itself. Games of the language courses, `silly`, the yellow cart and the games in `WORDY` (their pictures are full of Ukrainian words) stay out.
- If `daily.json` can't be loaded, the page shows the words written in `index.html`.
- The first verse is quoted with the name of its translation: keep that.

## Name plates on the doors

Every door of the courtyard has a plate with the name of its page, in Ukrainian and English, so that nobody has to guess. The names are in `NAMES` in `tools/yard.py`; after changing one, run `python3 tools/yard.py`. Two short lines for each name, no more. The tool also draws the second courtyard, for screens narrower than 860px: four floors of three doors (`FLOORS`). Draw or move a door in the wide courtyard only, never in the small one. No door without a plate.

## Picture cards on the home page

Each part of the home page starts with a few picture cards: windows (`.wins`) for pages, screens (`.screens`) for games. The pictures are in `home/` (480 × 480, no words in them), cut from the `share.png` of those pages, from the first window of `koly` and from the cover of the book on Samuel. The others come straight from `scenes` and `games`. The groups under them (`.grp`) still list every page: a new page gets a door there, and a card only in place of another one.

The moving picture at the top of README.md is `.github/preview.gif`, a recording of the home page, Psalm 1 and Two by Two.

## "What do you need today?"

The home page starts with six buttons (`#need` in `index.html`). Each opens a short list of links, written as something a person would say. A new page that answers a need gets a line there as well as its door. The doors stand in groups that open with a tap (`.grp`). Keep each list at six lines or fewer. What people tap is never stored or sent.

## Visit counter

`count.js` counts how often a page is opened, without cookies, through [GoatCounter](https://www.goatcounter.com/). `next.js` loads it. It has been on since 27 December 2026; the numbers are at https://edi2730.goatcounter.com. Emptying `CODE` in that file turns it off. It sends the page's address without anything after `#` or `?`, and "poster" if someone came from a printed code (`?qr`). The topics that say something about the reader, such as grief, doubt or temptation (`QUIET` in `count.js`), are all counted as `/topics/`: a new topic of that kind belongs in that list.

- Never add it to `rezume`, `dokazy` or `dopomoha`: they promise to send nothing. `istoria` and `games/bible` are left out in `SKIP`.
- Not counting your own visits: open https://eku279.github.io/#nocount once in each browser you use (`#count` undoes it).
- The lessons of the English course don't load `next.js`, so only its menu, unit and tool pages are counted.

## License

See `LICENSE`: the code is MIT, folders with their own license file follow that file, and the lessons, stories and pictures may be shared unchanged and free of charge.

## "Found a mistake?"

The newer pages load `/report.js`. It adds one line with a link to Instagram and one to a new GitHub issue; a tap on Instagram copies a first line that names the page. `<p data-report></p>` decides where the line goes; without it, it goes to the end of the footer. `dokazy` and `dopomoha` may not load scripts, so their links are written in `template.html`.

A report sent on GitHub wakes an AI agent, which prepares a correction for Edison to approve. It never publishes anything by itself. How it works and how to switch it off: `.github/agent/README.md`.

## Sounds

`sounds.js` plays short, quiet sounds and draws the switch “Sounds: On / Off” for the pages that have no sound code of their own: `games/paul`, `timeline`, `catechism` and `promise` (through `games/shelf.js`), `games/road` and the reading games and lamps on the chapter pages (`chapters/games.js`), `line`, `shahrai`, and the exercises of both language courses. The files are in `games/audio`. The bigger games, the word games and `silly` have their own sounds.

- One choice for the site: the switch and the word games share `game-sound` in the reader’s own browser. Sounds are on until somebody turns them off.
- For a new page: `<script src="/sounds.js"></script>`, then `window.Sounds?.play('right')` and `Sounds.button()`. Its first lines list the sounds. The page must work without the file.
- Silent on purpose: `koly`, `dytyna`, `ne-naodyntsi`, all prayers and readings, `level` (it must not give answers away), the pages that open without internet, the part of `promise` about the cross, chapters about grief or violence (`QUIET` and `HARD` in `chapters/games.js`) and four events in `timeline` (`QUIET`).
- No sirens, alarms, explosions or ringing phones anywhere: many visitors live with air raids.
- In the Chinese course a word is spoken only after the chime. In `paul`, `SEA` lists the stops he reached by ship, from Acts.

## Music

`music.js` puts a “Music: Off / On” switch in the header of the home page, `today`, `chapters`, `sections`, `silly`, `games/road`, `games/paul`, `games/timeline` and `games/catechism`. One tap starts the tune and it repeats until the next tap. Edison asked for exactly one click and no second player, so don't go back to an embedded one (Suno's player often needed a second click). The tunes are files in `/audio`: nothing is loaded before the tap, and nothing is sent to anybody.

- The seven tunes were made on 27 December 2026 with Google Gemini: `courtyard` (home), `no-reason` (`silly`), `room-to-read` (`today`, `chapters`, `sections`), `lamps` (`road`), `macedonia` (`paul`), `first` (`timeline`), `question` (`catechism`). Instrumental only. The line beside the switch says that the music was made with AI: keep it.
- How a file is made ready: silence cut off at both ends, levelled to about −23 LUFS (quiet, because an iPhone ignores a volume set by a page), a 2 to 3 second fade at the end and 1.5 seconds of silence before it repeats, mp3 at 80 kbps, no more than about 2 MB.
- To change a tune, add a file with a new name and put the name into `TUNES` in `music.js`; under the old name, browsers may go on playing the old tune for a while. For a new page, add a line there and the page's name to `TUNED` in `next.js`.
- It has to be an `<audio>` element that starts inside the tap itself. Otherwise browsers block it, or an iPhone set to silent stays silent.
- No music on `koly`, `dytyna`, `ne-naodyntsi`, `games/promise` (its part about the cross is silent) or the pages that open without internet. The other games play their own music from files.

## Vibration

`buzz.js` gives the games and exercises short vibrations: a tick for a button, a double one for a right answer, a heavier one for a wrong answer or a blow, a longer one at the end of a game. It works on Android phones (Chrome, Edge, Opera, Samsung Internet). Safari has no vibration for web pages, and since iOS 26.5 a page can no longer use the detour some sites had found, so iPhones get only a light tick (see below).

- **iPhones:** a tap on a button gives one light tick, through a hidden switch that the finger flips (`APPLE` in `buzz.js`; Edison felt it on his iPhone on 27 December 2026). It is the same for right and wrong answers. Nothing happens on a picture (canvas) or on buttons that are held down, so Two by Two and the yellow cart have no ticks. `WHERE` lists which buttons tick on pages that are more than a game. Such a button has an extra `label.tick` as its first child: code that looks at `firstChild` or counts children of a button must allow for it. Apple may close this way too: then set `APPLE` to `false`.
- **Quiet scenes** on iPhones: put `data-still` on the button or around it (`promise`, `timeline`, the games on hard chapters), or give `Buzz.taps` a function that says no (`christiana`).
- **Which sound feels like what:** `FEEL` next to the sound function of each game (`games/bible/engine.js`, `games/kit/kit.js`, `games/two-by-two/sound.js`, `games/holy-war/game.js`, `games/yellow-cart`), `FEEL` in `sounds.js` for all pages that take their sounds from there, and one `Buzz.on(…)` line in `pilgrim` and at the end of each silly game. The patterns are in `P` in `buzz.js`. It works while the sound is off.
- **Exercises:** `english`, `chinese`, `line` and `shahrai` (through `sounds.js`) and `chytannia` vibrate for right and wrong answers. `level` doesn't: a test shouldn't tell.
- **The switch** “Vibration: on / off” stands in the footer of `games`, `silly` and of those pages that have a footer, and holds for the whole site (`site-buzz` in the reader's own browser). It only shows on phones that can vibrate or tick. People who reduce motion have it off until they turn it on.
- **Never** on `koly`, `ne-naodyntsi`, `dytyna` or in the readings themselves. Also still: the last stage of `christiana` (`quiet`) and everything that `sounds.js` leaves silent, because there both come from the same call. No long or alarm-like pattern: many readers live with air raid alerts.

## Motion

The home page (doors, ivy, cat), `pytannia` (tea), `koly` (stars, smoke, lit windows), `pilgrim` (stage pictures) and `growing` (four lessons) have small animations, written in CSS, SVG and canvas inside each page: no video files, no libraries. `chapters` and `sections` show one moving picture for each book of the Bible from `scenes` (rules and ideas: `scenes/GUIDE.md`, check: `tools/scenes.py`). Keep three rules: nothing flashes or blinks, nothing moves behind or over text that people read, and everything stands still for people who set their device to reduce motion.

The home page also describes the Channel Manager tool. Google's sign-in settings for that tool may point to this address, so keep that section (`#channel-manager`: one line, and the rest opens with a tap) and `privacy.html`. `googlee4f469806b3f8bdd.html` proves to Google Search Console whose site this is: keep it too.

## Giving link

One English line with the Allegro giving link stands on the home page (under "Who makes this"), `books`, each book's own page, the Reformed Library, and the English part of the [GitHub profile page](https://github.com/eku279/eku279). Copy it to each new book page. Do not add it anywhere else or translate it into Ukrainian or Chinese: the other pages are for people in need, new believers or people who do not believe yet.
