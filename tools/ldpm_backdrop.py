#!/usr/bin/env python3
"""Build a hero backdrop file (format v2, as tools/extract_backdrop.py writes) from an LDPM.jl beam test,
drawn like a lab test rather than a contour plot.

* Each face of the specimen is split into cells, one per surface particle (Voronoi in the face plane). Every
  cell moves rigidly with its particle (translation and rotation), so cracks open as real gaps between cells.
* The cracked facets (crack opening above a threshold at the end of the run) are drawn dark, once attached to
  each of their two particles, so the crack faces show inside the gaps.
* Steel supports (pin and roller), a loading plate and a load arrow are added as solid parts.

Input: <prefix>.txt / <prefix>.bin from the LDPM export script (all particle motions and the cracked facets).

  python3 tools/ldpm_backdrop.py <prefix> <out.json> [--deform 25] [--frames 30] [--title T]

Field values in the file (palette "concrete"): 0 crack face, 1…201 concrete tone, 250 steel, 254 load arrow.
"""
import argparse, base64, json
import numpy as np
from scipy.spatial import Delaunay

ap = argparse.ArgumentParser()
ap.add_argument('prefix'); ap.add_argument('out')
ap.add_argument('--deform', type=float, default=25.0, help='drawn deformation × true scale')
ap.add_argument('--frames', type=int, default=30)
ap.add_argument('--title', default='Plain concrete beam · three-point bending to fracture')
A = ap.parse_args()

lines = open(A.prefix + '.txt').read().split('\n')
h = lines[0].split(); nn, nf, nc = map(int, h[:3]); L, B, H, S = map(float, h[3:7])
delta = [0.0] + list(map(float, lines[1].split())); load = [0.0] + list(map(float, lines[2].split()))
ints = lambda s: np.array(list(map(int, s.split())), int) - 1           # Julia → 0-based
surf, sup1, sup2, lnodes, cfi, cfj = (ints(lines[i]) if lines[i].strip() else np.array([], int) for i in range(3, 9))
raw = np.fromfile(A.prefix + '.bin', '<f4').astype(np.float64); o = 0
def take(n, shape):
    global o; a = raw[o:o + n].reshape(shape); o += n; return a
X = take(3 * nn, (nn, 3)); U = take(3 * nn * nf, (nf, nn, 3)); TH = take(3 * nn * nf, (nf, nn, 3))
CV = take(9 * nc, (nc, 3, 3)); CW = take(nc * nf, (nf, nc))
U = np.concatenate([np.zeros((1, nn, 3)), U]); TH = np.concatenate([np.zeros((1, nn, 3)), TH]); nf += 1
keep = sorted(set(round(i * (nf - 1) / (A.frames - 1)) for i in range(A.frames)))
K = A.deform

P, D, F, T = [], [], [], []      # vertex positions, per-frame displacement (nk × 3), field value, triangles
def rigid(node, pts):            # displacement of points carried by particle `node`, every kept frame
    r = pts - X[node]
    return np.stack([K * (U[k, node] + np.cross(TH[k, node], r)) for k in keep], axis=1)   # npts × nk × 3
def add(pts, disp, val, tris):
    base = len(P); P.extend(pts); D.extend(disp); F.extend([val] * len(pts)); T.extend([[base + a, base + b, base + c] for a, b, c in tris])

# --- surface cells: Voronoi of the surface particles in each face plane, clipped to the face ---
rng = np.random.default_rng(3); tone = rng.uniform(0, 1, nn)
hi = np.array([L, B, H]); tol = 1e-6 * L
def clip(poly, p0, nrm):          # keep the part of poly with (x − p0)·nrm ≤ 0
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]; da, db = np.dot(a - p0, nrm), np.dot(b - p0, nrm)
        if da <= 0: out.append(a)
        if da * db < 0: out.append(a + (b - a) * (da / (da - db)))
    return out
for ax in range(3):
    u_, v_ = [a for a in range(3) if a != ax]
    for side in (0.0, hi[ax]):
        ids = surf[np.abs(X[surf, ax] - side) < tol]
        uv = X[ids][:, [u_, v_]]
        tri = Delaunay(uv); ptr, nbr = tri.vertex_neighbor_vertices
        rect = [np.array(p, float) for p in ((0, 0), (hi[u_], 0), (hi[u_], hi[v_]), (0, hi[v_]))]
        for k, n in enumerate(ids):
            poly = rect
            for j in nbr[ptr[k]:ptr[k + 1]]:
                poly = clip(poly, (uv[k] + uv[j]) / 2, uv[j] - uv[k])
                if len(poly) < 3: break
            if len(poly) < 3: continue
            pts = np.zeros((len(poly), 3)); pts[:, ax] = side; pts[:, u_] = [q[0] for q in poly]; pts[:, v_] = [q[1] for q in poly]
            add(pts, rigid(n, pts), 1 + round(200 * tone[n]), [(0, i, i + 1) for i in range(1, len(poly) - 1)])
ncell = len(P)

# --- crack faces: each cracked facet on both of its particles ---
for f in range(nc):
    for n in (cfi[f], cfj[f]):
        add(CV[f], rigid(n, CV[f]), 0, [(0, 1, 2)])

