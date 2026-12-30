"""Puts rules.json and the fonts into template.html and writes index.html.

    python3 oblik/build.py --fonts    first cut the fonts down again (pip install fonttools brotli), into fonts.css
    python3 oblik/build.py            index.html
    python3 oblik/build.py --share    also the picture for shared links, share.png (pip install playwright)
"""
import base64, json, pathlib, subprocess, sys, tempfile
here = pathlib.Path(__file__).parent
files = here.parent / "fonts" / "files"
if "--fonts" in sys.argv:
    css = ""
    for name, weight, src, chars, keep in (
        ("Golos", "400 800", "golos-text-cyrillic-wght-normal", "U+404-407,U+410-44F,U+454-457,U+490-491,U+2116", "U+404-491,U+2116"),
        ("Golos", "400 800", "golos-text-latin-wght-normal", "U+20-7E,U+A0-FF,U+2013-2014,U+2018-201E,U+2026", "U+20-FF,U+2013-2026"),
        ("Caveat", "600 700", "caveat-latin-wght-normal", "U+30-39,U+2013", "U+30-39,U+2013")):
        with tempfile.TemporaryDirectory() as t:
            out = pathlib.Path(t) / "f.woff2"
            subprocess.run(["pyftsubset", files / f"{src}.woff2", f"--unicodes={chars}", "--flavor=woff2", f"--output-file={out}"], check=True)
            data = base64.b64encode(out.read_bytes()).decode()
        css += f"@font-face{{font-family:{name};font-weight:{weight};font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2');unicode-range:{keep}}}\n"
    (here / "fonts.css").write_text(css, "utf-8")
rules = json.dumps(json.loads((here / "rules.json").read_text("utf-8")), ensure_ascii=False).replace("</", "<\\/")
page = (here / "template.html").read_text("utf-8").replace("/*FONTS*/", (here / "fonts.css").read_text("utf-8")).replace("/*RULES*/", rules)
(here / "index.html").write_text(page, "utf-8")
if "--share" in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        g = p.chromium.launch().new_page(viewport={"width": 1200, "height": 630})
        g.set_content("<style>" + (here / "fonts.css").read_text("utf-8") + """
body{margin:0;height:630px;background:#1c5a78;color:#fff;font:700 40px Golos,sans-serif;display:flex;align-items:center}
i{align-self:stretch;width:230px;margin:0 70px 0 90px;background:linear-gradient(90deg,#0002 0 8px,#0000 8px 190px,#0002 190px 198px,#0000 198px),#f4f0e6;box-shadow:14px 0 0 #0003;position:relative}
s{position:absolute;left:0;width:200px;height:8px;background:#4a5960;transform:rotate(-1.5deg);text-decoration:none}s:after{content:attr(t);position:absolute;left:28px;bottom:10px;font:700 110px/1 Caveat;color:#3a474d}
s.r{background:#b8321f;width:290px}s.r:after{color:#b8321f}b{font-size:92px;line-height:1.08;display:block}p{margin:34px 0 0;font-weight:400;font-size:38px}</style>
<i><s class=r t=25 style=top:190px></s><s t=18 style=top:390px></s><s t=17 style=top:560px></s></i><div><b>Скоро 18,<br>скоро 25</b><p>Військовий облік по порядку</p></div>""")
        g.wait_for_timeout(300); g.screenshot(path=str(here / "share.png"))
