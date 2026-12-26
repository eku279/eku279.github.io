"""Arranges public-domain tunes for the games and renders them as seamless loops.
Chorales: J. S. Bach's harmonizations (scores from the music21 corpus). Instruments: MuseScore_General (MIT)."""
import mido, random, subprocess, sys, json, os
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'; SR=44100; PRE=.5
INS=dict(harp=46,nylon=24,steel=25,flute=73,recorder=74,oboe=68,cor=69,bassoon=70,clarinet=71,trumpet=56,trombone=57,tuba=58,horn=60,strings=48,slow=49,violin=40,viola=41,cello=42,pizz=45,timp=47,celesta=8,glock=9,marimba=12,koto=107,shaku=77,vibes=11,bass=32)
def chorale(name, tr=0):
    from music21 import corpus, stream
    s=corpus.parse('bach/'+name); V={}
    for p in s.parts:
        if p.partName not in('Soprano','Alto','Tenor','Bass'): continue
        q=p.expandRepeats(); out=[]
        for n in q.flatten().notesAndRests:
            if n.isRest or float(n.quarterLength)==0: continue
            tie=n.tie.type if n.tie else None
            f=any(type(e).__name__=='Fermata' for e in n.expressions)
            o,d,m=float(n.offset),float(n.quarterLength),n.pitch.midi+tr
            if tie in('stop','continue') and out and abs(out[-1][0]+out[-1][1]-o)<1e-6 and out[-1][2]==m: out[-1][1]+=d; out[-1][3]|=f
            else: out.append([o,d,m,f])
        V[p.partName[0]]=out
        L=float(q.duration.quarterLength)
    return V,L
class Piece:
    def __init__(s,bpm,seed): s.bpm=bpm; s.ev={}; s.t0=0; s.R=random.Random(seed); s.cuts=[0]
    def warp(s,V,hold):  # beat -> seconds, a breath after each fermata
        stops=sorted({round(o+d,4) for o,d,m,f in V['S'] if f}) if hold else []
        return lambda b: s.t0+(b+sum(hold for x in stops if x<=b+1e-6))*60/s.bpm
    def warp_end(s,V,hold):
        f0=s.warp(V,hold); stops=sorted({round(o+d,4) for o,d,m,f in V['S'] if f})
        return f0,lambda b:(f0(b) if round(b,4) not in stops else f0(b)-hold*60/s.bpm*.35)
    def note(s,ins,t,d,m,v,ch=None):
        j=s.R.gauss(0,.007); s.ev.setdefault(ch or ins,(ins,[]))[1].append((max(0,t+j),max(.05,d),int(m),int(max(8,min(120,v+s.R.gauss(0,3.5))))))
def line(P,V,part,ins,w,we,v,shift=0,gate=.97,ch=None):
    N=V[part]; hi=max(n[2] for n in N); lo=min(n[2] for n in N)
    for o,d,m,f in N:
        P.note(ins,w(o),(we(o+d)-w(o))*gate,m+shift,v+8*(m-lo)/(hi-lo+1)-4+(4 if o%2<.01 else 0),ch)
def at(N,b):
    for o,d,m,f in N:
        if o-1e-6<=b<o+d-1e-6: return m
def arp(P,V,L,ins,w,we,v,pat=(0,1,2,1),step=.5,shift=0,ring=1.6,parts='BTA',skipf=True):
    fer=[(o,o+d) for o,d,m,f in V['S'] if f]; b=0; i=0
    while b<L-1e-6:
        if skipf and any(x+.5-1e-6<=b<y-1e-6 for x,y in fer): b+=step; i=0; continue
        ms=sorted(x for x in (at(V[p],b) for p in parts) if x)
        if ms: P.note(ins,w(b),ring*60/P.bpm,ms[pat[i%len(pat)]%len(ms)]+shift,v+(6 if i%len(pat)==0 else 0))
        i+=1; b+=step
