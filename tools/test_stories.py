"""Are the verses in games/stories word for word? English against interpreter/bible (Berean Standard Bible), Ukrainian against the verses already in chapters/ and sections/."""
import glob, json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
en, uk = {}, {}
for f in (R / "interpreter/bible").glob("en-*.json"):
    for b, d in json.loads(f.read_text("utf-8")).items():
        for c, vs in d["v"].items():
            for v, t in vs.items(): en[b, int(c), int(v)] = t
IDS = {"Ruth": ("RUT", "ruth"), "Jonah": ("JON", "jonah"), "Nehemiah": ("NEH", "nehemiah"),
       "Esther": ("EST", "esther"), "Daniel": ("DAN", "daniel"), "Genesis": ("GEN", "genesis"), "1 Kings": ("1KI", "1-kings")}
for name, (_, b) in IDS.items():
    for d in ("chapters", "sections"):
        p = R / d / "data" / (b + ".json")
        if p.exists():
            for c in json.loads(p.read_text("utf-8"))["ch"]:
                n = int(str(c.get("c") or c.get("id")).split("-")[0])
                for a, z in zip(c["en"]["v"], c["uk"]["v"]): uk[b, n, a[0]] = (z[0], z[1])
acts = json.loads((R / "chapters/data/acts.json").read_text("utf-8"))["ch"]
for e, u, c, v in re.findall(r"q: \['([^']+)', '([^']+)'\], r: \['Acts (\d+):(\d+)'", (R / "games/paul/data.js").read_text("utf-8")):
    ch = next(x for x in acts if x["c"] == int(c)); ok = all(any(t.rstrip(".") in x[1] and x[0] == int(v) for x in ch[l]["v"]) for t, l in ((e, "en"), (u, "uk")))
    if not ok: print("FAIL Paul", c, v); sys.exit(1)
S = r"'((?:[^'\\]|\\.)*)'"
bad = n = 0
for f in sorted((R / "games/stories").glob("*.js")):
    for e, u, r0, r1 in re.findall(r"Q\(" + r",\s*".join([S] * 4) + r"\)", f.read_text("utf-8")):
        n += 1; m = re.match(r"((?:\d )?\w+) (\d+):(\d+)$", r0); code, b = IDS[m[1]]; c, v = int(m[2]), int(m[3])
        own, text = uk.get((b, c, v), (None, "")); u_ref = tuple(map(int, re.search(r"(\d+):(\d+)$", r1).groups()))
        for what, ok in (("English", e in en[code, c, v]), ("Ukrainian", u.rstrip(".") in text), ("Ukrainian number", own == u_ref[1])):
            if not ok: bad += 1; print("FAIL", what, r0, "|", e if what == "English" else u, "|", en[code, c, v] if what == "English" else (own, text))
print(n, "quotations,", bad, "wrong")

# games/christiana and games/promise quote from many books. Ukrainian verses that chapters/ and sections/ don't have can't be compared here; they are counted.
books = {b["en"]: b["id"] for b in json.loads((R / "chapters/data/index.json").read_text("utf-8"))}; books["Psalm"] = "psalms"
code = dict(zip(books, "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split())); code["Psalm"] = "PSA"
own = {}
for d in ("chapters", "sections"):
    for f in (R / d / "data").glob("*.json"):
        data = json.loads(f.read_text("utf-8"))
        for c in data["ch"] if isinstance(data, dict) else []:
            for a, z in zip(c["en"].get("v", []), c["uk"].get("v", [])): own.setdefault((f.stem, int(str(c.get("c") or c.get("id")).split("-")[0]), a[0]), (a[1], str(z[0]), z[1]))
plain = lambda t: re.sub(r"[“”‘’\"']", "", t)
more = []
for f in ("one.js", "two.js"): more += re.findall(r"Q\(" + r",\s*".join([S] * 4) + r"\)", (R / "games/christiana" / f).read_text("utf-8"))
for q, r in re.findall(r'"q": (\[.*?"\]), "r": (\["[^\]]*\])', (R / "games/promise/data.js").read_text("utf-8")): more.append((*json.loads(q), *json.loads(r)))
alone = wrong = 0
for e, u, r0, r1 in more:
    name, c, v = re.match(r"(.+) (\d+):(\d+)$", r0).groups(); c, v = int(c), int(v); mine = own.get((books[name], c, v)); src = en.get((code[name], c, v)) or (mine or [""])[0]
    if plain(e) not in plain(src): wrong += 1; print("FAIL English", r0, "|", e, "|", src)
    if not mine: alone += 1; continue
    num = r1.rsplit(" ", 1)[1]
    if u.rstrip(".") not in mine[2] or not (num == mine[1] or num.split(":")[1] == mine[1] or num.endswith(":" + mine[1])): wrong += 1; print("FAIL Ukrainian", r1, "|", u, "|", mine[1:])
print(len(more), "more quotations,", wrong, "wrong,", alone, "Ukrainian ones not in this repository"); sys.exit(bool(bad or wrong))
