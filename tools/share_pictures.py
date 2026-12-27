"""The pictures people see when a reading or a topic is shared: scenes/share/<book>-uk.jpg and -en.jpg, and topics/share.png.

    npm pack @fontsource-variable/geologica && tar xzf fontsource-variable-geologica-*.tgz     (the font)
    python3 tools/share_pictures.py package/files          (needs playwright and Google Chrome)

Run it again only when a scene in scenes/ or the name of a book changes.
"""
import sys
import json,base64,re,pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; O=R/'scenes/share'; O.mkdir(exist_ok=True)
F=pathlib.Path(sys.argv[1])
b64=lambda n: base64.b64encode((F/n).read_bytes()).decode()
face=''.join(f"@font-face{{font-family:G;src:url(data:font/woff2;base64,{b64(f'geologica-{s}-wght-normal.woff2')});font-weight:100 900;unicode-range:{u}}}" for s,u in (('latin','U+0000-00FF,U+2000-206F'),('cyrillic','U+0400-045F,U+0490-0491,U+2116')))
css=face+"*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0b2a1b;color:#fff;font:400 34px/1.3 G}img{display:block;width:1200px;height:400px;object-fit:cover;object-position:50% 100%}.t{padding:30px 56px 0}h1{font-weight:800;line-height:1.05;letter-spacing:-.01em;white-space:nowrap;display:inline-block}p{margin-top:14px;color:#f4c443;font-weight:600}"
S={'uk':'Коротке читання й молитва','en':'A short reading and a prayer'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(viewport={'width':1200,'height':630},reduced_motion='reduce')
    def shot(svg,h,s,out,q=82):
        s0=svg.replace('(prefers-reduced-motion:no-preference)','not all')
        pg.set_content(f'<style>{css}</style><img src="data:image/svg+xml;base64,{base64.b64encode(s0.encode()).decode()}"><div class="t"><h1 id="h">{h}</h1><p>{s}</p></div>')
        pg.evaluate("async()=>{await document.fonts.ready;await document.querySelector('img').decode();const h=document.getElementById('h');let z=84;do{h.style.fontSize=z+'px';z-=2}while(h.offsetWidth>1088)}")
        pg.screenshot(path=str(out),type='jpeg' if str(out).endswith('jpg') else 'png',**({'quality':q} if str(out).endswith('jpg') else {}))
    for bk in json.loads((R/'chapters/data/index.json').read_text()):
        svg=(R/f"scenes/{bk['id']}.svg").read_text()
        for l in ('uk','en'): shot(svg,bk['titleUk' if l=='uk' else 'titleEn'],S[l],O/f"{bk['id']}-{l}.jpg")
    for l in ('uk','en'): shot((R/'scenes/quiet.svg').read_text(),'Біблія' if l=='uk' else 'The Bible',S[l],O/f'quiet-{l}.jpg')   # readings in scenes/quiet.json
    all_=re.search(r"all:`(.*?)`,",(R/'chapters/index.html').read_text(),re.S)[1]
    shot(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice">'+re.sub(r"\$\{G\('g0','(#\w+)','(#\w+)'\)\}",r'<linearGradient id="g0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="\1"/><stop offset="1" stop-color="\2"/></linearGradient>',all_)+'</svg>','Знайти за темою','Find by topic',R/'topics/share.png')
