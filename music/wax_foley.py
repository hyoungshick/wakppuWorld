"""꾸덕한 왁스 소리: 왁뿌볼이 깨지는 소리를 처음부터 합성한다(녹음이나 다른 음원을 쓰지 않는다).
유리와 다른 점 셋: 높은 울림이 없다(5kHz 위는 거의 비운다), 한 번에 쨍 깨지지 않고 굵은 알갱이가 이어서 바스러진다, 끝에 말랑한 속이 찌걱한다.
쓰는 법: python3 music/wax_foley.py [옛 소리 폴더]   옛 소리가 있으면 귀에 들리는 크기(A 보정)를 거기에 맞춘다"""
import sys, os, wave, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR=44100; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio')
def rd(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
def wr(f,x):
    w=wave.open(f,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
def bp(x,lo,hi,n=2): return sosfilt(butter(n,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,n=2): return sosfilt(butter(n,f,'low',fs=SR,output='sos'),x)
def put(y,x,t,g=1.0):
    i=int(t*SR); n=min(len(x),len(y)-i)
    if n>0: y[i:i+n]+=x[:n]*g
def grain(R,f,d,q=2.2):
    """왁스 알갱이 하나: 둔하게 툭 부러진다. 울리지 않게 몇 번 떨고 곧 죽는다"""
    n=int(d*6*SR); t=np.arange(n)/SR; w=2**(0.5/q); nz=bp(R.standard_normal(n+400),f/w,min(f*w,15000),1)[400:]
    x=0.75*nz/(nz.std()+1e-9)*0.35+0.5*np.sin(2*np.pi*f*t*(1-0.25*t/t[-1])+R.uniform(0,6.28)); return x*np.exp(-t/d)*(1-np.exp(-t/0.0004))
def thump(f0,f1,d):
    n=int(d*5*SR); t=np.arange(n)/SR; f0*=1.25; f1*=1.25; f=f1+(f0-f1)*np.exp(-t/(d*0.5)); return 0.42*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)*(1-np.exp(-t/0.002))
def crunch(R,y,t0,span,n,flo,fhi,amp,dmin=0.003,dmax=0.011,shape=1.7):
    """바스러짐: 굵은 것부터 잔 것까지 이어진다. 뒤로 갈수록 뜸하고 작다"""
    for _ in range(n):
        u=R.random()**shape; f=np.exp(R.uniform(np.log(flo*1.5),np.log(fhi*1.6)));   # 휴대폰 스피커에서도 들리는 높이
        a=amp*(R.pareto(2.6)*0.5+0.35)*(1-0.72*u); d=R.uniform(dmin,dmax)*(1100/f)**0.35; put(y,grain(R,f,d),t0+u*span,min(a,amp*2.2))
def squelch(R,d,f0,f1,f2,rate=34):
    """찌걱: 끈끈한 속이 벌어졌다 붙는다. 낮은 잡음이 모음처럼 열렸다 닫히고, 기포가 불규칙하게 터진다"""
    n=int(d*SR); t=np.arange(n)/n; nz=R.standard_normal(n+800); out=np.zeros(n); H=256; win=np.hanning(H*2)
    for i in range(0,n-H*2,H):
        u=i/n; f=f0*(f1/f0)**(min(u*2.2,1)) if u<0.45 else f1*(f2/f1)**((u-0.45)/0.55); s=bp(nz[i:i+H*2+800],f*0.74,f*1.32,2)[800:]; s2=bp(nz[i:i+H*2+800],f*2.1,f*2.9,2)[800:]; out[i:i+H*2]+=(s+0.3*s2)*win
    ph=np.cumsum(rate*(1+0.55*np.interp(t,np.linspace(0,1,9),R.uniform(-1,1,9))))/SR; am=0.3+0.7*np.maximum(0,np.sin(2*np.pi*ph))**2.2; out*=am*np.sin(np.pi*t**0.6)**0.8; return out/(np.abs(out).max()+1e-9)
def finish(y,top=5600):
    y=lp(y,top,3); y=y-lp(y,55,1); y=np.tanh(y*1.5/(np.abs(y).max()+1e-9)*1.25); k=int(0.012*SR); y[-k:]*=np.linspace(1,0,k); return y
def make(kind,R):
    if kind=='crack0':   # 톡, 바작: 작은 금
        y=np.zeros(int(.22*SR)); put(y,thump(210,120,.014),0,.5); crunch(R,y,.0,.07,17,650,2600,.5); put(y,squelch(R,.1,420,760,430,40),.045,.2)
    elif kind=='crack1': # 콰득: 한 겹이 뭉개진다
        y=np.zeros(int(.38*SR)); put(y,thump(180,85,.028),0,.85); crunch(R,y,0,.035,14,480,1900,.7,.004,.013); crunch(R,y,.03,.17,34,560,2700,.42); put(y,squelch(R,.2,340,820,360,32),.09,.36)
    elif kind=='crack2': # 콰드득 찌걱: 통째로 부서지고 속이 드러난다
        y=np.zeros(int(.66*SR)); put(y,thump(165,62,.045),0,1.0); crunch(R,y,0,.05,22,380,1700,.8,.005,.016); crunch(R,y,.04,.13,30,480,2300,.55); crunch(R,y,.13,.3,40,600,2700,.3); put(y,squelch(R,.34,300,900,310,27),.13,.5)
    elif kind=='snap':   # 뚝: 두툼한 조각이 부러진다
        y=np.zeros(int(.14*SR)); put(y,thump(240,130,.012),0,.6); crunch(R,y,0,.022,8,600,2300,.75,.003,.009)
    elif kind=='burst':  # 퍼걱: 껍질이 다 벗겨진다. 덩어리들이 떨어지고 끈적하게 늘어진다
        y=np.zeros(int(1.1*SR)); put(y,thump(170,52,.07),0,1.1); crunch(R,y,0,.08,34,360,1800,.8,.005,.017); crunch(R,y,.07,.24,52,460,2500,.5); put(y,squelch(R,.42,280,980,290,24),.1,.6)
        for _ in range(9): u=R.random(); put(y,thump(R.uniform(190,330),R.uniform(110,170),.012),.3+u*.55,.3*(1-u*.6)); crunch(R,y,.3+u*.55,.03,4,600,2200,.24*(1-u*.6))
    elif kind=='flake':  # 바슥: 부스러기
        y=np.zeros(int(.13*SR)); crunch(R,y,0,.06,9,900,3000,.5,.002,.006)
    elif kind=='tinkle': # 후두둑: 부서진 왁스 조각이 땅에 떨어진다(전에는 유리 조각처럼 쨍그랑거렸다)
        y=np.zeros(int(1.0*SR))
        for _ in range(17): u=R.random()**1.2; g=.5*(1-u*.65)*R.uniform(.5,1); put(y,thump(R.uniform(260,520),R.uniform(170,260),.009),u*.8,g); crunch(R,y,u*.8,.016,3,700,2400,g*.7)
    elif kind=='peel':   # 쩌억: 겉왁스가 달라붙었다가 떨어진다
        y=np.zeros(int(.34*SR)); put(y,squelch(R,.27,380,1250,620,46),0,.7); crunch(R,y,.02,.2,24,700,2700,.34)
    return finish(y)
def aw(x):
    X=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/SR)+1e-9; f2=f*f; A=(12194**2*f2*f2/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2)))**2; return np.sqrt((X*A).sum())/len(x)*np.sqrt(len(x)/SR)
if __name__=='__main__':
    ref=sys.argv[1] if len(sys.argv)>1 else None
    for k,n in dict(crack0=4,crack1=4,crack2=4,snap=3,burst=2,flake=4,tinkle=3,peel=3).items():
        for i in range(1,n+1):
            f='fx_%s_%d.wav'%(k,i); y=make(k,np.random.default_rng(1000*(len(k)+ord(k[0])+ord(k[-1]))+i)); g=0.85/np.abs(y).max()
            if ref: g=min(0.97/np.abs(y).max(),max(0.4*g,g if False else aw(rd(os.path.join(ref,f)))/aw(y)))
            wr(os.path.join(OUT,f),y*g)
