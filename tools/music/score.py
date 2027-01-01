"""The war drums set for Rimewall: python3 score.py <name> writes set/<name>.mp3, one seamless loop with .25 s of itself on both sides."""
import sys, json; from eng import *; import pieces; from pieces import sing, pan, ms
class Gr:
    def __init__(s,bpm,div=4,bpb=4): s.q=60/bpm; s.div=div; s.n=div*bpb; s.b=s.q*4/div; s.bar=s.q*bpb; s.off=0   # s.b/4 is the length of one step
    def __call__(s,bar,x=0): return .3+s.off+bar*s.bar+x*s.q/s.div
L={'X':120,'x':104,'o':84,'g':62}
def beat(T,g,bar,pat,vel=1,long=.5):
    for k,p in pat.items():
        for i,c in enumerate(p):
            if c in L: T.n(g(bar,i),long,k,L[c]*vel)
def put(T,g,bar,notes,v=96,up=0):
    for q in notes:
        for z in (q[2] if isinstance(q[2],(list,tuple)) else [q[2]]): T.n(g(bar,q[0]),q[1]*g.b/4,z+up,v*(q[3] if len(q)>3 else 1))
def tune(s,g,T,bar,v,up=0,solo=False,hold=.94):
    """'D4:6 E4:2 | F4:8' lengths in steps, - is a rest"""
    N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); at=0
    for w in s.replace('|',' ').split():
        n,l=w.split(':'); l=float(l)
        if n!='-':
            k=N[n[0]]+12*(int(n[-1])+1)+(n.count('#')-n[1:].count('b'))+up; b,x=divmod(at,g.n)
            if solo: sing(T,g,bar+int(b),[(x,l*hold,k,-1 if l>=6 else 0,.1)],v,.13,4.9)
            else: T.n(g(bar+int(b),x),l*hold*g.b/4,k,v)
        at+=l
def roll(T,g,a,b,k,v0,v1):
    for t in np.arange(a,b-.02,.05): T.n(t,.3,k,v0+(v1-v0)*((t-a)/(b-a))**1.5)
def band(seed=1):
    M=lambda p,b=0,i=0,j=.004,sf=MS:Trk(sf,p,b,seed=seed*40+p+i,jit=j)
    return dict(tk=M(116),bd=M(116,8),ti=M(47),cs=M(48,50),ce=M(42,0),vl=M(48,30,1),ho=M(60,0,0,.01),tb=M(57,0,0,.01),lu=M(24,0,0,.007),so=M(42,17,5,0),vs=M(41,17,5,0),eh=M(69,17,5,0),ch=M(52),st=M(49),pz=M(45),mb=M(13),vt=M(44),tu=M(58),sd=M(0,0,0,.004,ZEP),cj=M(0,0,3,.004,BUS))
W=dict(tk=1.1,bd=.9,ti=.55,sd=.4,cs=.72,ce=.68,vl=.42,ho=.68,tb=.6,tu=.5,st=.32,ch=.42,lu=.75,so=.44,vs=.42,eh=.36,cj=.5,pz=.6,mb=.4,vt=.3)
HALL=room(2.6,3800,.022); NEAR=room(1.3,5000)
def mix(T,secs,w={}):
    g={'dr':0,'low':0,'br':0,'pad':0,'fire':0}; wh=dict(tk='dr',bd='dr',ti='dr',sd='dr',cs='low',ce='low',vl='low',pz='low',mb='low',ho='br',tb='br',tu='br',st='pad',ch='pad',vt='pad',lu='fire',so='fire',vs='fire',eh='fire',cj='fire')
    for k,t in T.items():
        if not t.ev: continue
        x=norm(t.render(secs))*w.get(k,W[k]); x=peak(x,3000,5,.6) if k=='tk' else peak(x,3200,7,.6) if wh[k]=='low' and k!='mb' else peak(x,1500,3) if k=='tb' else x; g[wh[k]]=g[wh[k]]+x
    o=np.zeros((2,int(secs*SR)))
    for k,r,a in(('dr',HALL,.26),('low',HALL,.2),('br',HALL,.35),('pad',HALL,.3),('fire',NEAR,.24)):
        if not np.isscalar(g[k]): o+=g[k]+a*verb(g[k],r)
    return o
