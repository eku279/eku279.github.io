"""Draws home/shore.svg: the Odesa shore in ink and a light wash. Same seed, same picture."""
import math, os, random
R=random.Random(27)
W,H=1600,440
PAPER,WASH,WASH2,INK,LAMP='#fff','#cfe3cf','#a9cbbb','#17333f','#f4c443'
out=[]
n=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
j=lambda a:R.uniform(-a,a)
def poly(p,fill,stroke=None,sw=1.6,wob=.5,close=True):
    d='M'+'L'.join(f'{n(x+j(wob))} {n(y+j(wob))}' for x,y in p)+('Z' if close else '')
    out.append(f'<path d="{d}" fill="{fill}"'+(f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '')+'/>')
class Ink:
    """Many strokes of one width, kept in one path."""
    def __init__(s,w=1.3,c=INK): s.w,s.c,s.d=w,c,[]
    def l(s,x1,y1,x2,y2,wob=.5,bow=0):
        x1+=j(wob);y1+=j(wob);x2+=j(wob);y2+=j(wob)
        if bow:
            mx,my=(x1+x2)/2+j(bow),(y1+y2)/2+j(bow); s.d.append(f'M{n(x1)} {n(y1)}q{n(mx-x1)} {n(my-y1)} {n(x2-x1)} {n(y2-y1)}')
        else: s.d.append(f'M{n(x1)} {n(y1)}l{n(x2-x1)} {n(y2-y1)}')
    def raw(s,d): s.d.append(d)
    def put(s): 
        if s.d: out.append(f'<path d="{"".join(s.d)}" fill="none" stroke="{s.c}" stroke-width="{s.w}"/>')
def blocks(rects,fill):
    out.append(f'<path d="{"".join(f"M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}z" for x,y,w,h in rects)}" fill="{fill}"/>')

TOP=196      # edge of the bluff
SEA=330      # waterline at the shore
HOR=282      # horizon

def house(x,w,h,floors,bays,roof='flat',base=TOP+6,wash=False):
    y=base-h
    poly([(x,y),(x+w,y),(x+w,base),(x,base)],PAPER,INK,1.5)
    if wash: poly([(x+w*.72,y+2),(x+w+2,y+2),(x+w+2,base),(x+w*.72,base)],WASH)
    k=Ink(1.2); win=[]
    k.l(x-3,y,x+w+3,y); k.l(x-2,y+4,x+w+2,y+4)
    if roof=='hip':
        poly([(x-3,y),(x+8,y-13),(x+w-8,y-13),(x+w+3,y)],WASH2,INK,1.4)
        for i in range(int(w/6)): k.l(x+5+i*6,y-2,x+8+i*6,y-11)
    if roof=='ped':
        poly([(x+w*.25,y),(x+w*.5,y-15),(x+w*.75,y)],PAPER,INK,1.4)
    fh=(h-8)/floors; bw=w/bays
    for f in range(floors):
        for b in range(bays):
            ww,wh=min(6.5,bw*.45),fh*.55
            win.append((x+bw*(b+.5)-ww/2+j(.3),y+8+f*fh+fh*.2+j(.3),ww,wh))
        if f: k.l(x,y+7+f*fh,x+w,y+7+f*fh,.4)
    blocks(win,INK)
    for i in range(int(h/4)):                       # shade on the right side
        yy=y+7+i*4; k.l(x+w-R.uniform(5,9),yy,x+w,yy-2,.3)
    k.put()

def tree(x,y,r,wash=WASH):
    """A round crown: wash first, a little off the line, then scallops and shading."""
    pts=[];m=9+int(r/4)
    for i in range(m):
        a=2*math.pi*i/m; q=r*(1+j(.1)); pts.append((x+q*math.cos(a),y+q*.82*math.sin(a)))
    d=f'M{n(pts[0][0])} {n(pts[0][1])}'
    for i in range(m):
        a,b=pts[i],pts[(i+1)%m]; t=2*math.pi*(i+.5)/m
        d+=f'Q{n(x+r*1.32*math.cos(t))} {n(y+r*1.1*math.sin(t))} {n(b[0])} {n(b[1])}'
    out.append(f'<path d="{d}Z" fill="{wash}" stroke="{INK}" stroke-width="1.4"/>')
    k=Ink(1.15)
    for i in range(int(r*.9)):
        a=R.uniform(-.5,1.9); q=r*R.uniform(.25,.85); px,py=x+q*math.cos(a),y+q*.8*math.sin(a)
        k.l(px-2.5,py+2.5,px+2.5,py-2,.5)
    for i in range(int(r/5)):
        a=R.uniform(2.4,5.2); q=r*R.uniform(.2,.6); px,py=x+q*math.cos(a),y+q*.8*math.sin(a)
        k.raw(f'M{n(px-3)} {n(py)}q3 -4 6 0')
    k.put()

