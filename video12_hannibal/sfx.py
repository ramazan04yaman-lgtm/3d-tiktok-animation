# Procedural sound effects, cued from build/plan.json
import json, wave, numpy as np
sr=44100; P=json.load(open('build/plan.json')); D=P['duration']; N=int((D+1)*sr); L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(3)
def tt(d): return np.arange(int(d*sr))/sr
def env(x,a=0.005,r=0.05):
    n=len(x); ai=max(1,int(a*sr)); ri=max(1,min(n-1,int(r*sr))); e=np.ones(n); e[:ai]=np.linspace(0,1,ai); e[-ri:]*=np.linspace(1,0,ri); return x*e
def lp(x,a): # one-pole lowpass, a in (0,1)
    y=np.empty_like(x); acc=0.0
    for i in range(len(x)): acc+=a*(x[i]-acc); y[i]=acc
    return y
def lpv(x,a): # vectorised-ish lowpass via cumulative filtering on blocks (fast approx)
    from numpy.lib.stride_tricks import sliding_window_view
    k=max(1,int(1/a)); ker=np.ones(k)/k; return np.convolve(x,ker,'same')
noise=lambda d: rng.standard_normal(int(d*sr))
def put(t,x,g=1.0,pan=0.0):
    i=int(t*sr); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x)); x=x[:j-i]*g; L[i:j]+=x*(1-max(0,pan)); R[i:j]+=x*(1+min(0,pan))
# ---- synth bank
def whoosh(d=0.35,up=True):
    n=noise(d); t=tt(d); e=np.sin(np.pi*t/d)**2; x=lpv(n,0.15)*e; return x/np.abs(x).max()
def swish(d=0.18): return whoosh(d)*0.6
def boom(d=1.4):
    t=tt(d); f=40+60*np.exp(-t*8); x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*3); x+=lpv(noise(d),0.05)*np.exp(-t*10)*0.6; return env(x/np.abs(x).max(),0.002,0.3)
def pop():
    t=tt(0.12); x=noise(0.12)*np.exp(-t*60)+np.sin(2*np.pi*(900-3000*t)*t)*np.exp(-t*40); return x/np.abs(x).max()
def bloop():
    t=tt(0.18); f=300+900*t/0.18; x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*14); return env(x,0.003,0.03)
def click(): t=tt(0.04); return noise(0.04)*np.exp(-t*200)
def shot(): t=tt(0.25); x=noise(0.25)*np.exp(-t*30); x=lpv(x,0.3)+0.5*np.sin(2*np.pi*120*t)*np.exp(-t*25); return x/np.abs(x).max()
def snap(): t=tt(0.3); x=noise(0.3)*np.exp(-t*45)+np.sin(2*np.pi*(220-150*t)*t)*np.exp(-t*12)*0.6; return x/np.abs(x).max()
def hiss(d): x=noise(d); x=x-lpv(x,0.2); return env(x/np.abs(x).max(),0.05,0.1)
def wind(d):
    x=lpv(noise(d),0.02); t=tt(d); x*=0.6+0.4*np.sin(2*np.pi*0.3*t+1)*np.sin(2*np.pi*0.17*t); return env(x/np.abs(x).max(),0.2,0.3)
def jet(d=2.5):
    t=tt(d); x=lpv(noise(d),0.06)+0.3*np.sin(2*np.pi*(180-60*t/d)*t); e=np.exp(-((t-d/2)/(d/4))**2); return env(x*e/np.abs(x*e).max(),0.05,0.2)
def beep(f=1200,d=0.12): t=tt(d); return env(np.sin(2*np.pi*f*t),0.003,0.02)
def static(d): return env(noise(d)*0.5,0.01,0.05)
def zap(d):
    t=tt(d); x=np.sign(np.sin(2*np.pi*60*t))*0.5+np.sin(2*np.pi*120*t)*0.3; x*= (rng.random(len(t))<0.3)*0.7+0.3; x+=noise(d)*(rng.random(len(t))<0.02)*1.5; return env(x/np.abs(x).max(),0.005,0.05)
