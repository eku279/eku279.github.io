"""Build the course data from lessons/*.txt.

    pip install pypinyin jieba
    python tools/build.py

It adds pinyin, checks that every HSK word of a level is taught, warns when a sentence
uses a word before its lesson, and compares every Bible verse with tools/verses.json.
For new characters, set STROKES to the hanzi-writer-data folder (npm i hanzi-writer-data).
"""
import csv,json,re,sys,os
from pypinyin import pinyin,Style
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
MAXL={'A0':1,'A1':1,'A2':3,'B1':4,'B2':5,'C1':6,'C2':7}
FILES=sorted(f[:-4] for f in os.listdir(H+'lessons') if re.fullmatch(r'[abc][012][a-z]?\.txt',f))
hskrows=[(w,p,int(l)) for w,p,l in csv.reader(open(H+'tools/hsk.csv',encoding='utf-8'))]
HSK={}
for w,p,l in hskrows:HSK.setdefault(w,[]).append((p,l))
HAN=r'\u4e00-\u9fff'
warn=[]
OV=json.load(open(H+'tools/pinyin_overrides.json')) if os.path.exists(H+'tools/pinyin_overrides.json') else {}
L=[];cur=None
for f in FILES:
    for n,l in enumerate(open(f'{H}lessons/{f}.txt'),1):
        l=l.rstrip('\n')
        if not l.strip():continue
        k,_,v=l.partition(' ');p=v.split('|')
        if k=='#':
            cur=dict(id=p[0],lv=p[0][:2].upper(),zh=p[1],uk=p[2],en=p[3],w=[],d=[],r=[],c=[],f=[],o=[]);L.append(cur);continue
        k=k[0]
        need=dict(G=2,W=3,X=4,D=4,R=2,T=2,P=1,E=3,C=5,K=4,S=5,B=4,F=5,O=3)
        if k in need and len(p)!=need[k] and not(k=='B' and len(p)==5) and not(k=='O' and len(p)==4):warn.append(f'{f}:{n} {k} has {len(p)} fields: {l[:70]}');continue
        if k=='G':cur['g']=p
        elif k=='W':
            z,_,py=p[0].rstrip('}').partition('{');mx_=MAXL[cur['lv']]
            c=[x for x in HSK.get(z,[]) if not py or x[0].lower()==py]
            if not c or min(x[1] for x in c)>mx_:warn.append(f'{f}:{n} not in HSK {mx_}: {p[0]} {HSK.get(z)}')
            ps={x[0] for x in c if x[1]<=mx_}
            if len(ps)>1:warn.append(f'{f}:{n} two readings, give one: {z} {ps}')
            cur['w'].append([z,py or (min(c,key=lambda x:x[1])[0] if c else '?'),p[1],p[2],min([x[1] for x in c] or [0])])
        elif k=='X':cur['w'].append([p[0],p[1],p[2],p[3],min([x[1] for x in HSK.get(p[0],[]) if x[1]<=MAXL[cur['lv']] and x[0].lower()==p[1].lower()] or [0])])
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
# common mistakes: lesson|wrong|right|meaning uk|en|why uk|en
IDS={l['id']:l for l in L}
for n,l in enumerate(open(H+'lessons/mistakes.txt',encoding='utf-8'),1):
    if l.startswith('#') or not l.strip():continue
    p=l.rstrip('\n').split('|')
    if len(p)!=7 or p[0] not in IDS:warn.append(f'mistakes:{n} {len(p)} fields or no such lesson: {l[:60]}');continue
    IDS[p[0]].setdefault('m',[]).append(p[1:])
for l in L:
    if not l.get('m'):warn.append(f"{l['id']} has no common mistakes")
D={}
for i,le in enumerate(L):
    for w in le['w']:
        D.setdefault(w[0],(w[1],w[2],w[3],i,w[4]))
