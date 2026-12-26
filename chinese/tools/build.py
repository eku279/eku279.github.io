"""Build the course data from lessons/*.txt.

    pip install pypinyin jieba
    python tools/build.py

It adds pinyin, checks that all 300 HSK 1 words are taught, warns when a sentence
uses a word before its lesson, and compares every Bible verse with tools/verses.json.
For characters without stroke data, set STROKES to a hanzi-writer-data folder.
"""
import csv,json,re,sys,os
from pypinyin import pinyin,Style
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
hsk=dict(csv.reader(open(H+'tools/hsk1.csv',encoding='utf-8')))
HAN=r'\u4e00-\u9fff'
warn=[]
OV=json.load(open(H+'tools/pinyin_overrides.json')) if os.path.exists(H+'tools/pinyin_overrides.json') else {}
L=[];cur=None
for f in('a0','a1a','a1b'):
    for n,l in enumerate(open(f'{H}lessons/{f}.txt'),1):
        l=l.rstrip('\n')
        if not l.strip():continue
        k,_,v=l.partition(' ');p=v.split('|')
        if k=='#':
            cur=dict(id=p[0],lv=p[0][:2].upper(),zh=p[1],uk=p[2],en=p[3],w=[],d=[],r=[],c=[],f=[],o=[]);L.append(cur);continue
        k=k[0]
        need=dict(G=2,W=3,X=4,D=4,R=2,T=2,P=1,E=3,C=5,K=4,S=5,B=4,F=5,O=3)
        if k in need and len(p)!=need[k]:warn.append(f'{f}:{n} {k} has {len(p)} fields: {l[:70]}');continue
        if k=='G':cur['g']=p
        elif k=='W':
            if p[0] not in hsk:warn.append(f'{f}:{n} not HSK1 {p[0]}')
            cur['w'].append([p[0],hsk.get(p[0],'?'),p[1],p[2],1])
        elif k=='X':cur['w'].append([p[0],p[1],p[2],p[3],1 if p[0] in hsk else 0])
        elif k=='D':cur['d'].append(p)
        elif k=='R':cur['r'].append(dict(t=p,x=None,p=None,y=[],e=[]))
        elif k=='T':cur['r'][-1]['x']=p
        elif k=='P':
            q=v.split('~');cur['r'][-1]['p']=[q[0],q[-1]]
        elif k=='Y':cur['r'][-1]['y']=[x.split(' ') for x in p]
        elif k=='E':cur['r'][-1]['e'].append(p)
        elif k=='C':cur['c'].append(p)
        elif k=='K':cur['k']=p
        elif k=='S':cur['s']=p
        elif k=='B':cur['b']=p
        elif k=='F':cur['f'].append(p)
        elif k=='O':cur['o'].append(p)
        else:warn.append(f'{f}:{n} ? {l[:50]}')
D={}
for i,le in enumerate(L):
    for w in le['w']:
        D.setdefault(w[0],(w[1],w[2],w[3],i,w[4]))
mx=max(map(len,D))
T4='àèìòùǜ';NUM='零一二三四五六七八九十百千两'
def tone(s):
    for t,cs in enumerate(('āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ',T4),1):
        if any(c in s for c in cs):return t
    return 0
def firsttone(py):
    # tone of the first syllable
    for c in py:
        t=tone(c)
        if t:return t
    return 0
