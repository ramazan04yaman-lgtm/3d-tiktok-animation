# Procedural score for video 14 (Weihnachtsfrieden 1914): own themes plus "Stille Nacht" (Gruber 1818, public domain), synthesised note by note.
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
    elif kind=='brass':
        ph=2*np.pi*f*np.cumsum(1+0.004*np.sin(2*np.pi*5*t))/sr; s=sum(np.sin(h*ph)*(1/h)*np.exp(-t*0.3*h) for h in range(1,10)); s*=np.minimum(1,t/0.06)*np.minimum(1,(dur-t)/0.1)
    elif kind=='drum': s=np.sin(2*np.pi*(f*(1+1.2*np.exp(-t*25)))*t)*np.exp(-t*6)+rng.standard_normal(len(t))*np.exp(-t*30)*0.4
    elif kind=='snare': s=rng.standard_normal(len(t))*np.exp(-t*22)*0.7+np.sin(2*np.pi*190*t)*np.exp(-t*30)*0.4
    elif kind=='trem':
        vib=1+0.004*np.sin(2*np.pi*5.5*t); ph=2*np.pi*f*np.cumsum(vib)/sr; s=sum(np.sin(h*ph)/h**1.3 for h in range(1,7))*(0.6+0.4*np.abs(np.sin(2*np.pi*7*t))); s*=np.minimum(1,t/0.1)*np.minimum(1,(dur-t)/0.15)
    a=min(len(s)-1,int(0.004*sr)); s[:a]*=np.linspace(0,1,a); return s
def put(t,s,g,buf=None):
    b=out if buf is None else buf; i=int(t*sr); j=min(N,i+len(s))
    if 0<=i<N: b[i:j]+=s[:j-i]*g
Em=[52,55,59]; C_=[48,55,60,64]; D_=[50,54,57,62]; B_=[47,54,59,63]; Am=[45,52,57,60]; G_=[43,55,59,62]; F_=[41,53,57,60]; E_=[52,56,59]
Dm=[50,53,57,62]; C2=[48,52,55,60]
TH=[(69,1.5),(64,.5),(69,1),(71,1),(72,1.5),(71,.5),(69,1),(67,1),(69,3),(64,1),(65,1.5),(67,.5),(69,1),(72,1),(71,2),(67,2),
    (69,1.5),(64,.5),(69,1),(71,1),(72,1),(74,1),(76,2),(77,1),(76,1),(74,1),(71,1),(72,2),(71,2),(69,4)]
PER=[(57,.5),(57,.5),(64,.5),(64,.5),(65,.5),(64,.5),(60,1),(57,.5),(57,.5),(64,.5),(67,.5),(65,.5),(64,.5),(62,1)]
PROG=[Am,F_,C2,G_,Am,Dm,E_,Am]
def theme(t0,t1,inst,lv,beat=0.5,oct=0,mel=None):
    mel=mel or TH; t=t0; k=0
    while t<t1-0.05:
        n,b=mel[k%len(mel)]; d=b*beat
        for ins,g in inst: put(t,note(m(n+oct+(12 if ins=='str' else 0)),min(d*1.02,t1-t+0.3),ins),g*lv)
        t+=d; k+=1
def bed(t0,t1,lv,beat,parts,prog=PROG):
    nb=int((t1-t0)/beat)
    for b in range(nb):
        tb=t0+b*beat; ch=prog[(b//4)%len(prog)]
        if 'pad' in parts and b%4==0: [put(tb,note(m(x),beat*4.2,'pad'),lv*0.05) for x in ch]
        if 'strpad' in parts and b%4==0: [put(tb,note(m(x+12),beat*4.1,'str'),lv*0.025) for x in ch[:3]]
        if 'bass' in parts and b%2==0: put(tb,note(m(ch[0]-12),beat*1.9,'bass'),lv*0.3)
        if 'ost' in parts: [put(tb+j*beat/4,note(m(ch[[0,1,2,1][j]%len(ch)]+12),beat*0.3,'str'),lv*0.03) for j in range(4)]
        if 'piz' in parts: put(tb,note(m(ch[b%len(ch)]+12),beat*0.4,'piz'),lv*0.14)
        if 'trem' in parts and b%4==0: put(tb,note(m(ch[0]),beat*4.1,'trem'),lv*0.05)
        if 'drum' in parts: put(tb,note(m(40),0.6,'drum'),lv*(0.55 if b%4==0 else 0.3))
        if 'drum2' in parts: put(tb+beat/2,note(m(45),0.4,'drum'),lv*0.22); put(tb+beat*0.75,note(m(45),0.4,'drum'),lv*0.15)
        if 'snare' in parts and b%2==1: put(tb,note(0,0.25,'snare'),lv*0.18)
        if 'tick' in parts: put(tb,note(0,0.02,'tick'),lv*0.25)
        if 'heart' in parts and b%2==0: put(tb,note(m(33),0.5,'drum'),lv*0.4); put(tb+0.18,note(m(33),0.5,'drum'),lv*0.28)
S=lambda i: st[i]
SH={x['n']:x for x in P['shots']}; at=lambda n,f: SH[n]['t0']+f*(SH[n]['t1']-SH[n]['t0'])
C3=[48,55,60,64]; F3=[41,53,57,60]; G7=[43,55,59,65]; Am3=[45,52,57,60]; Dm3=[50,53,57,62]; Em3=[40,55,59,64]
# Stille Nacht (C major, 6/8, unit = eighth note)
SN=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),
    (69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),
    (74,2),(74,1),(77,1.5),(74,.5),(71,1),(72,3),(76,3),(72,1.5),(67,.5),(64,1),(67,1.5),(65,.5),(62,1),(60,6)]
