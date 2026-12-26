from make import *
def fold():
    V,L=chorale('bwv104.6',-2); P=Piece(68,1); h=.8       # G major; pastoral
    w,we=P.warp_end(V,h); arp(P,V,L,'harp',w,we,52,(0,1,2,1)); line(P,V,'S','oboe',w,we,66); line(P,V,'B','cello',w,we,50); P.t0=w(L)
    w,we=P.warp_end(V,h); line(P,V,'S','flute',w,we,70,12); arp(P,V,L,'harp',w,we,50,(0,2,1,2))
    for p,i in zip('SATB',('violin','strings','strings','cello')): line(P,V,p,i,w,we,54,ch='st'+p if i=='strings' else None)
    T=w(L); return P,T,dict(harp=(0,-.25),oboe=(1,.12),cello=(-3,.3),flute=(-1,.1),violin=(-6,-.35),stA=(-7,-.2),stT=(-7,.25)),.26
def stand():
    V,L=chorale('bwv80.8'); P=Piece(82,2); h=.7           # D major
    w,we=P.warp_end(V,h); line(P,V,'S','horn',w,we,72); [line(P,V,p,'slow',w,we,60,ch='sl'+p) for p in 'ATB']; line(P,V,'B','pizz',w,we,58,0,.5)
    for o,d,m,f in V['B']:
        if f: P.note('timp',w(o),1,m if m<53 else m-12,62)
    P.t0=w(L); w,we=P.warp_end(V,h)
    for p,i in zip('SATB',('trumpet','horn','trombone','tuba')): line(P,V,p,i,w,we,66,0,.94,ch='horn2' if i=='horn' else None)
    [line(P,V,p,'slow',w,we,60,ch='sl'+p) for p in 'SATB']
    for o,d,m,f in V['B']:
        if f or o%4<.01: P.note('timp',w(o),1,m if m<53 else m-12,66 if f else 50)
    T=w(L); return P,T,dict(horn=(0,-.2),slS=(-6,-.3),slA=(-6,-.1),slT=(-6,.15),slB=(-4,.25),pizz=(-5,.2),timp=(-5,0),trumpet=(-1,.05),horn2=(-6,-.2),trombone=(-5,.25),tuba=(-5,.05)),.26
def gaza():
    V,L=chorale('bwv401',-1); P=Piece(66,3); h=.8         # E major → a road through empty country
    w,we=P.warp_end(V,h); line(P,V,'S','cor',w,we,66); arp(P,V,L,'nylon',w,we,54,(0,1,2,1)); line(P,V,'B','cello',w,we,48); P.t0=w(L)
    w,we=P.warp_end(V,h); line(P,V,'S','clarinet',w,we,64); line(P,V,'A','viola',w,we,52); line(P,V,'T','cello',w,we,52,ch='ce2'); line(P,V,'B','cello',w,we,52); arp(P,V,L,'harp',w,we,46,(0,2,1,2),shift=0)
    T=w(L); return P,T,dict(cor=(1,.1),nylon=(0,-.25),cello=(-3,.3),clarinet=(0,-.1),viola=(-5,.2),ce2=(-6,-.2),harp=(-2,-.3)),.28
def body():
    V,L=chorale('bwv57.8',-1); P=Piece(104,4); h=0        # A major; a walk to church in three-four
    def pz(w,v=58):
        strum(P,V,L,'pizz',w,v,1,ring=.5,parts='B',beats=(0,),bar=3); strum(P,V,L,'pizz',w,v-14,1,ring=.4,parts='TA',beats=(1,2),bar=3)
    for k in range(3):
        w,we=P.warp_end(V,h); pz(w)
        if k==0: line(P,V,'S','clarinet',w,we,66,0,.88); line(P,V,'T','bassoon',w,we,50,0,.85)
        if k==1: line(P,V,'S','violin',w,we,62,0,.9); line(P,V,'A','viola',w,we,52,0,.9); line(P,V,'T','cello',w,we,50,0,.9); arp(P,V,L,'nylon',w,we,44,(0,1,2,1,2,1),skipf=False)
        if k==2: line(P,V,'S','flute',w,we,68,12,.9); line(P,V,'S','clarinet',w,we,56,0,.88); [line(P,V,p,i,w,we,54,0,.92) for p,i in zip('ATB',('viola','cello','bassoon'))]; arp(P,V,L,'nylon',w,we,48,(0,1,2,1,2,1),skipf=False)
        P.t0=w(L)
    return P,P.t0,dict(pizz=(-1,.15),clarinet=(0,-.15),bassoon=(-5,.25),violin=(-2,-.3),viola=(-6,.1),cello=(-6,.3),nylon=(-3,-.25),flute=(-3,.15)),.2
def come():
    V,L=chorale('bwv32.6'); P=Piece(74,5); h=.6           # G major; water
    w,we=P.warp_end(V,h); line(P,V,'S','flute',w,we,66,0); arp(P,V,L,'nylon',w,we,54,(0,1,2,1)); P.t0=w(L)
    w,we=P.warp_end(V,h); line(P,V,'S','violin',w,we,60); line(P,V,'A','clarinet',w,we,48); line(P,V,'B','cello',w,we,52); arp(P,V,L,'harp',w,we,50,(0,1,2,1,2,1,2,1),shift=12); arp(P,V,L,'nylon',w,we,46,(0,2,1,2))
    T=w(L); return P,T,dict(flute=(0,.1),nylon=(0,-.25),violin=(-2,-.1),clarinet=(-7,.2),cello=(-4,.3),harp=(-4,.3)),.26
