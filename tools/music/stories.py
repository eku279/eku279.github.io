from make import *
import sys, json
def wall():      # Old Hundredth (Geneva, 1551), steady work
    V,L=chorale(N['wall']); P=Piece(96,11); h=.6
    w,we=P.warp_end(V,h); line(P,V,'S','oboe',w,we,64,0,.9); strum(P,V,L,'pizz',w,56,1,ring=.5,parts='BT'); arp(P,V,L,'nylon',w,we,48,(0,1,2,1)); P.t0=w(L)
    w,we=P.warp_end(V,h); line(P,V,'S','horn',w,we,64); line(P,V,'A','viola',w,we,50); line(P,V,'T','cello',w,we,50); line(P,V,'B','bassoon',w,we,52); strum(P,V,L,'pizz',w,56,1,ring=.5,parts='B'); arp(P,V,L,'nylon',w,we,44,(0,2,1,2))
    T=w(L); return P,T,dict(oboe=(0,.1),pizz=(0,-.1),nylon=(-1,-.3),horn=(-1,-.1),viola=(-5,.2),cello=(-5,.3),bassoon=(-4,.15)),.2
def ship():      # Aus tiefer Not (Luther, 1524)
    V,L=chorale(N['ship']); P=Piece(72,12); h=.8
    w,we=P.warp_end(V,h); arp(P,V,L,'nylon',w,we,56,(0,1,2,1)); line(P,V,'S','recorder',w,we,62,12); line(P,V,'B','cello',w,we,46); P.t0=w(L)
    w,we=P.warp_end(V,h); line(P,V,'S','viola',w,we,60); line(P,V,'T','cello',w,we,48); line(P,V,'B','cello',w,we,50,ch='ce2'); arp(P,V,L,'harp',w,we,48,(0,2,1,2))
    T=w(L); return P,T,dict(nylon=(0,-.25),recorder=(-2,.15),cello=(-4,.3),viola=(-1,-.1),ce2=(-5,.2),harp=(-2,.3)),.3
def nile():      # Was Gott tut, das ist wohlgetan ("Whatever my God ordains is right", 1690)
    V,L=chorale(N['nile'],-2); P=Piece(76,13); h=.7
    w,we=P.warp_end(V,h); arp(P,V,L,'harp',w,we,54,(0,1,2,1)); line(P,V,'S','flute',w,we,64); line(P,V,'B','cello',w,we,46); P.t0=w(L)
    w,we=P.warp_end(V,h); arp(P,V,L,'harp',w,we,50,(0,2,1,2)); line(P,V,'S','cor',w,we,62); line(P,V,'A','clarinet',w,we,46); [line(P,V,p,'slow',w,we,48,ch='sl'+p) for p in 'TB']
    T=w(L); return P,T,dict(harp=(0,-.2),flute=(-1,.12),cello=(-4,.3),cor=(0,.1),clarinet=(-7,-.2),slT=(-7,.2),slB=(-6,-.1)),.26
if __name__=='__main__':
    from music21 import corpus
    N={}
    for k,c in dict(wall=['bwv130.6','bwv130.6-lpz','bwv326','bwv327'],ship=['bwv38.6','bwv687'],nile=['bwv99.6','bwv12.7','bwv69.6-a','bwv144.3','bwv100.6']).items():
        for x in c:
            try: V,L=chorale(x)
            except Exception as e: print(x,repr(e)[:80]); continue
            if set(V)=={'S','A','T','B'}: N[k]=x; print(k,x,L); break
    R={}
    for f in (wall,ship,nile):
        P,T,mix,wet=f(); assert set(P.ev)==set(mix),(f.__name__,set(P.ev)^set(mix)); R[f.__name__]=render(P,f.__name__,T,mix,wet)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f.__name__+'.wav','-b:a','96k','music-'+f.__name__+'.mp3'],check=True)
    print(json.dumps(R))
