# Procedural score for video 10 (Varusschlacht): own battle theme in D minor, synthesised note by note.
# Follows the story: dark hook, Roman march, intrigue, the trap, battle drums, silence, Augustus, epic finale.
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
Dm=[50,53,57]; Gm=[43,55,58,62]; Bb=[46,53,58,62]; C_=[48,55,60,64]; A_=[45,52,57,61]; F_=[41,53,57,60]
TH=[(62,.5),(62,.5),(65,1),(69,2),(67,1),(65,.5),(64,.5),(62,2),(60,1),(62,1),(64,1),(65,1),(64,4),
    (69,.5),(69,.5),(70,1),(72,2),(70,1),(69,.5),(67,.5),(65,2),(64,1),(65,1),(67,1),(64,1),(62,4)]
PROG=[Dm,Bb,C_,A_,Dm,Bb,Gm,Dm]  # one chord per 4 beats
def theme(t0,t1,inst,lv,beat=0.5,oct=0):
    t=t0; k=0
    while t<t1-0.05:
        n,b=TH[k%len(TH)]; d=b*beat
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
        if 'drum' in parts: put(tb,note(m(38),0.6,'drum'),lv*(0.55 if b%4==0 else 0.3)); 
        if 'drum2' in parts: put(tb+beat/2,note(m(43),0.4,'drum'),lv*0.22); put(tb+beat*0.75,note(m(43),0.4,'drum'),lv*0.15)
        if 'snare' in parts and b%2==1: put(tb,note(0,0.25,'snare'),lv*0.18)
        if 'march' in parts: put(tb,note(0,0.2,'snare'),lv*(0.16 if b%2 else 0.1)); put(tb+beat*0.75,note(0,0.15,'snare'),lv*0.06)
        if 'tick' in parts: put(tb,note(0,0.02,'tick'),lv*0.25)
        if 'heart' in parts and b%2==0: put(tb,note(m(31),0.5,'drum'),lv*0.4); put(tb+0.18,note(m(31),0.5,'drum'),lv*0.28)
S=lambda i: st[i]
# 0-1 hook: dark drums + low drone + slow theme fragment on strings
bed(0,S(2),1.0,0.6,{'drum','pad','bass','trem'}); theme(0.6,S(2),[('str',0.06)],1.0,0.6,-12)
# 2-3 Rome: march + brass theme
bed(S(2),S(4),1.0,0.5,{'march','bass','strpad'},[F_,C_,Bb,C_]); theme(S(2)+0.25,S(4),[('brass',0.05),('str',0.03)],1.0,0.5)
# 4-6 Varus, Arminius: intrigue (pizzicato + pad)
bed(S(4),S(6),0.9,0.55,{'piz','pad','bass'},[Dm,Gm,A_,Dm])
bed(S(6),S(7),1.0,0.55,{'pad','heart','trem','bass'},[Dm,Bb,A_,A_])
# 7 CTA: light pizz + ticks
bed(S(7),S(8),0.9,0.5,{'piz','tick','pad'},[Dm,F_,C_,A_])
# 8-9 report + warn: rising tension (tremolo + drums)
bed(S(8),S(10),1.0,0.5,{'trem','ost','bass','drum'},[Dm,Dm,Bb,A_])
# 10 laugh: light, ironic pizz
bed(S(10),S(11),0.8,0.4,{'piz','tick'},[F_,C_])
# 11-12 column, mud, ride: heavy slow drums + low strings
bed(S(11),S(13),1.0,0.65,{'drum','pad','bass','strpad','heart'},[Dm,Bb,Gm,A_])
# 13-14 ambush + battle: full drums, ostinato, brass theme
bed(S(13),S(15),1.2,0.42,{'drum','drum2','snare','ost','bass','strpad'}); theme(S(13)+0.84,S(15),[('brass',0.06),('str',0.035)],1.2,0.42)
# 15 aftermath: almost silence, sad choir
for j,ch in enumerate([Dm,Bb,Gm,A_]): seg=(S(16)-S(15))/4; [put(S(15)+j*seg,note(m(x+12),seg+0.5,'choir'),0.035) for x in ch[:3]]
# 16 Augustus: big hit + low brass
for x in [38,50,57,62]: put(S(16),note(m(x),2.2,'brass'),0.07)
put(S(16),note(m(38),1.5,'drum'),0.8); bed(S(16)+1.5,S(17),0.9,0.55,{'trem','bass','drum'},[Dm,A_])
# 17 numbers + Rhine: solemn theme
bed(S(17),S(18),1.0,0.55,{'strpad','bass','pad','drum'}); theme(S(17),S(18),[('str',0.05),('choir',0.04)],1.0,0.55)
# 18 finale: epic tutti
bed(S(18),S(19),1.25,0.45,{'drum','drum2','ost','bass','strpad'}); theme(S(18),S(19),[('brass',0.07),('str',0.04),('choir',0.04)],1.25,0.45)
# 19 question: soft reprise
bed(S(19),D-0.3,0.8,0.6,{'pad','piz'}); theme(S(19),D-0.3,[('pno',0.15)],0.8,0.6,12)
fi=int(0.05*sr); out[:fi]*=np.linspace(0,1,fi); fo=int(2.5*sr); out[-fo:]*=np.linspace(1,0,fo)
out=out/np.abs(out).max()*0.9
stc=np.stack([out,np.roll(out,int(0.012*sr))],1)
w=wave.open('build/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((stc*32767).astype(np.int16).tobytes()); print('music ok')
