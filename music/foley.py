"""Sound effects and ambience for Wak & Roll.
Sources: recorded percussion and nature samples inside GeneralUser GS 2.0.3 (the same soundfont that plays the music),
layered with modelled wax and jelly partials. Run: python3 music/foley.py  (writes audio/fx_*.wav, audio/amb_*.mp3 and the manifest entries)
"""
import struct, json, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, resample
SR=44100; SF2='/home/claude/sf/GU.sf2'; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio'); R=np.random.default_rng(7)
d=open(SF2,'rb').read()
def chunk(n):
    i=d.find(n); return i+8, struct.unpack('<I',d[i+4:i+8])[0]
ps,_=chunk(b'smpl'); ph,nh=chunk(b'shdr'); SM={}
for k in range(nh//46-1):
    r=d[ph+k*46:ph+k*46+46]; nm=r[:20].split(b'\0')[0].decode('latin1'); a,b,la,lb,sr=struct.unpack('<5I',r[20:40]); SM.setdefault(nm,(a,b,sr))
def raw(nm,rate=1.0,t0=0,t1=None):
    """recorded sample, resampled to 44.1 kHz at a playback rate"""
    a,b,sr=SM[nm]; x=np.frombuffer(d[ps+a*2:ps+b*2],'<i2').astype(np.float64)/32768; x=x[int(t0*sr):None if t1 is None else int(t1*sr)]
    n=max(8,int(len(x)*SR/sr/rate)); y=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x); return y/(np.abs(y).max()+1e-9)
def filt(x,kind,f,o=2): return sosfilt(butter(o,np.array(f)/(SR/2) if np.ndim(f) else f/(SR/2),kind,output='sos'),x)
hp=lambda x,f:filt(x,'highpass',f); lp=lambda x,f:filt(x,'lowpass',f); bp=lambda x,a,b:filt(x,'bandpass',[a,b])
def env(n,a,dcy): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/dcy)
def cut(x,dur,fade=0.02): x=x[:int(dur*SR)].copy(); m=min(len(x),int(fade*SR)); x[-m:]*=np.linspace(1,0,m); return x
def modal(fs,ds,dur,amps=None):
    t=np.arange(int(dur*SR))/SR; y=np.zeros_like(t)
    for i,(f,q) in enumerate(zip(fs,ds)): y+=(amps[i] if amps else 1/(1+i*0.5))*np.sin(2*np.pi*f*t+R.uniform(0,6))*np.exp(-t/q)
    return y*np.minimum(1,t/0.0006)
def nz(dur): return R.normal(0,0.3,int(dur*SR))
def mix(dur,*ls):
    y=np.zeros(int(dur*SR))
    for (t,g,x) in ls:
        i=int(t*SR); n=min(len(x),len(y)-i)
        if n>0: y[i:i+n]+=g*x[:n]
    return cut(y,dur)
def sweep(f0,f1,dur,dec,wob=0,wf=20):
    t=np.arange(int(dur*SR))/SR; f=f0*(f1/f0)**np.clip(t/dur*1.4,0,1)*(1+wob*np.sin(2*np.pi*wf*t)*np.exp(-t/dur*2)); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),0.004,dec)
# ── small building blocks
def chip(v): # one hard wax chip: castanet or wood click, very short, plus a brittle ring
    b=['Castanets','Claves','Wood Block Hard','Sticks'][R.integers(4)]; x=hp(cut(raw(b,R.uniform(1.3,2.6)),0.05),900); f=R.uniform(2400,5600)
    return v*mix(0.09,(0,0.8,x),(0,0.3,modal([f,f*1.58,f*2.31],[0.012,0.008,0.005],0.06)))
