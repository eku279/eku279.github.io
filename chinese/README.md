# Китайська з нуля / Chinese from zero / 从零学中文

A free Mandarin course (simplified characters) in Ukrainian and English.
Page: https://eku279.github.io/chinese/

**Status: draft.** The lessons were written by AI (Claude). All levels, A0 to C2, were also reviewed by a second AI (Gemini), and the points that held up were corrected. On December 27 and 28, 2026 two AI models in Google Antigravity (Gemini and Claude Opus) read all levels, A0 to C2, again line by line; Claude checked every point and corrected the real mistakes. No native speaker of Chinese has checked them yet. Corrections are welcome: open an issue or write to [@edi2730](https://www.instagram.com/edi2730/) on Instagram.

## What is ready

| Level | HSK 3.0 | Lessons | Status |
| --- | --- | --- | --- |
| A0 | 1 | 10 | ready: pinyin, tones, strokes, radicals, first sentences |
| A1 | 1 | 20 | ready: A0 and A1 together teach all 300 HSK 1 words |
| A2 | 2–3 | 24 | ready: the 700 new words of HSK 2 and 3 |
| B1 | 4 | 24 | ready: the 1,000 new words of HSK 4 |
| B2 | 5 | 24 | ready: the 1,600 new words of HSK 5 |
| C1 | 6 | 24 | ready: the 1,800 new words of HSK 6 |
| C2 | 7–9 | 24 | ready: 920 key words in the lessons; the other 4,675 words of HSK 7–9 are in the word list and flashcards |

The match between HSK and CEFR is approximate and was chosen for this course.

Each lesson has a dialogue, words, grammar with examples, two or three common mistakes, two or three characters with stroke order, a culture note, a saying, a Bible verse and practice. The site also has a page with all the common mistakes by level and a short test on them (`#mistakes`), a word list, the characters of every level with stroke order, flashcards with spaced repetition and a check for each level. Progress is kept only in the reader's browser.

## Files

- `index.html`, `app.js`: the site. No framework and no build step.
- `lessons/*.txt`: the lessons as plain text. **Edit these.**
- `lessons/c2-more.txt`: the HSK 7–9 words that no lesson uses (`word|uk|en`, with `{reading}` when a word has two).
- `lessons/mistakes.txt`: the common mistakes, 303 in all, two or three for each lesson (`lesson|wrong|right|meaning uk|en|why uk|why en`; a field may be `uk~en`). They come after the grammar in the lesson, in its practice and on `#mistakes`. The right sentence gets its pinyin from the script, so check it after a change. Gemini has reviewed the Chinese and Ukrainian text of all levels, and on December 30, 2026 this file again line by line; the points that held up were corrected. No native speaker has checked them yet.
- `lessons/placement.txt`: which lesson questions the "What is my level?" page (`#level`) may ask. It gives up to five a level, moves up after four right answers and down after two wrong ones, and suggests the lowest level that was not passed.
- `lessons/roadmap.txt`: the plan the levels were written from.
- `data/*.json`: made from the lessons by `tools/build.py`. Don't edit by hand.
- `lib/`: Hanzi Writer.
- The word games (`#games`, or `#games-a1-05` for one lesson) use `/games/play.js`, shared with the English course; `app.js` gives it the words.

## Changing a lesson

Each line starts with a letter, and `|` separates the fields.

```
# a1-01|Chinese title|Ukrainian title|English title
G: goal (uk|en)            W: HSK word|uk|en           X: extra word|pinyin|uk|en
D: speaker|Chinese|uk|en   R: grammar heading (uk|en)  T: explanation (uk|en)
P: pattern (uk~en)         E: example|uk|en            Y: sounds, e.g. mā 妈|má 麻
C: character|parts uk|parts en|note uk|note en         K: culture title uk|en|text uk|en
S: saying|literal uk|literal en|meaning uk|meaning en  B: verse reference|zh|uk|en
F: question with ___|answer|wrong,wrong|uk|en          O: words in order, with spaces|uk|en|other right orders, split by /
```

Then run:

```
pip install pypinyin jieba
python tools/build.py
```

The lesson files are read in alphabetical order (`a0`, `a1a`, `a1b`, `a2a`…). The script adds the pinyin. It also reports missing HSK words, words used before they are taught, and Bible verses that differ from `tools/verses.json`. In Chinese text a space forces a word break, and `字{zì}` forces a reading. In sentences, 不 and 一 are written with the tone they are spoken with.

## Sources and rights

- Lessons and code: MIT, © 2026 Edison Wu.
- HSK word list and grammar outline: 《HSK 考试大纲》 (November 2025), read through [ofou/hsk](https://github.com/ofou/hsk).
- Stroke data (`data/strokes-*.json`): [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) through [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data), Arphic Public License (`lib/ARPHICPL.TXT`). The MIT license does not cover it.
- [Hanzi Writer](https://hanziwriter.org/) 3.7.3: MIT.
- Bible: Chinese Union Version (和合本, public domain), Ivan Ohienko's Ukrainian translation, Berean Standard Bible (public domain). The MIT license does not cover the quotations.
