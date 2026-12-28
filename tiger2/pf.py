import sys; sys.argv = ['film.py', 'n']; exec(open('film.py').read())
for j, q in enumerate(((-1.15, -.25, -.55, .10, -1.35), (-1.35, .35, -.6, .10, -1.2), (-1.0, -.9, -.4, .1, -.9), (-1.5, .1, .2, .1, .6))): PF = q; bild(5, 1.9, f'build/k{j}.jpg')