def chips(n,span,dur,v=0.5): return mix(dur,*[((R.uniform()**1.8)*span,1,chip(v*R.uniform(0.3,1))) for _ in range(n)])
def shell(v): return v*mix(0.2,(0,1,bp(cut(raw('Bone Crunch',R.uniform(1.2,1.6)),0.2),700,9000)))
def glassy(dur,n,v): return mix(dur,*[(R.uniform(0,dur*0.45),v*R.uniform(0.3,1),modal([f:=R.uniform(2200,4800),f*2.32,f*4.25],[0.11,0.05,0.025],0.3,[1,0.35,0.12])) for _ in range(n)])
def thump(f,v): return v*mix(0.25,(0,1,lp(cut(raw('Surdo Muted',f),0.24),500)),(0,0.4,lp(cut(raw('Foot Step',1.0),0.2),900)))
def bub(r,v): return v*cut(raw('Bubbles',r,R.uniform(0,0.4)),0.14,0.05)
def wet(dur,f0,f1,v): x=nz(dur); t=np.linspace(0,1,len(x)); y=bp(x,f0,f1); return v*y*np.sin(np.pi*t)**1.5
F={}
def add(k,n,g,gen): F[k]=[gen(i) for i in range(n)],g
add('fx_crack0',4,1,lambda i:mix(0.2,(0,0.9,shell(0.5)),(0,1,chips(5,0.05,0.18,0.7))))
add('fx_crack1',4,1,lambda i:mix(0.34,(0,1,shell(0.8)),(0.01,1,chips(10,0.12,0.3,0.7)),(0,0.5,thump(1.5,0.7))))
add('fx_crack2',4,1,lambda i:mix(0.6,(0,1,shell(1)),(0.03,0.6,shell(0.7)),(0.01,1,chips(20,0.3,0.55,0.75)),(0,0.8,thump(1.0,1)),(0.05,0.35,glassy(0.5,6,0.5))))
add('fx_thud',3,1,lambda i:mix(0.26,(0,1,thump(1.1+0.08*i,1)),(0,0.25,lp(cut(raw('Punch',1.0),0.12),1200))))
add('fx_tock',3,1,lambda i:mix(0.16,(0,1,cut(raw('Wood Block Med',0.72+0.05*i),0.14)),(0,0.3,thump(1.8,0.6))))
add('fx_tick',2,1,lambda i:cut(raw('Claves',1.5+0.12*i),0.06))
add('fx_squish',4,1,lambda i:mix(0.2,(0,0.8,wet(0.12,250,1500,1)),(0.015,0.55,bub(0.8+0.12*i,1)),(0,0.5,sweep(380,150,0.14,0.05))))
add('fx_goo',4,1,lambda i:mix(0.32,(0,0.8,wet(0.22,180,900,1)),(0.03,0.6,bub(0.55+0.07*i,1)),(0.11,0.4,bub(0.75,1)),(0.02,0.5,sweep(300,130,0.2,0.08))))
add('fx_pop',3,1,lambda i:mix(0.09,(0,1,sweep(430+30*i,900,0.07,0.022)),(0,0.4,cut(raw('Bottle Blow',2.0),0.03)),(0,0.35,hp(nz(0.006),1500))))
add('fx_boing',3,1,lambda i:mix(0.55,(0,1,sweep(170,330+25*i,0.5,0.15,0.13,17)),(0,0.5,sweep(340,640,0.45,0.09,0.13,17)),(0,0.35,cut(raw('Cuica Open',0.8+0.06*i),0.2,0.08)),(0,0.3,cut(raw('Kalimba-C3',0.8),0.3,0.1))))
add('fx_snap',3,1,lambda i:mix(0.12,(0,1,cut(raw('Castanets',1.2+0.1*i),0.07)),(0,0.7,shell(0.5))))
add('fx_creak',3,1,lambda i:hp(cut(raw('Door Creak',2.1+0.25*i,0.05),0.3,0.1),500))
add('fx_tinkle',3,1,lambda i:mix(1.0,(0,0.5,hp(cut(raw('Windchimes',1.1+0.1*i,0.15*i),0.95,0.4),1200)),(0.02,0.7,glassy(0.9,9,0.6))))
add('fx_flake',4,1,lambda i:mix(0.12,(0,1,chips(3,0.06,0.11,0.9))))
add('fx_ouch',2,1,lambda i:mix(0.22,(0,0.7,sweep(560,230,0.2,0.07)),(0,0.8,shell(0.5)),(0,0.4,wet(0.1,300,1200,1))))
add('fx_gone',2,1,lambda i:mix(0.5,(0,0.8,sweep(480,130,0.45,0.13,0.05,9)),*[(0.06+0.06*k,0.6,bub(1.4-0.15*k,1)) for k in range(4)]))
add('fx_wood',3,1,lambda i:cut(raw('Wood Block Hard',0.9+0.1*i),0.14))
add('fx_burst',2,1,lambda i:mix(1.1,(0,1,shell(1)),(0,0.9,thump(0.8,1)),(0.01,1,chips(26,0.4,0.7,0.8)),(0,0.5,sweep(230,820,0.24,0.09)),(0.08,0.6,glassy(1.0,14,0.6)),(0.05,0.3,hp(cut(raw('Windchimes',1.3),0.9,0.5),1500))))
add('fx_coat',2,1,lambda i:mix(0.6,(0,0.7,wet(0.4,350,3000,1)),(0.05,0.5,bub(0.9,1)),(0.18,0.5,bub(1.2,1)),(0.3,0.5,bub(1.5,1))))
add('fx_peel',3,1,lambda i:mix(0.3,*[(0.012*k*(1+0.05*k),0.3+0.03*k,chip(0.8)) for k in range(12)],(0,0.35,hp(cut(raw('Guiro Short',1.5+0.1*i),0.2),900))))
add('fx_stretch',3,1,lambda i:lp(cut(raw('Fret Slide',0.55+0.06*i),0.22,0.1),2600))
add('fx_rustle',4,1,lambda i:hp(cut(raw(['Shaker','Cabasa','Maracas','Shaker'][i],0.9+0.1*i),0.09,0.04),1800))
add('fx_dash',2,1,lambda i:mix(0.6,(0,0.9,wet(0.5,500,4500,1)),(0,0.5,sweep(260,900,0.4,0.16)),(0,0.3,hp(cut(raw('Breath Noise-1',1.0),0.4,0.2),600))))
add('fx_drip',4,1,lambda i:mix(0.5,(0,1,sweep(780+130*i,1500+170*i,0.08,0.03)),(0.012,0.35,modal([1500+170*i,2300+100*i],[0.12,0.06],0.4))))
add('fx_bird',4,1,lambda i:hp(cut(raw('Birds',0.95+0.07*i,0.1+0.35*i),0.7,0.25),1200))
add('fx_grass',4,1,lambda i:bp(cut(raw('Brush Swirl',1.4+0.2*i),0.16,0.09),1500,9000))
add('fx_marimba',1,1,lambda i:cut(raw('MarimbaC3',0.2834),0.7,0.3))
add('fx_glock',1,1,lambda i:cut(raw('Glockenspiel-G#4',2**(4/12)),1.0,0.4))
add('fx_kalimba',1,1,lambda i:cut(raw('Kalimba-C5',0.617),0.9,0.4))
add('fx_conga',2,1,lambda i:cut(raw(['Conga High Open','Tumba Low'][i],1.0),0.3,0.1))
add('fx_tom',2,1,lambda i:lp(cut(raw('Taiko Drum',1.0+0.06*i),0.5,0.2),900))
add('fx_shaker',2,1,lambda i:hp(cut(raw('Shaker',1.0+0.05*i),0.1,0.04),2500))
add('fx_gear',3,1,lambda i:mix(0.12,(0,1,cut(raw('Sticks',0.8+0.1*i),0.06)),(0.045,0.5,cut(raw('Claves',0.8),0.05))))
add('fx_cuckoo',1,1,lambda i:mix(0.8,(0,1,cut(raw('Ocarina-C#5',1.0),0.22,0.08)),(0.32,1,cut(raw('Ocarina-C#5',0.794),0.4,0.15))))
add('fx_frog',3,1,lambda i:lp(cut(raw('Guiro Long',0.55+0.09*i),0.28,0.06),2600))
# ── ambience: seamless loops, very quiet beds; events sit at random places in stereo
def loopbed(nm,rate,L):
    x=raw(nm,rate); n=int(L*SR); f=int(0.25*SR); out=np.zeros(n+f); i=0
    if len(x)<f*3: x=np.tile(x,int(np.ceil(f*3/len(x))))
    w=np.ones(len(x)); w[:f]=np.sqrt(np.linspace(0,1,f)); w[-f:]=np.sqrt(np.linspace(1,0,f)); x=x*w
    while i<n: m=min(len(x),n+f-i); out[i:i+m]+=x[:m]; i+=len(x)-f
    out[:f]=out[:f]*np.sqrt(np.linspace(0,1,f))+out[n:]*np.sqrt(np.linspace(1,0,f)); return out[:n]