mx=max(map(len,D))
T4='àèìòùǜ';NUM='零一二三四五六七八九十百千万两'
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
    # inside explanations, ignore words of higher levels, so earlier lessons stay the same
    lvr=['A0','A1','A2','B1','B2','C1','C2'].index
    ok=lambda w:w in D and (not quiet or li is None or lvr(L[D[w][3]]['lv'])<=max(1,lvr(L[li]['lv'])))
    out=[];i=0
    while i<len(s):
        if s[i]==' ':i+=1;continue
        if not re.match(f'[{HAN}]',s[i]):
            j=i
            while j<len(s) and s[j]!=' ' and not re.match(f'[{HAN}]',s[j]):j+=1
            if re.match(r'[A-Za-z]',s[i:j]) or True:out.append([s[i:j],'']);i=j;continue
        # words the learner already knows come first, then later ones
        ns=[n for n in range(mx,0,-1) if len(s[i:i+n])==n and ok(s[i:i+n])]
        if li is not None:ns=[n for n in ns if D[s[i:i+n]][3]<=li] or ns
        for n in ns[:1]:
            w=s[i:i+n]
            if 1:
                if s[i+n:i+n+1]=='{':
                    e=s.index('}',i+n);py=s[i+n+1:e]
                    if not any(x[0]==w and x[1]==py for l_ in L[:(len(L) if li is None else li+1)] for x in l_['w']):warn.append(f"{L[li]['id'] if li is not None else ''} reading {w}{{{py}}} not taught yet")
                    out.append([w,py]);i=e+1;break
                if li is not None and D[w][3]>li:warn.append(f"{L[li]['id']} {where}: {w} is only taught in {L[D[w][3]]['id']}  «{s}»")
                out.append([w,D[w][0]]);i+=n;break
        else:
            j=i+1
            while j<len(s) and re.match(f'[{HAN}]',s[j]) and not any(ok(s[j:j+n]) for n in range(1,mx+1)):j+=1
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
        if z in('上','里') and a and m[a-1][0] in('桌子','房间','杯子','公园','冰箱','碗','手','教室','照片','本子','黑板','箱子','包'):m[a][1]={'上':'shang','里':'li'}[z]
        if a and len(z)==1 and z==m[a-1][0] and z in '看想尝聊听说试写读问等走坐谈':
            import unicodedata as U;m[a][1]=U.normalize('NFC',''.join(c for c in U.normalize('NFD',p) if c not in '\u0304\u0301\u030c\u0300'))
        if z=='喂':m[a][1]='wéi'
        nx=m[a+1][1] if a+1<len(m) else '';nz=m[a+1][0] if a+1<len(m) else '';pv=m[a-1][0] if a else ''
        if z=='不' and firsttone(nx)==4:m[a][1]='bú'
        if z=='一' and nx and pv!='第' and nz not in('月','号'):
            m[a][1]='yí' if firsttone(nx)==4 else 'yì'
        if len(z)>1 and z[0]=='一' and all(c in NUM for c in z) and z[1] in '百千':m[a][1]='yì'+p[2:]
        if len(z)>1 and z[0]=='一' and all(c in NUM for c in z) and z[1]=='万':m[a][1]='yí'+p[2:]
    return m