# --- test set-up: steel supports (fixed), loading plate and load arrow (move with the load nodes) ---
def box(lo, hi_):
    c = np.array([[lo[0], lo[1], lo[2]], [hi_[0], lo[1], lo[2]], [hi_[0], hi_[1], lo[2]], [lo[0], hi_[1], lo[2]],
                  [lo[0], lo[1], hi_[2]], [hi_[0], lo[1], hi_[2]], [hi_[0], hi_[1], hi_[2]], [lo[0], hi_[1], hi_[2]]])
    q = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return c, [t for a, b, cc, d in q for t in ((a, b, cc), (a, cc, d))]
def prism(xc, half, zt, zb, y0, y1):   # triangular support, apex up at (xc, zt)
    c = np.array([[xc, y0, zt], [xc - half, y0, zb], [xc + half, y0, zb], [xc, y1, zt], [xc - half, y1, zb], [xc + half, y1, zb]])
    return c, [(0, 1, 2), (3, 5, 4), (0, 3, 4), (0, 4, 1), (0, 2, 5), (0, 5, 3), (1, 4, 5), (1, 5, 2)]
still = lambda pts: np.zeros((len(pts), len(keep), 3))
xs1, xs2, xm = (L - S) / 2, (L + S) / 2, L / 2
for xc in (xs1, xs2):
    c, t = prism(xc, 14, 0, -22, -12, B + 12); add(c, still(c), 250, t)
c, t = box((xs1 - 26, -16, -30), (xs1 + 26, B + 16, -22)); add(c, still(c), 250, t)      # pin: base plate
c, t = box((xs2 - 26, -16, -34), (xs2 + 26, B + 16, -28)); add(c, still(c), 250, t)      # roller: base plate on rods
for dx in (-12, 0, 12):
    ang = np.linspace(0, 2 * np.pi, 13)[:-1]; r = 3.0; zc = -25
    ring = lambda y: np.c_[xs2 + dx + r * np.cos(ang), np.full(12, y), zc + r * np.sin(ang)]
    c = np.vstack([ring(-12), ring(B + 12)]); t = [tt for i in range(12) for tt in ((i, (i + 1) % 12, 12 + (i + 1) % 12), (i, 12 + (i + 1) % 12, 12 + i))]
    add(c, still(c), 250, t)
ul = np.stack([K * U[k, lnodes].mean(0) for k in keep])                                   # nk × 3, load-point motion
mover = lambda pts: np.repeat(ul[None], len(pts), axis=0)
c, t = box((xm - 12, -8, H), (xm + 12, B + 8, H + 7)); add(c, mover(c), 250, t)           # loading plate
ang = np.linspace(0, 2 * np.pi, 17)[:-1]; ya = B / 2
tipz, conez, topz, rs, rc = H + 9, H + 30, H + 95, 3.2, 8.5
ring = lambda z, r: np.c_[xm + r * np.cos(ang), ya + r * np.sin(ang), np.full(16, z)]
pts = np.vstack([[[xm, ya, tipz]], ring(conez, rc), ring(conez, rs), ring(topz, rs), [[xm, ya, topz]]])
t = [(0, 1 + (i + 1) % 16, 1 + i) for i in range(16)]                                      # cone
t += [(1 + i, 1 + (i + 1) % 16, 17 + (i + 1) % 16) for i in range(16)] + [(1 + i, 17 + (i + 1) % 16, 17 + i) for i in range(16)]
t += [(17 + i, 17 + (i + 1) % 16, 33 + (i + 1) % 16) for i in range(16)] + [(17 + i, 33 + (i + 1) % 16, 33 + i) for i in range(16)]
t += [(49, 33 + i, 33 + (i + 1) % 16) for i in range(16)]
add(pts, mover(pts), 254, t)

P = np.array(P); D = np.array(D).transpose(1, 0, 2); F = np.array(F, 'u1'); T = np.array(T)    # D: nk × nv × 3
nv = len(P); vmax = np.abs(D).max() or 1.0
assert nv < 65536, nv
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
lo, hi2 = P.min(0), P.max(0)
res = {'v': 2, 'title': A.title, 'field': '', 'palette': 'concrete', 'nn': nv, 'nf': len(keep), 'nsv': nv,
       'up': [0, 0, 1], 'center': ((lo + hi2) / 2).tolist(), 'size': float(L), 'amp': vmax, 'off': 0, 'idx': 16,
       'x': b64(P.astype('<f4')), 'disp': b64(np.round(D / vmax * 127).astype('i1')), 'fv': b64(np.tile(F, len(keep))),
       'sv_node': b64(np.arange(nv).astype('<u2')), 'sv_off': b64(np.zeros(3 * nv, 'i1')),
       'kf': keep, 'grey': False,
       'charts': [{'title': 'Load – midspan deflection', 'xlabel': 'Midspan deflection (mm)', 'ylabel': 'Load (kN)',
                   'x': [round(v, 5) for v in delta], 'y': [round(v / 1000, 3) for v in load]}],
       'faces': b64(T.reshape(-1).astype('<u2')), 'edges': b64(np.array([], '<u2')), 'feature': b64(np.array([], '<u2'))}
json.dump(res, open(A.out, 'w'), separators=(',', ':'))
print(f"surface cells {ncell} vertices, cracked facets {nc}, vertices {nv}, triangles {len(T)}, frames {len(keep)}/{nf}, "
      f"peak load {max(load) / 1000:.1f} kN, drawn deformation ×{K:g}")
