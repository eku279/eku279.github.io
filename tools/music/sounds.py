import mido,subprocess,numpy as np,soundfile as sf
from make import SF,SR
def midi(name,prog,notes,dur,drum=False,lead=0):
    mf=mido.MidiFile(ticks_per_beat=1000); tk=mido.MidiTrack(); mf.tracks.append(tk); tk.append(mido.MetaMessage('set_tempo',tempo=1000000)); c=9 if drum else 0; E=[]
    if not drum: tk.append(mido.Message('program_change',program=prog))
    for t,m,v,d in notes: E+=[(int(t*1000),mido.Message('note_on',channel=c,note=m,velocity=v)),(int((t+d)*1000),mido.Message('note_off',channel=c,note=m))]
    last=0
    for t,m in sorted(E,key=lambda e:e[0]): m.time=t-last; last=t; tk.append(m)
    mf.save('/tmp/a.mid'); subprocess.run(['fluidsynth','-ni','-q','-g','.7','-r',str(SR),'-O','float','-T','wav','-F','/tmp/a.wav',SF,'/tmp/a.mid'],check=True,capture_output=True)
    x,_=sf.read('/tmp/a.wav'); fin(name,x,dur)
def fin(name,x,dur):
    on=np.argmax(np.abs(x).max(1)>.002); x=x[on:on+int(dur*SR)]; x=np.vstack([x,np.zeros((max(0,int(dur*SR)-len(x)),2))]); k=int(min(.25,dur*.4)*SR); x[-k:]*=np.linspace(1,0,k)[:,None]**2; x=x/np.abs(x).max()*.6; sf.write(name+'.wav',x.mean(1),SR)
midi('s-right',12,[(0,79,80,.3),(.09,83,86,.6)],.5)                  # marimba, up a third in the key of the music
midi('s-wrong',12,[(0,59,62,.3),(.14,55,58,.5)],.55)                # lower and softer, never a buzzer
midi('s-tap',0,[(0,76,70,.1)],.16,drum=True)                        # wood block
midi('s-done',46,[(i*.075,m,66+i*3,1.6) for i,m in enumerate((55,62,67,71,74,79,83,86))],2.6)   # harp, G major
rng=np.random.default_rng(5); n=int(.9*SR); t=np.arange(n)/SR; y=np.zeros(n)                       # water: a plop and a few bubbles
for a,f0,f1,d,g in ((0,520,190,.16,1),(.13,300,760,.06,.5),(.22,380,900,.05,.38),(.34,340,980,.045,.25),(.45,460,1100,.04,.16)):
    k=(t>=a)&(t<a+d); u=(t[k]-a)/d; y[k]+=g*np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*u**.8)/SR)*np.sin(np.pi*u)**.7*np.exp(-2*u)
from scipy.signal import butter,sosfilt
y+=.5*sosfilt(butter(2,[500,2600],'band',fs=SR,output='sos'),rng.standard_normal(n))*np.exp(-t/.09)*np.minimum(1,t/.008); fin('s-splash',np.stack([y,y],1),.9)
