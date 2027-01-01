import sys; from eng import *
K,SS,SN,CLAP,SE,FT,HC,FE,HP,TM,HO,TE,HS,C1,RT,RB,TAMB,C2,COW=36,37,38,39,40,41,42,43,44,45,46,47,48,49,51,53,54,57,56
p5=lambda r:[r,r+7,r+12]
class G:  # a grid of sixteenths; swing delays the off sixteenths, shuf the off eighths
    def __init__(s,bpm,swing=0,shuf=0,start=.25): s.b=60/bpm;s.sw=swing;s.sh=shuf;s.o=start
    def __call__(s,bar,x=0):
        i=int(np.floor(x)); w=x-i; e=s.b/4; t=s.o+bar*s.b*4+(i+w)*e
        if i%2 and not w: t+=s.sw*e
        if i%4==2 and not w: t+=s.sh*e
        return t
def beat(T,g,bar,pat,vel=None):
    """pat: {note:'x...'} X loud, x normal, o soft, g ghost"""
    L={'X':120,'x':104,'o':84,'g':60}; soft={HC:.8,HO:.74,HS:.74,RT:.95} if T.sf==BLO else {}
    for k,s in pat.items():
        for i,c in enumerate(s):
            if c in L: T.n(g(bar,i),.35 if k not in(C1,C2) else 3,k,L[c]*(vel or 1)*soft.get(k,1))
def phrase(T,g,bar,notes,v=96,up=0,strum=.007):
    """notes: (sixteenth, length in sixteenths, note or chord, [vel])"""
    for q in notes:
        a,l,k=q[:3]; w=q[3] if len(q)>3 else 1; k=k if isinstance(k,(list,tuple)) else [k]; t=g(bar,a); j=T.r.gauss(0,.005)
        for i,z in enumerate(k): T.n(t+i*strum,l*g.b/4-i*strum,z+up,v*w,same=j)
def sing(T,g,bar,notes,v=100,vib=.25,rate=5.6):
    """a lead line: (sixteenth, length, note, [bend from, in semitones, seconds to arrive])"""
    for q in notes:
        a,l,k=q[:3]; t=g(bar,a)+T.r.gauss(0,.006); d=l*g.b/4; fr=q[3] if len(q)>3 else 0; ta=q[4] if len(q)>4 else .12
        T.bend(t-.004,fr); T.n(t,d*.97,k,v,same=0)
        if fr:
            for z in np.linspace(0,1,14): T.bend(t+.03+z*ta,fr*(1-(3*z*z-2*z**3)))
        if d>.38:
            s0=t+max(.2,ta+.08)
            for z in np.arange(s0,t+d-.02,.012): T.bend(z,vib*min(1,(z-s0)/.25)*np.sin(2*np.pi*rate*(z-s0)))
        T.bend(t+d*.98,0)
def delay(m,t,fb=.35,n=5,dark=2600):
    y=np.zeros_like(m); x=m
    for i in range(1,n): k=int(t*SR*i); x=lp(x,dark,1); y[...,k:]+=x[...,:-k]*fb**i
    return y
def trem(x,rate,depth): t=np.arange(x.shape[-1])/SR; return np.stack([x[0]*(1+depth*np.sin(2*np.pi*rate*t)),x[1]*(1-depth*np.sin(2*np.pi*rate*t))])
ms=lambda x:x.mean(0)

