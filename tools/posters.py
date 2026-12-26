"""Build the printable posters of /plakaty/ from plakaty/posters.json.

    pip install segno playwright && playwright install chromium
    python3 tools/posters.py [--fonts FOLDER]     FOLDER: node_modules with @fontsource/onest, yeseva-one and noto-sans-sc
                                                  (without it the fonts come from Google Fonts)

For each poster: plakaty/<id>.pdf (page 1: an A4 poster, page 2: ten cards to cut out) and plakaty/<id>.webp (the preview).
It also writes the list between the two "posters" marks in plakaty/index.html.
"?qr" at the end of an address lets the visit counter (count.js) tell poster visits apart. /rezume/ and /dopomoha/ never count anyone, so they go without it.
"""
import base64
import html
import io
import json
import sys
from pathlib import Path

import segno
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "plakaty"
HOME = "https://eku279.github.io"
P = json.loads((OUT / "posters.json").read_text(encoding="utf-8"))
esc = html.escape


def fonts():
    if "--fonts" not in sys.argv:
        return '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700&family=Onest:wght@400;600;700&family=Yeseva+One&display=block">'
    base = Path(sys.argv[sys.argv.index("--fonts") + 1]).resolve() / "@fontsource"
    css = ""
    for pkg, name, weights in (("onest", "Onest", (400, 600, 700)), ("yeseva-one", "Yeseva One", (400,))):
        for w in weights:
            for part, span in (("cyrillic", "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116"), ("latin", "U+0000-00FF,U+2000-206F,U+20AC")):
                data = base64.b64encode((base / pkg / "files" / f"{pkg}-{part}-{w}-normal.woff2").read_bytes()).decode()
                css += f"@font-face{{font-family:'{name}';font-weight:{w};src:url(data:font/woff2;base64,{data});unicode-range:{span}}}"
    for w in (400, 700):
        f = base / "noto-sans-sc" / "files" / f"noto-sans-sc-chinese-simplified-{w}-normal.woff2"
        css += f"@font-face{{font-family:'Noto Sans SC';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()})}}"
    return f"<style>{css}</style>"


def qr(p):
    code = segno.make(HOME + p["to"], error="q", micro=False, mask=p.get("mask"))
    out = io.BytesIO()
    code.save(out, kind="svg", border=4, xmldecl=False, svgns=True, omitsize=True, dark="#000", light="#fff")
    return out.getvalue().decode()


def door(p):
    """An open door. The code stands in the lit doorway, on white, with its full quiet margin."""
    return f"""<div class="door"><svg class="arch" viewBox="0 0 400 440" aria-hidden="true">
<path d="M60 440V170a140 140 0 0 1 280 0v270z" fill="{p['c']}"/><path d="M78 440V170a122 122 0 0 1 244 0v270z" fill="{p['l']}"/>
<path d="M78 440V160L18 186v270z" fill="{p['c']}"/><circle cx="32" cy="318" r="6" fill="{p['l']}"/></svg><div class="qr">{qr(p)}</div></div>"""


WHO = {0: "Безкоштовно, без реєстрації. Сторінку веде Едісон Ву, християнський місіонер в Одесі.", 1: "免费，无需注册。制作者：Edison Wu，在敖德萨的基督教宣教士。"}
SCAN = {0: "Наведи камеру телефону на код або набери адресу:", 1: "用手机相机扫码，或输入网址："}


