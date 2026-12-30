#!/usr/bin/env python3
"""Hero backdrop file (format v2) of steel stud walls bearing on a CLT floor, the front half of the panel cut away.

Input: the JSON that read_viewer() of tools/extract_backdrop.py returns for the ShowMeFEA page, field 'sn' (bearing
stress perpendicular to the grain, psi). The panel is drawn in wood tones that turn red as the stress reaches --fcp;
on the cut face the stress is interpolated between the lamination interfaces. Steel is plain gray.

  python3 tools/clt_backdrop.py clt.json out.json --title T [--deform 12] [--fcp 769]
"""
import argparse, base64, json, os, re
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--title', required=True)
ap.add_argument('--deform', type=float, default=12.0); ap.add_argument('--fcp', type=float, default=769.0)
A = ap.parse_args(); d = json.load(open(A.src)); nn, nf, npv = d['nn'], d['nf'], d['npv']; H = 35.0          # lamination, mm
x = np.array(d['x'], float).reshape(nn, 3); U = np.array(d['disp'], float).reshape(nf, nn, 3); fv = np.array(d['fv'], float).reshape(nf, nn)
part = np.array(d['node_part']); names = d['parts']; sv = np.array(d['sv_node']); T = np.array(d['faces']).reshape(-1, 3); T = sv[T[(T < npv).all(1)]]
E = np.array(d['feature']).reshape(-1, 2); E = sv[E[(E < npv).all(1)]]
wood = np.array(['CLT' in n for n in names]); iswood = wood[part] & (part >= 0)
P, D, F, TT, EE = [], [], [], [], []; base = 0
def add(p, disp, val, tri, edg=()):
    global base
    P.append(p); D.append(disp); F.append(np.broadcast_to(val, (nf, len(p)))); TT.append(np.asarray(tri, int).reshape(-1, 3) + base)
    if len(edg): EE.append(np.asarray(edg, int) + base)
    base += len(p)
tone = lambda v, l: np.clip(v / A.fcp, 0, 1) * 99 + (0 if l % 2 == 0 else 100)       # palette row: grain along the wall / across it
# steel
s = T[~iswood[T].any(1)]; use = np.unique(s); m = np.zeros(nn, int); m[use] = np.arange(len(use)); e = E[np.isin(E, use).all(1)]
add(x[use], U[:, use], 220, m[s], m[e])
# panel, back half, one vertex set per lamination
w = T[iswood[T].all(1)]; w = w[(x[w][:, :, 1] >= -1e-6).all(1)]; lay = np.clip((x[w][:, :, 2].mean(1) - 1e-3) // H, 0, 4).astype(int)
for l in range(5):
    s = w[lay == l]; use = np.unique(s); m[use] = np.arange(len(use)); add(x[use], U[:, use], tone(fv[:, use], l), m[s])
# cut face at y = 0: nodes on the interfaces, joined through each lamination
cut = iswood & (np.abs(x[:, 1]) < 1e-3)
lev = [np.where(cut & (np.abs(x[:, 2] - H * k) < 1e-3))[0] for k in range(6)]; lev = [a[np.argsort(x[a, 0])] for a in lev]
print('nodes on the cut at each interface', [len(a) for a in lev])
xs = np.unique(np.round(np.concatenate([x[a, 0] for a in lev]), 3)); n = len(xs)
at = lambda a, q: np.array([np.interp(xs, x[a, 0], q[k, a]) for k in range(nf)])
for l in range(5):
    q = [np.stack([at(lev[l + s], U[:, :, c]) for c in range(3)], 2) for s in (0, 1)]; v = [at(lev[l + s], fv) for s in (0, 1)]
    p = np.vstack([np.c_[xs, np.zeros(n), np.full(n, H * (l + s))] for s in (0, 1)]); i = np.arange(n - 1)
    add(p, np.concatenate(q, 1), tone(np.concatenate(v, 1), l), np.vstack([np.c_[i, i + 1, i + n + 1], np.c_[i, i + n + 1, i + n]]), np.vstack([np.c_[i, i + 1], np.c_[i + n, i + n + 1]]))
# load arrow on each upper stud
st = np.where(part == names.index('Stud'))[0]; zt = x[st, 2].max(); tops = st[x[st, 2] > zt - 1]
N = 16; an = np.arange(N) * 2 * np.pi / N; short = -U[:, tops, 2].mean(1)
for g in np.unique(np.round(x[tops, 0] / 600).astype(int)):
    c = tops[np.round(x[tops, 0] / 600).astype(int) == g]; cx, cy = [(x[c, k].min() + x[c, k].max()) / 2 for k in (0, 1)]
    ring = lambda r, z: np.c_[cx + r * np.cos(an), cy + r * np.sin(an), np.full(N, z)]
    p = np.vstack([ring(.1, zt + 8), ring(30, zt + 85), ring(11, zt + 85), ring(11, zt + 210), ring(.1, zt + 210)])
    t = [q for r in range(4) for k in range(N) for a, b in [(r * N + k, r * N + (k + 1) % N)] for q in ((a, b, b + N), (a, b + N, a + N))]
    add(p, np.repeat(U[:, c].mean(1)[:, None], len(p), 1), 254, t)
P = np.vstack(P); D = np.concatenate(D, 1); F = np.round(np.concatenate(F, 1)).astype('u1'); T = np.vstack(TT); E = np.vstack(EE); nv = len(P); assert nv < 65536
load = [float(re.search(r'P = ([\d.]+)', t).group(1)) for t in next(o for o in d['overlays'] if o['name'] == 'Stud load P')['notes'][:nf]]
def ramp(stops):
    r = [np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)]) for c in stops]; q = np.linspace(0, len(r) - 1, 100); q = np.floor(np.linspace(0, 11.99, 100)) / 11 * (len(r) - 1)
    return ['%02x%02x%02x' % tuple(np.round([np.interp(v, range(len(r)), [c[i] for c in r]) for i in range(3)]).astype(int)) for v in q]
col = ramp(['e6c793', 'f0b040', 'ec7a1c', 'c4161c']) + ramp(['cfa66c', 'e39f34', 'ec7a1c', 'c4161c']) + ['909bab'] * 56; col[254] = 'c70f8c'
vmax = np.abs(D).max(); lo, hi = P.min(0), P.max(0); b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
res = {'v': 2, 'title': A.title, 'field': '', 'palette': 'rgb', 'colors': col, 'nn': nv, 'nf': nf, 'nsv': nv, 'up': [0, 0, 1], 'center': ((lo + hi) / 2).tolist(),
       'size': float((hi - lo).max()), 'amp': float(vmax * A.deform), 'off': 0, 'idx': 16, 'x': b64(P.astype('<f4')), 'disp': b64(np.round(D / vmax * 127).astype('i1')), 'fv': b64(F),
       'sv_node': b64(np.arange(nv).astype('<u2')), 'sv_off': b64(np.zeros(3 * nv, 'i1')), 'kf': list(range(nf)), 'grey': False,
       'charts': [{'title': 'Stud load – shortening', 'xlabel': 'Stud shortening (in)', 'ylabel': 'Load per stud (kip)', 'x': [round(float(v) / 25.4, 5) for v in short], 'y': load}],
       'faces': b64(T.astype('<u2')), 'edges': '', 'feature': b64(E.astype('<u2'))}
json.dump(res, open(A.out, 'w'), separators=(',', ':'))
print('vertices', nv, 'triangles', len(T), 'size MB', round(os.path.getsize(A.out) / 1e6, 2), 'load', load, 'shortening in', np.round(short / 25.4, 4), 'max', round(vmax / 25.4, 4))
