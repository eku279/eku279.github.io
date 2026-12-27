#!/usr/bin/env python3
"""The courtyard on the home page: a name plate under every door, and a second drawing for phones.

The names are in NAMES below. Run it after changing one:  python3 tools/yard.py
It rewrites the plates and the phone drawing in index.html; the doors themselves are drawn there, in the wide yard."""
import pathlib, re, sys
from html import escape

PAGE = pathlib.Path(__file__).resolve().parent.parent / "index.html"
# address: (Ukrainian lines, English lines). At most two lines of about 14 letters.
NAMES = {
    "/koly/": ("Коли|болить", "When|it hurts"),
    "/rezume/": ("Резюме|разом", "A résumé,|together"),
    "/odesa/": ("Студентам|із Китаю", "For Chinese|students"),
    "/english/": ("Англійська|з нуля", "English|from zero"),
    "/chinese/": ("Китайська|з нуля", "Chinese|from zero"),
    "/glossary/": ("Церковний|словник", "Church|glossary"),
    "/books/": ("Книжки|з малюнками", "Bible|picture books"),
    "/growing/": ("Рости|у Христі", "Growing|in Christ"),
    "/reformed-library/": ("Реформатська|бібліотека", "Reformed|Library"),
    "#behind": ("За дверима|сьогодні", "Behind the|door today"),
    "/catechism/": ("Катехизиси|українською", "Reformed|catechisms"),
    "/church/": ("ШІ-помічник|для церкви", "AI helper for|your church"),
}
# the phone yard, from the top floor down
FLOORS = [["/english/", "/chinese/", "/glossary/"], ["/koly/", "/rezume/", "/odesa/"],
          ["/books/", "/catechism/", "/church/"], ["/growing/", "#behind", "/reformed-library/"]]


def plate(href, cx, y, w, size, colour):
    h = round(size * 2.75)
    out = f'<g class="plate"><rect x="{cx - w / 2:g}" y="{y}" width="{w}" height="{h}" rx="5" fill="#fffdf6" stroke="{colour}" stroke-width="2.5"/>'
    for lang, name in zip(("uk", "en"), NAMES[href]):
        a, b = name.split("|")
        out += f'<text lang="{lang}" font-size="{size}"><tspan x="{cx:g}" y="{y + size * 1.17:g}">{escape(a)}</tspan><tspan x="{cx:g}" dy="{size * 1.1:g}">{escape(b)}</tspan></text>'
    return out + "</g>"


s = PAGE.read_text()
s = re.sub(r'<g class="plate">.*?</g>', "", s)
s = re.sub(r'\n<svg class="yard small".*?</svg>', "", s, flags=re.S)
a = s.index('<svg class="yard"'); b = s.index("</svg>", a) + 6
wide = s[a:b]

doors = {}
for m in re.finditer(r'<a href="([^"]+)" tabindex="-1">(.*?)</a>', wide, re.S):
    href, body = m.groups()
    shift = re.search(r'<g transform="translate\((-?\d+)\)">', body)
    x, y = map(float, re.search(r'<path d="M([\d.]+) ([\d.]+)V', body).groups())
    upper = y < 400
    colour = "#5b4a12" if href == "#behind" else re.search(r'class="leaf"><path [^>]*fill="(#\w+)"', body)[1]
    doors[href] = dict(body=body, cx=x + (43 if upper else 48), foot=y, shift=int(shift[1]) if shift else 0, upper=upper, colour=colour)
if set(doors) != set(NAMES) or sorted(sum(FLOORS, [])) != sorted(NAMES):
    sys.exit(f"The doors, NAMES and FLOORS don't match: {set(doors) ^ set(NAMES)}")

# Wide yard: downstairs a plate lies in front of its door, inside the door's link. Upstairs it hangs on the railing, which is drawn
# after the doors, so it is a link of its own (class "sign"); the script in the page opens the door above it.
new, signs = re.sub(r'<g class="signs">.*?</g><!--signs-->\n', "", wide, flags=re.S), ""
for href, d in doors.items():
    cx = d["cx"] + d["shift"]
    if d["upper"]:
        signs += f'<a class="sign" href="{href}" tabindex="-1">{plate(href, cx, 254, 115, 15.5, d["colour"])}</a>'
    else:
        new = new.replace(d["body"], d["body"] + plate(href, cx, 513, 134, 16, d["colour"]))
rail_end = new.index("/>", new.index('<path class="rail" fill="#8d5a36" d="M56 250')) + 2
new = new[:rail_end] + f'\n<g class="signs">{signs}</g><!--signs-->' + new[rail_end:]

# Phone yard: 390 wide, four floors of three doors. Every door is the same drawing, made smaller.
W, STEP, TOP, K = 390, 146, 26, .56
H = TOP + STEP * 4
out = [f'<svg class="yard small" viewBox="0 0 {W} {H}" aria-hidden="true">',
       f'<path fill="#c4553a" d="M-1000 0H1390v8H-1000z"/><path fill="#a8432c" d="M-1000 8H1390v6H-1000z"/>']
ivy = wide[wide.index('<path d="M24 510C'):wide.index('<path fill="#b5583c"')]
ivy = ivy[ivy.index("<g"):]  # the leaves
out.append('<g transform="translate(-6 -22) scale(.5)">' + '<path d="M24 510C10 420 44 300 24 170 30 110 160 110 290 92" fill="none" stroke="#6a4a2c" stroke-width="7"/>' + ivy.strip() + "</g>")
cat = wide[wide.index('<path fill="#b5583c"'):wide.rindex("</svg>")].strip()
for f, floor in enumerate(FLOORS):
    foot = TOP + STEP * f + 100
    if f == 3:
        out.append(f'<path fill="#d8cdb6" d="M-1000 {foot}H1390V{H + 4}H-1000z"/><path class="spill2" fill="#f4c443" opacity=".5" d="M168 {foot}h54l36 {H + 4 - foot}H132z"/>')
    else:
        out.append(f'<path fill="#b9d3bb" d="M-1000 {foot}H1390v14H-1000z"/><path fill="#8d5a36" d="M-6 {foot}H396v6H-6z"/>')
    for c, href in enumerate(floor):
        d, cx = doors[href], 68 + 127 * c
        body = re.sub(r'<g transform="translate\(-?\d+\)">(.*)</g>$', r"\1", d["body"], flags=re.S)
        k = K if not d["upper"] else .58
        door = f'<g transform="translate({cx - d["cx"] * k:g} {foot - d["foot"] * k:g}) scale({k})">{body.split("</title>", 1)[1]}</g>'
        if href == "#behind":  # the cat and the plant stand beside the open door
            door += f'<g transform="translate({cx - 500 * k:g} {foot - 510 * k:g}) scale({k})">{cat}</g>'
        title = body.split("</title>", 1)[0] + "</title>"
        out.append(f'<a href="{href}" tabindex="-1">{title}<path fill="#fff" opacity="0" d="M{cx - 60} {foot - 104}h120v144h-120z"/>{door}{plate(href, cx, foot + 4, 120, 14, d["colour"])}</a>')
small = "\n".join(out) + "\n</svg>"

new = s[:a] + new + "\n" + small + s[b:]
PAGE.write_text(new)
print(f"{len(doors)} doors, {len(new) // 1024} KB")