def pyphr(s):
    """pinyin for verses, sayings and names, with overrides"""
    if s in OV:return OV[s]
    warn.append('pinyin guessed, check: '+s)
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
BK={'Nehemiah':('Неемії','Nehemiah','尼希米记'),'Micah':('Михея','Micah','弥迦书'),'Exodus':('Вихід','Exodus','出埃及记'),'Genesis':('Буття','Genesis','创世记'),'I Thessalonians':('1 Солунян','1 Thessalonians','帖撒罗尼迦前书'),'Ephesians':('Ефесян','Ephesians','以弗所书'),'John':('Івана','John','约翰福音'),'Psalms':('Псалом','Psalm','诗篇'),'Matthew':('Матвія','Matthew','马太福音'),'Isaiah':('Ісаї','Isaiah','以赛亚书'),'James':('Якова','James','雅各书'),'Philippians':('Филип’ян','Philippians','腓立比书'),'I John':('1 Івана','1 John','约翰一书'),'Ecclesiastes':('Екклезіяст','Ecclesiastes','传道书'),'Joshua':('Ісус Навин','Joshua','约书亚记'),'Proverbs':('Приповісті','Proverbs','箴言'),'Jeremiah':('Єремії','Jeremiah','耶利米书'),'Song of Solomon':('Пісня над піснями','Song of Songs','雅歌'),'I Peter':('1 Петра','1 Peter','彼得前书'),'Hebrews':('Євреїв','Hebrews','希伯来书'),'Romans':('Римлян','Romans','罗马书'),'Luke':('Луки','Luke','路加福音'),'II Corinthians':('2 Коринтян','2 Corinthians','哥林多后书'),'I Corinthians':('1 Коринтян','1 Corinthians','哥林多前书'),'Colossians':('Колосян','Colossians','歌罗西书'),'I Timothy':('1 Тимофія','1 Timothy','提摩太前书'),'Deuteronomy':('Повторення Закону','Deuteronomy','申命记'),'Galatians':('Галатів','Galatians','加拉太书'),'II Thessalonians':('2 Солунян','2 Thessalonians','帖撒罗尼迦后书'),'I Samuel':('1 Самуїлова','1 Samuel','撒母耳记上'),'II Timothy':('2 Тимофія','2 Timothy','提摩太后书'),'Acts':('Дії','Acts','使徒行传'),'Mark':('Марка','Mark','马可福音'),'Amos':('Амоса','Amos','阿摩司书'),'Revelation of John':('Об’явлення','Revelation','启示录')}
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
    ref,z,u,e=le['b'][:4];b,cv=ref.rsplit(' ',1);c,v=map(int,cv.split(':'))
    src=VERSES[ref];uc,uv=src['uk_place'].split(':')
    for name,frag,full in(('zh',z,src['zh']),('uk',u,src['uk']),('en',e,src['en'])):
        if norm(frag) not in norm(full):warn.append(f'{I} VERSE {name} differs: {frag} // {full}')
    le['b']=dict(z=z,p=pyphr(z),uk=u,en=e,ru=f'{BK[b][0]} {uc}:{uv}',re=f'{BK[b][1]} {c}:{v}',rz=f'{BK[b][2]} {c}:{v}')
    nf=[]
    for q,a,wr,u,e in le['f']:
        s=q.split('~');nf.append(dict(q=[re.sub(r'\{.*?\}','',z) for z in (s[0],s[-1])],a=a,w=wr.split(','),t=[u,e]))
        tok(re.sub(r'___',a,s[-1]) if not re.search('[A-Za-z]',re.sub(r'\{.*?\}','',s[-1])) else a,li,'fill')
        for x in wr.split(',')+[a]:
            if x in D and D[x][3]>li:warn.append(f'{I} option {x} later')
    le['f']=nf
    no=[]
    for z,u,e,*more in le['o']:
        bare=lambda s:[re.sub(r'\{.*?\}','',x) for x in s.split(' ')]
        spoken=lambda s:' '.join(p for _,p in tok(s,li,'order') if p)
        parts=bare(z);no.append([parts,u,e,spoken(z)])
        # other right orders of the same words
        ways=[w.strip() for w in more[0].split('/')] if more else []
        for w in ways:
            if sorted(bare(w))!=sorted(x for x in parts if x not in '，。？！：；'):warn.append(f'{I} other words in: {w}')
        if ways:no[-1].append([[bare(w),spoken(w)] for w in ways])
    le['o']=no
    # the right answer gets pinyin, unless it is itself about pinyin or a reading
    nm=[]
    for x,y,mu,me,u,e in le.get('m',[]):
        x=x.split('~');y=y.split('~')
        y=[[[z,'']] if re.search(r'[^\W\d_\u4e00-\u9fff]',re.sub(r'\{.*?\}','',z)) else tok(z,li,'mistake') for z in y]
        nm.append(dict(x=[x[0],x[-1]],y=[y[0],y[-1]],t=[mu,me],w=[rich(u,li),rich(e,li)]))
    le['m']=nm
    for w in le['w']:
        if w[4]:chars|=set(re.findall(f'[{HAN}]',w[0]))