def english():   # Amazing Grace (New Britain, 1829), G major, three-four
    P=Piece(84,6); q=60/84; G=55
    bars=[[(7,2),(11,.5),(7,.5)],[(11,2),(9,1)],[(7,2),(4,1)],[(2,2),(2,1)],[(7,2),(11,.5),(7,.5)],[(11,2),(9,1)],[(14,5)],[(None,2),(11,.5),(14,.5)],[(14,2),(11,.5),(7,.5)],[(11,2),(9,1)],[(7,2),(4,1)],[(2,2),(2,1)],[(7,2),(11,.5),(7,.5)],[(11,2),(9,1)],[(7,3)],[(7,2),(2,1)]]
    # (semitones above middle C, beats)
    CH={'G':(43,55,59,62),'C':(48,55,60,64),'D':(50,57,62,66),'E':(40,55,59,64),'D7':(50,57,60,66),'GB':(47,55,59,62)}
    ch=['G','G','C','G','G','E','D','D7','G','GB','C','G','E','D7','G','G']
    for k in range(3):
        b=0
        for i,bar in enumerate(bars):
            c=CH[ch[i]]; t=P.t0+b*q
            pat=[0,2,3,2,1,2] if i%2 else [0,1,2,3,2,1]
            for j,x in enumerate(pat): P.note('nylon',t+j*q/2,q*1.7,c[x],58 if j==0 else 44)
            o=b
            for m,d in bar:
                if m is None: o+=d; continue
                n=60+m
                if i==15 and m==7: o+=d; continue
                if k in(0,2): P.note('steel',P.t0+o*q,d*q*1.1,n,72 if o==b else 62)
                if k==1: P.note('flute',P.t0+o*q,d*q*.96,n,66)
                if k==2: P.note('recorder',P.t0+o*q,d*q*.93,n+12,52)
                o+=d
            if k>0: P.note('slow',t,3*q*1.02,c[0]+(12 if c[0]<45 else 0),46); P.note('slow',t,3*q*1.02,c[2],44)
            b+=3
        P.t0+=b*q
    return P,P.t0,dict(nylon=(0,-.2),steel=(1,.15),flute=(0,.1),recorder=(-7,.25),slow=(-7,0)),.22
def chinese():   # Mo Li Hua, the Jiangsu song, G major, 4/4
    P=Piece(76,7); q=60/76; D={'1':67,'2':69,'3':71,'5':74,'6':76,'8':79,'l':64,'s':62}   # l = low 6, s = low 5, 8 = high 1
    bars=['3:1 3:.5 5:.5 6:.5 8:.5 8:.5 6:.5','5:1 5:.5 6:.5 5:2']*2+['5:1 5:1 5:1 3:.5 5:.5','6:1 6:1 5:2','3:1 2:.5 3:.5 5:1 3:.5 2:.5','1:1 1:.5 2:.5 1:2','3:.5 2:.5 1:.5 3:.5 2:1.5 3:.5','5:1 6:.5 8:.5 5:2','2:1 3:.5 5:.5 2:.5 3:.5 1:.5 l:.5','s:2 l:1 1:1','2:1.5 3:.5 1:.5 2:.5 1:.5 l:.5','s:4']
    base=[('1','3'),('1','5'),('1','3'),('1','5'),('1','5'),('l','1'),('1','5'),('1','3'),('l','3'),('1','5'),('s','2'),('s','2'),('s','2'),('s','2')]
    base=[(D[a],D[b]) for a,b in base]
    for k in range(3):
        b=0
        for i,bar in enumerate(bars):
            a,c=base[i]; t=P.t0+b*q; five=a+7
            for j,x in enumerate((a-12,five-12,c-12 if c-12>a-12 else c,five-12) if k!=1 else (a-24,five-12,a,five-12)): P.note('harp',t+j*q,q*2,x if x>40 else x+12,50 if j==0 else 40)
            o=b
            for s in bar.split():
                n,d=s.split(':'); d=float(d); m=D[n]
                if k in(0,2): P.note('koto',P.t0+o*q,d*q*1.6,m,70 if o==b else 60)
                if k==0 and d>=2 and i%2: P.note('koto',P.t0+(o+1)*q,q*1.5,m-12,46); P.note('koto',P.t0+(o+1.5)*q,q*1.5,m-5,42)
                if k==1: P.note('flute',P.t0+o*q,d*q*.95,m,64)
                if k==2: P.note('flute',P.t0+o*q,d*q*.95,m,50)
                o+=d
            if k>0: P.note('slow',t,4*q*1.02,a-12,44); P.note('slow',t,4*q*1.02,five-12,42)
            b+=4
        P.t0+=b*q
    return P,P.t0,dict(harp=(-2,-.25),koto=(1,.12),flute=(-1,.1),slow=(-8,0)),.26
if __name__=='__main__':
    import concurrent.futures as cf
    A=sys.argv[1:] or ['fold','stand','gaza','body','come','english','chinese']
    def go(n):
        P,T,mix,wet=globals()[n](); assert set(P.ev)==set(mix),(n,set(P.ev)^set(mix)); return n,render(P,n,T,mix,wet)
    with cf.ProcessPoolExecutor(2) as ex: R=dict(ex.map(go,A))
    print(json.dumps(R))
