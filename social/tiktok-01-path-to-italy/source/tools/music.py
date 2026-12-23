import os,json,subprocess,urllib.request,numpy as np,re
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import butter,sosfilt,fftconvolve
import soundfile as sf
os.makedirs('smp',exist_ok=True);os.makedirs('audio',exist_ok=True);SR=48000;TL=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tl.json')));B=TL['B'];END=TL['end'];T=TL['start'];W=TL['words'];L=int((END+.05)*SR)
rng=np.random.default_rng(7)
NN=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];nm=lambda m:f"{NN[m%12]}{m//12-1}"
C={}
def path(i,m): return f'smp/{i}_{nm(m)}'
def fetch(a):
    i,m=a;p=path(i,m)
    if not os.path.exists(p+'.mp3'):
        open(p+'.mp3','wb').write(urllib.request.urlopen(f'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{i}-mp3/{nm(m)}.mp3',timeout=30).read())
    r=subprocess.run(['ffmpeg','-v','error','-i',p+'.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    C[a]=np.frombuffer(r,np.float32).reshape(-1,2)
bus={}
ev=[]
def note(i,m,t,d,v,pan=0,b=None): ev.append((i,m,t,d,v,pan,b or i))
CH=dict(Am=(45,[57,60,64,69]),Dm=(38,[57,62,65,69]),G=(43,[55,59,62,67]),C=(36,[55,60,64,67]),F=(41,[57,60,65,69]),E=(40,[56,59,64,68]),Em=(40,[55,59,64,67]))
prog='Am Dm G C F E E Am Dm G C F Dm G C E Am Dm G C E F G C E Am Dm G C F Dm E F G Em Am Dm G C F G C'.split();assert len(prog)==42
NYL,BAS,PIZ,ACC,GLO='acoustic_guitar_nylon','acoustic_bass','pizzicato_strings','accordion','glockenspiel'
G,Bs,Pz,Ac,Gl=NYL,BAS,PIZ,ACC,GLO
sec=lambda b:[n for n,s in [('h',0),('s1',14),('s2',22),('s3',32),('s4',42),('s5',50),('s6',64),('e',76)] if b>=s][-1]
for c,ch in enumerate(prog):
    b0=c*2;s=sec(b0);r,v=CH[ch];t=lambda x:(b0+x)*B;stop=(b0 in(12,74)) 
    if c==41:   # final chord rings out
        for k,m in enumerate(v+[72]): note(G,m,t(0)+k*.018,2,.62,-.2+.1*k)
        note(Bs,r+12 if r<40 else r,t(0),2,.9);note(Gl,84,t(0),1.6,.22,.2);note(Gl,91,t(0)+.03,1.6,.16,.3);continue
    note(Bs,r if r>=40 else r+12 if r<36 else r,t(0),.85*B,.95);
    if not stop: note(Bs,r+7 if r+7<50 else r-5,t(1.5),.4*B,.7)
    # guitar: bass-chop pattern
    for x in ((.5,1.5) if not stop else ()):
        for k,m in enumerate(v): note(G,m,t(x)+k*.007+rng.uniform(0,.004),.28*B,.44,-.35)
    if s!='h' or b0>=4:
        for k,m in enumerate(v): note(G,m,t(0)+k*.012,.7*B if not stop else 1.6*B,.42,-.3)
    # pizzicato eighth-note figure
    pat={'h':[0,None,2,1],'s1':[3,2,1,2],'s2':[0,2,3,2],'s3':[3,2,1,2],'s4':[0,2,3,2],'s5':[0,None,2,1],'s6':[3,2,1,2],'e':[3,2,3,1]}[s]
    for k,q in enumerate(pat):
        if q is not None and not stop: note(Pz,v[q]+12,t(k*.5),.4*B,.5 if k%2 else .62,.35)
# accordion phrases (beat, midi, beats)
mel={14:[(0,76,1),(1,74,.5),(1.5,72,.5),(2,74,1.5),(3.5,72,.5),(4,71,1),(5,74,1),(6,72,1.8)],
 32:[(0,69,.5),(.5,72,.5),(1,76,1),(2,77,1),(3,74,1),(4,74,.5),(4.5,71,.5),(5,67,1),(6,72,1),(7,76,1),(8,76,1),(9,74,.5),(9.5,71,.5)],
 64:[(0,77,1),(1,76,.5),(1.5,72,.5),(2,74,1.5),(3.5,76,.5),(4,79,1),(5,76,1),(6,76,1),(7,72,1),(8,74,.5),(8.5,77,.5),(9,74,1),(10,71,1.6)],
 76:[(0,79,1.5),(1.5,76,.5),(2,77,1),(3,81,1),(4,79,1),(5,74,1),(6,76,2.6)]}
for b,ns in mel.items():
    for x,m,d in ns:
        note(Ac,m,(b+x)*B,d*B*.95,.3,.1)
        if b in(64,76): note(Ac,m-(9 if m in(79,76,72) else 8 if False else 9),(b+x)*B,d*B*.95,.0,.1)
        if b==76: note(Gl,m+12,(b+x)*B,.8,.2,.25)
ev=[e for e in ev if e[4]>0]
need={(e[0],e[1]) for e in ev}
with ThreadPoolExecutor(8) as ex:list(ex.map(fetch,need))
def put(dst,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    n=min(len(x),L-i)
    if n<=0:return
    if x.ndim==1:x=np.repeat(x[:,None],2,1)
    dst[i:i+n]+=x[:n]*g*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
Bn={}
for i,m,t,d,v,p,b in ev:
    x=C[(i,m)];on=np.argmax(np.abs(x).max(1)>.01);x=x[max(0,on-40):];n=min(len(x),int((d+.09)*SR));y=x[:n].copy();f=min(n,int(.08*SR));y[-f:]*=np.linspace(1,0,f)[:,None]**1.5
    if i==ACC:a=int(.02*SR);y[:a]*=np.linspace(0,1,a)[:,None]
    put(Bn.setdefault(b,np.zeros((L,2))),y,t+rng.uniform(0,.004),v,p)
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,min(hi,SR*.49)],'band',fs=SR,output='sos'),x,axis=0)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0);hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
nz=lambda d:rng.normal(size=int(d*SR));tt=lambda d:np.arange(int(d*SR))/SR
norm=lambda x:x/np.abs(x).max()
def kick():x=tt(.28);return norm(np.sin(2*np.pi*(48*x+ (150-48)*.035*(1-np.exp(-x/.035))))*np.exp(-x/.085))
def clap():
    x=tt(.22);n=bp(nz(.22),900,5200);e=sum(np.where(x>=o,np.exp(-(x-o)/.008),0) for o in(0,.011,.021))*.6+np.where(x>=.03,np.exp(-(x-.03)/.05),0);return norm(n*e)