def tok(s,li=None,where='',quiet=False):
    """-> list of [zh,pinyin or '']; longest match over the course dictionary"""
    out=[];i=0
    while i<len(s):
        if s[i]==' ':i+=1;continue
        if not re.match(f'[{HAN}]',s[i]):
            j=i
            while j<len(s) and s[j]!=' ' and not re.match(f'[{HAN}]',s[j]):j+=1
            if re.match(r'[A-Za-z]',s[i:j]) or True:out.append([s[i:j],'']);i=j;continue
        for n in range(mx,0,-1):
            w=s[i:i+n]
            if len(w)==n and w in D:
                if li is not None and D[w][3]>li:warn.append(f"{L[li]['id']} {where}: {w} is only taught in {L[D[w][3]]['id']}  «{s}»")
                out.append([w,D[w][0]]);i+=n;break
        else:
            j=i+1
            while j<len(s) and re.match(f'[{HAN}]',s[j]) and not any(s[j:j+n] in D for n in range(1,mx+1)):j+=1
            w=s[i:j]
            py=''.join(x[0] for x in pinyin(w,style=Style.TONE))
            if li is not None and not quiet:warn.append(f"{L[li]['id']} {where}: unknown {w} ({py}) «{s}»")
            out.append([w,py]);i=j
    # number words and weekdays are written together
    m=[]
    for z,p in out:
        if m and p and m[-1][1] and ((z in NUM and m[-1][0][-1] in NUM) or (z in '一二三四五六' and m[-1][0]=='星期') or z=='们'):
            dg=all(c in '零一二三四五六七八九' for c in m[-1][0]+z)
            m[-1][0]+=z;m[-1][1]+=(' ' if dg else "'" if p[0] in 'èé' and z!='们' else '')+p
        else:m.append([z,p])
    # spoken tone of 不 and 一
    for a in range(len(m)):
        z,p=m[a]
        if z in('上','里') and a and m[a-1][0] in('桌子','房间','杯子','公园'):m[a][1]={'上':'shang','里':'li'}[z]
        if z=='喂':m[a][1]='wéi'
        nx=m[a+1][1] if a+1<len(m) else '';nz=m[a+1][0] if a+1<len(m) else '';pv=m[a-1][0] if a else ''
        if z=='不' and firsttone(nx)==4:m[a][1]='bú'
        if z=='一' and nx and pv!='第' and nz not in('月','号'):
            m[a][1]='yí' if firsttone(nx)==4 else 'yì'
        if len(z)>1 and z[0]=='一' and all(c in NUM for c in z) and z[1] in '百千':m[a][1]='yì'+p[2:]
    return m
def pyphr(s):
    """pinyin for verses, sayings and names, with overrides"""
    if s in OV:return OV[s]
    r=[]
    import jieba;jieba.setLogLevel(60)
    for w in jieba.cut(s):
        if re.match(f'[{HAN}]',w):r.append(' '+''.join(x[0] for x in pinyin(w,style=Style.TONE)))
        else:r.append({'，':',','。':'.','；':';','、':',','─':' ','！':'!','？':'?'}.get(w,w))
    return ''.join(r).strip()
def rich(t,li):
    """mark Chinese inside explanations: {zh|pinyin}"""
    def f(m):
        z=m.group(0)
        if len(z)==1 and re.match(r'\s*\((?:[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])',t[m.end():m.end()+3]):return '{'+z+'|}'
        if re.match(r'\s*\([a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÀŌ]',t[m.end():m.end()+3]):return '{'+z+'|}'
        q=tok(z,li,'text',True);
        return '{'+z+'|'+' '.join(p for _,p in q)+'}'
    return re.sub(f'[{HAN}][{HAN}，]*[{HAN}]|[{HAN}]',f,t)
