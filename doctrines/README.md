# У що вірять християни / What Christians believe

30 Christian doctrines in plain Ukrainian and English, as a page and as open data: https://eku279.github.io/doctrines/

**Status: draft.** The texts were written by AI (Claude) and reviewed by a second AI (Gemini). No pastor or native speaker has checked them yet. Please don't use them as a church's official teaching.

## Files

| File | What it is |
| --- | --- |
| `doctrines.txt` | The texts. Change this file, then run `python3 tools/doctrines.py` |
| `verses.json` | One key verse for each doctrine, word for word |
| `template.html` | The page without its texts |
| `index.html`, `doctrines.json`, `doctrines.csv` | Written by the script. Don't edit them by hand |

## The labels

- `all`: shared by the historic churches (Orthodox, Catholic, Protestant)
- `prot`: Protestant
- `ref`: Reformed
- `diff`: Christians who trust the Bible differ

A label is about the heart of a doctrine. Details on which churches differ stand in the line `d:`.

## Choices

- The page follows the Westminster Confession, except on believer's baptism, the distinction between Israel and the church, and the last days. There it states its own view and names the others.
- `rests_on` names the doctrines that a doctrine builds on. On the page these are the stones below it.
- The data holds verse references only. `key_verse` and `read` use English verse numbers; the Ukrainian references use Ohienko's.

## Rights

- Texts and data: CC0 1.0. Use, change and share them without asking.
- CC0 does not cover the Bible verses in `verses.json` and on the page: English is the NASB 1995 (© The Lockman Foundation, www.Lockman.org; keep the notice), Ukrainian is Ivan Ohienko's translation.

Compiled by Edison Wu, Odesa. Corrections: Instagram [@edi2730](https://www.instagram.com/edi2730/) or [an issue](https://github.com/eku279/eku279.github.io/issues/new).
