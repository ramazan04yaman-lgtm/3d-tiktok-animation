# Procedural score for video 09: own piano/strings writing + Beethoven's "Ode an die Freude" melody (public domain, 1824),
# synthesised note by note. Follows the story: muffled hook, bright Vienna, fading hearing, silence, then the full ode.
import numpy as np, wave, json
sr=44100; P=json.load(open('build/plan.json')); D=P['duration']+0.5
T=json.load(open('build/timeline.json'))['sentences']; st=[s['t0'] for s in T]+[P['duration']+0.5]
N=int(D*sr); out=np.zeros(N); rng=np.random.default_rng(1)
m=lambda n:440*2**((n-69)/12)
def sm(x,k):
    k=max(1,int(k)); return np.convolve(x,np.ones(k)/k,'same')
def note(f,dur,kind):
    t=np.arange(int(dur*sr))/sr
    if kind=='pno':
        s=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(2.2+h*1.3))/h**1.1 for h in (1,2,3,4,5)); s+=0.15*np.sin(2*np.pi*f*t*1.002)*np.exp(-t*1.5)
        s*=np.minimum(1,(dur-t)/0.05)
    elif kind=='str':
        vib=1+0.005*np.sin(2*np.pi*5.2*t); ph=2*np.pi*f*np.cumsum(vib)/sr
        s=sum(np.sin(h*ph+h)/h**1.2 for h in range(1,8))+sum(np.sin(h*ph*1.003)/h**1.2 for h in range(1,6))*0.7
        s*=np.minimum(1,t/0.09)*np.minimum(1,(dur-t)/0.12)
    elif kind=='choir':
        vib=1+0.006*np.sin(2*np.pi*5.0*t+1); ph=2*np.pi*f*np.cumsum(vib)/sr
        s=sum(np.sin(h*ph)*(1.0 if h in (1,2) else 0.5 if h in (3,4) else 0.2)/h for h in range(1,9))
        s+=0.5*sum(np.sin(h*ph*0.997+2)/h for h in (1,2,3)); s*=np.minimum(1,t/0.15)*np.minimum(1,(dur-t)/0.15)
    elif kind=='pad':
        s=sum(np.sin(2*np.pi*f*k*t+k)/k for k in (1,2,3))*np.minimum(1,t/0.6)*np.minimum(1,(dur-t)/0.6)
    elif kind=='bass': s=(np.sin(2*np.pi*f*t)+0.4*np.sin(4*np.pi*f*t))*np.exp(-t*2.5)
    elif kind=='timp': s=np.sin(2*np.pi*(f*(1+0.3*np.exp(-t*30)))*t)*np.exp(-t*3.5)+rng.standard_normal(len(t))*np.exp(-t*40)*0.3
    elif kind=='piz': s=(np.sin(2*np.pi*f*t)+0.5*np.sin(4*np.pi*f*t))*np.exp(-t*9)
    elif kind=='tick': s=rng.standard_normal(len(t))*np.exp(-t*400)
    a=min(len(s)-1,int(0.004*sr)); s[:a]*=np.linspace(0,1,a); return s
def put(t,s,g,buf=None):
    b=out if buf is None else buf; i=int(t*sr); j=min(N,i+len(s))
    if 0<=i<N: b[i:j]+=s[:j-i]*g