def powerdown(d=0.9): t=tt(d); f=420*np.exp(-t*3); x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*2); return env(x,0.002,0.1)
def clunk(): t=tt(0.25); x=np.sin(2*np.pi*90*t)*np.exp(-t*20)+noise(0.25)*np.exp(-t*60)*0.5; return x/np.abs(x).max()
def siren(d):
    t=tt(d); f=np.where((t*1.6)%1<0.5,960,770); x=np.sin(2*np.pi*np.cumsum(f)/sr)*0.6+0.25*np.sin(4*np.pi*np.cumsum(f)/sr); return env(x,0.05,0.2)
def shutter(): return np.concatenate([click(),np.zeros(int(0.03*sr)),click()*0.7])
def heart(): t=tt(0.5); b=lambda o: np.roll(np.sin(2*np.pi*55*t)*np.exp(-t*18),int(o*sr)); return b(0)+0.7*b(0.17)
def whistle(d=1.2,f0=1800,f1=500): t=tt(d); f=f0+(f1-f0)*t/d; return env(np.sin(2*np.pi*np.cumsum(f)/sr)*0.6,0.02,0.15)
def sting(): t=tt(1.0); x=sum(np.sin(2*np.pi*f*t) for f in [146.8,155.6,207.7])*np.exp(-t*2.5); x+=lpv(noise(1.0),0.1)*np.exp(-t*8)*0.5; return env(x/np.abs(x).max(),0.003,0.2)
def ding(): t=tt(1.2); x=(np.sin(2*np.pi*1318*t)+0.5*np.sin(2*np.pi*2637*t))*np.exp(-t*4); return env(x/1.5,0.002,0.2)
def sparkle(): x=np.zeros(int(0.9*sr)); 
def sparkle():
    out=np.zeros(int(1.0*sr))
    for k,f in enumerate([1568,1976,2349,3136,2637]): b=beep(f,0.35)*np.exp(-tt(0.35)*8); i=int(k*0.08*sr); out[i:i+len(b)]+=b*0.5
    return out
def sad(): out=np.zeros(int(1.6*sr))
def sad():
    out=np.zeros(int(1.8*sr))
    for k,f in enumerate([392,370,349,330]):
        d=0.35 if k<3 else 0.8; t=tt(d); x=(np.sign(np.sin(2*np.pi*f*t))*0.3+np.sin(2*np.pi*f*t))*np.exp(-t*1.5); x=lpv(x,0.25); i=int(k*0.33*sr); out[i:i+len(x)]+=env(x,0.01,0.05)*0.5
    return out
def tv(d): return env(lpv(noise(d),0.5)*0.4,0.01,0.01)
def creak(): t=tt(0.4); f=300+80*np.sin(2*np.pi*7*t); x=np.sin(2*np.pi*np.cumsum(f)/sr)*(rng.random(len(t))*0.5+0.5)*np.sin(np.pi*t/0.4); return lpv(x,0.3)
def saw(d): t=tt(d); x=noise(d)*(0.5+0.5*np.sin(2*np.pi*8*t))**2; return env(lpv(x,0.25),0.01,0.02)
def riser(d): t=tt(d); x=noise(d); x=x-lpv(x,0.05); return env(x*(t/d)**2,0.01,0.02)
def birds(d):
    out=np.zeros(int(d*sr))
    for k in range(int(d*3)):
        i=int(rng.random()*(d-0.3)*sr); tt_=tt(0.12); f=2500+1500*np.sin(2*np.pi*tt_/0.12); b=np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*tt_/0.12); out[i:i+len(b)]+=b*0.3
    return out
