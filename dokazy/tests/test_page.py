"""Runs index.html in Chromium with made-up families.
Needs: pip install playwright"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
TMP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/dokazy-test"); TMP.mkdir(exist_ok=True)
fails = []
def ok(name, cond, extra=""):
    print(("ok   " if cond else "FAIL ") + name, "" if cond else extra)
    if not cond: fails.append(name)

# --- which claims fit: answers -> expected categories
CASES = [
 ("owner, damaged, lived, moved within", dict(when="yes",kind="res",own="yes",state=["dmg"],home="yes",moved="in",valu="no"), "A3.1 A3.3 A1.1"),
 ("tenant, destroyed", dict(when="yes",kind="res",own="no",state=["dmg"],home="yes",moved="no",valu="no"), "A3.3"),
 ("owner, occupied, abroad, car", dict(when="yes",kind="res",own="yes",state=["occ"],home="yes",moved="out",valu="yes"), "A3.6 A3.3 A1.2 A3.7"),
 ("owner, occupied and destroyed, lived elsewhere", dict(when="yes",kind="res",own="yes",state=["dmg","occ"],home="no",moved="no",valu="no"), "A3.1 A3.6"),
 ("garage owner", dict(when="yes",kind="non",own="yes",state=["dmg"],home="no",moved="no",valu="no"), "A3.2"),
 ("owner, no utilities", dict(when="yes",kind="res",own="yes",state=["util"],home="yes",moved="no",valu="no"), "A3.1 A3.3"),
 ("before 24 Feb 2022", dict(when="no",kind="res",own="yes",state=["dmg"],home="yes",moved="no",valu="no"), ""),
 ("not owner, did not live there", dict(when="yes",kind="res",own="no",state=["dmg"],home="no",moved="no",valu="no"), ""),
 ("garage in occupied territory", dict(when="yes",kind="non",own="yes",state=["occ"],home="no",moved="no",valu="no"), "A3.6"),
]
rules = json.loads((ROOT/"rules.json").read_text("utf-8"))
html = (ROOT/"index.html").read_text("utf-8")
ok("index.html holds the current rules.json", json.loads(html.split('id="rules">')[1].split("</script>")[0]) == rules)
ok("nothing to type, upload or send", not [k for k in ("<form", "<textarea", "<select", 'type="file"', 'type="text"', "fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "localStorage", "document.cookie") if k in html])
ok("browser is told to block sending", "connect-src 'none'" in html and "form-action 'none'" in html)

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1100, "height": 900}); errs = []; reqs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text)); pg.on("request", lambda r: reqs.append(r.url))
    pg.add_init_script("window.printed=0;window.print=()=>{window.printed++}")
    url = (ROOT/"index.html").as_uri()
    def answer(q):
        for k, v in q.items():
            for x in (v if isinstance(v, list) else [v]): pg.click(f'[data-q="{k}"][data-v="{x}"]')
    for name, q, want in CASES:
        pg.goto(url); answer(q); got = " ".join(pg.locator(".cat > b").all_inner_texts()); ok(name, got == want, f"{got!r} != {want!r}")
        pg.click("#tab1"); prep = [c for c in want.split() if rules["categories"][c]["prepare"]]
        exp = sum(len(g["items"]) for g in rules["evidence"] if set(g["cats"]) & set(prep)); ok(name + ": checklist", pg.locator(".tick").count() == exp, f"{pg.locator('.tick').count()} != {exp}")
        ok(name + ": only tick boxes", pg.evaluate("[...document.querySelectorAll('input,textarea,select')].every(x=>x.type==='checkbox')"))
        pg.click("#tab2"); s = pg.inner_text("#sheet")
        if prep: ok(name + ": names the claims to file", ", ".join(prep) in s); ok(name + ": Diia report only for damage", ("спершу повідомте про пошкодження" in s) == bool({"dmg", "util"} & set(q["state"])))
    pg.goto(url); ok("Diia report comes first", "Спершу повідомте про це в Дії" in pg.inner_text(".first") and pg.locator('.first a[href="https://diia.gov.ua/services/poshkodzhene-majno"]').count() == 1)
    answer(CASES[0][1]); pg.click("#tab1"); pg.check("#t_own0"); pg.click("#tab0"); pg.click("#tab1"); ok("ticks stay between tabs", pg.is_checked("#t_own0"))
    pg.click("#tab2"); pg.click('[data-print="list"]'); t = pg.text_content("#print"); ok("printed checklist keeps the ticks", t.count("☑") == 1 and "☑ Витяг із Державного реєстру речових прав" in t and pg.evaluate("printed") == 1)
    pg.emulate_media(media="print"); pg.pdf(path=TMP/"list.pdf"); pg.emulate_media(media="screen")
    for k in ("table", "witness"): pg.click(f'[data-print="{k}"]'); pg.emulate_media(media="print"); pg.pdf(path=TMP/f"{k}.pdf"); pg.emulate_media(media="screen")
    ok("nothing sent or stored", all(u.startswith("file:") for u in reqs) and pg.evaluate("localStorage.length") == 0, str(set(reqs))); ok("no script errors", not errs, str(errs))
    for w, scheme, lang in [(1100,"light","uk"),(375,"light","uk"),(375,"dark","en"),(1100,"dark","en")]:
        q = b.new_context(viewport={"width": w, "height": 850}, color_scheme=scheme).new_page(); q.goto(url); pg = q
        if lang == "en": q.click("#lang")
        answer(CASES[0][1])
        for i in range(3):
            q.click(f"#tab{i}"); over = q.evaluate("document.documentElement.scrollWidth-innerWidth"); ok(f"no sideways scroll {w} {scheme} step {i}", over <= 0, str(over))
            q.evaluate("scrollTo(0,0)"); q.screenshot(path=TMP/f"s_{w}_{scheme}_{i}.png", full_page=True)
    b.close()
print("\nFAILED: " + ", ".join(fails) if fails else "\nAll passed"); sys.exit(bool(fails))
