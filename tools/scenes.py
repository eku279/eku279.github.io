"""Checks the moving pictures in scenes/ and makes contact sheets of them.
python3 tools/scenes.py genesis exodus [--out /tmp/sheets]   (no names: every file)
Needs playwright, pillow and numpy. Rules: scenes/GUIDE.md"""
import sys,re,io,json,pathlib,xml.dom.minidom as X
import numpy as np
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;a=sys.argv[1:];out=pathlib.Path('/tmp/sheets')
if '--out' in a:i=a.index('--out');out=pathlib.Path(a[i+1]);del a[i:i+2]
out.mkdir(parents=True,exist_ok=True)
books=['all','quiet']+[b['id'] for b in json.loads((R/'chapters/data/index.json').read_text())]
ids=a or [f.stem for f in sorted((R/'scenes').glob('*.svg'))];bad=0;LOOP=12
def rule(i,s):
    e=[]
    if i not in books:e.append('file name is not a book id')
    try:X.parseString(s.encode())
    except Exception as x:return [f'not valid XML: {x}']
    if 'viewBox="0 0 900 300"' not in s or 'xMidYMax slice' not in s:e.append('viewBox or preserveAspectRatio differs from the model')
    if len(s)>45000:e.append(f'{len(s)} bytes, at most 45000')
    for t in('<script','<image','<text','<foreignObject','<animate','http://','https://','@import','filter:','<filter'):
        if t in s.replace('xmlns="http://www.w3.org/2000/svg"','').replace('xmlns:xlink="http://www.w3.org/1999/xlink"',''):e.append(f'{t} is not allowed')
    m=re.search(r'@media \(prefers-reduced-motion:\s*no-preference\)\s*\{(.*?)\n\}',s,re.S)
    if not m:return e+['no "@media (prefers-reduced-motion:no-preference){" block closed by a } on its own line']
    if re.search(r'animation\s*:',s.replace(m[0],'')):e.append('animation: outside the reduced-motion block')
    for d in re.findall(r'animation\s*:([^;}]*)',m[1]):
        if 'linear' in d and 'spin' not in d:e.append('linear easing (only for something named spin)')
        for v in re.findall(r'(?<![\w.,(-])(\d*\.?\d+)s\b',d)[:1]:
            n=LOOP/float(v)/(2 if 'alternate' in d else 1)
            if abs(n-round(n))>1e-3 or round(n)<1:e.append(f'"{d.strip()}": the period must fit into 12 s')
    return e
with sync_playwright() as p:
    try:b=p.chromium.launch()
    except Exception:b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    g=b.new_page(viewport={'width':900,'height':300})
    for i in ids:
        f=R/'scenes'/f'{i}.svg';s=f.read_text();e=rule(i,s)
        if not any('XML' in x for x in e):
            g.goto(f.as_uri())
            def shot(t):
                g.evaluate('t=>{for(const a of document.getAnimations()){a.pause();a.currentTime=t*1000}}',t)
                return Image.open(io.BytesIO(g.screenshot(type='png'))).convert('RGB')
            small=lambda im:np.asarray(im.resize((180,60),Image.BILINEAR),float)
            fr=[small(shot(12+k/10)) for k in range(120)]
            lum=[x.mean() for x in fr];j=max(abs(lum[k]-lum[k-1]) for k in range(1,120))/255
            loc=max(np.abs(fr[k]-fr[k-1]).mean(2).reshape(6,10,18,10).mean((1,3)).max() for k in range(1,120))/255
            mv=np.mean([np.abs(fr[k]-fr[k-5]).mean() for k in range(5,120)])
            if j>.006:e.append(f'whole picture changes brightness by {j:.1%} in 0.1 s: reads as flashing')
            if loc>.16:e.append(f'one area jumps by {loc:.0%} in 0.1 s: check for a blink or a jump')
            if mv<.12:e.append(f'hardly any movement ({mv:.2f})')
            d=np.abs(small(shot(12))-small(shot(24))).max()
            if d>12:e.append('the picture at 12 s and 24 s differs: the loop does not close')
            sh=Image.new('RGB',(1350,460),'#888')
            for k,t in enumerate((12,14,16,18,20,22)):sh.paste(shot(t).resize((450,150),Image.LANCZOS),(k%3*450,k//3*153))
            big=shot(17).crop((60,0,840,300)).resize((390,150),Image.LANCZOS);sh.paste(big,(0,308));q=b.new_page(viewport={'width':900,'height':300},reduced_motion='reduce');q.goto(f.as_uri());sh.paste(Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((450,150)),(450,308));q.close()
            ImageDraw.Draw(sh).text((910,320),f'{i}\n{len(s)} bytes, movement {mv:.2f}\nrow 1-2: every 2 s; below: phone crop, still version',fill='white')
            sh.save(out/f'{i}.jpg',quality=82)
        bad+=bool(e);print(('MUST FIX ' if e else 'ok ')+i+(': '+'; '.join(e) if e else ''))
    b.close()
sys.exit(1 if bad else 0)
