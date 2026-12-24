# Original sound for the style sample: everything is synthesised here (no recordings)
import numpy as np, wave
sr=48000; N=10*sr; out=np.zeros((N,2)); r=np.random.default_rng(3)
def put(x,t,g=1,pan=0):
    i=int(t*sr); x=x[:max(0,N-i)]; out[i:i+len(x),0]+=x*g*(1-max(0,pan)); out[i:i+len(x),1]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*sr))/sr
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); F*=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1))**4)); return np.fft.irfft(F,len(x))
def noise(d,lo,hi): x=band(r.normal(size=int(d*sr)),lo,hi); return x/abs(x).max()
def step(): t=T(.12); return noise(.12,200,1800)*np.exp(-t*55)+.8*np.sin(2*np.pi*110*t*np.exp(-t*4))*np.exp(-t*45)
def pop(f): t=T(.16); return np.sin(2*np.pi*(f*t+f*1.1*t*t*3))*np.exp(-t*28)
def whoosh(d): t=T(d); return noise(d,300,3500)*np.sin(np.pi*t/d)**2
def click(): t=T(.05); return noise(.05,1500,9000)*np.exp(-t*160)
def thud(): t=T(.5); return np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t*9)+.3*noise(.5,60,500)*np.exp(-t*22)
def mar(f,d=.7): t=T(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*22))
def pizz(f): t=T(.5); return sum(np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(7+3*k)) for k in range(1,6))
# ambience: night street, kitchen hum, workshop air
def amb(a,b,lo,hi,g):
    d=b-a; x=noise(d,lo,hi); e=np.minimum(1,np.minimum(T(d)/.25,(d-T(d))/.25)); put(x*e,a,g)
amb(0,4,80,500,.05); amb(4,7,60,220,.09); amb(7,10,200,1400,.03)
t=T(1.6); put((np.sin(2*np.pi*120*t)+.4*np.sin(2*np.pi*240*t))*np.minimum(1,(1.6-t)/.05),0,.035)
k=0
for s in np.arange(np.pi/2,16.1,np.pi): put(step(),s/9.2,.30,(-1)**k*.3); k+=1
for q in (1.64,1.75,1.86,1.99,2.12,2.24): put(click(),q,.35); put(np.sin(2*np.pi*120*T(.07))*np.sign(np.sin(2*np.pi*60*T(.07))),q,.10)
put(thud(),2.35,.6)
for i in range(14): put(click(),2.65+i*.075,.30-.012*i,np.sin(i*2.1)*.7); put(pop(520-i*22),2.65+i*.075,.05)
put(whoosh(1.2),2.2,.16); put(whoosh(.5),3.75,.30); put(whoosh(.35),5.45,.18); put(whoosh(.7),6.45,.32)
for q in (4.25,4.45,4.62): put(mar(2300+r.random()*500,.2),q,.05)     # loose filament
for i in range(5): put(pop(330*2**(i*2/12)),7.1+i*.09,.28,-.4+i*.2)
put(mar(1318),7.55,.16); put(mar(1760),7.63,.14)
for i in range(5): put(thud(),8.85+i*.07,.24,-.4+i*.2)
put(thud(),9.2,.55); put(mar(392),9.22,.18); put(mar(311),9.38,.18)
# light curious music: pizzicato bass + marimba, 104 bpm, D minor; stops at the blackout, returns with the kitchen
m=out*0; keep=out; out=m; b=60/104; nt=lambda n:440*2**((n-69)/12)
ch=[(38,[62,65,69]),(43,[62,67,70]),(41,[60,65,69]),(45,[61,64,69])]
for j in range(int(10/(b/2))):
    q=j*b/2
    if 2.35<q<4.0: continue
    c=ch[int(q//(2*b))%4]
    if j%2==0: put(pizz(nt(c[0]+(7 if j%4==2 else 0))),q,.20)
    if j%4 in (1,2,3): put(mar(nt(c[1][j%3]+12)),q,.075,.35*(-1)**j)
    if j%2: put(noise(.04,5000,12000)*np.exp(-T(.04)*120),q,.03)
music=out; out=keep+music*.8; e=np.minimum(1,(N-np.arange(N))/(.25*sr)); out*=e[:,None]; out=np.tanh(out*1.1); out*=.8/abs(out).max()
w=wave.open('snd.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes())