def shk(a):x=tt(.07);return norm(hp(nz(.07),6500)*np.minimum(x/.012,1)*np.exp(-x/.022))*a
K,CL=kick(),clap();D=np.zeros((L,2))
for b in range(0,82):
    if b in(12,13,74,75):continue
    if b>=4: put(D,K,b*B,.36)
    if b>=6 and b%2==1: put(D,CL,b*B,.24,.05)
    if b>=14:
        for q in range(4): put(D,shk(1),(b+q/4)*B+(.012 if q%2 else 0),(.075,.045,.1,.05)[q],-.25 if q%2 else .25)
put(D,K,82*B,.6)
mus=sum(Bn[k]*g for k,g in {NYL:1.25,BAS:.72,PIZ:1.35,ACC:1.0,GLO:1.1}.items())
ir=rng.normal(size=(int(1.3*SR),2))*np.exp(-np.arange(int(1.3*SR))/SR/.26)[:,None];ir=hp(lp(ir,5200),260);ir/=np.sqrt((ir**2).sum(0))
rev=lambda x,g:x+g*np.stack([fftconvolve(x[:,c],ir[:,c])[:L] for c in(0,1)],1)
mus=hp(mus,45);mus=mus+.95*hp(mus,2200,1)+.35*bp(mus,700,2200,1);mus=rev(mus,.17)
# ---------------- effects ----------------
S=np.zeros((L,2))
def whoosh(d,lo,hi,pk=.55):
    n=int(d*SR);u=np.linspace(0,1,n);x=nz(d);out=np.zeros(n);env=np.where(u<pk,(u/pk)**2.2,((1-u)/(1-pk))**1.6);cen=lo+(hi-lo)*np.exp(-((u-pk)/.28)**2);w=2048;h=np.hanning(w)
    for i in range(0,n-w,w//4):
        c=cen[i+w//2];F=np.fft.rfft(x[i:i+w]*h);fr=np.fft.rfftfreq(w,1/SR);out[i:i+w]+=np.fft.irfft(F*np.exp(-(np.log((fr+1)/c)/.62)**2))*h
    pan=np.linspace(-.7,.7,n);y=norm(out*env);return np.stack([y*np.cos((pan+1)*np.pi/4),y*np.sin((pan+1)*np.pi/4)],1)
def slap(d=.13,lo=500,hi=6500):
    x=tt(d);cr=np.repeat(rng.uniform(.4,1,len(x)//180+1),180)[:len(x)];return norm(bp(nz(d),lo,hi)*np.minimum(x/.002,1)*np.exp(-x/(d/4.5))*cr+.5*np.sin(2*np.pi*130*x)*np.exp(-x/.02))
def thud():x=tt(.4);return norm(np.sin(2*np.pi*(52*x+90*.03*(1-np.exp(-x/.03))))*np.exp(-x/.09)+.5*lp(nz(.4),1400)*np.exp(-x/.018)+.12*bp(nz(.4),1800,6000)*np.exp(-x/.03))
def tick(f=2300):x=tt(.03);return norm(np.sin(2*np.pi*f*x)*np.exp(-x/.004)+.4*hp(nz(.03),4000)*np.exp(-x/.003))
def pop(f):x=tt(.09);return np.sin(2*np.pi*(f*x+f*.6*x**2*8))*np.exp(-x/.022)
def pen(d):x=tt(d);return norm(bp(nz(d),2200,7800)*(.55+.45*np.sin(2*np.pi*11*x))*np.sin(np.pi*x/d))
def tear(d=.34):
    x=tt(d);g=np.repeat(rng.uniform(.15,1,len(x)//90+1),90)[:len(x)];return norm(bp(nz(d),1500,9000)*g*np.minimum(x/.02,1)*(1-x/d)**.7)
wd=lambda n,p,k=0:[a for w,a in W[n] if re.search(p,w)][k]
LEAD=.62
put(S,whoosh(.5,300,2400),.2,.22);put(S,thud(),.92,.5)
for t in(wd('h1','^a$')-.45,T['h2']+.34,wd('h2','go')+.05,T['h3']+.03,wd('h3','six')-.07):put(S,slap(.12),t,.2,rng.uniform(-.3,.3))
for n in('s1','s2','s3','s4','s5','s6'):put(S,whoosh(.95,260,3000,.5),T[n]-LEAD-.02,.34)
for k,o in enumerate((.42,.58,.76,.92)):put(S,slap(.1,300,3000),T['s1']+.05+o-.15,.2,-.5+.33*k)
for p in('passport','diploma','transcripts','English','motivation'):t=(T['s2']+.62 if p=='passport' else wd('s2',p))-.2;put(S,whoosh(.3,500,2600,.8),t-.02,.12);put(S,slap(.15),t+.24,.42,rng.uniform(-.4,.4))
e=T['s3']+1.05;g=(T['s4']-.75-e)/4
for k in range(4):
    t=e+k*g;put(S,pen(.26),t-.18,.16,.15)
    if k<3:put(S,tear(),t+g-.3,.3,(-.4,.4)[k%2])
put(S,slap(.2,300,4000),T['s3']+.35,.25);put(S,slap(.16),T['s4']+.3,.28)
for k in range(3):
    for j in range(7):put(S,tick(1500+rng.uniform(-200,200)),T['s4']+.7+k*.24+j*.034,.05)
hit=wd('s4','Universi')+.12;put(S,thud(),hit-.012,.95);put(S,slap(.1,800,5000),hit-.01,.3);put(S,whoosh(.45,400,2600,.4),hit+.16,.16)
tv=T['s5']-.22;put(S,slap(.14),tv+.35,.3);td=wd('s5','visa')-.02;put(S,thud(),td-.01,.5);put(S,slap(.1),td-.01,.3);put(S,whoosh(.42,400,3000,.7),wd('s5','10,180')-.42,.2)
t1=wd('s5','10,180')-.05;u=0;k=0
while u<1.45:put(S,tick(1700+900*u),t1+u,.085,.3);u+=.034+.10*(u/1.5)**3;k+=1
put(S,thud(),t1+1.45,.28);t2=wd('s5','^It$')+.25;put(S,whoosh(.6,250,1400,.6),t2,.14,-.4);put(S,thud(),t2+.62,.22,-.4)
put(S,whoosh(2.2,180,1500,.45),T['s6']-.1,.3);put(S,whoosh(.9,250,1600,.6),T['s6']+.45,.16,-.3)
put(S,slap(.14),wd('s6','tax')+.15,.35,.4)
for k in range(8):put(S,tick(1900+k*110),wd('s6','within')-.25+k*.085,.2,-.4+.08*k)
r0=T['e1']-.34;u=tt(1.2);rs=bp(nz(1.2),900,7000)*(u/1.2)**2.4;put(S,norm(rs),r0-.45,.13);put(S,whoosh(1.5,200,2600,.5),r0,.4);put(S,thud(),r0+1.2,.5)
for k in range(6):put(S,pop(420*2**([0,2,4,7,9,12][k]/12)),T['e1']+.75+k*.07,.22,(.3,.6,.4,.2,-.1,-.3)[k])
put(S,slap(.12),T['e2']+.05,.25);put(S,slap(.12),wd('e2','follow')+.05,.22)
S=rev(S,.07)
peak=lambda x:np.abs(x).max()
mus=mus/np.sqrt((mus**2).mean())*.085;D=D*.5;mix=mus+D+S*.62
fo=int(.35*SR);mix[-fo:]*=np.linspace(1,0,fo)[:,None]
mix=np.tanh(mix*1.35)/1.35
for n,x in(('mix',mix),('mus',mus+D),('sfx',S*.62)):sf.write(f'audio/{n}.wav',x,SR)
print(len(ev),'notes; peak',peak(mix),'rms mus/drum/sfx',*(round(float(np.sqrt((x**2).mean())),4) for x in(mus,D,S*.62)))
