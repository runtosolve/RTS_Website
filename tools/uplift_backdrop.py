#!/usr/bin/env python3
"""Build a hero backdrop file (format v2) from an LDPM base plate uplift result, cut open through the anchors.

The front half of the slab is left out. The cut face and the outer faces are the sections of the particle cells;
every cell moves rigidly with its particle, so cracks open as real gaps, with the cracked facets drawn dark behind
them. Plate, column stub and anchors are whole and carry their von Mises stress in 12 bands (blue 0 -> red: yield
stress of that part). The support ring and the load arrow are drawn as solids.

  julia tools/export_uplift.jl type2.jls <dir>
  python3 tools/uplift_backdrop.py <dir> <out.json> --title T [--deform 3]
"""
import argparse, base64, colorsys, json, os
import numpy as np
from scipy.spatial import cKDTree

ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('out'); ap.add_argument('--title', required=True)
ap.add_argument('--deform', type=float, default=3.0, help='drawn deformation x true scale')
ap.add_argument('--wmin', type=float, default=0.6, help='crack opening (mm, end of run) from which a facet is drawn')
ap.add_argument('--fy', type=float, nargs=2, default=[248, 586], help='yield stress of plate/column and anchors, MPa')
A = ap.parse_args(); K = A.deform
rd = lambda n, t='<f4': np.fromfile(os.path.join(A.dir, n), t)
X = rd('X.f4').reshape(-1, 3).astype(float); nn = len(X)
U = rd('u.f4').reshape(-1, nn, 3).astype(float); TH = rd('th.f4').reshape(-1, nn, 3).astype(float); nf = len(U)
fi, fj = rd('fi.i4', '<i4') - 1, rd('fj.i4', '<i4') - 1; V = rd('verts.f4').reshape(-1, 3, 3).astype(float); W = rd('w.f4')
sX = rd('sX.f4').reshape(-1, 3).astype(float); ns = len(sX); US = rd('us.f4').reshape(nf, ns, 3).astype(float)
VM = rd('vm.f4').reshape(nf, ns); cells = rd('cells.i4', '<i4').reshape(-1, 8) - 1; top = rd('top.i4', '<i4') - 1
H = rd('H.f8', '<f8').reshape(-1, 2); d = rd('d.f8', '<f8')
keep = [k for k in range(nf) if d[k] < 3.7 or (nf - 1 - k) % 3 == 0]      # the tail after the breakout needs fewer frames
U, TH, US, VM, d = U[keep], TH[keep], US[keep], VM[keep], d[keep]; nf = len(keep)
meta = [l.split() for l in open(os.path.join(A.dir, 'meta.txt'))]
ri, rw = map(float, next(m[1:3] for m in meta if m[0] == 'ring')); ax = list(map(float, next(m[1:5] for m in meta if m[0] == 'ax')))
bodies = [(int(m[1]) - 1, int(m[2])) for m in meta if m[0] == 'body']
L, B, Z = X.max(0); yc = ax[1]                                   # cut plane: through both anchor axes

P, D, F, T = [], [], [], []; base = 0                            # positions, displacement (nf x n x 3), value (nf x n), triangles
def add(p, disp, val, tri):
    global base
    p = np.asarray(p, float); val = np.broadcast_to(val, (nf, len(p)))
    P.append(p); D.append(disp); F.append(val); T.append(np.asarray(tri, int) + base); base += len(p)
def rigid(n, p): return K * (U[:, n][:, None] + np.cross(TH[:, n][:, None], (p - X[n])[None]))

# --- cell sections: the cells nearest to a plane, clipped to the back half of the slab ---
tone = np.random.default_rng(3).integers(1, 60, nn)
def clip(poly, n, c):                                            # keep n.p <= c
    out = []; s = poly @ n - c
    for i in range(len(poly)):
        j = (i + 1) % len(poly)
        if s[i] <= 0: out.append(poly[i])
        if s[i] * s[j] < 0: out.append(poly[i] + (poly[j] - poly[i]) * (s[i] / (s[i] - s[j])))
    return np.array(out)
