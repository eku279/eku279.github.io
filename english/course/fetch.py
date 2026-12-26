#!/usr/bin/env python3
"""Refreshes words-ipa.json and verses.json after new words or verses are added.

    python3 course/fetch.py en_US.txt BSB.json UkrOgienko.json

en_US.txt:  https://github.com/open-dict-data/ipa-dict (American pronunciation)
BSB.json, UkrOgienko.json:  https://github.com/scrollmapper/bible_databases
Verses are always copied from these files, never typed by hand.
"""
import json, re, sys, pathlib, unicodedata
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import build
HERE = build.HERE

WEAK = {"a": "ə", "an": "ən", "the": "ðə", "of": "əv", "to": "tə", "and": "ənd", "at": "ət", "for": "fər", "as": "əz", "from": "frəm", "your": "jər"}
FIX = json.loads((HERE / "ipa-fixes.json").read_text(encoding="utf-8"))
UK = {"Genesis": "Буття", "Exodus": "Вихід", "Ruth": "Рут", "I Samuel": "1 Самуїлова", "II Samuel": "2 Самуїлова", "I Kings": "1 Царів",
      "Nehemiah": "Неемії", "Esther": "Естер", "Job": "Йова", "Psalms": "Псалом", "Proverbs": "Приповісті", "Ecclesiastes": "Екклезіяста",
      "Isaiah": "Ісаї", "Daniel": "Даниїла", "Jonah": "Йони", "Matthew": "Матвія", "Mark": "Марка", "Luke": "Луки", "John": "Івана",
      "Acts": "Дії", "Romans": "Римлян", "I Corinthians": "1 Коринтян", "II Corinthians": "2 Коринтян", "Philippians": "Филип’ян", "Philemon": "Филимона", "James": "Якова"}
VOW = "aeiouæɑɔəɛɝɪʊʌ"

def norm(s):
    s = s.split(",")[0].strip().strip("/").replace("ɹ", "r").replace("ɫ", "l")
    out, stressed = [], False
    n = len(re.findall(r"aɪ|aʊ|eɪ|oʊ|ɔɪ|[aeiouæɑɔəɛɝɪʊʌ]", s))
    k = 0
    while k < len(s):
        two = s[k:k+2]
        if s[k] in "ˈˌ": stressed = True; out.append(s[k])
        elif two in ("aɪ", "aʊ", "eɪ", "oʊ", "ɔɪ"): out.append(two); k += 1; stressed = False
        elif s[k] in VOW:
            c = s[k]
            if c == "ə" and stressed: c = "ʌ"
            elif c == "ɝ": c = "ɜːr" if stressed else "ər"
            elif c in "ɑɔ": c += "ː"
            elif c == "u": c = "uː"
            elif c == "i" and stressed: c = "iː"
            out.append(c); stressed = False
        else: out.append(s[k])
        k += 1
    t = "".join(out).replace("hw", "w")
    if "ˈ" in t: a, b = t.split("ˈ", 1); t = a + "ˈ" + b.replace("ˌ", "")
    if n == 1: return t.replace("ˈ", "").replace("ˌ", "")
    # small things the source writes in more than one way
    t = re.sub(r"^ˌ?(r|b|d)iː?ˈ", r"\1ɪˈ", t)          # result, believe, decide
    t = re.sub(r"^ˌ?(ɪn|ɪm)ˈ", r"\1ˈ", t)               # include, impossible
    t = re.sub(r"^ˌ?ənˈ", "ʌnˈ", t)                      # until, unhappy
    t = re.sub(r"(?<=ˈ)(.*[aeiouæɑɔəɛɪʊʌ].*)iː$", r"\1i", t)   # nobody, probably
    t = re.sub(r"^ˌ(ɪ|iː|ə)ˈ", r"\1ˈ", t)                # imagine
    t = re.sub(r"ərˈ(?=[aeiouæɑɔəɛɪʊʌ])", "əˈr", t)      # around, garage
    t = re.sub(r"(?<=[td])əd$", "ɪd", t)                  # excited, crowded
    t = re.sub(r"(ˈ[^ˈ]*?[aeiouæɑɔəɛɪʊʌː][^ˈaeiouæɑɔəɛɪʊʌː]+)iː(?=[əæ])", r"\1i", t)   # immediately
    return re.sub(r"ədʒ$", "ɪdʒ", t)                      # luggage

def show(r):
    """I Samuel 16:7 -> 1 Samuel 16:7"""
    return re.sub(r"^(I{1,3}) ", lambda m: f"{len(m[1])} ", r).replace("Psalms ", "Psalm ")

def main(ipa_file, en_file, uk_file):
    D = {}
    for line in open(ipa_file, encoding="utf-8"):
        w, _, p = line.rstrip("\n").partition("\t"); D.setdefault(w, p)
    ipa, bad, verses = {}, [], {}
    bibles = [{b["name"]: b for b in json.load(open(f, encoding="utf-8"))["books"]} for f in (en_file, uk_file)]
    def verse(B, book, cv):
        c, v = map(int, cv.split(":"))
        ch = next(x for x in B[book]["chapters"] if x["chapter"] == c)
        t = next(x for x in ch["verses"] if x["verse"] == v)["text"]
        t = unicodedata.normalize("NFC", unicodedata.normalize("NFD", t).replace("\u0301", ""))
        return re.sub(r"“(?=[А-ЯІЇЄ])", "“ ", t).strip()
    for lv in build.LEVELS:
        for u in build.parse(lv):
            for x in u["lessons"] + [u["wrap"]]:
                for w, *_ in x["v"]:
                    if w in FIX: ipa[w] = FIX[w]; continue
                    parts = re.findall(r"[a-zé’]+", w.lower()); got = []
                    for p in parts:
                        q = p.replace("’", "'")
                        if len(parts) > 1 and p in WEAK: got.append(WEAK[p])
                        elif len(parts) > 1 and p in FIX: got.append(FIX[p])
                        elif q in D: got.append(norm(D[q]))
                        else: bad.append(w)
                    ipa[w] = " ".join(got)
            r, _, uk = (s.strip() for s in u["wrap"]["verse"].partition("|"))
            book, cv = r.rsplit(" ", 1)
            uk = uk or cv
            verses[u["wrap"]["verse"]] = {"en_ref": show(r), "en": verse(bibles[0], book, cv), "uk_ref": f"{UK[book]} {uk}", "uk": verse(bibles[1], book, uk)}
    if bad: print("not in the dictionary, add to ipa-fixes.json:", sorted(set(bad)))
    dump = lambda f, x: (HERE / f).write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    dump("words-ipa.json", ipa); dump("verses.json", verses)

if __name__ == "__main__": main(*sys.argv[1:4])
