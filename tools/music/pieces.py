from make import *
def fold():
    V,L=chorale('bwv104.6',-2); P=Piece(68,1); h=.8       # G major; pastoral
    w,we=P.warp_end(V,h); arp(P,V,L,'harp',w,we,52,(0,1,2,1)); line(P,V,'S','oboe',w,we,66); line(P,V,'B','cello',w,we,50); P.t0=w(L); P.cuts.append(P.t0)
    w,we=P.warp_end(V,h); line(P,V,'S','flute',w,we,70,12); arp(P,V,L,'harp',w,we,50,(0,2,1,2))
    for p,i in zip('SATB',('violin','strings','strings','cello')): line(P,V,p,i,w,we,54,ch='st'+p if i=='strings' else None)
    T=w(L); return P,T,dict(harp=(0,-.25),oboe=(1,.12),cello=(-3,.3),flute=(-1,.1),violin=(-6,-.35),stA=(-7,-.2),stT=(-7,.25)),.26
def stand():
    V,L=chorale('bwv80.8'); P=Piece(82,2); h=.7           # D major
    w,we=P.warp_end(V,h); line(P,V,'S','horn',w,we,72); [line(P,V,p,'slow',w,we,60,ch='sl'+p) for p in 'ATB']; line(P,V,'B','pizz',w,we,58,0,.5)
    for o,d,m,f in V['B']:
        if f: P.note('timp',w(o),1,m if m<53 else m-12,62)
    P.t0=w(L); P.cuts.append(P.t0); w,we=P.warp_end(V,h)
    line(P,V,'S','violin',w,we,48); line(P,V,'S','horn',w,we,56,ch='horn2'); line(P,V,'T','bassoon',w,we,50); line(P,V,'B','cello',w,we,56)
    [line(P,V,p,'slow',w,we,60,ch='sl'+p) for p in 'SATB']
    for o,d,m,f in V['B']:
        if f or o%4<.01: P.note('timp',w(o),1,m if m<53 else m-12,66 if f else 50)
    T=w(L); return P,T,dict(horn=(0,-.2),slS=(-6,-.3),slA=(-6,-.1),slT=(-6,.15),slB=(-4,.25),pizz=(-5,.2),timp=(-5,0),violin=(-5,-.15),horn2=(0,.1),bassoon=(-8,.2),cello=(-4,.25)),.26
def gaza():
    V,L=chorale('bwv401',-1); P=Piece(66,3); h=.8         # E major → a road through empty country
    w,we=P.warp_end(V,h); line(P,V,'S','cor',w,we,58); arp(P,V,L,'nylon',w,we,54,(0,1,2,1)); line(P,V,'B','cello',w,we,48); P.t0=w(L); P.cuts.append(P.t0)
    w,we=P.warp_end(V,h); line(P,V,'S','flute',w,we,62); [line(P,V,p,'slow',w,we,52,ch='sl'+p) for p in 'AT']; line(P,V,'B','cello',w,we,50); arp(P,V,L,'harp',w,we,46,(0,2,1,2),shift=0)
    T=w(L); return P,T,dict(cor=(1,.1),nylon=(0,-.25),cello=(-3,.3),flute=(0,-.1),slA=(-7,.2),slT=(-7,-.2),harp=(-2,-.3)),.28
def body():
    V,L=chorale('bwv57.8',-1); P=Piece(104,4); h=0        # A major; a walk to church in three-four
    def pz(w,v=50):
        strum(P,V,L,'pizz',w,v,1,ring=.5,parts='B',beats=(0,),bar=3); strum(P,V,L,'pizz',w,v-14,1,ring=.4,parts='TA',beats=(1,2),bar=3)
    for k in range(3):
        w,we=P.warp_end(V,h); pz(w)
        if k==0: line(P,V,'S','clarinet',w,we,56,0,.97); line(P,V,'T','cello',w,we,48,0,.97,ch='ce2'); arp(P,V,L,'nylon',w,we,44,(0,1,2,1,2,1),skipf=False)
        if k==1: line(P,V,'S','violin',w,we,58,0,.97); line(P,V,'A','viola',w,we,52,0,.9); line(P,V,'T','cello',w,we,50,0,.9); arp(P,V,L,'nylon',w,we,44,(0,1,2,1,2,1),skipf=False)
        if k==2: line(P,V,'S','flute',w,we,68,12,.9); line(P,V,'S','clarinet',w,we,56,0,.88); [line(P,V,p,i,w,we,54,0,.92) for p,i in zip('ATB',('viola','cello','bassoon'))]; arp(P,V,L,'nylon',w,we,48,(0,1,2,1,2,1),skipf=False)
        P.t0=w(L); P.cuts.append(P.t0)
    return P,P.t0,dict(pizz=(-4,.15),ce2=(-6,.2),clarinet=(0,-.15),bassoon=(-5,.25),violin=(-2,-.3),viola=(-6,.1),cello=(-6,.3),nylon=(-3,-.25),flute=(-3,.15)),.2
def come():
    V,L=chorale('bwv32.6'); P=Piece(74,5); h=.6           # G major; water
    w,we=P.warp_end(V,h); line(P,V,'S','flute',w,we,66,0); arp(P,V,L,'nylon',w,we,54,(0,1,2,1)); P.t0=w(L); P.cuts.append(P.t0)
    w,we=P.warp_end(V,h); line(P,V,'S','violin',w,we,60); line(P,V,'A','clarinet',w,we,48); line(P,V,'B','cello',w,we,52); arp(P,V,L,'harp',w,we,50,(0,1,2,1,2,1,2,1),shift=12); arp(P,V,L,'nylon',w,we,46,(0,2,1,2))
    T=w(L); return P,T,dict(flute=(0,.1),nylon=(0,-.25),violin=(-2,-.1),clarinet=(-7,.2),cello=(-4,.3),harp=(-4,.3)),.26
if __name__=='__main__':
    import concurrent.futures as cf
    A=sys.argv[1:] or ['fold','stand','gaza','body','come']
    def go(n):
        P,T,mix,wet=globals()[n](); assert set(P.ev)==set(mix),(n,set(P.ev)^set(mix)); return n,render(P,n,T,mix,wet)
    with cf.ProcessPoolExecutor(2) as ex: R=dict(ex.map(go,A))
    print(json.dumps(R))
