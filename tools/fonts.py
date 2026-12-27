#!/usr/bin/env python3
"""Puts the web fonts of the pages on the site itself, so that no page waits for Google's font server or tells it who is reading.

    python3 tools/fonts.py --check     lists the pages that still load Google Fonts (GitHub runs this after every change)
    python3 tools/fonts.py <folder>    writes fonts/<family>.css and fonts/files/ from the packages in <folder>/node_modules
                                       and changes the links in the pages. For a new family, first, in that folder:
                                       npm i @fontsource-variable/onest   (or @fontsource/yeseva-one if there is no variable one)
                                       Needs: pip install fonttools brotli

Each family has a small stylesheet, fonts/onest.css. A browser downloads a font file only when a page uses its letters.
The pages of the readings and topics take Geologica from chapters/read.css, which this script keeps up to date too.
Left with Google on purpose: silly/ (30 separate games) and the Chinese fonts (thousands of characters), which never hold up a page.
All families are under the SIL Open Font License; the licenses are in fonts/licenses/.
"""
import html, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "fonts"
LINK = re.compile(r'<link\b[^>]*https://fonts\.googleapis\.com/css2\?([^"]+)"[^>]*>')
BLOCK = re.compile(r"@font-face\s*{[^}]*}")
KEEP = ("cyrillic", "cyrillic-ext", "latin", "latin-ext")
CHINESE = {"Noto Sans SC", "Ma Shan Zheng"}
slug = lambda name: name.lower().replace(" ", "-")   # noqa: E731


def pages():
    names = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "*.html"], cwd=ROOT, check=True, capture_output=True, text=True).stdout.splitlines()
    return [ROOT / n for n in names if not n.startswith("silly/") and (ROOT / n).exists()]


def families(query):
    """[(name, its axes)] of one Google Fonts address."""
    return [(p.split(":")[0].replace("+", " "), p.partition(":")[2]) for p in re.findall(r"family=([^&]+)", html.unescape(query))]


def wanted(axes):
    """{(style, weight)} for the families that have one file for each weight."""
    head, _, rows = axes.partition("@")
    keys = head.split(",") if head else []
    out = set()
    for row in rows.split(";") if rows else [""]:
        v = dict(zip(keys, row.split(",")))
        out.add(("italic" if v.get("ital") == "1" else "normal", v.get("wght", "400")))
    return out


