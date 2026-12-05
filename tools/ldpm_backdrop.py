#!/usr/bin/env python3
"""Build a hero backdrop file (format v2, as tools/extract_backdrop.py writes) from an LDPM.jl box specimen run.

Input: <prefix>.txt / <prefix>.bin written by the export script for LDPM.jl's examples/three_point_bending.jl
(surface particles, their displacements and the largest crack opening of their facets, per frame).
The outer surface of the specimen is triangulated face by face from the surface particles; the particles move
rigidly, so a crack shows as a band of stretched triangles, coloured by crack opening.

  python3 tools/ldpm_backdrop.py <prefix> <out.json> [--deform 40] [--wmax 0.15] [--frames 30] [--title T]
"""
import argparse, base64, json
import numpy as np
from scipy.spatial import Delaunay

ap = argparse.ArgumentParser()
ap.add_argument('prefix'); ap.add_argument('out')
ap.add_argument('--deform', type=float, default=40.0, help='drawn deformation × true scale')
ap.add_argument('--wmax', type=float, default=0.15, help='crack opening (mm) at the top of the colour scale')
ap.add_argument('--frames', type=int, default=30)
ap.add_argument('--title', default='Plain concrete beam · three-point bending to fracture')
A = ap.parse_args()

hdr = open(A.prefix + '.txt').read().split('\n')
ns, nf = map(int, hdr[0].split()[:2]); L, B, H, S = map(float, hdr[0].split()[2:])
delta = [0.0] + list(map(float, hdr[1].split())); load = [0.0] + list(map(float, hdr[2].split()))
raw = np.fromfile(A.prefix + '.bin', '<f4')
X = raw[:3 * ns].reshape(ns, 3).astype(np.float64)
U = raw[3 * ns:3 * ns + 3 * ns * nf].reshape(nf, ns, 3).astype(np.float64)
W = raw[3 * ns + 3 * ns * nf:].reshape(nf, ns).astype(np.float64)
U = np.concatenate([np.zeros((1, ns, 3)), U]); W = np.concatenate([np.zeros((1, ns)), W]); nf += 1

# triangulate each face of the box in its own plane; edges used by one triangle of a face are the box outline
faces, outline = [], []
hi = np.array([L, B, H]); tol = 1e-6 * L
for ax in range(3):
    for side in (0.0, hi[ax]):
        ids = np.where(np.abs(X[:, ax] - side) < tol)[0]
        uv = X[ids][:, [a for a in range(3) if a != ax]]
        tri = ids[Delaunay(uv).simplices]
        faces.append(tri)
        e = np.sort(np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]]), axis=1)
        uniq, cnt = np.unique(e, axis=0, return_counts=True)
        outline.append(uniq[cnt == 1])
faces = np.concatenate(faces); outline = np.unique(np.sort(np.concatenate(outline), axis=1), axis=0)

keep = sorted(set(round(i * (nf - 1) / (A.frames - 1)) for i in range(A.frames)))
V = U[keep]; vmax = np.abs(V).max() or 1.0
fq = np.clip(np.round(W[keep] / A.wmax * 254), 0, 254).astype('u1')
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
res = {'v': 2, 'title': A.title, 'field': 'Crack opening (mm)', 'nn': ns, 'nf': len(keep), 'nsv': ns,
       'up': [0, 0, 1], 'center': (hi / 2).tolist(), 'size': L, 'amp': A.deform * vmax, 'off': 0, 'idx': 16,
       'x': b64(X.astype('<f4')), 'disp': b64(np.round(V / vmax * 127).astype('i1')), 'fv': b64(fq),
       'sv_node': b64(np.arange(ns).astype('<u2')), 'sv_off': b64(np.zeros(3 * ns, 'i1')),
       'kf': keep, 'grey': False,
       'charts': [{'title': 'Load – midspan deflection', 'xlabel': 'Midspan deflection (mm)', 'ylabel': 'Load (kN)',
                   'x': [round(v, 5) for v in delta], 'y': [round(v / 1000, 3) for v in load]}],
       'faces': b64(faces.reshape(-1).astype('<u2')), 'edges': b64(np.array([], '<u2')),
       'feature': b64(outline.reshape(-1).astype('<u2'))}
json.dump(res, open(A.out, 'w'), separators=(',', ':'))
print(f"surface particles {ns}, triangles {len(faces)}, frames {len(keep)}/{nf}, peak load {max(load) / 1000:.1f} kN, "
      f"max crack opening {W.max():.3f} mm, drawn deformation ×{A.deform:g}")