def blips(d): out=np.zeros(int(d*sr)); [out.__setitem__(slice(int(k*0.5*sr),int(k*0.5*sr)+int(0.08*sr)), beep(1500,0.08)*0.5) for k in range(int(d/0.5))]; return out
def accordion(d):
    t=tt(d); out=np.zeros(len(t)); notes=[(0,[293.7,349.2,440]),(0.5,[261.6,329.6,392]),(1.0,[293.7,349.2,440])]
    for st_,ch in notes:
        x=sum(np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*2.003*f*t) for f in ch)*(1+0.3*np.sin(2*np.pi*6*t)); w=((t>=st_*d)&(t<(st_+0.5)*d)); out+=x*w
    return env(out/np.abs(out).max(),0.05,0.3)
def kaching(): t=tt(1.0); x=(np.sin(2*np.pi*2093*t)+np.sin(2*np.pi*2637*t)*0.7+np.sin(2*np.pi*3136*t)*0.5)*np.exp(-t*5); return env(np.concatenate([click()*0.8,x/2]),0.001,0.2)
def rustle(d): x=noise(d); x=x-lpv(x,0.3); t=tt(d); return env(x*(0.5+0.5*np.abs(np.sin(2*np.pi*7*t))),0.02,0.05)*0.6
def chug(d): t=tt(d); x=noise(d)*np.maximum(0,np.sin(2*np.pi*3.2*t))**6; return env(lpv(x,0.2),0.05,0.1)
def trainwhistle(d=1.2): t=tt(d); x=sum(np.sin(2*np.pi*f*t) for f in (523,622,784))*np.minimum(1,t/0.1); return env(x/3,0.05,0.25)
def policewhistle(d=0.9): t=tt(d); x=np.sin(2*np.pi*(2800+200*np.sign(np.sin(2*np.pi*25*t)))*t); return env(x*0.6,0.01,0.1)
def steps(d,rate=6): out=np.zeros(int((d+0.1)*sr)); [out.__setitem__(slice(int(k/rate*sr),int(k/rate*sr)+int(0.06*sr)), (lpv(noise(0.06),0.3)*np.exp(-tt(0.06)*60))) for k in range(int(d*rate))]; return out
def gulls(d):
    out=np.zeros(int(d*sr))
    for k in range(int(d*1.5)):
        i=int(rng.random()*(d-0.5)*sr); t=tt(0.4); f=1400-600*t/0.4+200*np.sin(2*np.pi*12*t); b=np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*t/0.4); out[i:i+len(b)]+=b*0.35
    return out
def waves(d): x=lpv(noise(d),0.03); t=tt(d); return env(x*(0.5+0.5*np.sin(2*np.pi*0.25*t)),0.3,0.3)
def clang(): t=tt(1.2); x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in ((180,3),(437,4),(913,6),(1530,8))); x+=noise(1.2)*np.exp(-t*40); return env(x/np.abs(x).max(),0.001,0.3)
def door(): t=tt(0.5); x=np.sin(2*np.pi*70*t)*np.exp(-t*12)+noise(0.5)*np.exp(-t*25)*0.6; return x/np.abs(x).max()
def pressloop(d): out=np.zeros(int(d*sr)); [out.__setitem__(slice(int(k*0.42*sr),int(k*0.42*sr)+int(0.25*sr)), clunk()*0.7) for k in range(int(d/0.42))]; return out
def whisper_(d): x=noise(d); x=x-lpv(x,0.2); t=tt(d); return env(x*np.abs(np.sin(2*np.pi*3*t))*0.25,0.05,0.1)
def horn(): t=tt(0.7); f=np.where(t<0.3,420,330)*(1+0.03*np.sin(2*np.pi*30*t)); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*0.5+np.sin(2*np.pi*np.cumsum(f)/sr); return env(lpv(x,0.3),0.02,0.1)
def murmur(d): x=lpv(noise(d),0.08); t=tt(d); x*= 0.6+0.4*np.abs(np.sin(2*np.pi*1.7*t)*np.sin(2*np.pi*0.6*t)); return env(x/np.abs(x).max(),0.3,0.3)
def typewriter(d): out=np.zeros(int(d*sr)); k=0.0
    
