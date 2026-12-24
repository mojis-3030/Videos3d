# Sound of «El freno invisible»: real recordings (CC0, freesound; numbers in fuentes.txt) + original synthesised accents + original music
import numpy as np, wave, os, subprocess
D=os.path.dirname(os.path.abspath(__file__)); sr=48000; KT=1.06; L=131.29; LN=L/KT; N=int(LN*sr); r=np.random.default_rng(11); out=np.zeros((N,2)); wet=np.zeros((N,2)); big=np.zeros((N,2)); C={}
T=lambda d:np.arange(int(d*sr))/sr
def load(n):
    if n not in C:
        b=subprocess.run(['ffmpeg','-loglevel','quiet','-i',f'{D}/raw/{n}.mp3','-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout; C[n]=np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
    return C[n]
def band(x,lo,hi):
    n=len(x); F=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(n,1/sr); H=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)); return np.fft.irfft(F*(H if x.ndim==1 else H[:,None]),n,axis=0)
def noise(d,lo,hi): x=band(r.normal(size=int(d*sr)),lo,hi); return x/abs(x).max()
def put(x,t,g=1,pan=0,rv=0,hall=0):
    i=int(t/KT*sr)
    if i>=N or i<0: return
    if x.ndim==1: x=np.stack([x,x],1)
    x=x[:N-i]*g*np.array([1-max(0,pan),1+min(0,pan)]); out[i:i+len(x)]+=x
    if rv: wet[i:i+len(x)]+=x*rv
    if hall: big[i:i+len(x)]+=x*hall