def poplar(x,base,h,w):
    d=f'M{n(x)} {n(base)}C{n(x-w*1.3)} {n(base-h*.25)} {n(x-w*.8)} {n(base-h*.8)} {n(x+j(1))} {n(base-h)}C{n(x+w*.8)} {n(base-h*.8)} {n(x+w*1.3)} {n(base-h*.25)} {n(x)} {n(base)}Z'
    out.append(f'<path d="{d}" fill="{WASH2}" stroke="{INK}" stroke-width="1.4"/>')
    k=Ink(1.15)
    for i in range(int(h/4)):
        yy=base-5-i*3.6; s=w*.75*math.sin(math.pi*min(1,(base-yy)/h*.85+.12)); k.l(x+s*.05,yy,x+s*.8,yy-5,.5)
    k.put()

# ---- sky: a few flat cloud strokes and gulls
k=Ink(1.3)
for cx,cy,cw in((1180,70,210),(1420,120,150),(880,46,140),(300,30,160)):
    for i in range(7):
        l=cw*R.uniform(.25,.7); x=cx+R.uniform(-cw/2,cw/2)-l/2; k.l(x,cy+i*5,x+l,cy+i*5,.6,1.5)
k.put()
k=Ink(1.9)
for gx,gy,s in((1120,150,11),(1162,132,8),(960,118,9),(1286,176,7)):
    k.raw(f'M{gx-s} {gy-s*.35:.1f}q{s*.55:.1f} {-s*.5:.1f} {s} {s*.45:.1f}q{s*.45:.1f} {-s*.95:.1f} {s} {-s*.45:.1f}')
k.put()

# ---- sea
out.append(f'<path d="M0 {HOR}H{W}V{H}H0Z" fill="{INK}"/>')
k=Ink(1.3,WASH2)
for i in range(175):
    t=R.random()**1.25; y=HOR+5+t*(H-HOR-10); l=10+t*62*R.uniform(.5,1.3); x=R.uniform(700 if y<SEA+6 else -20,W)
    k.l(x,y,x+l,y,.4,1+t*3)
k.put()
k=Ink(1.1,PAPER)
for i in range(46):
    x=R.uniform(905,W); y=HOR+3+R.uniform(0,9); k.l(x,y,x+R.uniform(8,34),y,.2)
k.put()

# ---- far houses on the bluff
house(-14,92,70,3,7,'hip',wash=True); house(74,60,54,3,4); 
# the opera house: two curved storeys, a drum and a dome
def opera(x,base):
    poly([(x,base-44),(x+150,base-44),(x+150,base),(x,base)],PAPER,INK,1.6)
    poly([(x+112,base-42),(x+152,base-42),(x+152,base),(x+112,base)],WASH)
    poly([(x+22,base-70),(x+128,base-70),(x+128,base-44),(x+22,base-44)],PAPER,INK,1.6)
    out.append(f'<path d="M{x+30} {base-70}C{x+36} {base-104} {x+114} {base-104} {x+120} {base-70}Z" fill="{WASH2}" stroke="{INK}" stroke-width="1.6"/>')
    poly([(x+67,base-95),(x+83,base-95),(x+83,base-105),(x+67,base-105)],PAPER,INK,1.4)
    k=Ink(1.2); k.l(x+75,base-105,x+75,base-117); k.l(x-3,base-44,x+153,base-44); k.l(x-2,base-40,x+152,base-40); k.l(x,base-22,x+150,base-22); k.l(x+19,base-70,x+131,base-70)
    for i in range(1,9): k.raw(f'M{n(x+30+i*10)} {base-71}Q{n(x+75+(i-4.5)*9.2)} {base-88} {n(x+75+(i-4.5)*3.4)} {base-94}')
    k.put()
    d=[]; 
    for i in range(11):
        xx=x+8+i*13
        d.append(f'M{n(xx)} {base-26}v-7a3.5 3.5 0 0 1 7 0v7z'); d.append(f'M{n(xx)} {base-2}v-11a3.5 3.5 0 0 1 7 0v11z')
    for i in range(8): d.append(f'M{n(x+29+i*12.6)} {base-50}v-9a3 3 0 0 1 6 0v9z')
    out.append(f'<path d="{"".join(d)}" fill="{INK}"/>')