def typewriter(d):
    out=np.zeros(int(d*sr)); tt_=0.0
    while tt_<d-0.1: c=click()*0.8; i=int(tt_*sr); out[i:i+len(c)]+=c; tt_+=0.06+rng.random()*0.07
    return out
def mg(d,rate=9.5):
    out=np.zeros(int(d*sr))
    for k in range(int(d*rate)):
        x=shot()*(0.8+0.2*rng.random()); i=int(k/rate*sr); n=min(len(x),len(out)-i)
        if n>0: out[i:i+n]+=x[:n]
    return out
def engine(d): t=tt(d); f=38+4*np.sin(2*np.pi*0.7*t); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*0.5+lpv(noise(d),0.1)*0.6; return env(lpv(x,0.25),0.1,0.2)
def thrum(d=0.8): t=tt(d); x=np.sin(2*np.pi*70*t)*(0.5+0.5*np.sign(np.sin(2*np.pi*9*t)))*np.exp(-t*2.5); return env(lpv(x,0.3),0.01,0.1)
def boing(): t=tt(0.5); f=200+150*np.sin(2*np.pi*9*t)*np.exp(-t*5); x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*6); return env(x,0.005,0.05)
def pecks(d,rate=5): out=np.zeros(int((d+0.1)*sr)); [out.__setitem__(slice(int(k/rate*sr),int(k/rate*sr)+int(0.04*sr)), click()*0.8) for k in range(int(d*rate))]; return out
def crunch(): t=tt(0.6); x=noise(0.6)*(rng.random(len(t))<0.15)*np.exp(-t*6); x+=np.sin(2*np.pi*80*t)*np.exp(-t*15); return env(x/np.abs(x).max(),0.002,0.1)
def bark():
    t=tt(0.22); f=520*np.exp(-t*4); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*0.4+np.sin(2*np.pi*np.cumsum(f*2)/sr)*0.5; x=lpv(x+noise(0.22)*0.4,0.35)*np.exp(-t*9); return env(x/np.abs(x).max(),0.005,0.05)
def ring(d):
    t=tt(d); x=(np.sin(2*np.pi*1200*t)+np.sin(2*np.pi*1500*t))*(np.sin(2*np.pi*22*t)>0)*((t%1.0)<0.6); return env(x*0.5,0.01,0.05)
def sniffs(d,rate=6): out=np.zeros(int((d+0.2)*sr)); [out.__setitem__(slice(int(k/rate*sr),int(k/rate*sr)+int(0.09*sr)), hiss(0.09)*0.8) for k in range(int(d*rate))]; return out
def crackle(d): t=tt(d); x=noise(d)*(rng.random(len(t))<0.02)*1.0+lpv(noise(d),0.03)*0.6; return env(x/np.abs(x).max(),0.1,0.2)
def cheer(d): x=murmur(d); x=x+lpv(noise(d),0.2)*0.5; return env(x/np.abs(x).max(),0.2,0.4)
def growl(d=0.9,f0=85):
    t=tt(d); f=f0+25*np.sin(2*np.pi*5*t)+15*rng.standard_normal(len(t)).cumsum()/np.sqrt(len(t)); x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*0.5+lpv(noise(d),0.08)*1.2
    x=lpv(x,0.25)*np.sin(np.pi*np.minimum(1,t/d))**0.6; return env(x/np.abs(x).max(),0.03,0.2)
def crickets(d):
    out=np.zeros(int(d*sr)); t=tt(0.05)
    for k in range(int(d*7)):
        i=int(rng.random()*(d-0.1)*sr); b=np.sin(2*np.pi*4200*t)*np.sin(np.pi*t/0.05)*(np.sin(2*np.pi*60*t)>0); out[i:i+len(b)]+=b*0.25
    return out
