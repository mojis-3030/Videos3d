# Original sound of the marathon video: every effect and the music are synthesised here (no recordings, nothing borrowed)
import numpy as np, wave, os
D=os.path.dirname(os.path.abspath(__file__)); sr=48000; L=110.26; N=int(L*sr); r=np.random.default_rng(7); out=np.zeros((N,2))
def put(x,t,g=1,pan=0):
    i=int(t*sr)
    if i<0 or i>=N: return
    x=x[:N-i]; out[i:i+len(x),0]+=x*g*(1-max(0,pan)); out[i:i+len(x),1]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def band(x,lo,hi):
    n=len(x); F=np.fft.rfft(x); f=np.fft.rfftfreq(n,1/sr); F*=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)); return np.fft.irfft(F,n)
def noise(d,lo,hi): x=band(r.normal(size=int(d*sr)),lo,hi); return x/abs(x).max()
def step(): t=T(.12); return noise(.12,200,1800)*np.exp(-t*55)+.8*np.sin(2*np.pi*110*t*np.exp(-t*4))*np.exp(-t*45)
def pop(f=420): t=T(.16); return np.sin(2*np.pi*(f*t+f*3.3*t*t))*np.exp(-t*28)
def whoosh(d,lo=300,hi=3500): t=T(d); return noise(d,lo,hi)*np.sin(np.pi*t/d)**2
def click(): t=T(.05); return noise(.05,1500,9000)*np.exp(-t*160)
def thud(): t=T(.5); return np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t*9)+.3*noise(.5,60,500)*np.exp(-t*22)
def boom(): t=T(1.8); return np.sin(2*np.pi*(62*t-9*t*t))*np.exp(-t*2.6)+.5*noise(1.8,40,300)*np.exp(-t*5)
def mar(f,d=.7): t=T(d); return np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*22)
def bell(f,d=1.6): t=T(d); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in ((1,1,3),(2.76,.5,5),(5.4,.25,9)))
def pizz(f): t=T(.5); return sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(7+3*k)) for k in range(1,6))
def pad(fs,d): t=T(d); e=np.minimum(1,np.minimum(t/.7,(d-t)/.7)); return e*sum(np.sin(2*np.pi*f*t+.6*np.sin(2*np.pi*.23*t+i))+.35*np.sin(2*np.pi*f*2.003*t) for i,f in enumerate(fs))/len(fs)
def paper(d=.22): t=T(d); return noise(d,1800,9000)*np.exp(-t*14)*(.6+.4*np.sin(2*np.pi*34*t))
def coin(): f=2500+r.random()*1700; t=T(.35); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.51*t))*np.exp(-t*16)
def glass():
    t=T(.9); x=.7*noise(.9,3000,14000)*np.exp(-t*12)
    for _ in range(9): f=2600+r.random()*5200; o=r.random()*.25; x+=.22*np.where(t>o,np.sin(2*np.pi*f*t)*np.exp(-np.maximum(t-o,0)*18),0)
    return x
def buzz(d): t=T(d); return np.sin(2*np.pi*120*t)*np.sign(np.sin(2*np.pi*60*t))
def swell(d,lo,hi): t=T(d); return noise(d,lo,hi)*(t/d)**2.2
def amb(a,b,lo,hi,g,trem=0):
    d=b-a; x=noise(d,lo,hi); t=T(d); e=np.minimum(1,np.minimum(t/.3,(d-t)/.3)); put(x*e*(1+trem*np.sin(2*np.pi*1.7*t))/(1+trem),a,g)
def clock(a,b,q0,q1,g=.2):
    q=a; k=0
    while q<b: put(click()*(1 if k%2 else .7),q,g,(-1)**k*.2); q+=q0+(q1-q0)*(q-a)/(b-a); k+=1
def sign(q,g=.3): put(whoosh(.22),q-.1,g*.7); put(pop(380),q+.02,g); put(mar(784,.4),q+.05,g*.3)
nt=lambda n:440*2**((n-69)/12)