opera(146,TOP+6)
house(306,58,62,3,4,'flat',wash=True); house(366,64,48,2,5,'hip')
# two matching crescents on either side of the square, and the Duke between them
CX=560
house(CX-126,84,62,3,7,'ped',wash=True); house(CX+42,84,62,3,7,'ped',wash=True)
house(CX+132,62,52,3,4,'hip'); house(CX+198,54,40,2,4,wash=True)

# ---- the bluff
edge=[(-5,TOP+5),(120,TOP+2),(300,TOP+5),(430,TOP+2),(700,TOP+3),(790,TOP+8),(846,TOP+32),(884,TOP+72),(915,TOP+108),(940,SEA)]
poly([(-5,SEA)]+edge,WASH); poly(edge,'none',INK,1.7,.8,False)
def top(x):
    for a,b in zip(edge,edge[1:]):
        if a[0]<=x<=b[0]: return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    return SEA
k=Ink(1.15)
for i in range(330):
    x=R.uniform(0,925); t=top(x); 
    if abs(x-CX)<100: continue
    y=R.uniform(t+6,SEA-4); k.l(x,y,x-R.uniform(3,7),min(SEA,y+R.uniform(7,15)),.6,1)
k.put()

# ---- trees on the slope, back to front, leaving the stairs free
for x,h in((16,64),(32,52),(452,0),(716,58),(734,46),(822,0)):
    if h: poplar(x,TOP+30,h,9)
ts=[]
for row,(y,r) in enumerate(((TOP+14,15),(TOP+40,19),(TOP+70,22),(TOP+100,23))):
    x=-10+row*13
    while x<905:
        half=62+ (y-TOP)*.3
        if abs(x-CX)>half+r and top(x)<y-4+row*3 and y<SEA-10: ts.append((x+j(5),y+j(5),r*R.uniform(.8,1.2)))
        x+=r*R.uniform(1.5,2.5)
for x,y,r in ts: tree(x,y,r,R.choice((WASH,WASH,WASH2,PAPER)))

# ---- the stairs: wider at the foot than at the top, ten flights
yt,yb,wt,wb=TOP+4,SEA,46,88
hw=lambda y:wt+(wb-wt)*(y-yt)/(yb-yt)
poly([(CX-wt-7,yt),(CX+wt+7,yt),(CX+wb+11,yb),(CX-wb-11,yb)],PAPER,INK,1.7)
y=yt; k=Ink(1.05); land=[]
for f in range(10):
    fh=(yb-yt)/10*(.72+.056*f); 
    for s in range(4): yy=y+fh*.24+s*fh*.2; k.l(CX-hw(yy),yy,CX+hw(yy),yy,.25)
    land.append((y,y+fh*.18)); y+=fh
k.put()
for a,b in land[1:]: poly([(CX-hw(a),a),(CX+hw(a),a),(CX+hw(b),b),(CX-hw(b),b)],WASH2,wob=.1)
k=Ink(1.7)
for s in(-1,1): k.l(CX+s*hw(yt),yt,CX+s*hw(yb),yb); 
k.put()
# a few people on the stairs, so that the size can be felt
for px,py,s in((CX-30,TOP+52,1),(CX-23,TOP+52,.9),(CX+36,TOP+84,1.15),(CX-52,TOP+112,1.35),(CX+12,TOP+26,.8)):
    out.append(f'<path d="M{n(px-2*s)} {n(py)}l{n(.4*s)} {n(-8*s)}h{n(3.2*s)}l{n(.4*s)} {n(8*s)}z" fill="{INK}"/><circle cx="{n(px)}" cy="{n(py-10*s)}" r="{n(1.8*s)}" fill="{INK}"/>')
# the Duke on his pedestal
b=TOP+4
poly([(CX-11,b),(CX-11,b-5),(CX-7,b-5),(CX-7,b-24),(CX+7,b-24),(CX+7,b-5),(CX+11,b-5),(CX+11,b)],PAPER,INK,1.5,.2)
out.append(f'<path d="M{CX-5} {b-24}C{CX-7} {b-36} {CX-6} {b-46} {CX-3} {b-49}L{CX+3} {b-49}L{CX+11} {b-43}L{CX+10} {b-41}L{CX+4} {b-43}C{CX+6} {b-36} {CX+5} {b-30} {CX+5} {b-24}Z" fill="{INK}"/><circle cx="{CX}" cy="{b-52.5}" r="3.2" fill="{INK}"/>')