def snore(d): t=tt(d); x=lpv(noise(d),0.06)*np.maximum(0,np.sin(2*np.pi*0.45*t))**3; return env(x/np.abs(x).max(),0.2,0.2)
def shower_(d): x=noise(d); x=x-lpv(x,0.1); return env(x*0.5,0.2,0.2)
def gulp(): t=tt(0.18); f=180+300*t/0.18; x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*20); return env(x,0.003,0.03)
def fanfare():
    out=np.zeros(int(1.6*sr))
    for k,(f,d) in enumerate([(523,0.18),(659,0.18),(784,0.18),(1047,0.8)]):
        t=tt(d); x=sum(np.sign(np.sin(2*np.pi*f*h*t))/h for h in (1,2,3))*np.minimum(1,t/0.02); x=lpv(x,0.3); i=int(k*0.19*sr); out[i:i+len(x)]+=env(x,0.01,0.08)*0.4
    return out
def tick_(d,rate=2): out=np.zeros(int((d+0.1)*sr)); [out.__setitem__(slice(int(k/rate*sr),int(k/rate*sr)+int(0.02*sr)), noise(0.02)*np.exp(-tt(0.02)*300)*(1 if k%2 else 0.7)) for k in range(int(d*rate))]; return out
def splash(): t=tt(0.8); x=lpv(noise(0.8),0.3)*np.exp(-t*5); return env(x/np.abs(x).max(),0.005,0.2)
def oars(d): out=np.zeros(int((d+0.6)*sr)); [out.__setitem__(slice(int(k*1.0*sr),int(k*1.0*sr)+int(0.5*sr)), lpv(noise(0.5),0.15)*np.sin(np.pi*tt(0.5)/0.5)*0.6) for k in range(int(d))]; return out
def whiz(): t=tt(0.35); f=2400-1800*t/0.35; x=np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*t/0.35)*0.5+hiss(0.35)*0.3; return env(x,0.01,0.05)
def metal(): t=tt(0.8); x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in ((1850,6),(2730,8),(4100,10))); x+=noise(0.8)*np.exp(-t*60); return env(x/np.abs(x).max(),0.001,0.2)
def applause(d,dens=60):
    out=np.zeros(int((d+0.1)*sr)); n=int(d*dens)
    for k in range(n):
        i=int(rng.random()*d*sr); c=noise(0.03)*np.exp(-tt(0.03)*180); c=c-lpv(c,0.4); out[i:i+len(c)]+=c*(0.5+0.5*rng.random())
    return env(out/np.abs(out).max(),0.3,0.4)
def ovation(d): a=applause(d,90)[:int(d*sr)]; c=cheer(d)[:len(a)]; return env(a[:len(c)]*0.8+c*0.5,0.4,0.5)
def muffle(x,k=0.03): y=lpv(x,k); return y/np.abs(y).max()
def quillw(d): x=noise(d); x=x-lpv(x,0.15); t=tt(d); return env(x*(0.4+0.6*np.abs(np.sin(2*np.pi*4*t)))*0.35,0.02,0.05)
def ringing(d): t=tt(d); return env(np.sin(2*np.pi*3800*t)*0.12*(0.6+0.4*np.sin(2*np.pi*0.5*t)),0.3,0.5)
def hatpops(d,rate=3): out=np.zeros(int((d+0.2)*sr)); [out.__setitem__(slice(int(k/rate*sr),int(k/rate*sr)+len(pop())), pop()*0.5) for k in range(int(d*rate))]; return out
def hooves(d,rate=3.2):
    out=np.zeros(int((d+0.2)*sr))
    for k in range(int(d*rate)):
        for o in (0,0.07,0.16):
            i=int((k/rate+o)*sr); c=lpv(noise(0.05),0.25)*np.exp(-tt(0.05)*70)+np.sin(2*np.pi*140*tt(0.05))*np.exp(-tt(0.05)*60)*0.6; out[i:i+len(c)]+=c*(0.8 if o else 1)
    return out/np.abs(out).max()