def sheet(p):
    zh = p.get("zh", 0)
    extra = f'<p class="extra">{esc(p["x"])}</p>' if "x" in p else ""
    card = f"""<div class="card"><div class="cq">{qr(p)}</div><div><b>{esc(p['h'])}</b><span class="ca">{esc(p['show'])}</span><small>{'免费 · Edison Wu，基督教宣教士' if zh else 'Безкоштовно. Едісон Ву, християнський місіонер'}</small></div></div>"""
    return f"""<!DOCTYPE html><html lang="{'zh-CN' if zh else 'uk'}"><head><meta charset="utf-8"><title>{esc(p['h'])}</title>{fonts()}<style>
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font-family:Onest,'Noto Sans SC',sans-serif;color:#17333f;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.page{{width:210mm;height:297mm;break-after:page;overflow:hidden;position:relative}}.page:last-child{{break-after:auto}}
.poster{{padding:17mm 16mm 0;display:flex;flex-direction:column}}
h1{{font:400 {'25mm' if len(p['h']) < 19 else '18.5mm'}/1.02 'Yeseva One','Noto Sans SC',serif;color:{p['c']};text-wrap:balance}}:lang(zh-CN) h1{{font-weight:700}}
.sub{{font-size:7.1mm;line-height:1.36;margin-top:6mm;max-width:168mm;text-wrap:pretty}}
.stage{{position:absolute;left:0;right:0;bottom:62mm;display:flex;justify-content:center}}
.door{{position:relative;width:118mm;height:129.8mm}}.arch{{position:absolute;inset:0;width:100%;height:100%;overflow:visible}}
.qr{{position:absolute;left:25.5mm;top:53mm;width:67mm;height:67mm}}.qr svg,.cq svg{{display:block;width:100%;height:100%}}
.ground{{position:absolute;left:0;right:0;bottom:0;height:62mm;background:#17333f;color:#fff;padding:9mm 16mm 0}}
.scan{{font-size:5mm}}.addr{{font-weight:700;font-size:{'10.4mm' if len(p['show']) < 26 else '9.6mm'};line-height:1.3;margin-top:1mm}}
.who{{font-size:3.9mm;line-height:1.45;margin-top:4mm}}.extra{{font-size:4.3mm;line-height:1.4;font-weight:600;margin-top:3mm;color:#ffe3a3}}.extra+.who{{margin-top:2.5mm}}
.cards{{display:grid;grid-template-columns:90mm 90mm;grid-auto-rows:54mm;justify-content:center;align-content:center}}
.card{{border:.2mm dashed #8a9a9c;padding:4mm;display:grid;grid-template-columns:37mm 1fr;gap:3mm;align-items:center}}.cq{{width:37mm;height:37mm}}
.card b{{display:block;font:400 {'5.6mm' if len(p['h']) < 19 else '4.7mm'}/1.12 'Yeseva One','Noto Sans SC',serif;color:{p['c']};text-wrap:balance}}.ca{{display:block;font-weight:700;font-size:3.05mm;margin-top:2.5mm;line-height:1.3;overflow-wrap:anywhere}}.card small{{display:block;font-size:2.55mm;line-height:1.35;margin-top:1.5mm}}
</style></head><body><section class="page poster"><h1>{esc(p['h'])}</h1><p class="sub">{esc(p['p'])}</p><div class="stage">{door(p)}</div>
<div class="ground"><p class="scan">{SCAN[zh]}</p><p class="addr">{esc(p['show'])}</p>{extra}<p class="who">{WHO[zh]}</p></div></section>
<section class="page cards">{card * 10}</section></body></html>"""


def listing():
    groups = (("church", "Для церкви", "For a church"), ("shelter", "Для укриття чи під’їзду", "For a shelter or a stairwell"), ("dorm", "Для гуртожитку чи університету", "For a dorm or a university"))
    out = []
    for key, uk, en in groups:
        out.append(f'<section><h2 id="{key}"><span lang="uk">{uk}</span><span lang="en">{en}</span></h2><ul class="set">')
        for p in (x for x in P if x["where"] == key):
            h, t = p["en"]
            hz = ' lang="zh-CN" class="keep"' if p.get("zh") else ' lang="uk"'
            note = '<span class="dr"><span lang="uk">Сторінка ще чернетка</span><span lang="en">The page is still a draft</span></span>' if p.get("draft") else ""
            uk_t = "Студентам-музикантам із Китаю. Плакат китайською." if p.get("zh") else esc(p["p"])
            out.append(f'<li><a class="pic" href="{p["id"]}.pdf"><img src="{p["id"]}.webp" width="420" height="593" loading="lazy" alt="{esc(p["h"])}"></a>'
                       f'<div><h3><span{hz}>{esc(p["h"])}</span><span lang="en">{esc(h)}</span></h3><p><span lang="uk">{uk_t}</span><span lang="en">{esc(t)}</span></p>{note}'
                       f'<p class="do"><a class="btn" href="{p["id"]}.pdf" download="plakat-{p["id"]}.pdf"><span lang="uk">Завантажити PDF</span><span lang="en">Download PDF</span></a>'
                       f'<a href="{p["to"].replace("?qr", "").replace("&qr", "").replace("&", "&amp;")}"><span lang="uk">Відкрити сторінку</span><span lang="en">Open the page</span></a></p></div></li>')
        out.append("</ul></section>")
    page = OUT / "index.html"
    a, rest = page.read_text(encoding="utf-8").split("<!-- posters -->", 1)
    page.write_text(a + "<!-- posters -->\n" + "\n".join(out) + "\n<!-- /posters -->" + rest.split("<!-- /posters -->", 1)[1], encoding="utf-8")


def main():
    from PIL import Image
    with sync_playwright() as pw:
        try:
            b = pw.chromium.launch()
        except Exception:
            b = pw.chromium.launch(channel="chrome")
        g = b.new_page(viewport={"width": 794, "height": 1121})
        for p in P:
            g.set_content(sheet(p), wait_until="load")
            g.evaluate("document.fonts.ready")
            low = g.evaluate("(()=>{const s=document.querySelector('.sub').getBoundingClientRect(),d=document.querySelector('.door').getBoundingClientRect(),w=document.querySelector('.who').getBoundingClientRect(),v=document.querySelector('.poster').getBoundingClientRect();return [d.top-s.bottom,v.bottom-w.bottom]})()")
            assert low[0] > 12 and low[1] > 8, (p["id"], "text runs into the door or off the page", low)
            g.pdf(path=str(OUT / f"{p['id']}.pdf"), prefer_css_page_size=True, print_background=True)
            Image.open(io.BytesIO(g.locator(".poster").screenshot())).convert("RGB").resize((420, 593), Image.LANCZOS).save(OUT / f"{p['id']}.webp", quality=84)
            print(p["id"], [round(x) for x in low])
        b.close()
    listing()


if __name__ == "__main__":
    main()
