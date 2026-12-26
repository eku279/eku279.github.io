# Яка допомога мені належить? / What help am I entitled to?

A free page for people on low incomes in Ukraine. Tap a few answers and see which state payments, subsidies, medicines, food help and legal aid may fit, with the phone number to call and words to say. Ukrainian, with English at `?l=en`.

**Draft.** Not yet checked by a social worker or a native Ukrainian editor. Unofficial; not legal advice.

- **Private:** nothing is typed, saved or sent. The page loads nothing from other sites and doesn't use `next.js`.
- **Rules:** all texts, amounts, phone numbers and sources are in `rules.json`, each as `[Ukrainian, English]`. They were checked on 26 December 2026.
- **Dates:** the firewood notice changes after 31 December 2026, the winter payment disappears after 28 February 2027, and a warning appears when `checked` is more than 62 days old. After rechecking the rules, update `checked` and the date in the footer and print text.
- **Sum for basic social assistance:** UAH 4,500 for the first adult, each child and each other adult with a group I or II disability; 3,150 for every other adult. Two adults and three children: 21,150.

Edit `rules.json` or `template.html`, then run `python3 dopomoha/build.py` and `python3 dopomoha/tests/test_page.py`.

Found a mistake? [Open an issue](https://github.com/eku279/eku279.github.io/issues/new). Don't include personal details.

MIT licence, © 2026 Edison Wu.
