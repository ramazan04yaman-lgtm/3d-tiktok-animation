# Shot schedule + subtitle chunks (shared by renderer, SFX and music)
import json
T=json.load(open('build/timeline.json')); S=T['sentences']; D=T['duration']
KEYS=set('1914 FEIND MÄRCHEN WIRKLICH FLANDERN 50 NIEMANDSLAND LEBEN KALT HAUSE WEIHNACHTSBÄUME STILLE ZURÜCK ABO WAFFEN NIEMAND HÄNDE GESCHENKE SCHOKOLADE FAMILIEN FUSSBALL TORE ENTSETZT VIER MENSCH WEIHNACHTSFRIEDEN KOMMENTARE'.split())
IRIS={2,5,9,16}
shots=[]; words=[]; chunks=[]; d=1
for i,s in enumerate(S):
    st=s['t0'] if i else 0.0
    en=S[i+1]['t0'] if i+1<len(S) else s['t1']+0.6
    n=len(s['shots']); ln=(en-st)/n
    W=[1.5 if (i==0 and k==0) else 1.0 for k in range(n)]; cw=[sum(W[:k])/sum(W)*(en-st)+st for k in range(n+1)]
    for k,name in enumerate(s['shots']):
        shots.append({"n":name,"t0":round(cw[k],3),"t1":round(cw[k+1],3),"si":i,"first":k==0,"dir":d,"iris":k==0 and i in IRIS})
    d=-d
    base=len(words)
    for w in s['words']: words.append({**w,"key":w['w'].upper().strip('!') in KEYS})
    # chunks: max 3 words / 18 chars, break after punctuation
    cur=[]; caps=s['words']
    raw=[x for x in json.load(open('script.json'))[i]['cap'].split()]
    for j,w in enumerate(caps):
        cur.append(base+j); txt=' '.join(words[c]['w'] for c in cur)
        if len(cur)>=3 or len(txt)>=16 or raw[j][-1] in '.,:!?' or j==len(caps)-1:
            chunks.append(cur); cur=[]
shots[-1]['t1']=D+1
ch=[]
for k,c in enumerate(chunks):
    t0=words[c[0]]['t0']-0.05; nxt=words[chunks[k+1][0]]['t0']-0.05 if k+1<len(chunks) else D
    t1=min(nxt, words[c[-1]]['t1']+0.45)
    ch.append({"idx":c,"t0":round(t0,3),"t1":round(t1,3)})
json.dump({"duration":D,"shots":shots,"words":words,"chunks":ch},open('build/plan.json','w'),ensure_ascii=False,indent=0)
print(len(shots),'shots', 'max len', max(s['t1']-s['t0'] for s in shots[:-1]), 'dur',D)