# ---- quay and the long breakwater with the lighthouse
poly([(-5,SEA-2),(930,SEA-2),(946,SEA+10),(-5,SEA+10)],PAPER,INK,1.6)
LX=1012
poly([(925,SEA-4),(1060,SEA-15),(1072,SEA-6),(1066,SEA+6),(930,SEA+10)],PAPER,INK,1.6)
k=Ink(1.15)
for i in range(62): x=4+i*15; k.l(x,SEA,x+j(2),SEA+9,.4)
for i in range(11): x=940+i*12; k.l(x,SEA-3-i,x+2,SEA+8-i*.35,.4)
k.l(0,SEA+4,930,SEA+4,.3); k.l(930,SEA+3,1068,SEA-5,.3)
k.put()
def lighthouse(x,b):
    poly([(x-26,b),(x-22,b-13),(x+22,b-13),(x+26,b)],PAPER,INK,1.6)
    poly([(x-15,b-13),(x-10,b-104),(x+10,b-104),(x+15,b-13)],PAPER,INK,1.7,.3)
    poly([(x+3,b-13),(x+3,b-103),(x+10,b-103),(x+15,b-13)],WASH,wob=.1)
    k=Ink(1.1)
    for i in range(24): yy=b-16-i*3.6; s=15-5*(b-13-yy)/91; k.l(x+s*.45,yy,x+s,yy-1.5,.25)
    k.put()
    blocks([(x-2.5,b-40,5,9),(x-2.5,b-70,5,9)],INK); blocks([(x-4,b-25,8,12)],INK)
    poly([(x-15,b-104),(x+15,b-104),(x+13,b-109),(x-13,b-109)],INK,INK,1,.1)
    poly([(x-8,b-109),(x+8,b-109),(x+8,b-125),(x-8,b-125)],LAMP,INK,1.7,.2)
    k=Ink(1.3); k.l(x,b-109,x,b-125,.1)
    for s in(-1,1): k.l(x+s*13,b-109,x+s*13,b-116,.1)
    k.l(x-13,b-116,x-8,b-116,.1); k.l(x+8,b-116,x+13,b-116,.1); k.put()
    out.append(f'<path d="M{x-10} {b-125}Q{x} {b-142} {x+10} {b-125}Z" fill="{INK}" stroke="{INK}" stroke-width="1.5"/><path d="M{x} {b-133}v-13" stroke="{INK}" stroke-width="1.8"/>')
lighthouse(LX,SEA-10)
# the lamp on the water
k=Ink(2.6,LAMP)
for i in range(13): y=SEA+17+i*7.2; w=(5+i*1.5)*R.uniform(.55,1.1); x=LX+j(3+i*.5); k.l(x-w,y,x+w,y,.2,1.4)
k.put()

# ---- sailing boat
def boat(x,y,s):
    out.append(f'<path d="M{n(x+2*s)} {n(y-64*s)}C{n(x+24*s)} {n(y-44*s)} {n(x+32*s)} {n(y-22*s)} {n(x+33*s)} {n(y-7*s)}L{n(x+2*s)} {n(y-7*s)}Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>')
    out.append(f'<path d="M{n(x-2*s)} {n(y-56*s)}C{n(x-12*s)} {n(y-34*s)} {n(x-20*s)} {n(y-18*s)} {n(x-25*s)} {n(y-7*s)}L{n(x-2*s)} {n(y-7*s)}Z" fill="{WASH}" stroke="{INK}" stroke-width="1.6"/>')
    k=Ink(1.1)
    for i in range(7): k.l(x+5*s,y-(12+i*6)*s,x+(28-i*3)*s,y-(11+i*6)*s,.3)
    k.put()
    out.append(f'<path d="M{n(x-31*s)} {n(y-5*s)}H{n(x+37*s)}L{n(x+25*s)} {n(y+5*s)}H{n(x-21*s)}Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>')
    k=Ink(1.5,PAPER)
    for i in range(6): w=(24-i*3)*s; xx=x+j(5); k.l(xx-w,y+(11+i*5)*s,xx+w,y+(11+i*5)*s,.3,1)
    k.put()
boat(1322,322,1.25); boat(1496,294,.5)

open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','home','shore.svg'),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" stroke-linecap="round" stroke-linejoin="round">'+''.join(out)+'</svg>')