def air(L,lo,hi,cyc): n=int(L*SR); X=np.fft.rfft(R.normal(0,1,n)); f=np.fft.rfftfreq(n,1/SR); X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); y=np.fft.irfft(X,n); t=np.arange(n)/n; return y/np.abs(y).max()*(0.6+0.4*np.sin(2*np.pi*cyc*t))
def amb(L,beds,evs):
    n=int(L*SR); y=np.zeros((n,2))
    for g,x,w in beds: y[:,0]+=g*x; y[:,1]+=g*np.roll(x,int(w*SR))
    for g,cnt,gen in evs:
        for _ in range(cnt):
            x=gen()*g*R.uniform(0.35,1); p=R.uniform(0.1,0.9); i=(R.integers(n)+np.arange(len(x)))%n; y[i,0]+=x*np.cos(p*np.pi/2); y[i,1]+=x*np.sin(p*np.pi/2)
    return y/np.abs(y).max()*0.7
L=20.0; tl=lambda x,dl,fb,n: mix(len(x)/SR+dl*n,*[(dl*k,fb**k,x) for k in range(n)])
# a clockwork bed must repeat exactly: 20 s holds 42 beats at 126 BPM
def clock():
    n=int(L*SR); y=np.zeros(n)
    for k in range(84): x=F['fx_gear'][0][k%3]*(0.5 if k%2 else 0.9); i=(int(k*n/84)+np.arange(len(x)))%n; y[i]+=x
    return y/np.abs(y).max()
