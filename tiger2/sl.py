import sys,glob; D=sys.argv[1]; sys.argv=['post.py']; exec(open('post.py').read().split('def main()')[0]); O=[]
for s,w,*_ in sorted([(t[0],t[1]) for t in TAGS+CHIPS]):
    t=WT(s,w)+.45; q=sorted(glob.glob(f'{D}/{s:02d}_*.jpg'))
    if not q: continue
    u=(t-st[s])/(st[s+1]-st[s]); u=float(np.interp(u,LF[s][1],LF[s][0])); im=Image.open(q[min(len(q)-1,int(u*len(q)))]).convert('RGBA').resize((W,HH)); im.alpha_composite(overlay(t)); O.append(im.convert('RGB').resize((270,480)))
B=Image.new('RGB',(6*274,-(-len(O)//6)*484)); [B.paste(o,(j%6*274,j//6*484)) for j,o in enumerate(O)]; B.save('build/sl.jpg')