# one-shot from a recording: starts right at its first hit; db = peak level
def hit(n,t,db=-12,pan=0,rv=.18,hall=0,d=None,skip=0,rate=1,lo=0,hi=0,pre=.004):
    x=load(n)[int(skip*sr):]; e=abs(x).max(1); k=e.max(); s=max(0,int(np.argmax(e>k*.12))-int(pre*sr)); x=x[s:]; d=d or len(x)/sr; x=x[:int(d*sr*rate)].copy()
    if rate!=1: q=np.arange(0,len(x)-1,rate); x=np.stack([np.interp(q,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    if lo or hi: x=band(x,lo or 20,hi or 20000)
    f=min(len(x)//4,int(.06*sr)); x[-f:]*=np.linspace(1,0,f)[:,None]; put(x/abs(x).max()*10**(db/20),t,1,pan,rv,hall)
# ambience of a place, always moving
def amb(n,a,b,db=-34,lo=30,hi=14000,skip=1,fi=.25):
    x=load(n)[int(skip*sr):]; m=int((b-a)/KT*sr); x=np.concatenate([x]*(m//len(x)+1))[:m]; x=band(x,lo,hi); x=x/np.sqrt((x**2).mean())*10**(db/20); f=int(fi*sr); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; put(x,a)
def pop(f=420): t=T(.14); return np.sin(2*np.pi*(f*t+f*2.6*t*t))*np.exp(-t*30)
def sub(f=58,d=1.4): t=T(d); return np.sin(2*np.pi*(f*t+14*(1-np.exp(-t*9))/9*4))*np.exp(-t*3.2)
def blip(f,d=.09): t=T(d); return np.sin(2*np.pi*f*t)*np.exp(-t*38)*np.minimum(1,t/.002)
def bell(f,d=1.6): t=T(d); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in ((1,1,3),(2.76,.4,5),(5.4,.2,9)))
def hum(d,f=100): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2*t)+.3*np.sin(2*np.pi*f*3*t))*np.minimum(1,np.minimum(t/.2,(d-t)/.2))
def swell(d,lo,hi): t=T(d); return noise(d,lo,hi)*(t/d)**2.4
def cut(t,p=0,n='whoosh',db=-19): hit(n,t-.18,db,p,.1,d=.75,lo=120)
def lab(t,p=0): put(pop(360),t,.16,p,.2); hit('case',t,-24,p,.1,d=.25)
def tick(a,b,db=-26,p=.4):
    q=a
    while q<b: hit('clock',q,db,p,.25,d=.3,skip=.2+(int(q)%5)); q+=1.0
# ---------- 1 the brothers' living room
amb('rain',0,5.7,-37,200,9000,3); amb('city',0,5.7,-41,40,900,5); put(hum(5.7,100),0,.004); tick(.15,5.6,-29,-.5)
hit('tap',.25,-16,.3); hit('tap',.62,-18,-.3); hit('cloth2',.05,-26,-.4); cut(1.68); hit('tap',1.9,-15,.4); lab(1.84,.45); lab(2.37,-.45)
for i in range(9): put(blip(620+i*70),3.48+i*.062,.05,.4,.2)
hit('notif',4.05,-13,.45,.3); put(bell(1318),4.06,.05,.4,.4); cut(4.26,0,'whoosh2',-21); hit('laugh',4.5,-20,-.4,.25,d=1.1); hit('sigh',4.95,-20,.4,.2,d=1.0)
# ---------- 2 no virus, no memory, the brake
cut(5.74); put(hum(3.3,60),5.8,.012); hit('glitch',5.85,-20,0,.2); hit('glitch',6.3,-22,.2,.2,rate=1.2); hit('marker',6.5,-20,0,.1,d=.16,skip=.7); hit('stamp',6.57,-13); cut(7.12,.3)
for i in range(16): put(blip(300+i*26),7.35+i*.046,.045,(i%6-3)/5,.15)
hit('stamp',8.32,-13); cut(9.12,0,'whoosh3',-22); amb('office' if 0 else 'server',9.1,12.6,-38,40,700)
hit('creak',9.55,-20,.2,.3,d=.5); hit('pedal',10.02,-9,0,.3,.25); put(sub(62),10.08,.55,0,0,.3); hit('lever',10.1,-14,0,.3,.3,d=1.0); lab(10.44,.3)
cut(10.98,0,'whoosh2',-17); amb('city',10.95,12.65,-31,40,6000,20); put(swell(1.0,200,3000),10.95,.12,-.3); put(hum(1.6,50),11.05,.03,.2)
for i in range(5): put(blip(1500-i*150,.12),11.1+i*.17,.035,-.6+i*.25,.4)
hit('vib',11.97,-22,.5,.2)
# ---------- 3 the evidence
amb('lamp',12.6,17.3,-42); amb('rain',12.6,17.3,-42,200,5000,30); hit('bag',12.95,-12,0,.2,d=1.0); put(sub(70,.7),13.1,.25); hit('paper2',13.7,-22,-.5,.2,d=.6); put(swell(1.6,100,900),15.2,.10); hit('heart',15.3,-22,0,.1,d=1.7,hi=300); hit('clock',16.45,-22,.3,.3,d=.3)
# ---------- 4 fed up
cut(17.32,-.2); amb('room',17.3,29,-46,60,2500); tick(17.4,22.2,-30,-.5); amb('city',17.3,24.4,-43,40,700,40); hit('paper2',17.48,-14,0,.2,d=.5); hit('pin',17.5,-14); cut(19.54); hit('keyb',19.62,-17,.1,.15,d=1.35); hit('sigh',21.0,-13,0,.25,d=1.4); hit('creak',21.1,-24,-.2,.2,d=.6)
cut(22.26); hit('tap',22.78,-10,0,.15); put(blip(880),22.8,.05); tick(23.5,24.4,-22,.2); cut(23.5,0,'whoosh2',-26); hit('keys',24.85,-13,.1,.12,d=.75); hit('vib',25.95,-24,.2); tick(25.9,26.8,-21,-.2)
cut(26.86,0,'whoosh3',-20); amb('crowd',26.8,29,-40,200,4000,10)
for i in range(3): lab(27.02+i*.16,-.5+i*.5)
hit('coins2',28.25,-22,.4,.3,d=.8); put(bell(784),27.1,.03,-.3,.5)
# ---------- 5 the speed test
cut(28.98); hit('case',30.35,-13,0,.15); 
for i in range(5): hit('clock',30.5+i*.2,-20,.1,.1,d=.18)
cut(31.52); put(swell(2.8,120,2500),32.2,.13); 
for i in range(34): put(blip(260+i*13,.05),32.25+i*.081,.045,np.sin(i)*.3,.1)
hit('stamp',35.02,-9,0,.3); put(sub(66),35.02,.4); lab(35.0); cut(36.12)
put(pop(200),36.25,.3,-.4,.3); hit('breaker',36.6,-20,-.4,.3); put(swell(.6,150,2500),37.15,.13,.4); hit('breaker',37.76,-13,.4,.3); put(sub(72,.7),37.76,.3)
# ---------- 6 opening the phone
cut(39.2); amb('lamp',39.2,43,-40); amb('rain',39.2,43,-41,200,6000,50); hit('screw',39.35,-15,.3,.15,d=.8); hit('pry',40.2,-10,-.1,.2); hit('case',40.85,-12,-.3,.2); hit('tweez',41.15,-13,.3,.15,d=.9); lab(41.97)
cut(43.02,.4); put(bell(1568),43.1,.03,0,.5); lab(43.42); hit('stamp',43.67,-13); cut(44.3,-.4); hit('glitch',44.35,-24,0,.2); lab(44.77); hit('stamp',45.02,-13)
cut(45.82); put(swell(2.6,120,3500),46.3,.17)
for i in range(44): put(blip(260+i*22,.05),46.35+i*.059,.045,np.sin(i)*.3,.1)
hit('stamp',48.92,-9); put(sub(60),48.92,.55,0,0,.2); hit('notif',48.96,-14,0,.4)
for i,f in enumerate((523,659,784,1046)): put(bell(f,1.2),48.95+i*.07,.05,-.3+i*.2,.5)
cut(49.44); put(swell(1.2,150,3000),49.7,.14,.4); hit('breaker',50.9,-14,.4,.3); lab(51.22,-.2); hit('coins',51.25,-22,-.2); hit('notif',52.75,-19,.3,.3)
# ---------- 7 the battery
cut(53.64,0,'whoosh2',-22); hit('bag',53.75,-14,.2,.2,d=.6); hit('paper2',54.22,-8,.3,.25,d=.5); put(swell(.65,80,1500),54.25,.2); hit('boom2',54.92,-6,0,.2,.2,d=2.4); put(sub(50,1.8),54.95,.7,0,0,.3); hit('powerdown',55.0,-24,0,.4,rate=1.4,d=.8); lab(55.22)
# ---------- 8 strange
cut(56.18); amb('room',56.1,58,-44,60,2500)
for i in range(3): put(pop(300+i*70),56.97+i*.16,.18,-.5+i*.5,.3)
cut(58.06); t=T(1.8); put(np.sin(2*np.pi*(420*t-85*t*t))*np.minimum(1,(1.8-t)/.2),58.4,.035,0,.3); hit('powerdown',58.45,-22,0,.2,d=1.7); tick(59.3,60.6,-19,.5); cut(60.7); put(hum(2.8,120),60.85,.016,-.3); hit('glitch',61.5,-24,-.2,.2); lab(61.07,-.4); hit('vib',62.2,-19,.4)
# ---------- 9 he posts it
cut(63.78); hit('keyb',63.8,-24,-.1,.1,d=.35); hit('bigswitch',64.12,-12,.2,.1,d=.12); hit('notif',64.2,-15,.2,.3); cut(64.8,0,'whoosh3',-17); amb('city',64.7,67.6,-34,50,6000,60)
for i in range(6): hit('notif',65.32+i*.28,-19,[-.6,.5,-.4,.4,0,.6][i],.35,rate=.9+.07*i); hit('vib',65.4+i*.29,-27,np.sin(i*2)*.6,.2)
cut(67.5); amb('server',67.4,71.4,-34,40,9000)
for i in range(26): put(blip(900+r.random()*1600,.04),68.3+i*.068,.028,r.random()*1.4-.9,.2)
put(swell(.5,300,4000),69.95,.12); hit('breaker',70.4,-17,-.3,.3)
for i in range(4): put(bell(659-i*70,.7),70.3+i*.1,.05,-.4,.4)
# ---------- 10 steps
cut(71.36); t=T(1.1); put(np.sin(2*np.pi*(520*t-150*t*t))*np.minimum(1,(1.1-t)/.2),71.6,.03,0,.3); hit('stamp',72.24,-12); lab(72.62); cut(74.1)
for i,q in enumerate((74.3,74.84,75.38,75.74)): hit('lever2' if i%2 else 'breaker',q,-10,-.4+i*.25,.35,.15,rate=1.05-i*.08,d=.9); put(sub(80-i*7,.8),q,.4); put(bell(440-i*62,.6),q,.05,-.4+i*.25,.3)
hit('whoosh2',76.75,-18,-.3,.2,d=.9); hit('lever',77.42,-10,-.3,.3,.3,d=1.2); put(sub(55,1.2),77.44,.5); hit('stamp',78.02,-12,-.2)
# ---------- 11 they admit it
for i in range(10): hit('paper2',78.95+i*.09,-17-i%3,.2*np.sin(i),.12,d=.16,skip=.4+.1*(i%4))
hit('pin',79.88,-14); cut(80.02,0,'whoosh3',-19); amb('murmur',79.9,82.95,-33,150,5000,2); hit('case',80.35,-20,0,0,.4)
for q,p in ((81.95,-.6),(82.1,.5),(82.22,-.2),(82.4,.7),(82.55,-.5),(82.7,.2)): hit('shutter',q,-14,p,.2); hit('flash2',q+.02,-17,p,.2)
cut(82.92); put(hum(1.2,90),83.0,.015); 
for i in range(12): put(blip(500+i*45,.05),83.12+i*.08,.04,0,.15)
hit('brake',83.95,-15,0,.2,d=.5,skip=1.2); hit('lever',84.2,-6,0,.3,.35,d=1.3); put(sub(52,1.6),84.24,.7,0,0,.3); hit('stamp',84.24,-10); lab(84.52,.3); lab(85.42,-.5); hit('powerdown',85.5,-21,-.4,.2,d=.7)
# ---------- 12 to sell more?
cut(86.38); amb('room',86.3,89.4,-45,60,1800); amb('city',86.3,89.4,-41,40,700,80)
for i in range(5): hit('papers',87.05+i*.1,-15,-.5+i*.25,.2,.2,d=.35,skip=.1*i); hit('cloth2',87.3+i*.1,-21,-.5+i*.25,.2,d=.2)
lab(87.02); cut(88.07,0,'whoosh2',-23); hit('creak',88.2,-24,0,.2,d=.5); put(sub(75,.5),88.92,.3); lab(88.92); cut(89.42)
put(swell(2.6,90,2500),91.2,.2); hit('riser2',91.0,-17,0,.2,d=2.95,skip=6.0,pre=0)
for i in range(4): lab(91.22+i*.24,.4)
for q in (92.45,92.95,93.25,93.5,93.7): hit('glitch',q,-15,-.4,.2); put(hum(.12,120),q,.05,-.4)
hit('power2',93.93,-7,0,.12,0,d=.2); put(sub(45,.3),93.95,.5); hit('powerdown',94.62,-16,0,.2,d=.4)     # then: silence
hit('breaker',95.06,-13,0,.3); 
for i,f in enumerate((392,523,659)): put(bell(f,1.0),95.12+i*.08,.05,0,.4)
hit('lever2',95.85,-13,0,.3); lab(96.22)
# ---------- 13 they did not say
cut(97.28); amb('server',97.2,98.7,-36); lab(97.72); hit('notif',97.74,-19,0,.3); cut(98.62); tick(98.7,99.9,-20,.3); hit('vib',99.0,-30,.1); hit('stamp',99.97,-9); put(sub(62),99.98,.45)
cut(100.82,0,'whoosh3',-20); amb('crowd',100.7,103.6,-32,150,6000,20); hit('bag',101.1,-20,.4,.2,d=1.2); hit('bag',102.3,-22,-.4,.2,d=.8,skip=2); hit('printer',101.9,-22,.5,.2,d=1.0); hit('coins2',102.9,-22,-.2,.2,d=.5); cut(103.57); lab(103.72,-.5); hit('creak',104.6,-18,0,.3,d=.7); hit('coins',104.92,-14,.5,.2); lab(104.92,.5)
# ---------- 14 the fines
cut(106.2); amb('murmur',106.1,107.7,-32,150,5000,8)
for i in range(7): hit('shutter',106.5+i*.17+r.random()*.05,-13,r.random()*1.4-.7,.2); hit('flash2',106.52+i*.17,-18,r.random()*1.2-.6,.2)
cut(107.68); hit('paper2',107.8,-16,0,.2,d=.6); hit('case',109.62,-16); hit('polaroid',110.62,-16,0,.2,d=.35); hit('stamp',110.95,-9); hit('coins',110.98,-14,.2,.25); put(sub(68,.8),110.95,.35)
cut(111.86); amb('room',111.8,121,-46,60,1500); hit('papers',112.0,-17,-.2,.2,d=.8); hit('whoosh2',112.95,-20,0,.1,d=.45); hit('gavel',113.4,-5,0,.3,.35,d=1.5); hit('stamp',113.41,-6,0,.2,.2); put(sub(54,1.4),113.42,.65,0,0,.3)
cut(115.02,0,'whoosh3',-18); amb('city',115,117,-37,60,5000,90); hit('cloth',115.4,-22,.6,.3); cut(116.97)
for i in range(9): hit('cloth2',117.05+i*.1,-18,-.6+i*.15,.15,d=.16); hit('coins',117.1+i*.1,-22,-.6+i*.15,.2,d=.3)
hit('printer',117.4,-19,0,.2,d=.5); hit('gavel',118.0,-9,0,.3,.3,d=1.2); put(sub(56,1.2),118.0,.55); cut(119.44); hit('scribble',119.45,-9,.1,.12,d=.75); hit('stamp',119.97,-11)
# ---------- 15 settings
cut(121.06); amb('room',121,126.7,-46,60,2500); tick(121.3,126.6,-31,-.5); hit('tap',123.7,-14); hit('tap',124.22,-9,0,.15); put(blip(990),124.24,.06); put(swell(.8,400,4000),124.65,.05)
for i in range(10): put(blip(520+i*42,.05),124.65+i*.08,.035,0,.2)
hit('notif',125.5,-17,0,.3)
# ---------- 16 back to the sofa: same room as the start, so the loop does not show
cut(126.74); amb('rain',126.7,L,-37,200,9000,3); amb('city',126.7,L,-41,40,900,5); tick(127.15,131.2,-29,-.5); hit('cloth2',127.35,-24,0,.2); cut(128.34,0,'whoosh2',-26); hit('tap',129.4,-20,.3); hit('sigh',130.2,-27,.3,.2,d=.8)
# reverbs: a small room and a large hall
def rev(x,d,lo,hi):
    n=int(d*sr); t=np.arange(n)/sr; ir=np.stack([band(r.normal(size=n),lo,hi)*np.exp(-t*6.9/d) for _ in (0,1)],1); ir/=np.sqrt((ir**2).sum(0)); m=1<<int(np.ceil(np.log2(len(x)+n))); return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],m)*np.fft.rfft(ir[:,c],m),m)[:len(x)] for c in (0,1)],1)
