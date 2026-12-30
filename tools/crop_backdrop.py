#!/usr/bin/env python3
"""Cut a hero backdrop file (format v2) down: keep a box, and/or leave out connected parts lying inside a given box.
Results are not changed; only what is drawn is.

  python3 tools/crop_backdrop.py in.json out.json [--box x0 x1 y0 y1 z0 z1] [--drop x0 x1 y0 y1 z0 z1] [--trim 1 40 -9 0.5] [--amp 0.5] [--title T]
"""
import argparse, base64, json, os
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--title')
ap.add_argument('--box', type=float, nargs=6); ap.add_argument('--drop', type=float, nargs=6)
ap.add_argument('--trim', type=float, nargs=4, metavar=('AXIS', 'SPAN', 'LO', 'HI'),
                help='parts longer than SPAN along AXIS (0 x, 1 y, 2 z) are drawn only from LO to HI')
ap.add_argument('--amp', type=float, default=1.0, help='factor on the drawn deformation')
A = ap.parse_args()
f = json.load(open(A.src)); it = '<u2' if f['idx'] == 16 else '<u4'
rd = lambda k, t: np.frombuffer(base64.b64decode(f[k]), t)
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
nn, nf = f['nn'], f['nf']; x = rd('x', '<f4').reshape(-1, 3); disp = rd('disp', 'i1').reshape(nf, nn, 3); fv = rd('fv', 'u1').reshape(nf, nn)
sv = rd('sv_node', it).astype(int); so = rd('sv_off', 'i1').reshape(-1, 3); T = rd('faces', it).reshape(-1, 3).astype(int); E = rd('feature', it).reshape(-1, 2).astype(int)
inside = lambda p, b: np.all([(p[:, i] >= b[2 * i]) & (p[:, i] <= b[2 * i + 1]) for i in range(3)], axis=0)
keep = np.ones(nn, bool)
if A.box: keep &= inside(x, A.box)
if A.drop or A.trim:
    t = sv[T]; g = coo_matrix((np.ones(2 * len(t)), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (nn, nn))
    k, lab = connected_components(g, False)
    if A.drop: out = np.ones(k, bool); np.logical_and.at(out, lab, inside(x, A.drop)); keep &= ~out[lab]
    if A.trim:
        c = x[:, int(A.trim[0])]; a = np.full(k, np.inf); b = np.full(k, -np.inf); np.minimum.at(a, lab, c); np.maximum.at(b, lab, c)
        keep &= ~((b - a > A.trim[1])[lab] & ((c < A.trim[2]) | (c > A.trim[3])))
T = T[keep[sv[T]].all(1)]; E = E[keep[sv[E]].all(1)]
us = np.unique(np.r_[T.ravel(), E.ravel()]); un = np.unique(sv[us]); ms = np.zeros(len(sv), int); ms[us] = np.arange(len(us)); mn = np.zeros(nn, int); mn[un] = np.arange(len(un))
P = x[un]; lo, hi = P.min(0), P.max(0); o = '<u2' if len(us) < 65536 else '<u4'
f.update(nn=len(un), nsv=len(us), idx=16 if o == '<u2' else 32, center=((lo + hi) / 2).tolist(), size=float((hi - lo).max()), amp=f['amp'] * A.amp,
         x=b64(P), disp=b64(disp[:, un]), fv=b64(fv[:, un]), sv_node=b64(mn[sv[us]].astype(o)), sv_off=b64(so[us]), faces=b64(ms[T].astype(o)), feature=b64(ms[E].astype(o)), edges='')
if A.title: f['title'] = A.title
json.dump(f, open(A.out, 'w'), separators=(',', ':'))
q = fv[-1, un]; print(f"nodes {nn} -> {len(un)}, triangles {len(T)}, {os.path.getsize(A.out) / 1e6:.1f} MB, last-frame field median {np.median(q[q < 255]):.0f}, 95% {np.percentile(q[q < 255], 95):.0f}")
