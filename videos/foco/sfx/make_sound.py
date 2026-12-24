# Original sound of the light-bulb video: every effect and the music are synthesised here (no recordings, nothing borrowed)
import numpy as np, wave, os
D=os.path.dirname(os.path.abspath(__file__)); sr=48000; L=140.83; N=int(L*sr); r=np.random.default_rng(7); out=np.zeros((N,2))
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
def glass(): t=T(.9); x=noise(.9,3000,14000)*np.exp(-t*11); 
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
# ---------- rooms
for a in ((0,4.24,80,500,.045),(5,7.2,60,400,.05),(7.2,8.84,40,200,.07),(8.84,12.6,50,260,.05),(12.6,15.1,50,300,.045),(15.15,28.2,60,220,.05),(30.05,32.9,200,1300,.10,.6),(32.9,48.1,60,260,.045),(28.2,29.9,60,500,.12),(48.15,55.5,60,500,.12,.4),(55.55,69.2,90,320,.05),(69.2,84,90,400,.03),(84,89,60,260,.04),(89.2,96.6,90,240,.10,.3),(97.7,100.1,90,240,.05),(101.7,107.9,60,260,.045),(107.95,113.7,200,900,.05,.5),(116.7,131.1,60,300,.05),(131.2,L,80,500,.045)): amb(*a)
# ---------- hook
for k,s in enumerate(np.arange(np.pi/2,16.1,np.pi)):
    if s/9.2<1.7: put(step(),s/9.2,.30,(-1)**k*.3)
for q in (1.64,1.75,1.86,1.99,2.12): put(click(),q,.35); put(buzz(.07),q,.10)
sign(2.38); put(paper(),2.45,.2); put(noise(.45,900,5000)*np.sin(np.pi*T(.45)/.45),3.22,.13); put(whoosh(.13),4.0,.3); put(whoosh(.13),4.16,.3)
put(thud(),4.24,.8); put(boom(),4.24,.4)
# ---------- world
put(whoosh(1.1),4.95,.2)
for i in range(26): put(click(),5.75+i*.045,.26-.006*i,np.sin(i*2.1)*.7); put(pop(560-i*14),5.75+i*.045,.05)
put(whoosh(.6),6.95,.3)
for i in range(16): put(pop(700-i*22),7.55+i*.065,.10,np.sin(i*1.7)*.7)
put(boom(),8.84,.5); put(bell(311),8.9,.07); put(bell(466),11.45,.12); put(whoosh(.8),11.0,.18)
for k in range(4): put(step(),10.1+k*.13,.18,-.5)
# ---------- who
for i in range(5): put(pop(230+i*20),12.76+i*.12,.16,-.6+i*.3)
put(swell(1.2,60,400),13.9,.22)
# ---------- grandfather
put(whoosh(.7),15.1,.22); put(pop(420),15.95,.16)
for i in range(6): put(noise(.09,1400,5200)*np.hanning(int(.09*sr)),17.55+i*.12,.16)
put(click(),18.25,.5); put(mar(1318),18.27,.18); put(mar(1760),18.36,.16); sign(18.97)
for i in range(9): put(paper(.12),20.4+i*.09,.17,.2)
for i in range(4): put(noise(.09,1400,5200)*np.hanning(int(.09*sr)),21.3+i*.11,.14)
put(click(),21.75,.45); put(mar(1318),21.77,.13)
for q in (22.2,22.32,22.45,22.6): put(click(),q,.3); put(buzz(.07),q,.10)
put(thud(),22.75,.7); put(noise(.8,2500,9000)*np.exp(-T(.8)*4),22.85,.07)
sign(23.97,.22); sign(25.82,.25); put(whoosh(.35),27.0,.35); put(thud(),27.12,.5)
for i in range(4): put(thud(),28.35+i*.38,.16)
put(thud(),28.84,.7); put(click(),28.86,.4)
# ---------- table
put(whoosh(1.0,300,1600),30.05,.18); sign(30.12); put(whoosh(1.0),31.95,.30)
for i in range(5): put(thud(),35.75+i*.07,.22,-.5+i*.25)
put(mar(311),37.5,.16); put(mar(294),38.38,.16); put(whoosh(.25),37.4,.16); put(whoosh(.25),38.3,.16)
sign(39.42,.22); clock(40.85,42.0,.16,.09,.22); sign(41.97); put(coin(),42.12,.12); put(coin(),42.4,.09); put(coin(),42.6,.06)
# ---------- rule
put(whoosh(.8),43.4,.18); put(paper(.4),43.9,.18); put(swell(1.9,50,500),45.3,.35); put(thud(),47.35,1.1); put(boom(),47.35,.9); put(click(),47.35,.6)
# ---------- factory
for q in np.arange(48.25,55.4,.42):
    if not 52.6<q<53.1: put(noise(.12,300,2400)*np.exp(-T(.12)*40),q,.11,-.3); put(thud(),q+.21,.10,.3)
