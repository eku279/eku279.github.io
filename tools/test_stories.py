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
print(n, "quotations,", bad, "wrong"); sys.exit(bool(bad))