def strum(P,V,L,ins,w,v,every=1,shift=0,ring=2,parts='BTA',beats=None,bar=4,off=0):
    b=0
    while b<L-1e-6:
        if beats is None or ((b-off)%bar) in beats:
            ms=sorted(x for x in (at(V[p],b) for p in parts) if x)
            for k,m in enumerate(ms): P.note(ins,w(b)+k*.028,ring*60/P.bpm,m+shift,v)
        b+=every
def loud(x):
    from scipy.signal import sosfilt,butter
    y=sosfilt(butter(2,[60,9000],'band',fs=SR,output='sos'),x,axis=0); return 10*np.log10((y**2).mean()+1e-12)
def render(P,name,total,mix,wet=.22,decay=1.9,low=5200):
    dry=np.zeros((int((total+6)*SR),2)); 
    for ch,(ins,notes) in P.ev.items():
        mf=mido.MidiFile(ticks_per_beat=1000); tk=mido.MidiTrack(); mf.tracks.append(tk); E=[(0,0,mido.MetaMessage('set_tempo',tempo=1000000)),(0,1,mido.Message('program_change',program=INS[ins]))]
        sus=INS[ins] in (73,74,68,69,70,71,56,57,58,60,48,49,40,41,42,77)
        for t,d,m,v in notes:
            a=int(t*1000); z=int((t+d)*1000)
            if sus:
                for k,x in ((0,92),(.25,108),(.6,114),(.9,96)): E.append((a+int((z-a)*k),1,mido.Message('control_change',control=11,value=x)))
            E+= [(a,2,mido.Message('note_on',note=m,velocity=v)),(z,0,mido.Message('note_off',note=m))]
        E.append((int((total+5)*1000),3,mido.Message('note_off',note=0)))
        E.sort(key=lambda e:(e[0],e[1])); last=0
        for t,_,msg in E: msg.time=t-last; last=t; tk.append(msg)
        fn=f'/tmp/{name}-{ch}'; mf.save(fn+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.6','-r',str(SR),'-O','float','-T','wav','-F',fn+'.wav',SF,fn+'.mid'],check=True,capture_output=True)
        x,_=sf.read(fn+'.wav'); x=x[:len(dry)]; g,pan=mix.get(ch,(0,0)); 
        rms=np.sqrt((x[np.abs(x).max(1)>1e-3]**2).mean()); x=x/rms*.05*10**(g/20)
        x=x*np.array([min(1,1-pan),min(1,1+pan)]); dry[:len(x)]+=x
    if getattr(P,'cuts',None):   # bring every pass to the same loudness, the fuller later ones 2 dB lower, with a half-second slide between them
        c=[int(t*SR) for t in P.cuts if t<total-.1]+[int(total*SR)]; L=[loud(dry[a:b]) for a,b in zip(c,c[1:])]; g=[10**((min(L)-l-(2 if i else 0))/20) for i,l in enumerate(L)]; env=np.ones(len(dry))*g[-1]
        for a,b,k in zip(c,c[1:],g): env[a:b]=k
        from scipy.ndimage import uniform_filter1d; env=uniform_filter1d(env,int(.5*SR),mode='nearest'); dry*=env[:,None]
    rng=np.random.default_rng(3); n=int(SR*decay*1.2); tt=np.arange(n)/SR
    ir=rng.standard_normal((n,2))*np.exp(-6.9*tt/decay)[:,None]*np.minimum(1,tt/.012)[:,None]
    ir=sosfilt(butter(2,[180,low],'band',fs=SR,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
    send=np.vstack([np.zeros((int(.022*SR),2)),dry]); rev=np.stack([fftconvolve(send[:,c],ir[:,c]) for c in(0,1)],1)[:len(dry)]
    y=dry+rev*wet*2
    N=int(total*SR); body=y[:N].copy(); tail=y[N:N*2]; body[:len(tail)]+=tail     # what rings on after the end sounds under the beginning
    p=int(PRE*SR); out=np.vstack([body[-p:],body,body[:p]])
    out*= .5/np.abs(out).max(); sf.write(name+'.wav',out,SR); return PRE,round(PRE+N/SR,5)