def main():
    # words of the last level that no lesson uses: for the word list and the flashcards
    MORE=[]
    if os.path.exists(H+'lessons/c2-more.txt'):
        for l in open(H+'lessons/c2-more.txt',encoding='utf-8'):
            z,uk,en=l.rstrip('\n').split('|');z,_,py=z.rstrip('}').partition('{')
            MORE.append([z,py or min(HSK[z],key=lambda x:-x[1])[0],uk,en,7])
    for lv in dict.fromkeys(l['lv'] for l in L):
        n={}
        for w,p,h in hskrows:
            lo={'A1':1,'A2':2,'B1':4,'B2':5,'C1':6,'C2':7}.get(lv)
            if lo and lo<=h<=MAXL[lv]:n[w,p.lower()]=n.get((w,p.lower()),0)+1
        have={(w[0],w[1].lower()) for l in L for w in l['w'] if MAXL[l['lv']]<=MAXL[lv]}|({(w[0],w[1].lower()) for w in MORE} if lv=='C2' else set())
        if n:print(lv,'HSK words:',sum(n.values()),'missing:',[k for k in n if k not in have])
    S=H+'data/'
    PL=[]
    for l in open(H+'lessons/roadmap.txt'):
        p=l.rstrip('\n').split('|')
        if len(p)==3:PL.append(dict(lv=p[0],hsk=p[1],gp=int(p[2]),l=[]))
        elif len(p)==4:PL[-1]['l'].append(p)
    J=lambda o,f:json.dump(o,open(S+f,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    J([p for p in PL if p['lv'] not in {l['lv'] for l in L}],'plan.json')
    # light index with titles and words; lesson bodies one file per level
    J([{k:l[k] for k in('id','lv','zh','uk','en','w')} for l in L],'index.json')
    for lv in dict.fromkeys(l['lv'] for l in L):J({l['id']:{k:v for k,v in l.items() if k not in('lv','zh','uk','en','w')} for l in L if l['lv']==lv},lv.lower()+'.json')
    # questions of the "My level" page: named in lessons/placement.txt, taken from the lessons
    BY={l['id']:l for l in L};PQ={}
    for n,l in enumerate(open(H+'lessons/placement.txt',encoding='utf-8'),1):
        if l.startswith('#') or not l.strip():continue
        i,a=l.strip().split('|');c=[f for f in BY[i]['f'] if f['a']==a] if i in BY else []
        if len(c)!=1:warn.append(f'placement:{n} {len(c)} questions in {i} with the answer {a}');continue
        PQ.setdefault(BY[i]['lv'],[]).append(c[0])
    J(PQ,'placement.json')
    CHP={};first={}
    ODD={'子':'zǐ','宜':'yí','得':'dé, de, děi','觉':'jué, jiào','便':'biàn, pián','欢':'huān','还':'hái, huán','长':'cháng, zhǎng','过':'guò, guo','地':'dì, de','乐':'lè, yuè','只':'zhī, zhǐ','教':'jiāo, jiào','假':'jià, jiǎ','行':'xíng, háng','发':'fā, fà','种':'zhǒng, zhòng','为':'wèi, wéi','干':'gān, gàn','着':'zhe, zháo'}
    def cpy(c):
        if c in ODD:return ODD[c]
        if c in D:return D[c][0]
        for w in D:
            if c in w:
                q=pinyin(w,style=Style.TONE);return q[w.index(c)][0]
        return pinyin(c)[0][0]
    for l in L:
        for c in [c for w in l['w'] if w[4] for c in re.findall(f'[{HAN}]',w[0])]+[c[0] for c in l['c']]:
            CHP.setdefault(c,[cpy(c),'a1' if l['lv'] in('A0','A1') else l['lv'].lower()])
    for w in MORE:
        for c in re.findall(f'[{HAN}]',w[0]):
            if c not in CHP:CHP[c]=[ODD.get(c) or (w[1] if len(w[0])==1 else pinyin(w[0],style=Style.TONE)[w[0].index(c)][0]),'c2b']
    J(MORE,'c2-more.json')
    J(CHP,'chars.json')
    for g in dict.fromkeys(v[1] for v in CHP.values()):
        old=json.load(open(S+f'strokes-{g}.json',encoding='utf-8')) if os.path.exists(S+f'strokes-{g}.json') else {}
        st={}
        for c,v in CHP.items():
            if v[1]!=g:continue
            if c in old:st[c]=old[c]
            elif os.environ.get('STROKES'):st[c]={k:x for k,x in json.load(open(f"{os.environ['STROKES']}/{c}.json",encoding='utf-8')).items()}
            else:warn.append(f'no stroke data for {c}: set STROKES')
        J(st,f'strokes-{g}.json')
        if '学' in st:J({'学':st['学']},'strokes-hero.json')   # the character on the first page, so that it doesn't load the whole level
    print(len(L),'lessons;',{g:sum(v[1]==g for v in CHP.values()) for g in dict.fromkeys(v[1] for v in CHP.values())},'characters')
    print(*[w for w in dict.fromkeys(warn) if ' text: ' not in w],sep='\n')
main()
