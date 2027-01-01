# Англійська A0–C2

Безкоштовний курс англійської для тих, хто говорить українською: граматика, слова, вимова, діалоги, читання, письмо й тести.
Сайт: https://eku279.github.io/english/

*A free English course for Ukrainian speakers, from the alphabet to C2. American English with British notes. The same course with the explanations in English: https://eku279.github.io/english/en/. There, words, examples and dialogues still have their Ukrainian translation.*

| Level | Lessons | Status |
|---|---|---|
| A0 | 10 | ready |
| A1 | 28 | ready |
| A2 | 28 | ready |
| B1 | 32 | ready |
| B2 | 32 | ready |
| C1 | 28 | ready |
| C2 | 24 | ready |

182 lessons in 45 units. Each unit ends with a Bible story retold at that level, a writing task, idioms and a culture note.

The lessons were written by Claude (Anthropic), and Gemini reviewed every level once for mistakes in English and Ukrainian; the real ones it found were corrected. On December 27, 2026 Google Antigravity (also Gemini) read C1 and C2 again; Claude checked its 14 points and corrected them. The same day ChatGPT (OpenAI) read B1 and B2 line by line; Claude checked its 140 points, corrected 98 lines, and Gemini reviewed the corrections. The page of common mistakes (`mistakes.html`) was added later and Gemini has not reviewed it yet. No teacher or native-speaking editor has checked the whole course yet, so mistakes are possible. Corrections are welcome: open an issue, or edit the text files below.

## How it is built

Everything is plain text and static pages. No accounts, no tracking; progress stays in the learner's browser.

- `course/a0.txt`, `course/a1.txt` and so on: the lessons
- `course/map.txt`: the plan for A2 to C2. A level is built as soon as its lesson file exists
- `course/build.py`: checks the lessons and writes the pages. Don't edit the `.html` files by hand
- `course/en.json`: the explanations in English, for the pages under `en/`. After changing a Ukrainian explanation, the build stops and names it; `course/en_texts.py` lists what needs English and saves it. Claude wrote these translations; no teacher or native speaker has checked them yet
- `course/placement.txt`: which lesson exercises the "Який у мене рівень?" page (`placement.html`) may ask. It gives up to five a level, moves up after four right answers and down after two wrong ones, and suggests the lowest level that was not passed
- `course/mistakes.txt`: the common mistakes of Ukrainian speakers, by theme, with false friends and pronunciation. It becomes `mistakes.html`, together with the typical mistakes (`x` lines) of every lesson; its first lines explain the format
- `course/fetch.py`: looks up transcriptions and Bible verses
- `assets/`: styles, exercises, flashcards, shared by both languages; `en/assets/` holds only the English texts of the exercises
- `course/stories.py`: the story shelf, `stories.html`: the reading texts of all units in one place, by level, to listen to first and then read. `build.py` runs it at its end; it takes the stories from the lesson files and adds the links to the shelf. The player is `assets/stories.js`
- `games.html`: word games. The script is `/games/play.js`, shared with the Chinese course; `assets/app.js` gives it the words

After a change:

    python3 course/build.py

After adding new words or a new verse, run `fetch.py` first (its first lines say which files it needs).

## Lesson format

    == English title | Українська назва
    goal: що людина зможе після уроку
    # Підзаголовок
    Пояснення. *English words* і **важливе**.
    | table | cells |
    + English example | переклад
    x wrong | right | чому
    say: порада з вимови
    v: word | переклад | Example sentence.
    d: Speaker | English line | переклад
    mc: Question ___ | right* | wrong // пояснення
    gap: I ___ here. (підказка) | work / live
    ord: Put these words in order | Український переклад
    lis: spoken text | spoken text* | other text

Each unit ends with `--- wrap`: a Bible story in simple English, a verse, a writing task, idioms and a culture note. The build stops if a lesson has fewer than 7 exercises, no typical mistake, or a question without exactly one right answer.

## Sources

- English Bible text: Berean Standard Bible (public domain). Ukrainian: Ivan Ohienko's translation. Both copied from [bible_databases](https://github.com/scrollmapper/bible_databases)
- American transcriptions: [ipa-dict](https://github.com/open-dict-data/ipa-dict), adjusted in `course/ipa-fixes.json`
