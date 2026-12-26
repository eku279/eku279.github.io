"""Runs index.html in Chromium with made-up families and real file types.
Needs: pip install playwright pillow"""
import csv, io, json, pathlib, struct, sys, zipfile
from PIL import Image
from playwright.sync_api import expect, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
TMP = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/dokazy-test"); TMP.mkdir(exist_ok=True)
fails = []
def ok(name, cond, extra=""):
    print(("ok   " if cond else "FAIL ") + name, "" if cond else extra)
    if not cond: fails.append(name)

# --- files
def jpg(name, date=None, gps=False):
    im = Image.new("RGB", (80, 60), (120, 90, 60)); ex = Image.Exif()
    if date: ex.get_ifd(0x8769)[0x9003] = date
    if gps: ex.get_ifd(0x8825).update({1: "N", 2: (46.0, 28.0, 0.0), 3: "E", 4: (30.0, 44.0, 0.0)})
    im.save(TMP / name, exif=ex); return str(TMP / name)
good = jpg("IMG_2041.jpg", "2023:11:08 09:12:00", True)
before = jpg("Кухня до.jpg", "2021:05:01 10:00:00")
noexif = jpg("viber.jpg")
broken = TMP / "broken.jpg"; broken.write_bytes(pathlib.Path(good).read_bytes()[:200])
heic = TMP / "IMG_9.HEIC"; heic.write_bytes(b"\0\0\0\x18ftypheic" + b"\0" * 400)
mov = TMP / "v.MOV"; mov.write_bytes(b"\0\0\0\x14ftypqt  " + b"\0" * 400)
mp4 = TMP / "v.mp4"; mp4.write_bytes(b"\0\0\0\x18ftypisom" + b"\0" * 400)
pdf = TMP / "Акт.pdf"; pdf.write_bytes(b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF")
lock = TMP / "lock.pdf"; lock.write_bytes(b"%PDF-1.4\ntrailer<</Encrypt 5 0 R>>\n%%EOF")
cut = TMP / "cut.pdf"; cut.write_bytes(b"%PDF-1.4\n1 0 obj<<")
empty = TMP / "empty.jpg"; empty.write_bytes(b"")
docx = TMP / "a.docx"; docx.write_bytes(b"PK\x03\x04" + b"\0" * 60)
sub = TMP / "other"; sub.mkdir(exist_ok=True); same = sub / "IMG_2041.jpg"; Image.new("RGB", (9, 9)).save(same)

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
page_html = (ROOT/"index.html").read_text("utf-8")
ok("index.html holds the current rules.json", json.loads(page_html.split('id="rules">')[1].split("</script>")[0]) == rules)

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(accept_downloads=True, viewport={"width": 1100, "height": 900})
    pg = cx.new_page(); errs = []; reqs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.on("request", lambda r: reqs.append(r.url)); pg.on("dialog", lambda d: d.accept())
    url = (ROOT/"index.html").as_uri(); pg.goto(url)
    def answer(q):
        for k, v in q.items():
            for x in (v if isinstance(v, list) else [v]): pg.click(f'[data-q="{k}"][data-v="{x}"]')
    for name, q, want in CASES:
        pg.goto(url); answer(q)
        got = " ".join(pg.locator(".cat > b").all_inner_texts()); ok(name, got == want, f"{got!r} != {want!r}")

    pg.goto(url); ok("Diia report comes first", "Спершу повідомте про це в Дії" in pg.inner_text(".first") and pg.locator('.first a[href="https://diia.gov.ua/services/poshkodzhene-majno"]').count() == 1)
    answer(CASES[1][1]); pg.click("#tab4"); ok("tenant isn't told to report in Diia", "Ще не повідомляли" not in pg.inner_text("#sheet"))
    # full run: tenant family with files, amounts, folder
    pg.goto(url); answer(CASES[0][1]); pg.click('.nav .main')
    pg.fill("#f_addr", "Одеса, <img src=x onerror=alert(1)>"); pg.fill("#f_date", "2023-11-08"); pg.select_option("#f_type", "shell")
    pg.fill("#f_what", "Снаряд влучив у двір."); pg.fill("#f_harm", "Вікна."); pg.fill("#f_since", "2024-01-01"); pg.fill("#f_with", "син"); pg.fill("#f_share", "1/2")
    pg.click("#tab2")
    pg.set_input_files("#file_dmg", [good, before, noexif, str(broken), str(heic), str(mov), str(mp4), str(pdf), str(lock), str(cut), str(empty), str(docx)])
    expect(pg.locator(".file")).to_have_count(12)
    pg.set_input_files("#file_dmg", [str(same)]); expect(pg.locator(".file")).to_have_count(13)
    cards = {c.locator("b").first.inner_text() + str(i): c.inner_text() for i, c in enumerate(pg.locator(".file").all())}
    def has(i, s, bad): 
        c = pg.locator(".file").nth(i); return s in c.inner_text() and (c.locator(".bad").count() > 0) == bad
    ok("photo with date and place", has(0,"08.11.2023",False) and has(0,"Місце зйомки",False), str(cards))
    ok("photo from before the event", has(1,"Зняте до події",False))
    ok("photo without a date", has(2,"Дати зйомки у файлі немає",False))
    for i, (n, s) in enumerate([("broken photo","не відкривається"),("HEIC","HEIC"),("MOV","MOV")]): ok(n, has(3+i, s, True))
    ok("MP4", has(6,"MP4, формат підходить",False)); ok("PDF", has(7,"PDF, формат підходить",False))
    for i, (n, s) in enumerate([("locked PDF","захищений"),("cut PDF","обрізаний"),("empty file","порожній"),("DOCX","Незвичний формат")]): ok(n, has(8+i, s, True))
    pg.click('[data-ev="own0"][data-v="have"]'); pg.click('[data-ev="dmg3"][data-v="get"]')
    pg.click("#tab3")
    def line(sec, name, n, price, basis):
        pg.click(f'[data-add="{sec}"][data-n="{name}"]'); r = pg.locator(f'[data-add="{sec}"][data-n=""]').locator("xpath=ancestor::section").locator(".row").last
        r.locator('[data-k=n]').fill(n); r.locator('[data-k=p]').fill(price); r.locator('[data-k=b]').select_option(basis)
    line("fix","Вікна","3","14 500,50","estimate"); line("things","Диван","1","16000","market"); line("rent","Оренда (місяців)","4","9000",""); line("things","Книги","1","багато","")
    norm = lambda s: s.replace("\u00a0"," ").replace("\u202f"," ")
    t = norm(pg.inner_text("#totals")); ok("totals per claim", "A3.1: 43 501,5 грн" in t and "A3.3: 52 000 грн" in t, t)
    ok("co-owner told to claim own share", "тільки своєї частки: 1/2" in t, t)
    pg.click("#tab4"); s = pg.inner_text("#sheet")
    ok("warns: owner after the event", "уже після події" in s); ok("warns: price is not a number", "стоїть не число: 1" in s)
    ok("warns: files to check", "треба перевірити: 7" in s, s[:900]); ok("reminds: each family member files", "подає свою заяву A3.3" in s)
    ok("owner is reminded to report in Diia", "Ще не повідомляли про пошкодження в Дії" in s)
    ok("typed text is never run as code", pg.locator("#sheet img").count() == 0)
    ok("calculation text", "3 × 14 500,5 грн = 43 501,5 грн (кошторис чи оцінка)" in norm(pg.inner_text("#t_A31")), pg.inner_text("#t_A31"))
    with pg.expect_download() as d: pg.click('[data-do="zip"]')
    d.value.save_as(TMP/"out.zip"); z = zipfile.ZipFile(TMP/"out.zip"); names = z.namelist()
    ok("folder opens and every file is intact", z.testzip() is None and len(names) == 16, str(names))
    ok("photos are byte-for-byte the same", z.read("3 Подія і пошкодження/IMG_2041.jpg") == pathlib.Path(good).read_bytes() and z.read("3 Подія і пошкодження/Копія 2/IMG_2041.jpg") == same.read_bytes())
    rows = list(csv.reader(io.StringIO(z.read("Перелік і суми.csv").decode("utf-8-sig")), delimiter=";")); ok("list of items", len(rows) == 5 and rows[1][5] == "43501,5", str(rows))
    ok("summary escapes typed text", "<img" not in z.read("Зведення.html").decode())
    with pg.expect_download() as d: pg.click('[data-do="draft"]')
    d.value.save_as(TMP/"draft.json"); pg.goto(url); pg.set_input_files("#open", str(TMP/"draft.json")); pg.click("#tab3")
    ok("draft comes back", "43 501,5" in norm(pg.inner_text("#totals")))
    # number formats, through the page itself
    for typed, want in [("14.500","14 500 грн"),("14,500","14 500 грн"),("14 500,50 грн","14 500,5 грн"),("0.5","0,5 грн"),("1.250.000","1 250 000 грн"),("0","0 грн")]:
        pg.goto(url); answer(CASES[1][1]); pg.click("#tab3"); line("things","Диван","1",typed,"market")
        got = norm(pg.inner_text("#totals")).split("\n")[0]; ok(f"price typed as {typed}", got == "A3.3: " + want, got)
        pg.click("#tab4"); ok(f"no false number warning for {typed}", "стоїть не число" not in pg.inner_text("#sheet"))
    pg.set_input_files("#open", str(TMP/"draft.json")); pg.wait_for_selector("#toast:not([hidden])"); ok("draft doesn't silently replace unsaved answers", "ще не зберегли" in pg.inner_text("#toast"))
    pg.goto(url)
    (TMP/"bad.json").write_text('{"app":"x"}'); pg.set_input_files("#open", str(TMP/"bad.json")); pg.wait_for_selector("#toast:not([hidden])"); ok("foreign file refused", "не чернетка" in pg.inner_text("#toast"))
    ok("nothing sent or stored", all(u.startswith(("file:", "blob:")) for u in reqs) and pg.evaluate("localStorage.length") == 0, str(set(reqs)))
    ok("no script errors", not errs, str(errs))

    # looks: sample family, phone and dark
    for w, scheme, lang in [(1100,"light","uk"),(375,"light","uk"),(375,"dark","en"),(1100,"dark","en")]:
        c2 = b.new_context(viewport={"width": w, "height": 850}, color_scheme=scheme); q = c2.new_page(); q.goto(url)
        if lang == "en": q.click("#lang")
        q.click('[data-do="sample"]')
        for i in range(5):
            q.click(f"#tab{i}"); over = q.evaluate("document.documentElement.scrollWidth-innerWidth"); ok(f"no sideways scroll {w} {scheme} step {i}", over <= 0, str(over))
            q.evaluate("scrollTo(0,0)"); q.screenshot(path=TMP/f"s_{w}_{scheme}_{i}.png", full_page=True)
    b.close()
print("\nFAILED: " + ", ".join(fails) if fails else "\nAll passed"); sys.exit(bool(fails))