def section(axis, at, lo, hi):
    uv = [a for a in range(3) if a != axis]
    ids = np.where(np.abs(X[:, axis] - at) < 26)[0]; q = X[ids][:, uv]; h2 = (X[ids, axis] - at) ** 2
    nb = cKDTree(q).query(q, k=min(70, len(q)))[1]
    rect = np.array([[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]], float)
    for a, n in enumerate(ids):
        poly = rect
        for b in nb[a][1:]:
            nrm = 2 * (q[b] - q[a]); c = q[b] @ q[b] + h2[b] - q[a] @ q[a] - h2[a]
            poly = clip(poly, nrm, c)
            if len(poly) < 3: break
        if len(poly) < 3: continue
        p = np.zeros((len(poly), 3)); p[:, axis] = at; p[:, uv] = poly
        add(p, rigid(n, p), tone[n], [(0, i, i + 1) for i in range(1, len(p) - 1)])
section(1, yc, (0, 0), (L, Z)); section(2, Z, (0, yc), (L, B))
section(0, 0, (yc, 0), (B, Z)); section(0, L, (yc, 0), (B, Z)); section(1, B, (0, 0), (L, Z))
ncut = base
p = np.array([[4, yc + 15, 4], [L - 4, yc + 15, 4], [L - 4, yc + 15, Z - 6], [4, yc + 15, Z - 6]])      # dark sheet behind the cut face, so no daylight shows through open cracks
add(p, np.zeros((nf, 4, 3)), 0, [(0, 1, 2), (0, 2, 3)])

# --- crack faces near the drawn faces, on the particles of both sides ---
c = V.mean(1)
near = (c[:, 1] > yc + 1) & ((c[:, 1] < yc + 14) | (c[:, 2] > Z - 8))
ks = np.where((W > A.wmin) & near)[0]
for k in ks:
    for n in (fi[k], fj[k]): add(V[k], rigid(n, V[k]), 0, [(0, 1, 2)])
ncrack = base - ncut

