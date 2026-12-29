"""Puts rules.json and the QR code into template.html, writes index.html and prints the A4 sheet in both languages.

    pip install segno playwright
    python3 zuby-ochi/build.py            index.html, arkush.pdf (Ukrainian), sheet.pdf (English)
    python3 zuby-ochi/build.py --share    also the picture for shared links, share.png
"""
import json, pathlib, sys
import segno
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent
rules = json.dumps(json.loads((here / "rules.json").read_text("utf-8")), ensure_ascii=False).replace("</", "<\\/")
qr = segno.make("https://eku279.github.io/zuby-ochi/", error="m").svg_data_uri(border=0, scale=4)
page = (here / "template.html").read_text("utf-8").replace("/*RULES*/", rules).replace("/*QR*/", qr.replace("'", "%27"))
(here / "index.html").write_text(page, "utf-8")
with sync_playwright() as p:
    b = p.chromium.launch()
    for query, name in (("", "arkush.pdf"), ("?l=en", "sheet.pdf")):
        g = b.new_page(); g.goto((here / "index.html").as_uri() + query)
        g.pdf(path=str(here / name), prefer_css_page_size=True, print_background=True)
    if "--share" in sys.argv:
        g = b.new_page(viewport={"width": 1200, "height": 630})
        g.set_content('<style>body{margin:0;height:630px;background:#fff;color:#141c28;font:700 40px "Noto Sans",system-ui,sans-serif;text-align:center;text-transform:uppercase;display:flex;flex-direction:column;justify-content:center}b{font-size:168px;line-height:1.05;letter-spacing:.03em}i{font-style:normal;font-size:78px;letter-spacing:.07em;margin-top:22px}p{margin:40px 0 0;font-size:32px;letter-spacing:.06em;color:#17488f;text-transform:none}</style><b>Зуби й очі</b><i>що безоплатно?</i><p>eku279.github.io/zuby-ochi</p>')
        g.screenshot(path=str(here / "share.png"))