for i in range(8): put(mar(nt(60+i*2),.35),50.85+i*.17,.10)
sign(51.92); put(noise(.55,900,4200)*np.exp(-T(.55)*5),52.7,.30); put(thud(),52.76,.6)
for i in range(7): put(mar(nt(74-i*2),.35),54.2+i*.13,.11)
sign(54.77)
# ---------- laboratory
sign(56.9)
for i in range(4): put(whoosh(.35),57.5+i*.42,.18,(-1)**i*.5); put(thud(),57.93+i*.42,.35)
put(whoosh(.6),60.75,.2)
for i in range(24): put(click(),61.1+i*.032,.2,np.sin(i*2.4)*.8)
for i in range(6): put(mar(nt(69+[0,3,7,12,15,19][i]),.5),61.15+i*.11,.09)
sign(62.02,.22); clock(62.0,63.4,.11,.06,.22)
# ---------- fine
put(mar(1046),63.5,.13); put(mar(1318),63.62,.13); sign(63.97,.2); put(whoosh(.2),64.98,.3); put(thud(),65.12,1.0); put(paper(),65.13,.35); put(whoosh(.4),65.95,.18)
for i in range(28): put(coin(),66.7+i*.045,.055,np.sin(i*1.9)*.5)
sign(67.88)
# ---------- sales
put(whoosh(.7),69.25,.2); sign(70.42,.22)
for i in range(5): put(pop(300+i*50),72.12+i*.1,.24,-.4+i*.2)
sign(72.67,.22)
for i in range(5): put(mar(nt(69-i*2),.4),74.5+i*.22,.13)
put(thud(),75.6,.7); put(whoosh(.5),76.75,.22)
for i in range(60): put(mar(1500+r.random()*1500,.12),77.2+i*.047,.035,r.random()*1.4-.7)
for i in range(30): put(mar(1500+r.random()*1500,.12),80.95+i*.04,.04,r.random()*1.4-.7)
sign(79.87); sign(81.47,.35); put(bell(1046),81.5,.08)
# ---------- for you?
put(whoosh(.4),84.1,.16); sign(85.02,.22); put(mar(523),86.05,.12); put(mar(659),86.15,.12); sign(86.97,.22); put(mar(1318),87.0,.13); sign(87.57); put(noise(.3,900,3000)*np.exp(-T(.3)*9),88.17,.2); put(pizz(147),88.4,.3); put(pizz(139),88.75,.3)
# ---------- filament
put(whoosh(1.0),89.2,.24); put(whoosh(.8),90.9,.2); sign(93.07,.18); put(swell(3.2,200,3000),93.4,.32); t=T(3.2); put(np.sin(2*np.pi*(120*t+55*t*t))*(t/3.2)**1.5,93.4,.08); sign(94.62,.18)
put(glass(),96.62,.55); put(thud(),96.62,.8); sign(96.97,.25); put(whoosh(.6),97.7,.18); clock(99.1,100.1,.12,.06,.22); sign(99.27,.2); put(click(),100.17,.35)
# ---------- truth
sign(102.22); put(mar(1046),102.27,.14); put(mar(1568),102.37,.14); sign(103.57,.25); put(whoosh(.6),104.4,.18); put(boom(),105.0,.35); sign(105.27,.2); put(whoosh(.2),106.0,.3); put(thud(),106.2,.9); put(paper(),106.2,.3)
# ---------- war
for i,s in enumerate(np.arange(107.95,114.4,.37)): put(step(),s,.20,(-1)**i*.3); put(step(),s+.02,.12,(-1)**i*-.3)
put(whoosh(1.2),109.0,.2); sign(111.97,.22); put(thud(),111.6,.35); put(thud(),111.85,.35); sign(113.4,.22)
t=T(3.2); a=np.sin(np.pi*np.minimum(1,t/3.2))**.7; put(np.sin(2*np.pi*(330*t+130*np.sin(2*np.pi*.31*t)/(2*np.pi*.31)))*a,113.7,.045)
amb(113.7,116.65,60,190,.30,.5); put(whoosh(.3),114.68,.4); put(boom(),114.95,1.0); put(thud(),114.95,1.0); put(boom(),116.0,.3)
# ---------- fire station
put(whoosh(1.0),116.7,.16); put(whoosh(.9),118.45,.2); put(bell(880),119.45,.12); put(bell(880),119.75,.10); put(whoosh(.7,500,6000),121.2,.45)
for i in range(6): put(mar(nt([60,64,67,72,76,79][i])),121.55+i*.08,.13)
sign(122.07); put(whoosh(.45),123.2,.24); put(click(),123.75,.4); put(noise(.25,2000,8000)*np.exp(-T(.25)*14),123.75,.16)
put(whoosh(.8,100,900),125.2,.16); put(pop(420),128.17,.2); sign(128.52); 
for i in range(26): put(noise(.05,900,5000)*np.exp(-T(.05)*70),128.9+r.random()*1.9,.12,r.random()*1.6-.8)
sign(129.37,.3)
for i in range(5): put(mar(nt([72,76,79,84,88][i])),129.42+i*.09,.13)
# ---------- end
put(whoosh(1.0),131.2,.22)
for i in range(3): put(whoosh(.35),132.6+i*.42,.18,.4-.4*i); put(thud(),132.95+i*.42,.5); put(glass(),132.97+i*.42,.12)
put(whoosh(.4),134.4,.18); sign(135.52,.3); put(whoosh(1.2),136.9,.18)
for k in range(5): put(step(),136.95+k*.32,.2,(-1)**k*.3)
for q in (138.42,138.6,138.78): put(click(),q,.3); put(buzz(.06),q,.09)
for k in range(1,8):
    q=L-k*np.pi/9.2+(np.pi/2)/9.2
    if 138.95<q<L: put(step(),q,.28,(-1)**k*.3)
