from entwurf import *; L = [k[2][1] for k in K if k[2][0] == 'g']; L = list(dict.fromkeys(L)); B = Image.new('RGB', (5 * 384, -(-len(L) // 5) * 216))
for j, n in enumerate(L): B.paste(g(n, .97, 3.).resize((380, 213)), (j % 5 * 384, j // 5 * 216))
B.save('build/g.jpg')
