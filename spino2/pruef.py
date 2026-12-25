import sys; sys.argv = ['film.py', 'n']; exec(open('film.py').read().split("if mode == 'v':")[0])
for k, u in ((4, .4), (9, .9)):
    bild(k, u * DUR[k], None, True)
    for A_ in (S, K):
        for T in A_.teile:
            if T['o'].hide_render: continue
            m = T['o'].data; n = len(m.vertices); q = np.empty(n * 3, 'f4'); m.vertices.foreach_get('co', q); q = q.reshape(-1, 3); e = np.empty(len(m.edges) * 2, 'i4'); m.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); r0 = np.linalg.norm(T['v'][e[:, 0]] - T['v'][e[:, 1]], axis=1); r1 = np.linalg.norm(q[e[:, 0]] - q[e[:, 1]], axis=1); b = r1 > .25; print(k, A_.art, T['n'], 'gedehnt', int(b.sum()), 'max', round(float(r1.max()), 2), 'Ruhe max', round(float(r0.max()), 2), T['v'][e[b][:4, 0]].round(2).tolist())