# --- steel: outer faces of the solid elements ---
HF = ((0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (0, 4, 7, 3), (4, 5, 6, 7))
q = np.concatenate([cells[:, f] for f in HF]); _, i, cnt = np.unique(np.sort(q, 1), axis=0, return_index=True, return_counts=True)
feature = []
for (a, b), fy in zip(bodies, A.fy):
    s = q[i[cnt == 1]]; s = s[(s[:, 0] >= a) & (s[:, 0] < b)]; use, inv = np.unique(s, return_inverse=True); s = inv.reshape(-1, 4)
    p = sX[use]; nrm = np.cross(p[s[:, 2]] - p[s[:, 0]], p[s[:, 3]] - p[s[:, 1]]); nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
    e = {}
    for f, r in enumerate(s):
        for m in range(4): e.setdefault(tuple(sorted((r[m], r[(m + 1) % 4]))), []).append(f)
    feature += [(x + base, y + base) for (x, y), fs in e.items() if len(fs) != 2 or nrm[fs[0]] @ nrm[fs[1]] < 0.5]
    add(p, K * US[:, use], 100 + np.minimum(VM[:, use] / fy, 1) * 119, np.vstack([s[:, [0, 1, 2]], s[:, [0, 2, 3]]]))

# --- support ring (back half, fixed) and load arrow (moves with the column top) ---
M = 40; phi = np.linspace(0, np.pi, M + 1); cx = np.where(np.cos(phi) > 0, max(ax[0], ax[2]), min(ax[0], ax[2]))
prof = [(ri, Z), (ri, Z + 12), (ri + rw, Z + 12), (ri + rw, Z)]
p = np.concatenate([np.c_[cx + r * np.cos(phi), yc + r * np.sin(phi), np.full(M + 1, z)] for r, z in prof]); t = []
for r in range(4):
    for m in range(M):
        g = [r * (M + 1) + m, r * (M + 1) + m + 1, (r + 1) % 4 * (M + 1) + m + 1, (r + 1) % 4 * (M + 1) + m]; t += [(g[0], g[1], g[2]), (g[0], g[2], g[3])]
for m in (0, M): g = [r * (M + 1) + m for r in range(4)]; t += [(g[0], g[1], g[2]), (g[0], g[2], g[3])]
add(p, np.zeros((nf, len(p), 3)), 250, t)
x0, y0, z0 = sX[top].mean(0); N = 20; an = np.arange(N) * 2 * np.pi / N
ring = lambda r, z: np.c_[x0 + r * np.cos(an), y0 + r * np.sin(an), np.full(N, z)]
rs = [ring(4, z0 + 2), ring(4, z0 + 50), ring(11, z0 + 50), ring(0.01, z0 + 80)]
t = [tt for r in range(3) for m in range(N) for o in [(r * N + m, r * N + (m + 1) % N)] for tt in ((o[0], o[1], o[1] + N), (o[0], o[1] + N, o[0] + N))]
p = np.concatenate(rs); add(p, np.repeat(K * US[:, top].mean(1)[:, None], len(p), 1), 254, t)

P = np.concatenate(P); D = np.concatenate(D, 1); F = np.round(np.concatenate(F, 1)).astype('u1'); T = np.concatenate(T); nv = len(P)
assert nv < 65536, nv
vmax = np.abs(D).max(); lo, hi = P.min(0), P.max(0)
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode(); hx = lambda c: '%02x%02x%02x' % tuple(round(255 * v) for v in c)
col = ['808080'] * 256; col[0] = '2a2725'; col[250] = '8a94a3'; col[254] = 'c70f8c'
for k in range(1, 60): g = 0.74 + 0.10 * k / 60; col[k] = hx((g, g * 0.99, g * 0.955))
for k in range(100, 220): col[k] = hx(colorsys.hsv_to_rgb((1 - min((k - 100) // 10, 11) / 11) * 240 / 360, 0.82, 0.96))
# load - displacement history, thinned; kf: position of every stored frame on it
hd, hp = np.r_[0, H[:, 0]] / 25.4, np.r_[0, H[:, 1]]
idx = np.unique(np.r_[np.linspace(0, len(hd) - 1, 260).round().astype(int), hp.argmax()])
kf = np.interp(d / 25.4, hd[idx], np.arange(len(idx)))
res = {'v': 2, 'title': A.title, 'field': '', 'palette': 'rgb', 'colors': col, 'nn': nv, 'nf': nf, 'nsv': nv, 'up': [0, 0, 1],
       'center': ((lo + hi) / 2).tolist(), 'size': float(L), 'amp': float(vmax), 'off': 0, 'idx': 16,
       'x': b64(P.astype('<f4')), 'disp': b64(np.round(D / vmax * 127).astype('i1')), 'fv': b64(F),
       'sv_node': b64(np.arange(nv).astype('<u2')), 'sv_off': b64(np.zeros(3 * nv, 'i1')), 'kf': [round(float(v), 2) for v in kf], 'grey': False,
       'charts': [{'title': 'Uplift load – column displacement', 'xlabel': 'Column displacement (in.)', 'ylabel': 'Uplift (kip)',
                   'x': [round(float(v), 5) for v in hd[idx]], 'y': [round(float(v), 2) for v in hp[idx]]}],
       'faces': b64(T.reshape(-1).astype('<u2')), 'edges': '', 'feature': b64(np.array(feature).reshape(-1).astype('<u2'))}
json.dump(res, open(A.out, 'w'), separators=(',', ':'), ensure_ascii=True)
print(f'cell sections {ncut}, crack faces {ncrack}, vertices {nv}, triangles {len(T)}, frames {nf}, peak {hp.max():.2f} kip at {hd[hp.argmax()]:.3f} in, '
      f'{os.path.getsize(A.out) / 1e6:.1f} MB')