def thud(): t=tt(0.35); x=np.sin(2*np.pi*(110-60*t)*t)*np.exp(-t*18)+lpv(noise(0.35),0.3)*np.exp(-t*40)*0.8; return env(x/np.abs(x).max(),0.001,0.05)
def warcry(d): t=tt(d); x=growl(d,110)*0.6+cheer(d)*0.7; x*=np.minimum(1,t/0.25); return env(x/np.abs(x).max(),0.1,0.4)
def lur(d=1.6,f=73): t=tt(d); x=sum(np.sin(2*np.pi*f*h*t+h)*(0.9**h) for h in range(1,9))*(1+0.04*np.sin(2*np.pi*5*t)); x=lpv(x,0.35); return env(x/np.abs(x).max(),0.15,0.4)
def cornu(): out=np.zeros(int(1.4*sr))
def cornu():
    out=np.zeros(int(1.5*sr))
    for k,(f,d) in enumerate([(220,0.25),(277,0.25),(330,0.9)]):
        t=tt(d); x=sum(np.sign(np.sin(2*np.pi*f*h*t))/h for h in (1,2))*np.minimum(1,t/0.03); x=lpv(x,0.25); i=int(k*0.26*sr); out[i:i+len(x)]+=env(x,0.01,0.1)*0.5
    return out
def march(d,rate=3.4):
    st=steps(d,rate); t=tt(len(st)/sr); jg=noise(len(st)/sr); jg=(jg-lpv(jg,0.3))*np.maximum(0,np.sin(2*np.pi*rate*t))**8*0.25; n_=min(len(st),len(jg)); x=st[:n_]+jg[:n_]; return x/np.abs(x).max()