def crowd(d,g=1): t=T(d); x=noise(d,350,2600); m=.7+.3*band(r.normal(size=len(t)),.5,6)/.02; return x*np.clip(m,.3,1.3)*np.minimum(1,np.minimum(t/.35,(d-t)/.5))*g
def motor(d,f=26): t=T(d); return (np.sign(np.sin(2*np.pi*f*t))*.4+noise(d,60,500)*.6)*(.6+.4*np.sin(2*np.pi*f/2*t))*np.minimum(1,np.minimum(t/.15,(d-t)/.2))
def horn(): t=T(.42); return sum(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t) for f in (311,392))*np.minimum(1,np.minimum(t/.02,(.42-t)/.08))*.4
def bark(f=300): t=T(.16); return (np.sin(2*np.pi*(f*t+500*t*t))+.7*noise(.16,300,2200))*np.exp(-t*20)*np.minimum(1,t/.01)
def gun(): t=T(.6); return noise(.6,150,7000)*np.exp(-t*16)+np.sin(2*np.pi*70*t)*np.exp(-t*12)
def snip(): t=T(.16); return noise(.16,3000,11000)*(np.exp(-t*60)+.8*np.where(t>.07,np.exp(-np.maximum(t-.07,0)*70),0))
def snore(): t=T(1.0); return noise(1.0,90,420)*np.sin(np.pi*t)**2*(.6+.4*np.sign(np.sin(2*np.pi*28*t)))
def hoof(q0,q1,g=.2):
    q=q0;k=0
    while q<q1: put(pop(180+60*(k%2)),q,g); q+=.13 if k%2 else .2; k+=1
def run(a,b,g=.2,dt=.285):
    for k,q in enumerate(np.arange(a,b,dt)): put(step(),q,g,(-1)**k*.25)
def tape(q): put(noise(.2,1500,8000)*np.exp(-T(.2)*18),q,.3); put(whoosh(.4),q-.05,.25)
def fan(q,g=.14,n=(60,64,67,72)):
    for i,m in enumerate(n): put(mar(nt(m),.6),q+i*.085,g)