def rock():
    g=G(108,swing=.06); N=int(SR*(g(21)+1.5)); S=N/SR
    D=Trk(ZEP,jit=.005,seed=4); B=Trk(MS,34,seed=5); L=Trk(MS,27,seed=6); R=Trk(FL,27,seed=7); C=Trk(MS,27,seed=8); H=Trk(MS,18,bank=0,seed=9,jit=.003); Z=Trk(MS,27,seed=10,jit=0)
    # building, 0-3: drums and bass keep time, a clean guitar answers now and then
    for b in range(4):
        beat(D,g,b,{K:'x.....o.x.......' if b%2==0 else 'x.....o...x.....',SS:'....o.......o...',HC:'o.g.o.g.o.g.o.g.'},.85)
        phrase(B,g,b,[(0,5,33),(6,1.6,33),(8,4,31 if b%2 else 36),(12,3,33 if b%2 else 38)],84)
    phrase(C,g,0,[(4,3,[57,64,69]),(10,1.5,67),(12,4,69)],78); phrase(C,g,2,[(4,3,[57,62,66]),(10,1.5,64),(12,1.6,62),(14,4,60)],76)
    beat(D,g,3,{SN:'.............xxX',TM:'............x...'},.9)
    # a wave, 4-11: the riff. Holes in it on purpose, the drums speak there
    r1=[(0,2.6,p5(45)),(3,.9,45,.8),(4,.9,48,.9),(5,2.4,p5(50)),(8,.8,45,.75),(10,1.7,p5(43)),(12,3.2,p5(45))]
    r2=[(0,2.6,p5(45)),(3,.9,45,.8),(4,.9,48,.9),(5,2.4,p5(50)),(8,1.7,p5(48)),(10,1.7,p5(50)),(12,1.4,p5(43)),(14,1.8,[44,56],.85)]
    r3=[(0,5.5,p5(50)),(6,1.6,p5(50),.8),(8,3.4,p5(48)),(12,3.4,p5(43))]; r4=[(0,9,p5(45)),(10,.9,45),(11,.9,43),(12,.9,40),(13,.9,43),(14,1.8,45)]
    bs=lambda r,lo=12:[(q[0],q[1],(q[2][0] if isinstance(q[2],list) else q[2])-lo) for q in r]
    for i,b in enumerate(range(4,12)):
        r=[r1,r2,r1,r2,r3,r4,r1,r2][i]; phrase(L,g,b,r,104); phrase(R,g,b,r,100); phrase(B,g,b,bs(r),100)
        beat(D,g,b,{K:'x..x......xx....' if i%2==0 else 'x..x....x.x...x.',SN:'....X..g.g..X..g',HO if i>3 else HC:'x.o.x.o.x.o.x.o.'})
        if i in(0,4): beat(D,g,b,{C1:'x'})
        if i>=4: phrase(H,g,b,[(0,15.5,[57,62,67] if i==4 else [57,64,69])],70,strum=0)
    beat(D,g,11,{TM:'........xx......',SN:'.............x..',FT:'..........xxx.xX'},1.0)
    # the boss, 12-18: half the speed, lower, and a lead guitar that sings over it
    h1=[(0,6,p5(40)),(7,.8,40,.8),(8,1.8,p5(43)),(10,1.8,p5(45)),(12,3.6,p5(46))]; h2=[(0,6,p5(45)),(7,.8,45,.8),(8,3.6,p5(43)),(12,3.6,p5(38))]
    for i,b in enumerate(range(12,18)):
        r=h1 if i%2==0 else h2; phrase(L,g,b,r,112); phrase(R,g,b,r,108); phrase(B,g,b,bs(r),108)
        beat(D,g,b,{K:'X.....xx..x.....',SN:'........X.......',HS:'x...x...x...x...',FT:'..............xx' if i%2 else ''},1.05)
        if i%2==0: beat(D,g,b,{C1 if i%4 else C2:'X'})
        phrase(H,g,b,[(0,15.5,[52,59,64] if i%2==0 else [57,60,64])],80,strum=0)
    sing(Z,g,12,[(4,7,71,-2,.2),(12,1.6,69),(14,1.8,67)]); sing(Z,g,13,[(0,3,69,-2),(4,1.6,67),(6,7,64),(14,1.8,62)])
    sing(Z,g,14,[(0,2,64),(2,2,67),(4,7.5,71,-3,.3),(14,1.8,74)]); sing(Z,g,15,[(0,5,76,-2,.18),(6,1.7,74),(8,1.7,71),(10,5,69,-1)])
    sing(Z,g,16,[(0,1.4,76),(1.5,1.4,74),(3,1.4,71),(4.5,1.4,74),(6,1.4,71),(7.5,1.4,69),(9,2.8,71,-2,.2),(12,3.6,70)]); sing(Z,g,17,[(0,2.8,74,-2),(3,2.8,71),(6,1.8,69),(8,7.5,64)])
    # won: one big chord, then the quiet groove comes back
    for T in(L,R): phrase(T,g,18,[(0,15,[45,52,57,61,64])],112,strum=.014)
    phrase(B,g,18,[(0,14,33)],105); beat(D,g,18,{K:'X',C1:'X',C2:'x'}); phrase(H,g,18,[(0,14,[57,61,64])],80,strum=0)
    for b in(19,20): beat(D,g,b,{K:'x.....o.x.......',SS:'....o.......o...',HC:'o.g.o.g.o.g.o.g.'},.8); phrase(B,g,b,[(0,5,33),(6,1.6,33),(8,4,36),(12,3,38)],80)
    phrase(C,g,19,[(4,3,[57,64,69]),(10,1.5,67),(12,6,69)],74)
    d=norm(D.render(S)); bb=B.render(S); ba=norm(.75*norm(lp(ms(bb),900))+.4*amp(bb,3,0,1,2600)); ir=room(1.1); big=room(2.2,3200)
    gl=pan(amp(L.render(S),9),-.85); gr=pan(amp(R.render(S),7,2,4,4600),.85); cl=pan(norm(peak(hp(ms(C.render(S)),150),2500,2)),.3); org=norm(trem(np.tanh(norm(H.render(S))*3),5.9,.18)); z=amp(Z.render(S),14,1.5,5,4300)
    dr=d+.35*verb(comp(d,-24,6),ir)
    x=1.25*dr+.85*np.stack([ba,ba])+.62*(gl+gr)+.10*verb(gl+gr,ir)+.5*cl+.2*verb(cl,big)+.2*lp(org,3500)+.68*pan(z,.08)+.25*verb(pan(delay(z,.34),-.2)+pan(z,0)*.6,big)
    return x*auto([(0,-1),(g(4)-.1,-1),(g(4),0),(g(18),0),(g(19),-1),(S-2,-1),(S-.05,-50)],N),[0,g(4),g(12),g(18)]