# ---- the five pieces. ch: eight chords, low root and triad. ac: the accented steps. arp: what the lute plays, steps and chord tones
def C(s):
    R=dict(C=36,Db=37,D=38,Eb=39,E=40,F=41,Gb=42,G=31,Ab=32,A=33,Bb=34,B=35); o=[]
    for c in s.split():
        m=c.endswith('m'); r=R[c.rstrip('m')]; t=[r+12,r+12+(3 if m else 4),r+19]; t=sorted(x+12 if x<54 else x for x in t); t=[x-12 if x>70 else x for x in t]; o.append((r,sorted(t),3 if m else 4))
    return o
SUITES={
 'watch':dict(name='The Long Watch',bpm=100,div=4,ac=[0,3,6,8,11,14],ch='Dm Dm Bb C Dm Dm Gm A',ch2='Dm F Gm A Dm Bb C Dm',
   tk={45:'X..x..x.X..x..x.'},tk2='..o..o.o..o.o.oo',sn='....g.g.o...g.gg',arp=[(0,0),(2,2),(4,3),(6,4),(8,5),(11,4),(12,3),(14,2)],solo='so',
   horn='D4:6 E4:2 F4:6 G4:2 | A4:8 F4:4 D4:4 | Bb4:6 A4:2 G4:6 F4:2 | E4:8 C#4:8 | D4:6 E4:2 F4:6 A4:2 | D5:8 C5:4 Bb4:4 | G4:4 A4:4 Bb4:4 C5:4 | A4:14 -:2',
   air='-:8 A3:8 | D4:6 E4:2 F4:8 | D4:8 Bb3:8 | C4:6 D4:2 E4:8 | -:8 A3:4 D4:4 | F4:10 E4:2 D4:4 | D4:8 Bb3:8 | C#4:8 A3:6 -:2'),
 'gate':dict(name='Hold the Gate',bpm=92,div=3,ac=[0,3,5,6,9,11],ch='Gm Gm Eb F Gm Gm Cm D',ch2='Gm Eb Bb F Gm Cm D Gm',
   tk={45:'X..x.xX..x.x'},tk2='..o..o.o..oo',sn='g..g..o..g.g',arp=[(0,0),(1,2),(2,3),(3,4),(5,3),(6,5),(8,4),(9,2),(11,3)],solo='eh',
   horn='G4:3 D4:3 G4:2 A4:1 Bb4:3 | G4:6 Eb4:6 | F4:3 Bb4:3 D5:3 C5:3 | A4:9 -:3 | Bb4:3 A4:2 G4:1 D5:6 | C5:3 Bb4:2 A4:1 G4:6 | F#4:3 A4:3 D5:3 C5:3 | Bb4:5 A4:1 G4:6',
   air='-:6 D4:6 | G4:9 F4:3 | Eb4:6 Bb3:6 | C4:9 -:3 | -:6 Bb3:3 C4:3 | D4:9 F4:3 | Eb4:6 C4:6 | D4:11 -:1'),
 'road':dict(name='Iron Road',bpm=108,div=4,ac=[0,4,6,8,12,14],ch='Em D C D Em G Am B',ch2='Em G D Am C G B Em',
   tk={45:'X...x.x.X...x.xx'},tk2='....o.....o.o...',sn='x.ggx.ggx.gxg.xg',arp=[(0,0),(3,2),(4,3),(7,4),(8,1),(11,3),(12,5),(15,4)],solo='vs',
   horn='E4:4 B4:8 A4:2 G4:2 | B4:4 D5:4 B4:4 G4:4 | F#4:4 A4:8 G4:2 F#4:2 | E4:12 -:4 | G4:4 E5:8 D5:2 C5:2 | B4:4 D5:4 G4:8 | F#4:4 A4:4 B4:4 D#5:4 | E5:14 -:2',
   air='-:4 B3:4 E4:8 | F#4:6 G4:2 A4:8 | G4:8 E4:8 | D4:12 -:4 | -:4 G4:4 B4:8 | D5:6 B4:2 G4:8 | C5:8 A4:8 | F#4:8 B3:6 -:2'),
 'ember':dict(name='Ember Hill',bpm=84,div=4,ac=[0,6,10],ch='Am F C G Am F Dm E',ch2='Am C G Dm F C E Am',
   tk={45:'X.....x...x.....',52:'............o.oo'},tk2='..o.....o...o...',sn='........o.......',arp=[(0,0),(2,2),(4,4),(6,3),(8,5),(10,4),(12,3),(14,2)],solo='so',
   horn='A4:10 B4:2 C5:4 | G4:8 E4:8 | D4:4 G4:4 B4:8 | A4:8 F4:8 | C5:10 D5:2 C5:4 | E5:8 C5:4 G4:4 | B4:8 G#4:8 | A4:14 -:2',
   air='E4:12 D4:4 | C4:16 | E4:8 G4:8 | D4:14 -:2 | E4:12 D4:4 | A4:16 | F4:8 D4:8 | E4:14 -:2'),
 'drum':dict(name='Drums in the Valley',bpm=104,div=3,ac=[0,2,3,6,8,9],ch='Cm Cm Ab Bb Cm Eb Fm G',ch2='Cm Ab Eb Bb Fm Cm G Cm',
   tk={45:'X.xx..X.xx.x',40:'X.....X.....'},tk2='.o..oo.o..oo',sn='..g..gx.g.gg',arp=[(0,0),(2,3),(3,2),(5,4),(6,5),(8,3),(9,4),(11,2)],solo='vs',
   horn='C4:3 Eb4:3 G4:6 | Ab4:3 G4:2 F4:1 Eb4:6 | G4:3 Bb4:3 Eb5:6 | D5:5 C5:1 Bb4:6 | C5:3 Ab4:3 F4:6 | G4:3 Eb4:3 C4:6 | D4:3 G4:3 B4:3 D5:3 | C5:11 -:1',
   air='-:3 G4:3 C5:6 | Bb4:2 Ab4:1 G4:9 | Ab4:6 Eb4:6 | F4:11 -:1 | -:3 Eb4:3 G4:6 | G4:5 F4:1 Eb4:6 | F4:6 Ab4:6 | G4:11 -:1')}