for a in ((0,8.4,150,1800,.04,.4),(12.9,26.5,150,1800,.05,.4),(26.6,29.6,120,900,.10,.6),(29.6,32.4,60,400,.05),(32.5,47.6,150,1500,.04,.4),(47.6,55.4,1500,5000,.02,.6),(55.4,65.3,150,1500,.04,.4),(74.7,85.6,80,500,.05),(98.8,105.9,150,1500,.04,.4)): amb(*a)
# hook
run(0.02,1.6,.24); tape(1.32); put(crowd(2.6),1.3,.16); fan(1.42,.13); put(whoosh(.8),2.4,.22); put(motor(1.7),2.9,.16); put(horn(),3.55,.13); put(noise(.5,200,3000)*np.exp(-T(.5)*7),4.2,.32); put(thud(),4.22,.4); put(mar(311),5.2,.16); put(mar(294),5.36,.16)
run(6.0,7.0,.18,.2); put(noise(.4,900,4200)*np.exp(-T(.4)*7),6.95,.26); put(whoosh(.35),7.42,.3); put(pizz(147),7.6,.35); put(pizz(139),7.85,.35)
put(boom(),8.5,.4); put(bell(311),8.6,.08); put(bell(466),9.2,.10); put(whoosh(.5),9.75,.25); run(9.95,12.7,.12,.35); put(whoosh(.5),11.0,.18)
# 1904
put(whoosh(1.1),12.9,.25); sign(13.97); put(crowd(2.4),12.95,.08); sign(15.84); put(whoosh(.8),16.95,.22); sign(17.07,.25); put(swell(.5,2000,8000),18.35,.18)
for i in range(6): put(mar(nt(60+i*2),.35),18.6+i*.1,.09)
put(motor(1.0,30),19.85,.22); put(noise(1.0,300,2500)*np.sin(np.pi*T(1.0)),20.0,.18); put(pop(900),21.35,.3); put(pop(860),22.1,.25)
# 32
sign(23.32,.35); put(whoosh(.5),24.15,.18); sign(24.77); sign(25.42)
for i in range(3): put(paper(),25.4+i*.12,.25)
# Cuba
put(whoosh(1.0),26.6,.25); run(26.8,29.6,.16,.262)
for i in range(22): put(coin(),26.95+i*.12,.05,np.sin(i*1.9)*.5)
sign(28.82)
for i in range(9): put(click(),30.4+i*.09+i*i*.004,.35,np.sin(i)*.3); put(thud(),30.45+i*.1,.07)
put(thud(),31.35,.35)
for i in range(16): put(coin(),31.55+i*.04,.06)
sign(31.67,.25); put(pizz(131),32.0,.35)
# ride, shoes, scissors
hoof(32.4,33.15); hoof(33.55,34.0); put(whoosh(.4),33.12,.22); put(pop(420),33.45,.2); put(whoosh(.4),33.95,.2); put(step(),34.3,.35); put(step(),34.6,.35); put(whoosh(.7),35.1,.15); put(whoosh(.35),36.5,.2)
for q in (37.1,37.35,37.55,37.8,38.0): put(snip(),q,.32)
put(paper(),38.3,.2); fan(38.85); put(crowd(1.6),38.85,.10); sign(39.47)
# start and dogs
put(gun(),40.98,.6); put(crowd(1.5),41.0,.10); run(41.1,42.3,.2,.14); run(42.35,43.2,.2)
for i,q in enumerate(np.arange(43.2,46.4,.21)): put(bark(260+90*(i%3)+20*r.random()),q,.22,np.sin(i*2.1)*.5)
run(43.2,46.4,.2,.2); put(noise(1.6,1500,7000)*np.sin(np.pi*T(1.6)/1.6),44.5,.14); sign(45.0,.22); sign(46.87,.35); fan(46.95); put(crowd(1.1),46.6,.10)
# nap
run(47.65,48.5,.16); put(noise(.7,70,260)*np.sin(np.pi*T(.7)/.7)*(1+.7*np.sin(2*np.pi*13*T(.7))),48.75,.5); put(whoosh(.35),49.5,.2)
for q in (50.12,50.36,50.6): put(noise(.1,900,5000)*np.exp(-T(.1)*45),q,.4)
put(pizz(156),50.88,.35); put(pizz(147),51.05,.35); sign(51.02,.2); put(whoosh(.4),51.75,.22); put(thud(),52.2,.45); put(snore(),52.45,.3); put(snore(),53.9,.24); run(53.4,55.2,.13,.12); clock(54.05,55.3,.25,.25,.25)
# Fred
run(55.5,56.1,.18); sign(55.62,.2); sign(56.97,.3)
for q in (57.8,58.05,58.3,58.55): put(buzz(.1),q,.13); put(click(),q,.3)
sign(58.17,.2); put(motor(3.0),58.6,.17); put(horn(),58.75,.12); put(whoosh(.4),59.0,.25); put(pop(400),59.42,.25); sign(60.67,.2); put(motor(1.1),61.5,.2); put(horn(),61.6,.12)
put(gun(),62.42,.55); put(noise(1.0,1500,7000)*np.exp(-T(1.0)*3),62.5,.14)
for i in range(4): put(thud(),62.6+i*.16,.2*(1-i*.2))
put(whoosh(.4),63.5,.25); put(step(),63.9,.35); run(64.0,66.7,.2); put(whoosh(.6),65.3,.2); sign(66.02,.2)
put(crowd(4.0),66.6,.24); fan(66.7,.14,(60,64,67,72,76,79)); run(68.95,70.1,.14,.2); put(whoosh(1.0),69.0,.18)
put(noise(.5,700,5000)*np.exp(-T(.5)*9),70.36,.4); put(thud(),70.4,.5); sign(71.52,.28); put(motor(.9),72.15,.12); put(bell(880),72.2,.06); sign(74.07,.22); put(pizz(147),74.3,.3); put(pizz(139),74.5,.3)
# Thomas
for k in range(5): put(mar(1500,.15),74.8+k*.24,.08)
sign(76.22,.22); run(77.5,79.2,.16,.6); sign(78.32,.2); put(thud(),79.65,.6); put(pop(700),80.45,.25); put(pop(900),80.7,.2); put(whoosh(.4),81.4,.2); put(pop(260),82.47,.35); put(boom(),83.06,.55); put(bell(233),83.1,.12); sign(83.32,.2)
for i in range(6): put(mar(2200+r.random()*500,.1),84.4+i*.14,.09)
t=T(2.4); put(np.sin(2*np.pi*(420*t+60*np.sin(2*np.pi*2.2*t)))*np.sin(np.pi*t/2.4)*.5,85.72,.16)
for i in range(12): put(bell(500+r.random()*900,.8),85.8+i*.18,.045,np.sin(i*2.3)*.8)
run(87.15,88.1,.22,.13); sign(86.42,.2); put(whoosh(.5),88.65,.3); sign(88.97,.25)
for k,q in enumerate(np.arange(89.7,92.0,.36)): put(step(),q,.2,.3); put(step(),q+.05,.2,-.3)
put(whoosh(.5),92.5,.4); put(crowd(2.6),92.6,.22); fan(92.95,.15,(60,64,67,72,76,79)); sign(93.34,.3); put(bell(1046),93.4,.10)
put(snore(),94.25,.3); put(pop(500),95.7,.3); sign(96.17,.28); put(crowd(1.0),95.9,.08); fan(97.05,.10,(67,71,74,79)); sign(97.12,.2); put(snore(),98.0,.28)
# pardon, Boston
put(thud(),99.38,.9); put(paper(),99.4,.3); put(pizz(131),99.7,.3); sign(100.47,.3); fan(100.5); sign(101.62,.25); run(101.3,105.9,.2); put(crowd(4.4),101.4,.07); sign(103.07,.3); put(whoosh(.5),104.0,.22)
put(swell(2.4,150,2500),106.1,.24); run(106.1,109.2,.24); tape(108.55); put(crowd(1.7),108.4,.24); fan(108.6,.14,(60,64,67,72)); run(109.45,110.2,.2)
def save(name,x,peak):
    x=np.tanh(x*1.1); x=x*peak/abs(x).max(); w=wave.open(os.path.join(D,name),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
save('sfx.wav',out,.8)
# ================= music: curious pizzicato + marimba, 104 bpm; each part of the story has its own colour
out[:]=0; b=60/104
Dm=[(38,[62,65,69]),(43,[62,67,70]),(41,[60,65,69]),(45,[61,64,69])]; F=[(41,[60,65,69]),(48,[60,64,67]),(46,[62,65,70]),(48,[60,64,67])]; G=[(43,[62,67,71]),(48,[64,67,72]),(50,[62,66,69]),(43,[62,67,71])]
Cu=[(48,[64,67,72]),(53,[65,69,72]),(55,[62,65,71]),(48,[64,67,72])]
# (from, to, chords, style)
S=[(0,1.25,G,'drive'),(1.5,4.15,G,'drive'),(5.95,6.9,G,'walk'),(7.5,8.4,Dm,'sneak'),(8.6,12.7,Dm,'mist'),(12.95,22.9,G,'drive'),(23.0,26.5,F,'walk'),(26.65,29.55,Cu,'cuba'),(29.7,31.3,Dm,'sneak'),(32.5,40.8,F,'walk'),(41.1,43.1,G,'drive'),(43.2,46.4,Dm,'drive'),(46.6,47.6,G,'walk'),(47.7,51.7,F,'walk'),(52.3,55.4,F,'tender'),(55.5,57.7,G,'walk'),(58.9,62.35,G,'drive'),(63.5,70.3,G,'drive'),(71.4,74.5,Dm,'sneak'),(74.8,82.9,Dm,'sneak'),(83.4,85.6,Dm,'mist'),(85.7,88.1,Dm,'mist'),(88.5,92.4,G,'march'),(92.95,94.1,G,'drive'),(94.2,98.7,F,'tender'),(98.9,100.3,Dm,'sneak'),(100.45,105.9,G,'drive'),(106.1,108.45,Dm,'march'),(108.6,L-.03,G,'drive')]
for a,e,ch,st in S:
    j=0
    while a+j*b/2<e-.12:
        q=a+j*b/2; c=ch[int(j//4)%4]; o=(-1)**j*.35; h=c[1]
        if st in('walk','drive','sneak','march') and j%2==0: put(pizz(nt(c[0]+(7 if j%4==2 else 0))),q,.20 if st!='sneak' else .24)
        if st in('walk','drive') and j%4: put(mar(nt(h[j%3]+12)),q,.085,o)
        if st=='drive': put(noise(.04,5000,12000)*np.exp(-T(.04)*120),q,.035); (j%2==0) and put(thud(),q,.10); j%8==7 and put(mar(nt(h[2]+24),.4),q,.05,-o)
        if st=='cuba':
            if j%8 in(0,3,6): put(pizz(nt(c[0])),q,.22)
            put(mar(nt(h[(j*2)%3]+12)),q+(b/4 if j%2 else 0),.10,o); j%8 in(0,3,6) and put(click()+0,q,.3)
        if st=='sneak' and j%8 in(3,6,7): put(mar(nt(h[(j//2)%3])),q,.10,o)
        if st=='march': put(noise(.09,300,4000)*np.exp(-T(.09)*45),q,.05+.04*(j%2==0)); j%4==0 and put(mar(nt(h[(j//4)%3])),q,.12)
        if st in('mist','tender'):
            if j%8==0: put(pad([nt(c[0]+12),nt(h[0]),nt(h[1]),nt(h[2])],min(e-q,b*4.2)),q,.085)
            if st=='tender' or j%4==2: put(mar(nt(h[j%3]+12),1.0),q,.06,o)
        j+=1
save('../own-music.wav',out,.7); print('ok')
