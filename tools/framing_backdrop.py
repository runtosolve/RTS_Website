#!/usr/bin/env python3
"""Build a hero backdrop file (format v2) from a framing model scene dump: members grouped by story, each with
its world-space triangles and colour. The animation assembles the building story by story: each level drops into
place from above, then the roof.

Input JSON: {"colors": ["rrggbb", ...], "parts": [{"st": 1..4, "layer": str, "c": colour index,
                                                    "P": [x, y, z, ...] (plan x, y; z up), "I": indices or null}]}

  python3 tools/framing_backdrop.py <scene.json> <out.json> [--frames 24] [--drop 40] [--title T]
"""
import argparse, base64, json
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--frames', type=int, default=24)
ap.add_argument('--drop', type=float, default=40.0, help='height each story falls from, model units')
ap.add_argument('--title', default='Three-story cold-formed steel bearing-wall building · framing')
A = ap.parse_args()

d = json.load(open(A.src))
P, F, T, ST = [], [], [], []
for p in d['parts']:
    pts = np.array(p['P'], float).reshape(-1, 3)
    idx = np.array(p['I'] if p['I'] is not None else range(len(pts)), int).reshape(-1, 3)
    base = sum(len(q) for q in P)
    P.append(pts); F.append(np.full(len(pts), p['c'])); T.append(idx + base); ST.append(np.full(len(pts), p['st']))
P = np.concatenate(P); F = np.concatenate(F).astype('u1'); T = np.concatenate(T); ST = np.concatenate(ST)

# frame k: story s starts falling at s0 and lands after dur (fractions of the build)
nst = int(ST.max()); ease = lambda u: 1 - (1 - np.clip(u, 0, 1)) ** 3
ts = np.linspace(0, 1, A.frames); dur = 0.34; start = {s: (s - 1) * (1 - dur) / max(nst - 1, 1) for s in range(1, nst + 1)}
D = np.zeros((A.frames, len(P), 3))
for k, t in enumerate(ts):
    for s in range(1, nst + 1):
        D[k, ST == s, 2] = A.drop * (1 - ease((t - start[s]) / dur))
vmax = np.abs(D).max() or 1.0
lo, hi = P.min(0), P.max(0)
it = '<u2' if len(P) < 65536 else '<u4'
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
res = {'v': 2, 'title': A.title, 'field': '', 'palette': 'rgb', 'colors': d['colors'], 'nn': len(P), 'nf': A.frames, 'nsv': len(P),
       'up': [0, 0, 1], 'center': ((lo + hi) / 2).tolist(), 'size': float((hi - lo).max()), 'amp': vmax, 'off': 0,
       'idx': 16 if it == '<u2' else 32,
       'x': b64(P.astype('<f4')), 'disp': b64(np.round(D / vmax * 127).astype('i1')), 'fv': b64(np.tile(F, A.frames)),
       'sv_node': b64(np.arange(len(P)).astype(it)), 'sv_off': b64(np.zeros(3 * len(P), 'i1')),
       'kf': list(range(A.frames)), 'grey': False, 'charts': [],
       'faces': b64(T.reshape(-1).astype(it)), 'edges': b64(np.array([], it)), 'feature': b64(np.array([], it))}
json.dump(res, open(A.out, 'w'), separators=(',', ':'))
print(f"members {len(d['parts'])}, vertices {len(P)}, triangles {len(T)}, colours {len(d['colors'])}, stories {nst}, "
      f"extent {np.round(hi - lo, 1).tolist()}")