def steps(s,g): return ''.join(s)[:g.n]
def build(S,T,g,o):
    """building, 16 bars: a lute by the fire, one player now and then, a hand drum for half of it, and room to breathe"""
    ch=C(S['ch2'])+C(S['ch'])
    for b,(r,t,_) in enumerate(ch):
        tones=[r+12,r+19]+[x for x in t]+[t[0]+12]; thin=b%8>=6 or b in(0,8)
        put(T['lu'],g,o+b,[(a,g.n*.3,tones[k],1 if i==0 else .8) for i,(a,k) in enumerate(S['arp']) if not(thin and i%2)],80)
        put(T['st'],g,o+b,[(0,g.n,[r+12,t[1]])],46)
        if 4<=b<8 or b>=12: beat(T['cj'],g,o+b,{36:('o.....o.........' if g.div==4 else 'o....o......'),38:('..........g.o...' if g.div==4 else '.....g..o...')},.8)
        if b%8==0: T['bd'].n(g(o+b),2,40,58)
    tune(S['air'],g,T[S['solo']],o+8,74,solo=True)
def wave(S,T,g,o):
    """a wave, 24 bars: drums and low strings, the tune once on the horns, a breather with hardly any drums, then back up"""
    A=C(S['ch']); Z=C(S['ch2']); ch=A+Z+A; n=g.n
    for b,(r,t,third) in enumerate(ch):
        q=16<=b<20; a=[1 if k in S['ac'] else .6 for k in range(n)]; d=.72 if q else 1
        mv={S['ac'][1]:third,S['ac'][-2]:7,S['ac'][-1]:12} if b%2 else {S['ac'][-1]:7}
        if q: put(T['pz'],g,o+b,[(k,1,r+12+(7 if i%2 else 0)) for i,k in enumerate(S['ac'])],84); put(T['lu'],g,o+b,[(s,n*.3,([r+12,r+19]+t+[t[0]+12])[k]) for s,k in S['arp']],78)
        else:
            put(T['cs'],g,o+b,[(k,.9,r,a[k]) for k in range(n)],106); put(T['ce'],g,o+b,[(k,.9,r+12+mv.get(k,0),a[k]) for k in range(n)],102)
            if b%8>=4 or 8<=b<16: put(T['vl'],g,o+b,[(k,.8,t[0 if k not in S['ac'] else 1],a[k]) for k in range(n)],84)
        beat(T['tk'],g,o+b,{**({k:v if not q else ''.join(c if i in(0,n//2) else '.' for i,c in enumerate(v)) for k,v in S['tk'].items()}),**({52:S['tk2'][:n]} if b%2 and not q else {})},.95*d)
        beat(T['bd'],g,o+b,{40:'X'+'.'*(n//2-1)+('x' if not q else '.')},d,2)
        if not q and b>=2: beat(T['sd'],g,o+b,{38:S['sn']},.7)
        if b in(0,8,20): beat(T['sd'],g,o+b,{49:'o'},1,3)
        if b in(4,6,20,22): put(T['ho'],g,o+b,[(0,n*.8,[t[0],t[2]])],70)
        if 8<=b<16 or b>=20: put(T['st'],g,o+b,[(0,n,t)],60)
    tune(S['horn'],g,T['ho'],o+8,98); tune(S['horn'],g,T['tb'],o+8,74,-12); tune(' | '.join(S['air'].split('|')[:4]),g,T[S['solo']],o+16,80,solo=True)
    roll(T['ti'],g,g(o+7,n/2),g(o+8),ch[7][0]+12,30,92); roll(T['ti'],g,g(o+19,0),g(o+20),ch[19][0]+12,24,90); roll(T['ti'],g,g(o+23,n/2),g(o+24),ch[23][0]+12,30,92)
# ---- the bosses, 16 bars each, every one with its own weight and step
def golem(T,g,o):  # half the speed: two stamps and a drag, low brass
    ch=C('Dm Eb Dm Bb Dm Eb Gm A Dm Eb Dm Bb Gm Eb A Dm')
    for b,(r,t,_) in enumerate(ch):
        put(T['tb'],g,o+b,[(0,5.5,[r,r+12]),(6,1.7,[r,r+12]),(8,7.4,[r,r+12])],116); put(T['cs'],g,o+b,[(k,1,r,1 if k%8 in(0,6) else .7) for k in range(16)],112); put(T['ce'],g,o+b,[(k,1,r+12+(1 if k%8==7 else 0),1 if k%8 in(0,6) else .7) for k in range(16)],108)
        beat(T['tk'],g,o+b,{45:'X.....X.X...xxxx' if b%2 else 'X.....X.X.......',40:'X.....X.X.......'}); beat(T['bd'],g,o+b,{40:'X.....x.X.......'},1.1,2); beat(T['ti'],g,o+b,{r+12:'X.....X.X.....x.'})
        if b>=8: put(T['ch'],g,o+b,[(0,15.5,t)],92)
        if b%4==0: beat(T['sd'],g,o+b,{57:'x'},1,3)
    tune('-:16 | -:16 | A4:6 Bb4:2 A4:4 F4:4 | D4:14 -:2 | A4:6 Bb4:2 D5:4 C5:4 | Bb4:8 G4:8 | G4:6 A4:2 Bb4:4 D5:4 | C#5:14 -:2 | D5:10 C5:2 A4:4 | Bb4:8 G4:8 | A4:6 G4:2 F4:4 A4:4 | D4:14 -:2 | G4:6 A4:2 Bb4:8 | G4:8 Eb4:8 | E4:8 C#4:8 | D4:14 -:2',g,T['ho'],o,102)
def colossus(T,g,o):  # bones: plucked strings and wooden bars over a fast six
    ch=C('Em Em C B Em G Am B Em Em C B Am F B Em')
    for b,(r,t,_) in enumerate(ch):
        put(T['mb'],g,o+b,[(k,1,[t[0],t[1],t[2],t[1]+12,t[2],t[1]][k%6]+12,1 if k%3==0 else .7) for k in range(12) if b%4!=3 or k%3!=1],92); put(T['pz'],g,o+b,[(0,1,r+12),(3,1,r+19),(5,1,r+12),(6,1,r+24),(9,1,r+19),(11,1,r+13 if b%2 else r+12)],108)
        beat(T['tk'],g,o+b,{45:'X..x.xX..x..' if b%2==0 else 'X..x.xX.xxxx',52:'..o...o.o..o'}); beat(T['bd'],g,o+b,{40:'X.....x.....'},1,2); beat(T['sd'],g,o+b,{37:'..xx.x..xx.x'},.8)
        if b>=4: put(T['cs'],g,o+b,[(k,.9,r,1 if k%3==0 else .6) for k in range(12)],108); put(T['ce'],g,o+b,[(k,.9,r+12,1 if k%3==0 else .6) for k in range(12)],100)
        if b>=8: put(T['tb'],g,o+b,[(0,2.6,[r,r+12]),(5,1,[r,r+12]),(6,5.4,[r,r+12])],104)
        if b in(0,8): beat(T['sd'],g,o+b,{49:'x'},1,3)
    tune('B4:3 C5:2 B4:1 G4:6 | E4:3 G4:3 B4:6 | C5:3 E5:3 D5:2 C5:1 G4:3 | F#4:9 -:3 | B4:3 C5:2 B4:1 E5:6 | D5:3 B4:3 G4:6 | A4:3 C5:3 E5:2 D5:1 C5:3 | B4:9 -:3',g,T['ho'],o+4,98); tune('E4:3 G4:2 A4:1 C5:6 | C5:6 A4:6 | B4:3 A4:3 F#4:3 D#4:3 | E4:11 -:1',g,T['ho'],o+12,100)
def troll(T,g,o):  # a heavy three that limps, tuba and shivering strings
    ch=C('Gm Gm Ab Gm Gm Cm Ab D Gm Gm Ab Gm Cm Ab D Gm')
    for b,(r,t,_) in enumerate(ch):
        put(T['tu'],g,o+b,[(0,3.5,r+12),(4,1.6,r+12),(6,1.6,r+13),(8,3.5,r+12 if b%2 else r+19)],112); put(T['cs'],g,o+b,[(0,2,r),(2,1,r),(3,1,r),(4,2,r),(6,2,r+1),(8,2,r),(10,1,r),(11,1,r)],114); put(T['ce'],g,o+b,[(0,2,r+12),(2,1,r+12),(3,1,r+12),(4,2,r+12),(6,2,r+13),(8,2,r+12),(10,1,r+12),(11,1,r+12)],108)
        beat(T['tk'],g,o+b,{45:'X...x.x.X...' if b%2==0 else 'X...x.x.Xxxx',40:'X.......x...'}); beat(T['bd'],g,o+b,{40:'X.......x...'},1.05,2); beat(T['sd'],g,o+b,{38:'....o.......',41:'..........oo'},.8)
        put(T['vt'],g,o+b,[(0,11.8,[t[0]+12,t[1]+12])],80 if b>=4 else 60)
        if b%8==0: beat(T['sd'],g,o+b,{49:'x'},1,3)
    for T_,u,v in((T['ho'],0,100),(T['tb'],-12,84)): tune('D4:4 G4:6 A4:2 | Bb4:4 A4:4 G4:4 | Ab4:6 G4:2 Eb4:4 | D4:10 -:2 | G4:4 Bb4:6 C5:2 | D5:4 C5:4 Bb4:4 | Ab4:6 C5:2 Ab4:4 | G4:10 -:2 | C5:4 Eb5:6 D5:2 | C5:4 Ab4:4 Eb4:4 | F#4:6 A4:2 D4:4 | G4:10 -:2',g,T_,o+4,v,u)
def king(T,g,o):  # the last one: voices, high horns, everything
    ch=C('Cm Ab Fm G Cm Eb Ab G Cm Bb Ab G Fm Cm G Cm')
    for b,(r,t,third) in enumerate(ch):
        a=[1 if k in(0,3,6,8,11,14) else .62 for k in range(16)]; put(T['cs'],g,o+b,[(k,.9,r,a[k]) for k in range(16)],114); put(T['ce'],g,o+b,[(k,.9,r+12+{3:third,6:7,11:12,14:7}.get(k,0),a[k]) for k in range(16)],110); put(T['vl'],g,o+b,[(k,.8,t[k%3],a[k]) for k in range(16)],92)
        put(T['ch'],g,o+b,[(0,15.6,t+[t[0]+12])],100); put(T['tb'],g,o+b,[(0,5.6,[r,r+12]),(6,1.6,[r,r+12]),(8,7.4,[r,r+12])],110)
        beat(T['tk'],g,o+b,{45:'X..x..X.X..x..x.' if b%2==0 else 'X..x..X.X.xxxxxx',40:'X.......X.......'}); beat(T['bd'],g,o+b,{40:'X.....x.X.......'},1.1,2); beat(T['ti'],g,o+b,{r+12:'X..x..x.X.....xx'}); beat(T['sd'],g,o+b,{38:'....x..g.g..x.gg'},.8)
        if b%4==0: beat(T['sd'],g,o+b,{57 if b%8 else 49:'x'},1,3)
    tune('G4:8 C5:8 | Eb5:10 D5:2 C5:4 | Ab4:6 C5:2 F5:8 | D5:8 B4:8 | C5:6 D5:2 Eb5:8 | G5:10 F5:2 Eb5:4 | C5:6 D5:2 Eb5:4 C5:4 | D5:14 -:2 | Eb5:8 C5:4 G4:4 | F5:8 D5:8 | Eb5:6 D5:2 C5:4 Ab4:4 | B4:14 -:2 | C5:6 Ab4:2 F4:8 | G4:6 C5:2 Eb5:8 | D5:8 B4:8 | C5:14 -:2',g,T['ho'],o,106)
def won(T,g,o):
    ch=C('Bb C D D')
    for b,(r,t,_) in enumerate(ch[:3]):
        l=15 if b==2 else 7.5; x=[0,8][b] if b<2 else 0; bar=o+(0 if b<2 else 1); put(T['ho'],g,bar,[(x,l,t+[t[0]+12])],108); put(T['tb'],g,bar,[(x,l,[r,r+12])],104); put(T['st'],g,bar,[(x,l,[y+12 for y in t])],96); put(T['ch'],g,bar,[(x,l,t)],90); beat(T['bd'],g,bar,{40:'.'*x+'X'},1,3); beat(T['ti'],g,bar,{r+12:'.'*x+'X'}); beat(T['tk'],g,bar,{45:'.'*x+('X..x..x.' if b<2 else 'X')})
    beat(T['sd'],g,o+1,{49:'X',57:'x'},1,4); put(T['lu'],g,o+2,[(0,5,50),(2,5,57),(4,5,62),(6,5,66),(8,12,69)],78)
def lost(T,g,o):
    put(T['tb'],g,o,[(0,7,[38,50]),(8,7,[34,46]),(16,15,[33,45])],96); beat(T['bd'],g,o,{40:'X.......X.......X'},.95,3); put(T['ho'],g,o,[(0,7,[57,65]),(8,7,[58,62]),(16,7,[57,62]),(24,10,[57,61])],78); tune('-:16 F4:4 E4:4 D4:4 C#4:4 | D4:16',g,T['so'],o,80,-12,solo=True); beat(T['tk'],g,o,{45:'x.......x.......x.....x.....x...o'},.9); put(T['cs'],g,o,[(32,16,38)],70)
JOBS={}
for k,s in SUITES.items():
    JOBS[k+'-build']=(s['name'],s['bpm'],s['div'],4,16,lambda T,g,o,s=s:build(s,T,g,o),-22.5); JOBS[k+'-wave']=(s['name'],s['bpm'],s['div'],4,24,lambda T,g,o,s=s:wave(s,T,g,o),-18)
JOBS.update({'golem':('The Stone Golem',88,4,4,16,golem,-16.5),'colossus':('Bone Colossus',132,3,4,16,colossus,-16.5),'troll':('Rime Troll',92,4,3,16,troll,-16.5),'king':('The Winter King',100,4,4,16,king,-16),'won':('Victory',88,4,4,0,won,-17),'lost':('The Gate Falls',72,4,4,0,lost,-19)})
def seam(x,D):
    """players are never twice exactly alike, so the last moment of the loop fades into the one just before its start"""
    a=int(round(.25*SR)); n=int(round(D*SR)); f=int(.08*SR); e=int(.012*SR); r=np.sin(np.linspace(0,np.pi/2,f))
    x[:,a+n-e-f:a+n-e]=x[:,a+n-e-f:a+n-e]*r[::-1]+x[:,a-e-f:a-e]*r; x[:,a+n-e:]=x[:,a-e:a-e+x.shape[1]-(a+n-e)]; return x
def make(k):
    nm,bpm,div,bpb,bars,f,lu=JOBS[k]; g=Gr(bpm,div,bpb); T=band(sum(map(ord,k))%97)
    if bars:
        D=bars*g.bar; f(T,g,0); f(T,g,bars); x=mix(T,2*D+.6+1); i=int(round((D+.3-.25)*SR)); n=int(round((D+.5)*SR)); x=seam(master(x,lu)[:,i:i+n].copy(),D)  # the second time round, with the first one's echo in it
    else: f(T,g,0); D=(11 if k=='won' else 12); x=master(mix(T,D)*auto([(0,0),(D-3,0),(D-.05,-50)],int(D*SR)),lu)
    x*=min(1,.89/np.abs(x).max()); wr(f'set/{k}.wav',x); subprocess.run(['ffmpeg','-y','-v','error','-i',f'set/{k}.wav','-c:a','libmp3lame','-b:a','96k',f'set/{k}.mp3'],check=True)
    json.dump(dict(n=nm,bar=round(g.bar,6),bars=bars,len=round(D,6)),open(f'set/{k}.json','w')); print(k,nm,round(D,1),'s',lufs(x),flush=True)
if __name__=='__main__':
    for k in sys.argv[1:] or JOBS: make(k)