def porch():
    g=G(92,shuf=.62,swing=0); N=int(SR*(g(18)+2)); S=N/SR
    D=Trk(BUS,seed=3,jit=.006); Z2=Trk(ZEP,seed=33,jit=.006); A=Trk(MS,25,seed=5,jit=.006); B=Trk(MS,32,seed=6); H=Trk(MS,22,seed=7,jit=0); Q=Trk(FL,27,seed=8,jit=0); E=Trk(MS,27,seed=9)
    P={'E':[40,52,55,59,64],'A':[45,52,57,60,64],'G':[43,50,55,59,62],'B':[47,54,57,63,66]}
    def pick(b,c,v=86,lick=None):
        r=P[c]; phrase(A,g,b,[(0,4,r[0]),(4,4,r[1],.72),(8,4,r[0],.92),(12,4,r[1],.72)],v)
        phrase(A,g,b,lick or [(2,3,r[3],.8),(4,2,r[4],.7),(6,3,r[2],.75),(10,2,r[3],.85),(14,2,r[2],.7)],v)
    lk=[(2,2,62,.9),(4,2,64,1),(6,2,67,.95),(8,2,64,.9),(10,2,62,.8),(12,1.9,59,.8),(14,2,55,.85)]
    for b,c,l in [(0,'E',None),(1,'E',lk),(2,'A',None),(3,'E',lk)]: pick(b,c,84,l)
    beat(D,g,2,{52:'o.......o.......'},.8); beat(D,g,3,{52:'o.......o.......',39:'............o...'},.8)
    ch='EEAEAABE'  # a wave: stomp, claps, string bass and a harmonica
    for i,b in enumerate(range(4,12)):
        c=ch[i]; pick(b,c,92); r=P[c][0]-12; phrase(B,g,b,[(0,3.6,r),(4,3.4,r+7 if c!='B' else r+5),(8,3.6,r+12 if r<30 else r),(12,2,r+10 if r<33 else r-2),(14,2,r+11 if r<33 else r-1)],98)
        beat(D,g,b,{52:'X.......X.....o.',39:'....x.......x...',44:'o.o.o.o.o.o.o.o.',36:'x.......x.......'})
    sing(H,g,4,[(2,2,67),(4,6,71,-1,.15),(12,2,69),(14,2,67)],88,.18,5); sing(H,g,5,[(0,9,64)],84,.2,5)
    sing(H,g,6,[(2,2,69),(4,5,72,-1,.12),(10,2,69),(12,4,67)],88,.18,5); sing(H,g,7,[(0,3,64),(4,7,59)],82,.2,5)
    sing(H,g,8,[(2,2,69),(4,2,72),(6,8,76,-1,.2)],92,.2,5); sing(H,g,10,[(0,3,74,-1),(4,3,71),(8,3,69),(12,3,66)],90,.18,5); sing(H,g,11,[(0,8,64,-1)],86,.2,5)
    beat(Z2,g,11,{SN:'........o.x.....',FT:'............x.X.',K:'............x.x.'})
    for i,b in enumerate(range(12,16)):  # the boss: full kit, electric slide guitar through a hot little amplifier
        c='EEGA'[i]; r=P[c][0]; phrase(E,g,b,[(0,1.8,p5(r)),(2,1.6,p5(r)),(6,1.7,p5(r)),(8,1.8,p5(r)),(10,1.8,r+10),(12,1.8,r+12),(14,1.8,r+10)],104); phrase(B,g,b,[(0,3.5,r-12),(4,3.5,r-12),(8,3.5,r-12),(12,1.8,r),(14,1.8,r-2)],108)
        beat(Z2,g,b,{K:'X.....x.X.....x.',SN:'....X.......X...',HS:'x...x...x...x...',C1:'X' if i%2==0 else ''}); beat(D,g,b,{52:'X...X...X...X...',39:'....x.......x...'})
    sing(Q,g,12,[(2,6,76,-5,.25),(8,2,74),(10,5,71,2,.2)],104,.35,5.2); sing(Q,g,13,[(2,2,67),(4,8,71,-4,.35)],104,.35,5.2); sing(Q,g,14,[(0,4,74,-3,.2),(4,2,71),(6,8,79,-5,.3)],106,.4,5.2); sing(Q,g,15,[(0,4,76,2,.15),(4,4,72,2,.2),(8,7.5,69,3,.3)],104,.35,5.2)
    phrase(A,g,16,[(0,16,[40,52,56,59,64])],98,strum=.03); beat(Z2,g,16,{K:'X',C2:'o'}); phrase(B,g,16,[(0,14,28)],100); pick(17,'E',78,lk); phrase(E,g,16,[(0,8,p5(40))],90)
    ir=room(.8,5000); big=room(1.8,3000); a=norm(peak(hp(A.render(S),75),3500,2)); d=norm(D.render(S)); z=norm(Z2.render(S)); b=norm(lp(ms(B.render(S)),1600)); h=norm(peak(hp(ms(H.render(S)),250),1800,2)); h=np.tanh(h*2.2)/2.2; q=amp(Q.render(S),9,1,5,4200); e=amp(E.render(S),5,2,3,4500)
    x=.95*a+.18*verb(a,ir)+.8*d+.4*verb(d,ir)+1.1*z+.3*verb(z,ir)+.8*np.stack([b,b])+.6*pan(h,.25)+.28*verb(pan(h,.1),big)+.68*pan(q,.15)+.2*verb(pan(q,-.1),big)+.6*pan(e,-.5)
    return x*auto([(0,2),(g(4)-.1,2),(g(4),0),(S-2.5,0),(S-.05,-50)],N),[0,g(4),g(12),g(16)]

