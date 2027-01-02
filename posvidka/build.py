"""Puts rules.json and the fonts into template.html and writes index.html.

    python3 posvidka/build.py --fonts    first cut the fonts down again (pip install fonttools brotli), into fonts.css
    python3 posvidka/build.py            index.html
    python3 posvidka/build.py --share    also the picture for shared links, share.png (pip install playwright)
"""
import base64, json, pathlib, subprocess, sys, tempfile
here = pathlib.Path(__file__).parent
files = here.parent / "fonts" / "files"
if "--fonts" in sys.argv:
    css = ""
    for src, chars, keep in (
        ("commissioner-cyrillic-wght-normal", "U+404-407,U+410-44F,U+454-457,U+490-491,U+2116", "U+404-491,U+2116"),
        ("commissioner-latin-wght-normal", "U+20-7E,U+A0-FF,U+2013-2014,U+2018-201E,U+2026", "U+20-FF,U+2013-2026")):
        with tempfile.TemporaryDirectory() as t:
            out = pathlib.Path(t) / "f.woff2"
            subprocess.run(["pyftsubset", files / f"{src}.woff2", f"--unicodes={chars}", "--flavor=woff2", f"--output-file={out}"], check=True)
            data = base64.b64encode(out.read_bytes()).decode()
        css += f"@font-face{{font-family:Commissioner;font-weight:400 800;font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{keep}}}\n"
    (here / "fonts.css").write_text(css, "utf-8")
fonts = (here / "fonts.css").read_text("utf-8")
rules = json.dumps(json.loads((here / "rules.json").read_text("utf-8")), ensure_ascii=False).replace("</", "<\\/")
page = (here / "template.html").read_text("utf-8").replace("/*FONTS*/", fonts).replace("/*RULES*/", rules)
(here / "index.html").write_text(page, "utf-8")
if "--share" in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        g = p.chromium.launch().new_page(viewport={"width": 1200, "height": 630})
        g.set_content("<style>" + fonts + """
body{margin:0;height:630px;background:#2b6a55;font:400 36px Commissioner,sans-serif;color:#15211d;display:grid;place-items:center}
div{width:900px;box-sizing:border-box;background:#fff;padding:54px 60px 50px;border-radius:6px;box-shadow:0 0 0 10px #2b6a55,0 0 0 13px #ffffff66}
b{display:block;font-weight:750;font-size:82px;line-height:1.04;letter-spacing:-.015em}p{margin:26px 0 0}p+p{margin-top:10px;color:#2b6a55;font-weight:650}</style>
<div><b>Your Ukrainian residence permit</b><p>Which papers, which dates, what to say</p><p>Посвідка: крок за кроком</p></div>""")
        g.wait_for_timeout(300); g.screenshot(path=str(here / "share.png"))