out+=rev(wet,.55,250,7000)*.9+rev(big,2.4,120,4500)*.9
def save(name,x,peak):
    x=np.tanh(x*1.05); x=x*peak/abs(x).max(); w=wave.open(os.path.join(D,name),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
save('sfx.wav',out,.89)
# ================= music: slow detective pulse, A minor, 96 bpm; each part has its colour, silence before the blows
out[:]=0; wet[:]=0; b=60/96; nt=lambda n:440*2**((n-69)/12)
def bass(f,d=.42): t=T(d); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*np.exp(-t*5)*np.minimum(1,t/.006)
def pluck(f,d=.9): t=T(d); return sum(np.sin(2*np.pi*f*k*t+k)*np.exp(-t*(4+2.6*k))/k for k in (1,2,3,4))
def keysy(f,d=1.8): t=T(d); return (np.sin(2*np.pi*f*t+.8*np.exp(-t*5)*np.sin(2*np.pi*f*2*t)))*np.exp(-t*2.2)*np.minimum(1,t/.008)
def pad(fs,d): t=T(d); e=np.minimum(1,np.minimum(t/.9,(d-t)/.9)); return np.stack([e*sum(np.sin(2*np.pi*f*(1+s*.0016)*t+i)+.3*np.sin(4*np.pi*f*t+i*2) for i,f in enumerate(fs))/len(fs) for s in (-1,1)],1)
def hat(): t=T(.05); return noise(.05,6000,14000)*np.exp(-t*110)
def kick(): t=T(.22); return np.sin(2*np.pi*(52*t+3.2*(1-np.exp(-t*40))))*np.exp(-t*15)
A=[(33,[57,60,64]),(29,[57,60,65]),(38,[57,62,65]),(28,[56,59,64])]; M=[(36,[60,64,67]),(43,[59,62,67]),(33,[60,64,69]),(41,[60,65,69])]
S=[(0,5.55,A,'curioso'),(5.8,9.0,A,'pulso'),(11.0,12.5,A,'tenso'),(12.7,17.2,A,'misterio'),(17.4,28.8,A,'curioso'),(29.0,34.8,A,'pulso'),(36.1,39.0,A,'curioso'),(39.2,45.7,A,'misterio'),(45.8,48.7,A,'pulso'),(49.4,53.4,M,'claro'),(55.3,56.1,A,'tenso'),(56.2,63.6,A,'misterio'),(63.8,71.2,A,'pulso'),(71.4,74.0,A,'curioso'),(76.0,77.3,A,'tenso'),(78.9,83.9,A,'pulso'),(86.4,89.3,A,'tenso'),(89.5,93.9,A,'pulso'),(95.2,98.5,M,'claro'),(98.7,103.4,A,'curioso'),(103.6,106.1,M,'claro'),(106.2,113.1,A,'pulso'),(115.0,119.3,A,'pulso'),(121.0,126.6,M,'claro'),(126.8,L-.02,A,'curioso')]
for a,e,ch,st in S:
    j=0
    while a+j*b/2<e-.15:
        q=a+j*b/2; c=ch[(j//8)%4]; h=c[1]; o=(-1)**j*.35
        if j%8==0: put(pad([nt(c[0]+12),nt(h[0]),nt(h[1]),nt(h[2])],min(e-q,b*4.3)),q,{'misterio':.10,'tenso':.09,'claro':.08}.get(st,.055))
        if st in('pulso','tenso'): put(bass(nt(c[0]+(12 if j%8==7 else 0))),q,.17); j%2==0 and put(kick(),q,.20); put(hat(),q,.022 if j%2 else .012,o)
        if st=='pulso' and j%8 in(2,5): put(pluck(nt(h[j%3]+12)),q,.05,o,.5)
        if st=='curioso':
            if j%4==0: put(bass(nt(c[0]+12),.6),q,.15)
            if j%8 in(1,3,6): put(pluck(nt(h[(j//2)%3]+12)),q,.075,o,.5)
            put(hat(),q,.010,o)
        if st=='misterio' and j%8 in(0,3,5): put(keysy(nt(h[(j//3)%3]+12)),q,.055,o,.7)
        if st=='claro': (j%4==0) and put(bass(nt(c[0]+12),.6),q,.14); put(keysy(nt(h[j%3]+12),1.2),q,.05,o,.5); (j%2==1) and put(hat(),q,.012,o)
        j+=1
out+=rev(wet,1.6,200,6000)
save('../own-music.wav',out,.7); print('ok')