def jam():
    g=G(96,swing=.2); N=int(SR*(g(20)+1)); S=N/SR
    D=Trk(BLO,seed=3,jit=.005,vj=7); B=Trk(MS,33,seed=5,jit=.006); E=Trk(MS,4,seed=6); O=Trk(MS,16,seed=7); W=Trk(MS,28,seed=8); T=Trk(BUS,seed=9); Fz=Trk(MS,27,seed=11)
    Dm=[53,57,60,64]; G7=[53,57,59,64]; F=[52,57,60,65]; A7=[55,58,61,65]
    bl=[(0,2.7,38),(3,.8,38,.7),(6,1.4,41),(7.5,.01,41,.01),(8,1.4,43),(10,1.7,45),(13,.9,48,.8),(14,1.6,45)]; bl2=[(0,2.7,43),(3,.8,43,.7),(6,1.6,41),(8,2.8,38),(11,.8,36,.8),(12,1.5,33),(14,1.7,36)]
    bl3=[(0,2.7,33),(3,.8,33),(6,1.6,37),(8,2.8,40),(11,.8,43),(12,1.5,45),(14,1.7,43)]
    def drums(b,k=1.,ride=False,fill=False):
        beat(D,g,b,{K:'x..o..x....x....' if b%2 else 'x..o......xo....',SN:'....x..g.g..x..g' if not fill else '....x..g.gx.xxox',RT if ride else HC:'x.o.x.oox.o.x.o.' if not ride else 'x...o.x.x...o.x.',HO:'..............o.' if b%4==3 else ''},k)
    for b in range(0,4):  # building: electric piano, bass, a dry hat and sidestick
        beat(D,g,b,{K:'o.........o.....',SS:'....o.......o...',HC:'o.g.o.g.o.g.o.g.'},.9); phrase(B,g,b,[(0,6,38),(10,1.6,36),(14,1.7,33)] if b%2==0 else [(0,6,43),(8,5,41)],84)
        phrase(E,g,b,[(0,9,Dm if b%2==0 else G7,1),(11,4,[x+(0 if b%2 else 2) for x in (Dm if b%2==0 else G7)][1:],.6)],70,strum=.01)
    for i,b in enumerate(range(4,12)):  # a wave: the pocket. Nobody solos
        drums(b,1,i>3,i==7); phrase(B,g,b,[q for q in (bl3 if i==7 else bl if i%2==0 else bl2) if q[1]>.1],100); c=Dm if i%2==0 else (F if i==5 else A7 if i==7 else G7)
        phrase(E,g,b,[(0,2.5,c),(6,1.2,c,.8),(11,4,c,.85)],80,strum=.008)
        if i!=7: phrase(W,g,b,[(2,.5,[62,65,69],.5),(4,.7,[62,65,69]),(7,.5,[62,65,69],.55),(10,.6,[62,65,69],.8),(12,.7,[60,64,69]),(15,.5,[60,64,69],.5)],92,strum=.005)
        beat(T,g,b,{41:'x.....x.........',45:'..o.....o.o.x...',42:'o.g.o.g.o.g.o.g.'},.75)
        if i>3: phrase(O,g,b,[(0,15.8,[61,65,67] if i==7 else [62,65,69] if i%2==0 else [62,65,71])],74,strum=0)
    for i,b in enumerate(range(12,18)):  # the boss: the bass turns to fuzz, the organ growls
        r=[(0,1.7,38),(2,.8,38),(3,1.7,41),(6,1.7,38),(8,1.7,44),(10,1.7,43),(12,1.7,41),(14,1.7,36)] if i%2==0 else [(0,1.7,38),(2,.8,38),(3,1.7,41),(6,3,38),(10,1,36),(11,1,38),(12,3.6,34 if i%4==1 else 33)]
        phrase(Fz,g,b,r,112,12); phrase(B,g,b,r,112); beat(D,g,b,{K:'X.x...x...x.x...' if i%2==0 else 'X.x...x...x..x..',SN:'....X..g.g..X.g.' if i!=5 else '....X...xxXxXxXX',HS:'x...x...x...x...',C1:'X' if i%2==0 else ''},1.05)
        phrase(O,g,b,[(0,5.5,[62,65,69,74]),(8,1.6,[62,65,68,74]),(10,5.5,[60,64,67,72])] if i%2==0 else [(0,7,[62,65,69,74]),(12,3.8,[58,62,65,70] if i%4==1 else [57,61,67,69])],100,strum=.0); beat(T,g,b,{41:'x.x...x...x.x...',45:'....x..o.o..x.o.'},.9)
    for b in range(18,20): beat(D,g,b,{K:'X.........o.....' if b==18 else 'o.........o.....',C1:'o' if b==18 else '',SS:'....o.......o...',HC:'..g.o.g.o.g.o.g.'},.9); phrase(B,g,b,[(0,6,38),(10,1.6,36),(14,1.7,33)] if b==18 else [(0,12,38)],84); phrase(E,g,b,[(0,14,Dm if b==18 else [53,57,60,64,67])],74,strum=.012)
    ir=room(.7,5000); big=room(1.6,3200); d=norm(D.render(S)); b=norm(peak(lp(ms(B.render(S)),1800),90,2)); e=trem(norm(E.render(S)),4.4,.28); e=np.tanh(e*2)/2; o=norm(trem(np.tanh(norm(O.render(S))*4),6.3,.22)); w=ms(W.render(S)); f=amp(Fz.render(S),16,0,4,3200); t=norm(T.render(S))
    # the wah follows every stroke of the rhythm guitar
    w=norm(peak(hp(w,350),1300,9,2.2)); x=1.15*(d+.3*verb(d,ir))+1.0*np.stack([b,b])+.82*e+.18*verb(e,big)+.38*lp(o,4200)+.08*verb(o,big)+.3*pan(w,.55)+.08*verb(pan(w,.5),ir)+.5*pan(f,0)+.3*t
    return x*auto([(0,1),(g(4)-.1,1),(g(4),0),(S-2,0),(S-.05,-50)],N),[0,g(4),g(12),g(18)]