def save(name,x,peak):
    x=np.tanh(x*1.1); x=x*peak/abs(x).max(); w=wave.open(os.path.join(D,name),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
save('sfx.wav',out,.8)
# ================= music: curious pizzicato + marimba, 104 bpm; each part of the story has its own colour
out[:]=0; b=60/104
Dm=[(38,[62,65,69]),(43,[62,67,70]),(41,[60,65,69]),(45,[61,64,69])]; F=[(41,[60,65,69]),(48,[60,64,67]),(46,[62,65,70]),(48,[60,64,67])]; G=[(43,[62,67,71]),(48,[64,67,72]),(50,[62,66,69]),(43,[62,67,71])]
# (from, to, chords, style)
S=[(0,4.2,Dm,'walk'),(4.95,8.75,Dm,'drive'),(8.95,15.0,Dm,'mist'),(15.2,22.65,F,'walk'),(23.8,29.8,Dm,'sneak'),(30.1,43.3,Dm,'sneak'),(43.4,47.2,Dm,'drive'),(48.3,55.5,Dm,'drive'),(55.7,63.4,F,'walk'),(63.5,65.05,G,'walk'),(65.9,69.1,Dm,'sneak'),(69.3,84.0,G,'drive'),(84.1,89.0,Dm,'sneak'),(89.3,96.5,Dm,'mist'),(97.8,101.6,F,'mist'),(101.8,104.2,F,'walk'),(104.3,107.8,Dm,'sneak'),(108.0,113.6,Dm,'march'),(113.7,116.6,Dm,'mist'),(116.8,121.2,Dm,'mist'),(121.5,128.3,F,'tender'),(128.5,131.1,G,'drive'),(131.3,136.7,Dm,'sneak'),(136.95,L-.05,Dm,'walk')]
for a,e,ch,st in S:
    j=0
    while a+j*b/2<e-.12:
        q=a+j*b/2; c=ch[int(j//4)%4]; o=(-1)**j*.35; h=c[1]
        if st in('walk','drive','sneak','march') and j%2==0: put(pizz(nt(c[0]+(7 if j%4==2 else 0))),q,.20 if st!='sneak' else .24)
        if st in('walk','drive') and j%4: put(mar(nt(h[j%3]+12)),q,.085,o)
        if st=='drive': put(noise(.04,5000,12000)*np.exp(-T(.04)*120),q,.035); (j%2==0) and put(thud(),q,.10); j%8==7 and put(mar(nt(h[2]+24),.4),q,.05,-o)
        if st=='sneak' and j%8 in(3,6,7): put(mar(nt(h[(j//2)%3])),q,.10,o)
        if st=='march': put(noise(.09,300,4000)*np.exp(-T(.09)*45),q,.05+.04*(j%2==0)); j%4==0 and put(mar(nt(h[(j//4)%3])),q,.12)
        if st in('mist','tender'):
            if j%8==0: put(pad([nt(c[0]+12),nt(h[0]),nt(h[1]),nt(h[2])],min(e-q,b*4.2)),q,.085)
            if st=='tender' or j%4==2: put(mar(nt(h[j%3]+12),1.0),q,.06,o)
        j+=1
save('../own-music.wav',out,.7); print('ok')