BK={'Genesis':('Буття','Genesis','创世记'),'I Thessalonians':('1 Солунян','1 Thessalonians','帖撒罗尼迦前书'),'Ephesians':('Ефесян','Ephesians','以弗所书'),'John':('Івана','John','约翰福音'),'Psalms':('Псалом','Psalm','诗篇'),'Matthew':('Матвія','Matthew','马太福音'),'Isaiah':('Ісаї','Isaiah','以赛亚书'),'James':('Якова','James','雅各书'),'Philippians':('Филип’ян','Philippians','腓立比书'),'I John':('1 Івана','1 John','约翰一书'),'Ecclesiastes':('Екклезіяст','Ecclesiastes','传道书'),'Joshua':('Ісус Навин','Joshua','约书亚记'),'Proverbs':('Приповісті','Proverbs','箴言'),'Jeremiah':('Єремії','Jeremiah','耶利米书'),'Revelation of John':('Об’явлення','Revelation','启示录')}
import unicodedata
VERSES=json.load(open(H+'tools/verses.json',encoding='utf-8'))
norm=lambda s:re.sub(r'[\s"“”„«»‘’\'ʼ]','',unicodedata.normalize('NFC',s.replace('\u0301','')).lower())
chars=set()
for li,le in enumerate(L):
    I=le['id']
    le['zt']=tok(le['zh'],li,'title')
    le['d']=[[p[0],tok(p[1],li,'dialogue'),p[2],p[3]] for p in le['d']]
    for r in le['r']:
        r['x']=[rich(t,li) for t in r['x']];r['t']=[rich(t,li) for t in r['t']]
        if r['p']:r['p']=[rich(t,li) for t in r['p']]
        r['e']=[[tok(e[0],li,'example'),e[1],e[2]] for e in r['e']]
    nc=[]
    for c in le['c']:
        py=D[c[0]][0] if c[0] in D else next((pinyin(w)[w.index(c[0])][0] for w in D if c[0] in w),pinyin(c[0])[0][0])
        nc.append([c[0],py]+[rich(t,li) for t in c[1:]]);chars.add(c[0])
    le['c']=nc
    le['k']=le['k'][:2]+[rich(t,li) for t in le['k'][2:]]
    le['s']=[le['s'][0],pyphr(le['s'][0])]+[rich(t,li) for t in le['s'][1:]]
    ref,z,u,e=le['b'];b,cv=ref.rsplit(' ',1);c,v=map(int,cv.split(':'))
    src=VERSES[ref];uc=src['uk_chapter']
    for name,frag,full in(('zh',z,src['zh']),('uk',u,src['uk']),('en',e,src['en'])):
        if norm(frag) not in norm(full):warn.append(f'{I} VERSE {name} differs: {frag} // {full}')
    le['b']=dict(z=z,p=pyphr(z),uk=u,en=e,ru=f'{BK[b][0]} {uc}:{v}',re=f'{BK[b][1]} {c}:{v}',rz=f'{BK[b][2]} {c}:{v}')
    nf=[]
    for q,a,wr,u,e in le['f']:
        s=q.split('~');nf.append(dict(q=[s[0],s[-1]],a=a,w=wr.split(','),t=[u,e]))
        tok(re.sub(r'___',a,s[-1]) if not re.search('[A-Za-z]',s[-1]) else a,li,'fill')
        for x in wr.split(',')+[a]:
            if x in D and D[x][3]>li:warn.append(f'{I} option {x} later')
    le['f']=nf
    no=[]
    for z,u,e in le['o']:
        parts=z.split(' ');tk=tok(z.replace(' ',''),li,'order');no.append([parts,u,e,' '.join(p for _,p in tk if p)])
    le['o']=no
    for w in le['w']:
        if w[4]:chars|=set(re.findall(f'[{HAN}]',w[0]))
hw=[w for w in hsk if w not in D or not D[w][4]]
if __name__=='__main__':
    print(len(L),'lessons;',sum(1 for w in D.values() if w[4]),'HSK 1 words; missing',hw,'; chars',len(chars))
    # plan, characters with pinyin, stroke data
    PL=[]
    for l in open(H+'lessons/roadmap.txt'):
        p=l.rstrip('\n').split('|')
        if len(p)==3:PL.append(dict(lv=p[0],hsk=p[1],gp=int(p[2]),l=[]))
        elif len(p)==4:PL[-1]['l'].append(p)
    S=H+'data/'
    json.dump(PL,open(S+'plan.json','w'),ensure_ascii=False,separators=(',',':'))
    CHP={}
    order=[]
    for le in L:
        for w in le['w']:order+=re.findall(f'[{HAN}]',w[0]) if w[4] else []
    for le in L:order+=[c[0] for c in le['c']]
    def cpy(c):
        if c in D:return D[c][0]
        for w in D:
            if c in w:
                q=pinyin(w,style=Style.TONE)
                return q[w.index(c)][0]
        return pinyin(c)[0][0]
    for c in order:CHP.setdefault(c,cpy(c))
    CHP.update({'子':'zǐ','宜':'yí','得':'dé','觉':'jué, jiào','便':'biàn, pián','欢':'huān'})
    json.dump(CHP,open(S+'chars.json','w'),ensure_ascii=False,separators=(',',':'))
    st=json.load(open(S+'strokes.json',encoding='utf-8')) if os.path.exists(S+'strokes.json') else {}
    for c in CHP:
        if c in st:continue
        if os.environ.get('STROKES'):st[c]=json.load(open(f"{os.environ['STROKES']}/{c}.json",encoding='utf-8'))
        else:warn.append(f'no stroke data for {c}: set STROKES')
    json.dump(st,open(S+'strokes.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(L,open(S+'lessons.json','w'),ensure_ascii=False,separators=(',',':'))
    print(len(CHP),'characters')
    print(*[w for w in warn if ' text: ' not in w],sep='\n')