A={1:amb(L,[(0.5,air(L,150,1400,2),0.21)],[(0.35,9,lambda:F['fx_bird'][0][R.integers(4)]),(0.05,5,lambda:hp(cut(raw('Windchimes',0.9),1.6,0.8),900))]),
 2:amb(L,[(0.42,lp(loopbed('Stream',0.85,L),3500),0.31),(0.2,air(L,90,700,2),0.17)],[(0.3,26,lambda:bub(R.uniform(0.6,1.3),1)),(0.22,9,lambda:F['fx_frog'][0][R.integers(3)]),(0.3,10,lambda:F['fx_drip'][0][R.integers(4)])]),
 3:amb(L,[(0.5,air(L,60,420,1),0.4),(0.12,lp(loopbed('Seashore',0.6,L),900),0.3)],[(0.5,17,lambda:tl(F['fx_drip'][0][R.integers(4)],0.21,0.45,5)),(0.05,6,lambda:tl(glassy(0.5,3,1),0.27,0.5,4))]),
 4:amb(L,[(0.4,air(L,200,2200,3),0.23),(0.1,hp(loopbed('Cabasa',1.0,L),4000),0.11)],[(0.4,16,lambda:F['fx_bird'][0][R.integers(4)]),(0.12,16,lambda:F['fx_grass'][0][R.integers(4)])]),
 5:amb(L,[(0.42,air(L,70,600,2),0.33),(0.3,lp(clock(),4500),0.012)],[(0.09,7,lambda:tl(cut(raw('Tubular Bells-C4',0.5),1.8,1.0),0.4,0.4,2))])}
# ── write
def wav(p,x):
    x=np.clip(x,-1,1); ch=1 if x.ndim==1 else 2; b=(x*32767).astype('<i2').tobytes(); open(p,'wb').write(b'RIFF'+struct.pack('<I',36+len(b))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,ch,SR,SR*2*ch,2*ch,16)+b'data'+struct.pack('<I',len(b))+b)
def loud(x): # energy of the loudest 50 ms, in dB
    e=np.convolve(hp(x,120)**2,np.ones(2205)/2205,'same'); return 10*np.log10(e.max()+1e-12)
if __name__=='__main__':
    LD={}; TUNED=('fx_marimba','fx_glock','fx_kalimba','fx_cuckoo')
    m=json.load(open(OUT+'/manifest.json')); S=m['sounds']; src='recorded GeneralUser GS 2.0.3 samples layered with modelled partials (music/foley.py)'
    for k in [k for k in S if k.startswith(('fx_','amb_'))]: del S[k]
    for k,(xs,g) in F.items():
        fs=[]
        for i,x in enumerate(xs):
            x=x/(np.abs(x).max()+1e-9)*0.85; nm=f'{k}_{i+1}.wav'; wav(f'{OUT}/{nm}',x); fs.append(nm)
        S[k]=dict(files=fs,gain=1,pitchVar=0.05,source=src)
        if k in TUNED: x=xs[0]; X=np.abs(np.fft.rfft(x*np.hanning(len(x)),SR*4)); X[:200*4]=0; S[k].update(pitchVar=0,hz=round(float(X.argmax()/4),1))
        LD[k]=(round(float(np.mean([loud(x/(np.abs(x).max()+1e-9)*0.85) for x in xs])),1),S[k].get('hz'))
    for w,y in A.items():
        n=len(y); pre=int(0.3*SR); z=np.concatenate([y[-pre:],y,y[:pre]]); wav('/tmp/a.wav',z); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/a.wav','-b:a','96k',f'{OUT}/amb_w{w}.mp3'],check=True)
        S[f'amb_w{w}']=dict(files=[f'amb_w{w}.mp3'],gain=1,lazy=True,loopStart=0.3,loopEnd=0.3+n/SR,source=src)
    json.dump(m,open(OUT+'/manifest.json','w'),ensure_ascii=False,indent=1)
    print(LD)
