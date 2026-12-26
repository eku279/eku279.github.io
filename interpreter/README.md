# Помічник перекладача проповіді / Sermon interpreter's helper

Paste a sermon outline in English or Ukrainian. Beside each line the page shows the Bible verses in both languages, church words, idioms, names and numbers, and leaves room for the interpreter's own notes.
Page: https://eku279.github.io/interpreter/

**Status: draft.** The idioms, names and tips were written by AI (Claude) and reviewed by a second AI (Gemini). No pastor or native speaker has checked them yet, so read the sheet through before a service. Corrections are welcome: [open an issue](https://github.com/eku279/eku279.github.io/issues/new) or write to [@edi2730](https://www.instagram.com/edi2730/) on Instagram.

The sermon and the notes stay in the reader's own browser. Nothing is sent anywhere.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page and its code |
| `words.json` | Church words, idioms, names, and the forms of Ukrainian words |
| `bible/en-*.json` | The whole Bible in English |
| `bible/uk-*.json` | The New Testament and Psalms in Ukrainian |

`bible/uk-psalms.json` also holds `map`, which gives the Ukrainian verse for every English psalm verse, and `oh`, the few places where Ohienko's Bible numbers verses in another way.

## What it does not have

The Ukrainian text covers the New Testament and Psalms only. For the rest of the Old Testament, the interpreter pastes the verse from their own Bible.

## Licenses

- Code, word lists and verse map: MIT, © 2026 Edison Wu (see `LICENSE`).
- English Bible: Berean Standard Bible, public domain.
- Ukrainian Bible: Новий Завіт і Книга Псалмів, Бібліка® Відкрита Новий Переклад Українською™ © 2022 Biblica, Inc. New Testament and Psalms, Biblica® Open New Ukrainian Translation™, Copyright © 2022 by Biblica, Inc. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). “Biblica” is a trademark registered in the United States Patent and Trademark Office by Biblica, Inc. Used with permission. The wording is unchanged; only the file format is different. The files `bible/uk-*.json` stay under CC BY-SA 4.0.
