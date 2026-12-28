import glob; from entwurf import *
L=[(i,sorted(glob.glob(f'build/b/{b}_*.[jp][pn]g'))) for i,b in enumerate(BK)]; L=[(i,p) for i,q in L for p in (q[:1]+q[-1:] if len(q)>1 else q)]
B=Image.new('RGB',(6*320,-(-len(L)//6)*180))
for j,(i,p) in enumerate(L): im=(aufplan(p) if p.endswith('png') else Image.open(p)).resize((318,179)); ImageDraw.Draw(im).text((4,2),str(i+1),font=F(26),fill='yellow'); B.paste(im,(j%6*320,j//6*180))
B.save('build/bb.jpg'); print(len(L))
