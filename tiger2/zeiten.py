# Schätzt Felix' Wortzeiten aus früheren Aufnahmen -> zeiten.json (Zeitplan der gerenderten Bilder)
import json, numpy as np, re
sil = lambda w: max(1, len(re.findall(r'[aeiouyäöü]+', w.lower()))); X, Y, P, C = [], [], [], []
for f in ('../elefant/build/timeline.json', '../baer2/build/timeline.json'):
    try: T = json.load(open(f))['sentences']
    except FileNotFoundError: print('fehlt', f); continue
    for i, s in enumerate(T):
        ws = s['words']
        for a, b in zip(ws, ws[1:]): (C if a['w'].endswith(',') else X).append(b['s'] - a['s'] if a['w'].endswith(',') else (len(a['w']), sil(a['w']))); (None if a['w'].endswith(',') else Y.append(b['s'] - a['s']))
        if i + 1 < len(T): P.append(T[i + 1]['words'][0]['s'] - ws[-1]['s'] - .055 * len(ws[-1]['w']))
A = np.c_[np.ones(len(X)), np.array(X)]; k, *_ = np.linalg.lstsq(A, np.array(Y), rcond=None); d = lambda w: 1.028 * float(max(.1, k @ [1, len(w.strip('.,')), sil(w)])); cp = float(np.median(C)) ; pp = float(np.median(P)); print('Modell', k, 'Komma', cp, 'Pause', pp)
def plan(S):
    t = .25; out = []
    for i, s in enumerate(S):
        a = t; W = []
        for w in s.split():
            e = t + d(w); W.append(dict(w=w, s=round(t, 3), e=round(e, 3))); t = e + (max(0, cp - .42) if w[-1] == ',' else 0)
        out.append(dict(i=i, text=s, start=a, end=t, words=W)); t += max(.2, pp - .08)
    return dict(duration=round(t + .5, 3), sentences=out)
for n in ('elefant', 'baer2'):
    try: print(n, 'geschätzt', plan(json.load(open(f'../{n}/script.json')))['duration'], 'echt', json.load(open(f'../{n}/build/timeline.json'))['duration'])
    except FileNotFoundError: pass
Z = plan(json.load(open('script.json'))); print('tiger', Z['duration'], [round(s['end'] - s['start'], 1) for s in Z['sentences']]); json.dump(Z, open('zeiten.json', 'w'), ensure_ascii=False, indent=0); json.dump(Z, open('build/timeline.json', 'w'), ensure_ascii=False)
