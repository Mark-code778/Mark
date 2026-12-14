# Звуки (поп / вжух / удар) и фоновая музыка синтезом + сведение с голосом → out/mix.wav
import json,numpy as np,soundfile as sf,subprocess
SR=44100;DUR=95.66;rng=np.random.default_rng(1)
def env(n,a=0.005,d=None):
    t=np.arange(n)/SR;e=np.minimum(1,t/a);return e*np.exp(-t/(d or 0.08))
def pop():
    n=int(.14*SR);t=np.arange(n)/SR;f=500+1400*t/.14;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.002,.05)
def whoosh():
    n=int(.4*SR);x=rng.standard_normal(n);x=np.convolve(x,np.ones(30)/30,'same');t=np.arange(n)/n;return x*np.sin(np.pi*t)**2*1.6
def hit():
    n=int(.45*SR);t=np.arange(n)/SR;f=120*np.exp(-t*6)+45;return (np.sin(2*np.pi*np.cumsum(f)/SR)+.3*rng.standard_normal(n)*np.exp(-t*40))*env(n,.002,.18)
fx=np.zeros(int((DUR+1)*SR))
def put(x,t,g):
    i=int(t*SR);fx[i:i+len(x)]+=g*x[:len(fx)-i]
ev=json.load(open('out/events.json'));last=-1
for k,s in enumerate(ev):
    if k: put(whoosh(),max(0,s['t0']-.12),.35)
    for e in sorted(s['els'],key=lambda e:e['at']):
        if e['at']-last<.12 or e['at']<s['t0']+.03: continue
        put(pop(),e['at'],.45);last=e['at']
for t in [33.38,59.32,70.48,85.96,91.32]: put(hit(),t,.8)
# музыка: 104 BPM, C–G–Am–F, мягкие щипки + бочка/хэт
bpm=104;beat=60/bpm;mus=np.zeros_like(fx)
chords=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]]
hz=lambda m:440*2**((m-69)/12)
def pl(m,l,g):
    n=int(l*SR);t=np.arange(n)/SR;return g*(np.sin(2*np.pi*hz(m)*t)+.35*np.sin(4*np.pi*hz(m)*t))*env(n,.004,.25)
b=0;t=0
while t<DUR+1:
    c=chords[(b//4)%4]
    for j,m in enumerate([c[0]-12]+c): 
        if j==0 or b%2==0 or j==1+(b%3): pass
    put_m=lambda x,tt:None
    i=int(t*SR)
    seq=[pl(c[0]-12,.5,.5)] + [pl(c[(b+j)%3]+12,.3,.22) for j in range(1)]
    for x in seq: mus[i:i+len(x)]+=x[:len(mus)-i]
    h=int((t+beat/2)*SR);x=pl(c[(b+1)%3]+12,.25,.16);mus[h:h+len(x)]+=x[:len(mus)-h]
    # бочка на 1 и 3, хэт на слабые доли
    if b%2==0:
        n=int(.25*SR);tt=np.arange(n)/SR;k_=np.sin(2*np.pi*np.cumsum(60+90*np.exp(-tt*30))/SR)*np.exp(-tt*14);mus[i:i+n]+=.6*k_[:len(mus)-i]
    n=int(.05*SR);hh=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*90)*.12;mus[h:h+n]+=hh[:len(mus)-h]
    b+=1;t+=beat
mus=mus/np.abs(mus).max();fx=fx/max(1,np.abs(fx).max())
fade=np.ones_like(mus);fl=int(1.5*SR);fade[-fl:]=np.linspace(1,0,fl);mus*=fade
sf.write('out/fx.wav',fx.astype(np.float32),SR);sf.write('out/music.wav',mus.astype(np.float32),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','input/voice.mp3','-i','out/fx.wav','-i','out/music.wav','-filter_complex',
 '[0]aresample=44100,volume=1.0[v];[1]volume=-12dB[f];[2]volume=-23dB[m];[v][f][m]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[a]',
 '-map','[a]','out/mix.wav'],check=True)
print('ok')