def rain(d): x=noise(d); x=x-lpv(x,0.05); x=lpv(x,0.6); return env(x/np.abs(x).max(),0.3,0.3)
def thunder(d=2.5): t=tt(d); x=lpv(noise(d),0.02)*(np.exp(-t*1.5)+0.4*np.exp(-((t-0.4)/0.2)**2)); return env(x/np.abs(x).max(),0.01,0.5)
def laughs(d,rate=6.5):
    out=np.zeros(int((d+0.3)*sr))
    for k in range(int(d*rate)):
        t=tt(0.1); f=170+30*((k%3)-1); x=np.sign(np.sin(2*np.pi*f*t))*0.5+np.sin(2*np.pi*f*2*t); x=lpv(x+noise(0.1)*0.3,0.3)*np.sin(np.pi*t/0.1); i=int(k/rate*sr); out[i:i+len(x)]+=x*(1-0.4*((k//4)%2))
    return out/np.abs(out).max()
def caw(): t=tt(0.35); f=650-120*t; x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*0.4+noise(0.35)*0.5; x=lpv(x,0.3)*np.sin(np.pi*t/0.35)**0.5; return env(x/np.abs(x).max(),0.01,0.05)
def clink(): t=tt(0.5); x=(np.sin(2*np.pi*2900*t)+0.6*np.sin(2*np.pi*4300*t))*np.exp(-t*9); return env(x/1.6,0.001,0.1)
def arrowsrain(d): x=noise(d); x=x-lpv(x,0.1); t=tt(d); x*=0.5+0.5*np.abs(np.sin(2*np.pi*3*t)); return env(x/np.abs(x).max(),0.3,0.3)
def clash():
    a=metal()*0.6; b=thud()*0.7; a[:len(b)]+=b; return env(a,0.001,0.1)
def trumpet(d=1.1):
    t=tt(d); f=380+520*np.sin(np.pi*np.minimum(1,t/d*1.2))**0.7+18*np.sin(2*np.pi*11*t); ph=2*np.pi*np.cumsum(f)/sr
    x=sum(np.sign(np.sin(h*ph))/h for h in (1,2,3))*0.5+noise(d)*0.25; x=lpv(x,0.45)*np.minimum(1,t/0.05); return env(x/np.abs(x).max(),0.02,0.25)
def stomps(d,rate=1.6):
    out=np.zeros(int((d+0.5)*sr))
    for k in range(int(d*rate)):
        t=tt(0.4); x=np.sin(2*np.pi*(55-20*t)*t)*np.exp(-t*12)+lpv(noise(0.4),0.1)*np.exp(-t*20)*0.5; i=int(k/rate*sr); out[i:i+len(x)]+=x
    return out/np.abs(out).max()
def blizzard(d): x=wind(d); y=hiss(d)[:len(x)]*0.3; n_=min(len(x),len(y)); return env((x[:n_]+y[:n_])/1.3,0.3,0.3)
def rockfall():
    out=np.zeros(int(1.2*sr))
    for k in range(5): x=thud()*(0.9-k*0.12); i=int((k*0.13+rng.random()*0.05)*sr); out[i:i+len(x)]+=x
    return out/np.abs(out).max()
def sizzle(d): x=noise(d); x=x-lpv(x,0.3); t=tt(d); x*=0.6+0.4*(rng.random(len(t))>0.7); return env(x/np.abs(x).max()*0.7,0.1,0.3)
def crackk(): x=np.concatenate([snap(),crunch()*0.8]); return x/np.abs(x).max()
def slide(d=1.2): t=tt(d); x=noise(d); x=x-lpv(x,0.25); x*=0.6+0.4*np.sin(2*np.pi*3*t); return env(x/np.abs(x).max(),0.05,0.2)
for s in P['shots']:
    n=s['n']; t0=s['t0']; t1=min(s['t1'],D); d=t1-t0; at=lambda f: t0+f*d
    if t0>0: put(t0-0.08, whoosh(0.32) if s['first'] else swish(0.2), 0.2 if s['first'] else 0.09, 0.4*s['dir'])
    if n=='h_elephants': put(0,whoosh(0.9),0.3); put(t0,blizzard(d),0.35); put(t0,stomps(d),0.5); put(at(0.25),trumpet(1.1),0.35); put(at(0.15),pop(),0.3)
    if n=='h_snow': put(t0,blizzard(d),0.4); put(at(0.1),pop(),0.25); put(at(0.3),boing(),0.15)
    if n=='h_hannibal': put(t0,blizzard(d),0.3); put(at(0.35),sting(),0.3); put(at(0.45),pop(),0.3)
    if n=='map': put(at(0.05),rustle(0.6),0.4); put(at(0.3),clash(),0.35); put(t0,waves(d),0.12)
    if n=='rivals': put(at(0.1),pop(),0.3); put(at(0.25),pop(),0.3); put(at(0.4),clash(),0.4); put(at(0.5),pop(),0.25)
    if n=='hannibal': put(at(0.05),pop(),0.3); put(at(0.06),fanfare(),0.2); put(at(0.25),pop(),0.25)
    if n=='oath': put(t0,crackle(d),0.25); put(at(0.35),sting(),0.3); put(at(0.6),boom(0.9),0.3)
    if n=='romesea': put(t0,waves(d),0.3); put(t0,gulls(d),0.15); put(at(0.05),pop(),0.25)
    if n=='plan': put(at(0.25),rustle(0.6),0.35); put(at(0.35),whoosh(0.8),0.25); put(at(0.7),ding(),0.3)
    if n=='march': put(t0,march(d),0.45); put(t0,stomps(d,1.2),0.35); put(at(0.05),pop(),0.25); put(at(0.4),pop(),0.25)
    if n=='elephants': put(t0,stomps(d,2.0),0.55); put(at(0.5),trumpet(1.2),0.45); put(at(0.05),pop(),0.25)
    if n=='river': put(t0,waves(d),0.35); put(at(0.05),pop(),0.25); put(at(0.35),trumpet(0.9),0.35); put(at(0.45),pop(),0.25)
    if n=='raft': put(t0,waves(d),0.35); put(t0,oars(d),0.25); put(at(0.05),pop(),0.25); put(at(0.35),pop(),0.25); put(at(0.5),creak(),0.2)
    if n=='cta': put(t0,wind(d),0.15); put(at(0.2),trumpet(0.9),0.3); put(at(0.55),pop(),0.5); put(at(0.56),ding(),0.35); put(at(0.75),click(),0.5); put(at(0.76),sparkle(),0.3)
    if n=='alps': put(t0,wind(d),0.35); put(t0,march(d),0.2); put(at(0.05),boom(0.9),0.3)
    if n=='cliff': put(t0,blizzard(d),0.4); put(t0,steps(d,2),0.2); put(at(0.3),heart(),0.3); put(at(0.6),heart(),0.3); put(at(0.1),pop(),0.25)
    if n=='ambush':
        put(at(0.05),boom(0.9),0.4); put(t0,warcry(d),0.25)
        for k in range(int(d*1.2)+1): put(t0+0.4+k*0.8,rockfall(),0.35,(-1)**k*0.3); put(t0+0.5+k*0.8,clash(),0.2)
    if n=='slip': put(t0,slide(d),0.45); put(at(0.2),boing(),0.3); put(at(0.3),trumpet(0.8),0.3); put(at(0.1),pop(),0.25)
    if n=='boulder': put(t0,wind(d),0.2); put(at(0.25),boom(0.9),0.4); put(at(0.26),thud(),0.4)
    if n=='vinegar': put(t0,crackle(d),0.35); put(at(0.38),sizzle(d*0.4),0.45); put(at(0.74),crackk(),0.7); put(at(0.75),rockfall(),0.5); put(at(0.76),boom(0.9),0.35)
    if n=='summit': put(t0,wind(d),0.2); put(at(0.35),fanfare(),0.3); put(at(0.37),sparkle(),0.3); put(at(0.5),trumpet(1.0),0.3); put(at(0.4),cheer(1.5),0.2)
    if n=='losses': put(t0,blizzard(d),0.4); put(at(0.35),sad(),0.3); put(at(0.55),pop(),0.25)
    if n=='senate': put(t0,murmur(d),0.4); put(at(0.05),sting(),0.3); put(at(0.06),pop(),0.25)
    if n=='wins':
        put(t0,cheer(d),0.3)
        for f in (0.15,0.45,0.8): put(at(f*0.9),pop(),0.35); put(at(f*0.9+0.01),clash(),0.25)
    if n=='cannae': put(t0,march(d),0.4); put(at(0.08),pop(),0.3); put(at(0.38),pop(),0.3); put(at(0.02),boom(0.9),0.3)
    if n=='pincer': put(at(0.05),rustle(0.6),0.3); put(at(0.3),whoosh(1.0),0.25); put(at(0.6),whoosh(1.0),0.3)
    if n=='encircle':
        put(t0,warcry(d),0.35); put(at(0.7),boom(0.9),0.45); put(at(0.72),sting(),0.3)
        for k in range(int(d*2)): put(t0+0.3+k*0.5,clash(),0.15,(-1)**k*0.4)
    if n=='defeat': put(t0,wind(d),0.2); put(at(0.15),boom(0.9),0.35); put(at(0.3),sad(),0.35)
    if n=='walls': put(at(0.05),pop(),0.3); put(t0,warcry(d),0.2); put(at(0.5),thud(),0.2)
    if n=='zama': put(at(0.05),pop(),0.25); put(at(0.12),cornu(),0.45); put(at(0.3),trumpet(1.2),0.45); put(at(0.35),stomps(d*0.6,4),0.4); put(at(0.72),boom(0.9),0.4)
    if n=='finale_title': put(t0,boom(),0.8); put(t0+0.1,sparkle(),0.35); put(t0+0.3,trumpet(1.3),0.35)
    if n=='question': put(t0,sparkle(),0.35); put(t0+0.4,ding(),0.35); put(t0+1.2,bloop(),0.35); put(t0+1.3,bloop(),0.3)
m=max(np.abs(L).max(),np.abs(R).max()); st=np.stack([L,R],1)/m*0.9
w=wave.open('build/sfx.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes()); print('sfx ok', m)
