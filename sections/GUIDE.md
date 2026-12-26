# How the passage devotionals are written

One devotional for each headed passage of the Bible, in Ukrainian and English, for https://eku279.github.io/sections/. **Everything in `chapters/GUIDE.md` holds here too** (reader, doctrine, safety, style, language). This file only says what is different.

- `list.json` holds the passages of each book: they begin where the NASB 1995 has a heading. Only the verse numbers come from there. Never copy the NASB's headings or its text: the titles are our own, the verses are from the Berean Standard Bible and Ohienko. The numbers follow English Bibles.
- See what is still to be written: `python3 tools/sections.py --todo "Genesis"`. A passage that is exactly one chapter isn't written: the page links to `chapters`. Psalms work the same way. John is here too; `today` also has a daily series on John, so read it and use other words.
- Stay inside the passage. Its main point is the point of these verses, not of the chapter. Use the chapter around it to understand it, and say in a few words what came before when a new reader would be lost.
- First read what `chapters/data/<book>.json` says about the same chapter. Don't repeat it: another detail, another question, another step, another prayer. Titles may not be the same.
- Shorter than a chapter: about 180 to 260 words in each language, `s` 1 to 3 sentences, `m` 2 to 3, each `p` 2 to 4, `g` 2 to 4. A list of names or a short report may be shorter still. Never fill a short passage with things it doesn't say.
- `g` must not become a set sentence. Over a book, connect the gospel to what these verses show, in new words each time, and always name its condition: turning from sin and trusting in Jesus.

## The format
The same as for chapters, but `===` is followed by the passage exactly as `--todo` prints it and by 1 to 3 key verses (with chapter if the passage runs over two chapters):

```
### Genesis
=== 11:1–9 | 4,8
EN
t: … s: … m: … p: … p: … g: … a: … | … d: … r: …   (one line each, as in chapters/GUIDE.md)
UA
(the same nine lines)
=== 33:18–34:3 | 33:20
```

The EN and UA lines that introduce a book are taken from `chapters/data` if the book is there.

Then: `python3 tools/sections.py draft.txt "<vault>/Bible Text"`. Fix everything under MUST FIX, read every verse under VERSES CITED against its sentence, and look at the rest. Publish whole books or parts of them with `tools/publish_sections.sh "Genesis 11 to 24" genesis`. Only one person or run may work on a book at a time.