SNC=[C3,C3,C3,C3,G7,C3,F3,C3,F3,C3,G7,C3,C3,G7,C3,C3]  # one chord per 6/8 bar
def silent(t0,t1,u,inst,lv,oct=0,bass=True):
    theme(t0,t1,inst,lv,u,oct,SN); nb=int((t1-t0)/(6*u))+1
    for b in range(nb):
        tb=t0+b*6*u; ch=SNC[b%len(SNC)]
        if tb>=t1-0.1: break
        [put(tb,note(m(x),min(6*u*1.05,t1-tb+0.3),'pad'),lv*0.05) for x in ch]
        if bass: put(tb,note(m(ch[0]-12),6*u*0.9,'bass'),lv*0.25); put(tb+3*u,note(m(ch[2]-12),3*u*0.9,'bass'),lv*0.15)
        [put(tb+k*u,note(m(ch[1+k%3]+12),u*0.9,'piz'),lv*0.05) for k in (1,2,4,5)]
TH=[(69,1),(72,1),(76,2),(74,1),(72,1),(71,2),(69,1),(71,1),(72,2),(71,1),(69,1),(68,4)]
JOY=[(72,.5),(74,.5),(76,1),(79,1),(76,.5),(77,.5),(79,1),(81,1),(79,2),(77,.5),(76,.5),(74,1),(72,1),(74,1),(72,2)]
DM=[Dm3,[46,53,58,62],[45,52,57,61],Dm3]
bed(0,S(2),0.9,0.5,{'drum','pad','bass','trem'},DM); put(0,note(m(38),1.5,'timp'),0.7)
bed(S(2),S(5),0.8,0.55,{'piz','tick','pad'},[Am3,Dm3,Em3,Am3]); theme(S(2),S(5),[('pno',0.10)],0.8,0.55,0,TH)
# Heiligabend: quiet, tension -> trees light up
bed(S(5),S(6),0.6,0.6,{'pad','trem'},[Am3,F3,Dm3,G7])
silent(S(6),S(8),0.34,[('choir',0.06),('pno',0.08)],0.9,-12)
bed(S(8),S(9),0.8,0.45,{'piz','pad','tick'},[C3,F3,G7,C3])
bed(S(9),S(11),0.85,0.5,{'pad','strpad','piz'},[Am3,F3,C3,G7]); theme(S(9),S(11),[('str',0.04)],0.85,0.5,-12,TH)
bed(S(11),S(15),1.0,0.4,{'piz','bass','drum','tick','strpad'},[C3,F3,G7,C3]); theme(S(11),S(15),[('pno',0.11),('str',0.03)],1.0,0.4,0,JOY)
put(S(15),note(m(38),1.5,'timp'),0.85); [put(S(15),note(m(x),1.6,'brass'),0.06) for x in (38,50,57,62)]
bed(S(15),S(17),1.1,0.45,{'drum','drum2','snare','bass','trem','strpad'},DM)
silent(S(17),S(18),0.36,[('pno',0.12)],0.75,0,False)
put(S(18),note(m(36),1.5,'timp'),0.8)
silent(S(18),S(19),0.33,[('choir',0.06),('str',0.035),('pno',0.06)],1.1,-12)
bed(S(19),D-0.3,0.7,0.6,{'pad','piz'},[C3,F3,G7,C3]); theme(S(19),D-0.3,[('pno',0.13)],0.7,0.6,0,SN)
fi=int(0.05*sr); out[:fi]*=np.linspace(0,1,fi); fo=int(2.5*sr); out[-fo:]*=np.linspace(1,0,fo)
out=out/np.abs(out).max()*0.9
stc=np.stack([out,np.roll(out,int(0.012*sr))],1)
w=wave.open('build/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((stc*32767).astype(np.int16).tobytes()); print('music ok')