D_=[50,54,57]; A_=[45,52,57,61]; Dm=[50,53,57]; Am=[45,52,57,60]; G_=[43,55,59,62]; Bb=[46,53,58,62]
# --- Ode an die Freude (D major), (midi, beats)
P1=[(66,1),(66,1),(67,1),(69,1),(69,1),(67,1),(66,1),(64,1),(62,1),(62,1),(64,1),(66,1)]
ODE=P1+[(66,1.5),(64,.5),(64,2)]+P1+[(64,1.5),(62,.5),(62,2)]+[(64,1),(64,1),(66,1),(62,1),(64,1),(66,.5),(67,.5),(66,1),(62,1),(64,1),(66,.5),(67,.5),(66,1),(64,1),(62,1),(64,1),(57,2)]+P1+[(64,1.5),(62,.5),(62,2)]
HAR='DADA DADD ADAD DADD'.replace(' ','')  # one chord per 2 beats (32 half-bars)
HAR=[c for c in 'DADADADA'+'DADADAAD'+'ADADADAA'+'DADADAAD']
def ode(t0,t1,inst,lv,beat=0.6,oct=0,harm=True):
    t=t0; k=0
    while t<t1-0.05:
        n,b=ODE[k%len(ODE)]; d=b*beat
        for ins,g in inst:
            if ins in ('str','choir','pno'): put(t,note(m(n+oct+(12 if ins=='str' else 0)),min(d*1.05,t1-t+0.3),ins),g*lv)
        t+=d; k+=1
    if harm:
        nb=int((t1-t0)/beat)
        for b in range(nb):
            tb=t0+b*beat; ch=D_ if HAR[(b//2)%32]=='D' else A_
            if b%2==0:
                for ins,g in inst:
                    if ins=='pad': [put(tb,note(m(x),beat*2.1,'pad'),g*lv*0.5) for x in ch]
                    if ins=='bass': put(tb,note(m(ch[0]-12),beat*1.8,'bass'),g*lv)
                    if ins=='timp' and b%4==0: put(tb,note(m(ch[0]-12),1.2,'timp'),g*lv)
            for ins,g in inst:
                if ins=='piz': put(tb+beat/2,note(m(ch[(b%3)]+12),beat*0.4,'piz'),g*lv)
                if ins=='alb': [put(tb+j*beat/4,note(m(ch[[0,2,1,2][j]]+12),beat*0.3,'pno'),g*lv) for j in range(4)]
def own(t0,t1,prog,lv,beat,inst):  # own accompaniment / motif (not the ode)
    nb=int((t1-t0)/beat); mot=[0,2,1,2]
    for b in range(nb):
        tb=t0+b*beat; ch=prog[(b//4)%len(prog)]
        if 'alb' in inst: [put(tb+j*beat/4,note(m(ch[mot[j]%len(ch)]+12),beat*0.35,'pno'),lv*0.16) for j in range(4)]
        if 'arp' in inst and b%2==0: [put(tb+j*beat*0.5,note(m(ch[j%len(ch)]+24),beat*0.9,'pno'),lv*0.14) for j in range(4)]
        if 'mel' in inst and b%4==0: put(tb,note(m(ch[-1]+24),beat*3.5,'pno'),lv*0.22)
        if 'bass' in inst and b%2==0: put(tb,note(m(ch[0]-12),beat*1.9,'bass'),lv*0.3)
        if 'pad' in inst and b%4==0: [put(tb,note(m(x),beat*4.2,'pad'),lv*0.05) for x in ch]
        if 'tick' in inst: put(tb,note(0,0.02,'tick'),lv*0.25)
S=lambda i: st[i]
# 0-1 hook: muffled, sad piano + pad
hook=np.zeros(N); out_save=out; out=hook
own(0,S(2),[Dm,Bb,G_,A_],0.9,0.75,{'arp','pad','bass'})
out=out_save; out+=sm(hook,30)*1.6
# 2-3 Vienna / genius: bright classical piano
own(S(2),S(4),[D_,G_,A_,D_],1.0,0.42,{'alb','mel','bass'})
# 4-6 hearing fades: minor, slower, getting thinner
fade=np.zeros(N); out_save=out; out=fade
own(S(4),S(7),[Dm,Am,Bb,A_],0.85,0.7,{'arp','pad','bass'})
out=out_save; k=np.ones(N); i0,i1=int(S(4)*sr),int(S(7)*sr); k[i0:i1]=np.linspace(1,0.35,i1-i0); out+=sm(fade,3)*k
# 7 CTA: light pizzicato + ticks
own(S(7),S(8),[D_,A_],0.9,0.5,{'tick','bass','pad'}); ode(S(7),S(8),[('piz',0.12)],1,0.5,harm=True)
# 8-9 music in his head -> composing: ode on soft piano, building
ode(S(8),S(10),[('pno',0.2),('pad',0.12),('bass',0.15)],1.0,0.62,oct=12)
# 10-12 premiere -> choir: strings, timpani, choir at 12
ode(S(10),S(12),[('str',0.07),('pad',0.12),('bass',0.25),('timp',0.4),('piz',0.06)],1.0,0.58)
ode(S(12),S(13)-0.1,[('str',0.08),('choir',0.11),('pad',0.14),('bass',0.3),('timp',0.5)],1.15,0.58)
# 13-14: the music stops -> near silence (low drone)
put(S(13)+0.3,note(m(38),S(15)-S(13),'pad'),0.05)
# 15 turn: swelling pad
for j,ch in enumerate([D_,G_,A_]): [put(S(15)+j*(S(16)-S(15))/3,note(m(x),(S(16)-S(15))/3+0.6,'pad'),0.05+0.02*j) for x in ch]
# 16-17 ovation: full ode tutti
ode(S(16),S(18),[('str',0.09),('choir',0.12),('pad',0.14),('bass',0.3),('timp',0.5)],1.2,0.56)
# 18 finale: big D chord + timpani roll
for x in D_+[62,66,69,74]: put(S(18),note(m(x),S(19)-S(18)+0.5,'str'),0.05)
for k_ in range(14): put(S(18)+k_*0.07,note(m(38),0.4,'timp'),0.18*(1-k_/14))
put(S(18)+1.0,note(m(38),1.5,'timp'),0.6)
# 19 question: soft piano ode
ode(S(19),D-0.3,[('pno',0.18),('pad',0.08)],0.9,0.62,oct=12)
fi=int(0.05*sr); out[:fi]*=np.linspace(0,1,fi); fo=int(2.5*sr); out[-fo:]*=np.linspace(1,0,fo)
out=out/np.abs(out).max()*0.9
stc=np.stack([out,np.roll(out,int(0.012*sr))],1)
w=wave.open('build/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((stc*32767).astype(np.int16).tobytes()); print('music ok')