def slim(file, out, axes):
    """Copies a font file with only the weights and sizes that the pages use: a third to a half smaller. Returns the weights."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    font = TTFont(file)
    if "fvar" not in font:
        shutil.copy(file, out)
        return None
    use = {}
    for a in axes:
        head, _, rows = a.partition("@")
        for row in rows.split(";") if rows else []:
            for k, v in zip(head.split(","), row.split(",")):
                if k != "ital":
                    use.setdefault(k, set()).update(float(x) for x in v.split(".."))
    limits = {}
    for x in font["fvar"].axes:
        v = use.get(x.axisTag) or {x.defaultValue}
        lo, hi = max(min(v), x.minValue), min(max(v), x.maxValue)
        limits[x.axisTag] = lo if lo == hi else (lo, hi)
    font = instancer.instantiateVariableFont(font, limits)
    font.flavor = "woff2"
    font.save(out)
    w = limits.get("wght")
    return f"{w[0]:g} {w[1]:g}" if isinstance(w, tuple) else f"{w:g}"


def css(name, axes, src):
    """The stylesheet of one family; copies the files it names."""
    var, sta = src / "@fontsource-variable" / slug(name), src / "@fontsource" / slug(name)
    italic = any(s == "italic" for a in axes for s, _ in wanted(a))
    parts = []
    if var.exists():
        kind = "opsz" if (var / "opsz.css").exists() and any("opsz" in a for a in axes) else "wght"
        sheets = [var / f"{kind}.css"] + ([var / f"{kind}-italic.css"] if italic else [])
        base = var
    else:
        sheets = [sta / f"{w}{'-italic' if s == 'italic' else ''}.css" for s, w in sorted({x for a in axes for x in wanted(a)})]
        base = sta
    for sheet in sheets:
        for b in BLOCK.findall(sheet.read_text("utf-8")):
            file = re.search(r"url\(\./files/([\w-]+\.woff2)\)", b)[1]
            sub = file[len(slug(name)) + 1:]
            if not re.match(rf"({'|'.join(sorted(KEEP, key=len, reverse=True))})-(?!ext)", sub):
                continue
            (OUT / "files").mkdir(parents=True, exist_ok=True)
            weight = slim(base / "files" / file, OUT / "files" / file, axes)
            get = lambda k: re.search(rf"{k}:\s*([^;]+);", b)   # noqa: E731,B023
            parts.append(f"@font-face{{font-family:{name!r};font-style:{get('font-style')[1]};font-display:swap;font-weight:{weight or get('font-weight')[1]};src:url(/fonts/files/{file}) format('woff2');unicode-range:{get('unicode-range')[1].replace(', ', ',')}}}")
    (OUT / "licenses").mkdir(parents=True, exist_ok=True)
    shutil.copy(base / "LICENSE", OUT / "licenses" / f"{slug(name)}.txt")
    return "\n".join(parts) + "\n"


def main(src):
    found = {}
    for p in pages():
        for q in LINK.findall(p.read_text("utf-8")):
            for name, axes in families(q):
                if name not in CHINESE:
                    found.setdefault(name, set()).add(axes)
    for name, axes in sorted(found.items()):
        (OUT / f"{slug(name)}.css").parent.mkdir(exist_ok=True)
        (OUT / f"{slug(name)}.css").write_text(css(name, axes, src), "utf-8")
        print(name, len((OUT / f"{slug(name)}.css").read_text().splitlines()), "faces")

    # The readings and topics are about 5,750 pages: they get the font from their one stylesheet, without another request.
    read = ROOT / "chapters/read.css"
    faces = (OUT / "geologica.css").read_text("utf-8")
    read.write_text(re.sub(r"(/\* Geologica, written by tools/fonts\.py \*/\n).*?(/\* end of Geologica \*/)", lambda m: m[1] + faces + m[2], read.read_text("utf-8"), flags=re.S), "utf-8")

    def link(m):
        fam = [n for n, _ in families(m[1])]
        out = "".join(f'<link rel="stylesheet" href="/fonts/{slug(n)}.css">' for n in fam if n not in CHINESE)
        for n, a in families(m[1]):
            if n in CHINESE:   # loads afterwards, so the page doesn't wait for it
                out += f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={n.replace(" ", "+")}{":" + a if a else ""}&display=swap" media="print" onload="this.media=\'all\'">'
        return out

    for p in pages():
        old = p.read_bytes().decode("utf-8")
        new = LINK.sub(lambda m: m[0] if 'media="print"' in m[0] else link(m), old)
        if new == old:
            continue
        if "fonts.googleapis.com/css2" not in new:
            new = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"( crossorigin)?>\n?', "", new)
        new = re.sub(r"https://fonts\.(googleapis|gstatic)\.com(?=[; ])", "'self'", new)   # the page's own security rule
        p.write_bytes(new.encode("utf-8"))


def check():
    bad = [str(p.relative_to(ROOT)) for p in pages() for m in LINK.finditer(p.read_text("utf-8")) if 'media="print"' not in m[0]]
    for p in pages():
        for name in re.findall(r'href="/(fonts/[\w-]+\.css)"', p.read_text("utf-8")):
            if not (ROOT / name).exists():
                bad.append(f"{p.relative_to(ROOT)}: no {name}")
    print("\n".join(bad[:20]) or "No page waits for Google Fonts.")
    return bool(bad)


if __name__ == "__main__":
    if sys.argv[1:] == ["--check"]:
        sys.exit(check())
    main(pathlib.Path(sys.argv[1]).resolve() / "node_modules")
