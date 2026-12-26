# Папка доказів · Evidence folder

Безкоштовна сторінка, яка допомагає родині підготувати заяву про пошкоджене, знищене або недоступне житло й майно до [Реєстру збитків для України](https://rd4u.coe.int/uk).

A free page that helps a family prepare a claim about damaged, destroyed or inaccessible property for the [Register of Damage for Ukraine](https://rd4u.coe.int/en) (RD4U). It is unofficial, isn't legal advice, and doesn't file anything. It is separate from the Diia damage report and the state єВідновлення (eRecovery) programme, and tells people to report the damage in Diia first.

**Чернетка / Draft.** https://eku279.github.io/dokazy/

## What it does
1. Asks a few questions, answered by tapping, and shows which claim categories fit (A3.1, A3.2, A3.3 and A3.6; links to the official page for A1.1, A1.2 and A3.7).
2. Gives a checklist of documents to gather, what to have ready and how to work out the amount.
3. Explains how to file in Diia and prints the checklist, a blank table for items and costs, and a sample neighbour's statement.

## Privacy
There is nothing to type and nothing to upload. The page makes no network requests, uses no cookies or storage, and loads no outside fonts or scripts. A content security policy blocks connections.

## Files
- `rules.json`: categories, evidence lists and sources in Ukrainian and English. Reuse it in your own project.
- `template.html`: the page. `build.py` puts `rules.json` into it and writes `index.html`.
- `tests/test_page.py`: browser tests with made-up families.

```
python3 build.py
pip install playwright && playwright install chromium
python3 tests/test_page.py
```

## Rules checked
26 December 2026, against forms RD4U-Board(2024)08-Rev1 (A3.1), 19 (A3.2), 36 (A3.3) and 39 (A3.6), the RD4U questions and answers, and the March 2026 guide by Project Expedite Justice and the Ukrainian Agri Council. If the portal says something different, the portal is right. Please report it.

## Made with AI
Claude (Anthropic) wrote the code and the text at Edison Wu's request, and Gemini reviewed the text, the rules and the code in three rounds. No Ukrainian lawyer or native-speaking editor has checked it yet. Corrections are welcome.

MIT licence.
