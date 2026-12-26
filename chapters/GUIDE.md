# How the chapter devotionals are written

One devotional for each chapter of the Bible, in Ukrainian and English, for https://eku279.github.io/chapters/. AI writes them, the page says so, and they are checked before they are published. John is here too; `today` also has a daily series on John, so read it and use other words.

## The reader
A Ukrainian who comes from Instagram and may never have opened a Bible. Some are grieving, sick, displaced or living with war; some have been abused. Write for them: short, plain sentences, about B1 English, natural Ukrainian with informal «ти». Explain each church word the first time in a chapter (prophet, grace, repent, righteous, covenant, elders), or use an everyday word.

## The text rules
1. Read the whole chapter before writing about it, then the study notes and at least one commentary on anything difficult. Say only what the chapter says.
2. The main point is the chapter's own main point. Two points explain it; they may include one hard question that a reader will really ask (a violent story, a strange law, an apparent contradiction). Answer it honestly and briefly. If Christians who trust the Bible differ, say so.
3. `g` brings the gospel to the reader. Connect the chapter to Christ only as the text or the New Testament does; otherwise say plainly what the chapter shows about our need or God's character and then what Christ has done. Never call something a picture of Christ without a reason. Name the condition of every promise: turning from sin and trusting in Jesus. Don't tell every reader that they are forgiven or are God's child. Vary the words from chapter to chapter.
4. Doctrine: Westminster Confession, except believer's baptism; Israel and the church are distinct, and God's promises to Israel stand; Christ returns before His thousand-year reign, and the church is taken before the tribulation; miraculous sign gifts ended with the apostles. Where it matters, follow this without arguing. Never find these doctrines in details that don't teach them.
5. Promises made to Israel, a king or an apostle are first theirs. Say to whom a promise was made before applying it.
6. Proverbs are wise rules, not guarantees. Laments may stay sad. Psalms that ask God to judge enemies are prayers that leave justice to God; they never allow revenge.
7. Never blame a victim, a sick person or a grieving person. Never tell anyone to stay in danger, to forgive quickly, or to give up medical help. Don't describe violence in detail. Don't name today's countries, armies or politicians, and don't match prophecies to the news.
8. Where a text speaks of wanting to die or of dying gladly, say clearly that the person leaves their life in God's hands, and point to help.
9. Verses are never typed: give their numbers and the tool copies them. Any other passage you mention needs a reference that you have looked up. Quotation marks only for exact words of the Berean Standard Bible or Ohienko. Hebrew, Greek and history only if a source you have read says so.

## The style
- Both languages say the same thing, but each reads naturally by itself.
- Name people and places as Ohienko does (Ноомі, Йона, Віфлеєм, Мойсей, Єзекіїль).
- Specific beats general: a detail from the chapter, never "God is always with us" on its own.
- Don't start two chapters in a row the same way. Vary titles, questions, steps and prayers over a book.
- Few dashes. No "not X but Y" when nobody said X. No forced threes, no rhetorical openers, no closing line that repeats the paragraph.
- Ukrainian: no words that show the reader's gender (зробив/зробила про «ти» or «я» in the prayer), no Russianisms or word-for-word English, «ялинки», feminine and masculine nouns checked.
- Questions can't be answered with yes or no only. The step can be done today, alone and safely, without money or a church if possible.

## The format
One text file; `###` starts a book (English name as in English Bibles, "Psalms" for the psalter), `===` a chapter with the numbers of 2 to 4 key verses (short ones, together at most about 90 English words). One line per letter:

```
### Ruth
EN Two widows, a famine and a long road home.
UA Дві вдови, голод і довга дорога додому.
=== 1 | 16,17,21
EN
t: title, at most 8 words
s: the chapter in 2 to 4 sentences, for someone who hasn't read it
m: the main point in 2 to 4 sentences
p: heading | 2 to 5 sentences
p: heading | 2 to 5 sentences
g: what this means for you: the gospel, 2 to 5 sentences
a: first question? | second question?
d: one small step for today
r: a prayer of 2 to 4 sentences. Amen.
UA
(the same nine lines in Ukrainian)
```

The EN and UA lines under `###` are needed only the first time a book is added. Good examples: `data/ruth.json`, `data/jonah.json`.

Then: `python3 tools/chapters.py draft.txt "<vault>/Bible Text"`. Fix everything under MUST FIX, read every verse under VERSES CITED against its sentence, and look at the rest.