def war():
    g=G(100); N=int(SR*(g(19)+2.5)); S=N/SR
    Tk=Trk(MS,116,seed=2); BD=Trk(MS,116,8,seed=3); Ti=Trk(MS,47,seed=4); Cs=Trk(MS,48,50,seed=5); Ce=Trk(MS,42,0,seed=6,jit=.008); Vl=Trk(MS,48,30,seed=7); Ho=Trk(MS,60,seed=8,jit=.01); Tb=Trk(MS,57,seed=9,jit=.01); Lu=Trk(MS,24,seed=10,jit=.006); So=Trk(MS,42,17,seed=11,jit=0); Ch=Trk(MS,52,seed=12); Sd=Trk(ZEP,seed=13); St=Trk(MS,49,seed=14); Cj=Trk(BUS,seed=15)
    # building: a lute and one cello by the fire, a hand drum
    lut=[[(0,3,50),(2,3,57),(4,3,62),(6,2,64),(8,3,65),(11,2,64),(12,3,62),(14,2,57)],[(0,3,48),(2,3,55),(4,3,60),(6,2,62),(8,3,64),(12,3,60),(14,2,55)],[(0,3,46),(2,3,53),(4,3,58),(6,2,62),(8,3,65),(11,2,67),(12,3,65),(14,2,62)],[(0,3,45),(2,3,52),(4,3,57),(6,2,61),(8,5,64),(14,2,57)]]
    for b in range(4): phrase(Lu,g,b,lut[b],82); beat(Cj,g,b,{36:'o.....o.........',38:'..........g.o...'},.8)
    sing(So,g,1,[(8,8,57)],70,.12,5); sing(So,g,2,[(0,6,58),(6,2,60),(8,8,62)],76,.14,5); sing(So,g,3,[(0,8,61),(8,7.5,57)],78,.14,5)
    for z in np.arange(g(3,8),g(4)-.02,.045): Ti.n(z,.3,45,30+70*(z-g(3,8))/(g(4)-g(3,8)))
    ro=[38,38,34,36,38,38,31,33]; tr=[[62,65,69],[62,65,69],[58,62,65],[60,64,67],[62,65,69],[62,65,69],[58,62,67],[57,61,64]]
    for i,b in enumerate(range(4,12)):  # a wave: 3+3+2 in the low strings, big drums, horns with the tune the second time
        r=ro[i]; a=[1 if k in(0,3,6,8,11,14) else .62 for k in range(16)]; up=lambda k:{3:3 if r in(38,31) else 4,11:7,14:12}.get(k,0)
        phrase(Cs,g,b,[(k,.9,r,a[k]) for k in range(16)],108); phrase(Ce,g,b,[(k,.9,r+12+up(k),a[k]) for k in range(16)],104); phrase(Vl,g,b,[(k,.8,tr[i][0]+(0 if a[k]<1 else 12 if 0 else 0),a[k]*.9) for k in range(0,16)],88)
        beat(Tk,g,b,{45:'X..x..x.X..x..x.',52:'..o..o.o..o.o.oo' if i%2 else ''},.95); beat(BD,g,b,{40:'X.......x.......'}); beat(Sd,g,b,{SN:'....g.g.o...g.gg'},.7)
        phrase(St,g,b,[(0,16,[x for x in tr[i]])],60,strum=0)
    for T,o,v in((Ho,0,98),(Tb,-12,76)):
        phrase(T,g,8,[(0,5.6,62),(6,1.8,64),(8,5.8,65),(14,1.9,67)],v,o,0); phrase(T,g,9,[(0,7.5,69),(8,3.8,65),(12,3.8,62)],v,o,0); phrase(T,g,10,[(0,5.6,70),(6,1.8,69),(8,5.8,67),(14,1.9,65)],v,o,0); phrase(T,g,11,[(0,8,64),(8,7,61)],v,o,0)
    phrase(Ho,g,4,[(0,12,[50,57])],70,0,0); phrase(Ho,g,6,[(0,14,[50,58])],74,0,0)
    for z in np.arange(g(11,8),g(12)-.02,.045): Ti.n(z,.3,45,40+80*(z-g(11,8))/(g(12)-g(11,8)))
    for i,b in enumerate(range(12,17)):  # the boss: half the speed, trombones at the bottom of their range, men's voices
        r=[38,39,38,34,33][i]; c={38:[50,57,62],39:[51,58,63],34:[46,53,58,62],33:[45,52,57,61]}[r]
        phrase(Tb,g,b,[(0,5.5,[r,r+12]),(6,1.7,[r,r+12]),(8,7.5,[r,r+12])],118,0,0); phrase(Ho,g,b,[(0,5.5,c),(8,7.5,c)],104,0,0); phrase(Ch,g,b,[(0,15.5,[x for x in c])],96,0,0); phrase(Cs,g,b,[(k,1,r) for k in range(0,16)],116); phrase(Ce,g,b,[(k,1,r+12+(1 if k%8==7 else 0)) for k in range(16)],112)
        beat(Tk,g,b,{45:'X.....X.X...xxxx',40:'X.....X.X.......'},1.05); beat(BD,g,b,{40:'X.....x.X.......'},1.1); beat(Ti,g,b,{r+12 if r>35 else r+12:'X.....X.X.....x.'}); beat(Sd,g,b,{C2:'x'} if i%2==0 else {})
    # won: a major chord, and back to the fire
    phrase(Ho,g,17,[(0,14,[50,57,62,66])],96,0,0); phrase(Tb,g,17,[(0,14,[38,50])],92,0,0); phrase(St,g,17,[(0,18,[62,66,69])],84,0,0); beat(BD,g,17,{40:'X'}); beat(Ti,g,17,{38:'X'}); beat(Sd,g,17,{C1:'x'}); phrase(Lu,g,18,[(0,3,50),(2,3,57),(4,3,62),(6,3,66),(8,10,69)],84)
    hall=room(2.6,3800,.022); near=room(1.2,5000); R=lambda T:norm(T.render(S))
    dr=1.1*peak(R(Tk),3000,5,.6)+.9*R(BD)+.55*R(Ti)+.42*R(Sd); low=peak(.72*R(Cs)+.7*R(Ce)+.42*R(Vl),3200,7,.6); br=.66*R(Ho)+.62*peak(R(Tb),1500,3); pad=.3*R(St)+.42*R(Ch); fire=.75*R(Lu)+.4*R(So)+.5*R(Cj)
    x=dr+.26*verb(dr,hall)+low+.2*verb(low,hall)+br+.35*verb(br,hall)+pad+.3*verb(pad,hall)+fire+.22*verb(fire,near)
    return x*auto([(0,3),(g(4)-.1,1),(g(4),0),(g(18),0),(g(18)+.2,3),(S-2,2),(S-.05,-50)],N),[0,g(4),g(12),g(17)]

if __name__=='__main__':
    n=sys.argv[1]; x,m=globals()[n](); x=master(x)*.9; wr(f'out/{n}.wav',x); wr(f'out/{n}.mp3',x)
    s=m+[x.shape[1]/SR]; print(n,'secs',round(s[-1],1),'marks',[round(a,1) for a in m],'LUFS,LRA,peak',lufs(x),'parts rms dB',[round(float(20*np.log10(x[:,int(a*SR):int(b*SR)].std())),1) for a,b in zip(s,s[1:])])
