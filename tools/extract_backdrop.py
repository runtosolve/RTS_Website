# Extract a compact hero-backdrop JSON from a ShowMeFEA standalone viewer page.
#   python3 tools/extract_backdrop.py <viewer.html> <out.json> [--field KEY] [--title T] [--frames 24] [--local 1]
# Loads the page in headless Chrome, reads window.__smf.D and keeps: the thick-shell surfaces (top/bottom faces offset
# by half the thickness, closed free edges), mesh and feature edges, per-frame nodal displacements (int8) and one
# scalar field per node (uint8). --local K magnifies the local part of the deformation (what is left after removing
# each cross-section's rigid motion of the part named by --local-part) K times, to make local buckling visible.
import argparse, asyncio, base64, json, re, subprocess, sys, tempfile, time, urllib.request
import numpy as np
import websockets

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--field', default=''); ap.add_argument('--title', default='')
ap.add_argument('--frames', type=int, default=24)
ap.add_argument('--local', type=float, default=1.0); ap.add_argument('--local-part', default='Upright')
ap.add_argument('--thin', action='store_true', help='mid-surface only (no drawn thickness): for thin-walled models, halves the data')
ap.add_argument('--deform', type=float, default=None, help='draw deformations at K × true scale (default: true scale, or 5 %% of the model size if smaller)')
ap.add_argument('--chart', action='append', default=[], metavar='I|TITLE|XLABEL|YLABEL',
                help="add viewer chart I (0-based) with its labels, e.g. '0|Base moment – rotation|θ (rad)|M (kip-in)'")
ap.add_argument('--viewer-colors', action='store_true',
                help="viewer contour scale: 0 … the field's max, yielded steel and parts without values grey")
ap.add_argument('--mesh', action='store_true', help='also store the element mesh edges (not drawn with filled surfaces)')
ap.add_argument('--anchor-law', default='', metavar='d1,f1;d2,f2;…',
                help='BasePlateFEA anchor law (points after (0,0), in, kip): rebuilds the anchor tension – elongation chart like the viewer')
ap.add_argument('--anchor-limits', default='', metavar='x0,x1,y0,y1', help='axes of the anchor chart (BPFEA_ANCHOR_LIMITS)')
ap.add_argument('--crop', type=float, nargs=6, metavar=('X0', 'X1', 'Y0', 'Y1', 'Z0', 'Z1'),
                help='read only the nodes in this box (with --thin): for viewers too large to pass whole')
ap.add_argument('--loads', action='store_true', help='store the viewer\'s force vectors and bolt forces (drawn as arrows) and the load values')
ap.add_argument('--analyze', action='store_true', help='print local-deformation statistics only')
A = ap.parse_args()

JS = r"""
(() => {
  const D = window.__smf.D, npv = D.npv, nn = D.nn, nf = D.nf;
  const fk = FIELD || D.field0; const fd = D.fields.find(f => f.key === fk) || D.fields[0];
  const st = D.stored[fd.top], sb = D.stored[fd.bot], rt = D.range[fd.top], rb = D.range[fd.bot];
  const fv = new Array(nn * nf).fill(0), yl = new Array(nn * nf).fill(0), has = new Array(nn).fill(0);
  for (let k = 0; k < nf; k++) for (let s = 0; s < npv; s++) {
    const n = D.pv_node[s]; let v = 0, y = 0;
    for (const [S, R] of [[st, rt], [sb, rb]]) { const q = S[k * npv + s]; if (q === 65535) continue;
      const val = Math.abs(R[0] + q / 65534 * (R[1] - R[0])); has[n] = 1; if (val > v) v = val;
      if (fd.yield && val >= D.yield_tol * D.pv_fy[s]) y = 1; }
    const i = k * nn + n; if (v > fv[i]) fv[i] = v; if (y) yl[i] = 1;
  }
  const svn = [], svo = [];
  for (let i = 0; i < D.sv_pv.length; i++) { const s = D.sv_pv[i], sd = D.sv_side[i];
    svn.push(D.pv_node[s]); svo.push(sd * D.pv_off[3*s], sd * D.pv_off[3*s+1], sd * D.pv_off[3*s+2]); }
  const node_part = new Array(nn).fill(-1);
  for (let f = 0; f < D.face_part.length; f++) for (let j = 0; j < 3; j++) {
    const v = D.faces[3*f+j]; if (v >= npv) continue; const n = D.pv_node[v]; if (node_part[n] < 0) node_part[n] = D.face_part[f] - 1; }
  return JSON.stringify({ nn, nf, npv, up: Array.from(D.up), center: Array.from(D.center), size: D.size, field: fd.label, fmax: fd.auto, yl, has,
    parts: D.parts.map(p => p.name), node_part, x: Array.from(D.x), disp: Array.from(D.disp), fv,
    charts: D.charts.map(c => ({ x: Array.from(c.xs), y: Array.from(c.ys) })), sv_node: svn, sv_off: svo, faces: Array.from(D.faces), edges: Array.from(D.edges), feature: Array.from(D.feature),
    overlays: D.overlays.map(o => ({ name: o.name, kind: o.kind, npts: o.npts, nfo: o.nfo, anchor: Array.from(o.anchor), off: Array.from(o.off),
      notes: Array.isArray(o.notes) ? o.notes.map(String) : (typeof o.notes === 'string' ? [o.notes] : Array.from(o.notes || []).map(String)) })) });
})()
""".replace('FIELD', json.dumps(A.field))

JS_CROP = r"""
(() => {
  const D = window.__smf.D, npv = D.npv, nn = D.nn, nf = D.nf, B = BOX;
  const fk = FIELD || D.field0; const fd = D.fields.find(f => f.key === fk) || D.fields[0];
  const st = D.stored[fd.top], sb = D.stored[fd.bot], rt = D.range[fd.top], rb = D.range[fd.bot];
  const nm = new Int32Array(nn).fill(-1), pm = new Int32Array(npv).fill(-1), N = [], P = [];
  for (let i = 0; i < nn; i++) if ([0, 1, 2].every(c => D.x[3*i+c] >= B[2*c] && D.x[3*i+c] <= B[2*c+1])) { nm[i] = N.length; N.push(i); }
  for (let s = 0; s < npv; s++) if (nm[D.pv_node[s]] >= 0) { pm[s] = P.length; P.push(s); }
  const m = N.length, fv = new Array(m * nf).fill(0), yl = new Array(m * nf).fill(0), has = new Array(m).fill(0), disp = [], x = [];
  for (const i of N) x.push(D.x[3*i], D.x[3*i+1], D.x[3*i+2]);
  for (let k = 0; k < nf; k++) {
    for (const i of N) for (let c = 0; c < 3; c++) disp.push(D.disp[3*(k*nn+i)+c]);
    for (const s of P) { const i = k * m + nm[D.pv_node[s]];
      for (const [S, R] of [[st, rt], [sb, rb]]) { const q = S[k * npv + s]; if (q === 65535) continue;
        const v = Math.abs(R[0] + q / 65534 * (R[1] - R[0])); has[nm[D.pv_node[s]]] = 1; if (v > fv[i]) fv[i] = v;
        if (fd.yield && v >= D.yield_tol * D.pv_fy[s]) yl[i] = 1; } } }
  const node_part = new Array(m).fill(-1), faces = [], feature = [];
  for (let f = 0; f < D.face_part.length; f++) { const t = [D.faces[3*f], D.faces[3*f+1], D.faces[3*f+2]];
    if (!t.every(v => v < npv && pm[v] >= 0)) continue; for (const v of t) { faces.push(pm[v]); node_part[nm[D.pv_node[v]]] = D.face_part[f] - 1; } }
  for (let e = 0; e + 1 < D.feature.length; e += 2) { const a = D.feature[e], b = D.feature[e+1];
    if (a < npv && b < npv && pm[a] >= 0 && pm[b] >= 0) feature.push(pm[a], pm[b]); }
  return JSON.stringify({ nn: m, nf, npv: P.length, up: Array.from(D.up), center: [0, 1, 2].map(c => (B[2*c] + B[2*c+1]) / 2), size: Math.max(B[1]-B[0], B[3]-B[2], B[5]-B[4]),
    field: fd.label, fmax: fd.auto, yl, has, parts: D.parts.map(p => p.name), node_part, x, disp, fv, charts: D.charts.map(c => ({ x: Array.from(c.xs), y: Array.from(c.ys) })),
    sv_node: P.map(s => nm[D.pv_node[s]]), sv_off: new Array(3 * P.length).fill(0), faces, edges: [], feature, overlays: [] });
})()
""".replace('FIELD', json.dumps(A.field)).replace('BOX', json.dumps(A.crop))
if A.crop: JS = JS_CROP

def read_viewer(path):
    url = 'file://' + urllib.request.pathname2url(path)
    ch = subprocess.Popen(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--disable-gpu",
        "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox", "--remote-debugging-port=0",
        "--user-data-dir=" + tempfile.mkdtemp(prefix='smfprof'), "about:blank"], stderr=subprocess.PIPE, stdout=subprocess.DEVNULL, text=True)
    try:
        port = None; t0 = time.time()
        while port is None and time.time() - t0 < 30:
            m = re.search(r'ws://127\.0\.0\.1:(\d+)/', ch.stderr.readline()); port = m and m.group(1)
        tgt = json.loads(urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{port}/json/new?{url}', method='PUT')).read())
        async def main():
            async with websockets.connect(tgt['webSocketDebuggerUrl'], max_size=2**30) as ws:
                n = 0
                async def ev(expr):
                    nonlocal n; n += 1
                    await ws.send(json.dumps({'id': n, 'method': 'Runtime.evaluate', 'params': {'expression': expr, 'returnByValue': True}}))
                    while True:
                        msg = json.loads(await ws.recv())
                        if msg.get('id') == n: return msg['result']
                t0 = time.time()
                while time.time() - t0 < 200:
                    if (await ev('!!(window.__smf && window.__smf.D)')).get('result', {}).get('value'): break
                    await asyncio.sleep(1)
                r = await ev(JS)
                if 'exceptionDetails' in r: sys.exit(str(r['exceptionDetails']))
                return json.loads(r['result']['value'])
        return asyncio.run(main())
    finally:
        ch.kill()

d = read_viewer(A.src)
nn, nf0, size = d['nn'], d['nf'], d['size']
x = np.array(d['x'], np.float64).reshape(nn, 3)
U = np.array(d['disp'], np.float64).reshape(nf0, nn, 3)          # disp is 3 × nn × nf in Julia (column-major)
fv = np.array(d['fv'], np.float64).reshape(nf0, nn)
up = int(np.argmax(np.abs(d['up'])))

# local deformation: per cross-section (slice of the part along the up axis) remove the best-fit rigid motion
part = np.array(d['node_part']); ip = d['parts'].index(A.local_part) if A.local_part in d['parts'] else -1
sel = np.where(part == ip)[0] if ip >= 0 else np.array([], int)
local = np.zeros_like(U)
if len(sel):
    h = x[sel, up]; hs = np.round(h / (size / 400)).astype(int)
    for key in np.unique(hs):
        ids = sel[hs == key]
        if len(ids) < 4: continue
        p = x[ids] - x[ids].mean(0)
        for k in range(nf0):
            u = U[k, ids]; t = u.mean(0); q = u - t
            # small rotation fit: q ≈ w × p  (least squares)
            M = np.zeros((3 * len(ids), 3)); M[0::3] = np.c_[np.zeros(len(ids)), p[:, 2], -p[:, 1]]
            M[1::3] = np.c_[-p[:, 2], np.zeros(len(ids)), p[:, 0]]; M[2::3] = np.c_[p[:, 1], -p[:, 0], np.zeros(len(ids))]
            w = np.linalg.lstsq(M, q.reshape(-1), rcond=None)[0]
            local[k, ids] = q - (M @ w).reshape(-1, 3)
lmax = np.abs(local).max(); umax = np.abs(U).max()
print(f"{d['parts']}: |u| max {umax:.4g}, local max {lmax:.4g} ({100 * lmax / umax:.1f} %), "
      f"local max per frame (every 5th): {np.round(np.abs(local).max(axis=(1, 2))[::5], 4).tolist()}")
if A.analyze: sys.exit()

V = U + (A.local - 1.0) * local
maxf = A.frames
keep = sorted(set(round(i * (nf0 - 1) / (min(nf0, maxf) - 1)) for i in range(min(nf0, maxf)))) if nf0 > 1 else [0]
V = V[keep]; vmax = np.abs(V).max() or 1.0
amp = A.deform * vmax if A.deform else (vmax if vmax > 0.03 * size else 0.05 * size)
scale_draw = amp / vmax
# contour max: 97th percentile of the peak frame, so the bands span the colorful part of the response
cmax = max(np.percentile(fv[-1], 97), 1e-9) if not A.viewer_colors else d['fmax']
svo = np.array(d['sv_off'], np.float64)
sv_node = np.array(d['sv_node']); faces = np.array(d['faces']).reshape(-1, 3); feature = np.array(d['feature']).reshape(-1, 2)
if A.thin:   # keep the top-face copy of each slot (indices < npv) and draw it on the mid-surface
    npv = d['npv']; sv_node = sv_node[:npv]; svo = np.zeros((npv * 3,))
    faces = faces[(faces < npv).all(1)]; feature = feature[(feature < npv).all(1)]
omax = np.abs(svo).max() or 1.0
nsv = len(sv_node)
it = 'H' if max(nn, nsv) < 65536 else 'I'
if A.viewer_colors:   # 0…254 = contour, 255 = grey (yielded, or no value on this node)
    yl = np.array(d['yl']).reshape(nf0, nn)[keep].astype(bool); has = np.array(d['has']).astype(bool)
    fq = np.clip(np.round(fv[keep] / cmax * 254), 0, 254); fq[yl] = 255; fq[:, ~has] = 255
else:
    fq = np.clip(np.round(fv[keep] / cmax * 255), 0, 255)
fq = fq.astype('u1')
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
res = {'v': 2, 'title': A.title, 'field': d['field'], 'nn': nn, 'nf': len(keep), 'nsv': nsv, 'up': d['up'], 'center': d['center'],
       'size': size, 'amp': amp, 'off': omax, 'idx': 16 if it == 'H' else 32,
       'x': b64(x.astype('<f4')), 'disp': b64(np.round(V / vmax * 127).astype('i1')),
       'fv': b64(fq),
       'sv_node': b64(sv_node.astype('<u2' if it == 'H' else '<u4')),
       'sv_off': b64(np.round(svo / omax * 127).astype('i1')),
       'kf': keep, 'grey': bool(A.viewer_colors),
       'charts': [dict(zip(('title', 'xlabel', 'ylabel'), spec.split('|')[1:4]),
                       x=[round(v, 6) for v in d['charts'][int(spec.split('|')[0])]['x']],
                       y=[round(v, 4) for v in d['charts'][int(spec.split('|')[0])]['y']]) for spec in A.chart],
       'faces': b64(faces.reshape(-1).astype('<u2' if it == 'H' else '<u4')),
       'edges': b64(np.array(d['edges'] if A.mesh else [], dtype=np.int64).astype('<u2' if it == 'H' else '<u4')),
       'feature': b64(feature.reshape(-1).astype('<u2' if it == 'H' else '<u4'))}

ov = {o['name']: o for o in d['overlays']}
if A.anchor_law:   # anchor law + one path per anchor; the marker follows the anchor with the largest tension (BasePlateViewer)
    notes = ov['Force vectors']['notes']
    T = np.array([[float(v) for v in re.search(r'anchors ([-\d.e+]+), ([-\d.e+]+) kip', n).groups()] for n in notes])   # nf0 × 2
    bn = ov['Bolts']['anchor']; el = np.maximum(U[:, bn, up] * np.sign(d['up'][up]), 0)                        # nf0 × 2
    lim = [float(v) for v in A.anchor_limits.split(',')] if A.anchor_limits else [0, max(1.5 * el.max(), 1e-3), 0, 1.08 * T.max()]
    pts = [tuple(map(float, q.split(','))) for q in A.anchor_law.split(';')]; ld = [0.0] + [q[0] for q in pts]; lf = [0.0] + [q[1] for q in pts]
    lx = [v for v in ld if v < lim[1]] + [lim[1]]
    ib = T.argmax(1); ri = lambda a, n: [round(float(v), n) for v in a]
    ch = {'title': 'Anchor tension – elongation', 'xlabel': 'Anchor elongation (in)', 'ylabel': 'Anchor tension (kip)', 'limits': lim,
          'x': ri(el[np.arange(nf0), ib], 5), 'y': ri(T[np.arange(nf0), ib], 4),
          'series': [{'x': ri(lx, 5), 'y': ri(np.interp(lx, ld, lf), 4), 'color': '#666666', 'opacity': 0.35, 'width': 6, 'label': 'Anchor law', 'static': True}] +
                    [{'x': ri(el[:, i], 5), 'y': ri(T[:, i], 4), 'color': c, 'width': 1.8, 'label': f'Anchor {i + 1}'}
                     for i, c in zip(range(T.shape[1]), ('#2a78d6', '#d9730d', '#2e8b57', '#8e44ad'))]}
    res['charts'] = [c for c in res['charts'] if not c['title'].startswith('Anchor')] + [ch]
    print('anchor peak tension', T.max(0), 'at elongation', el[T.argmax(0), [0, 1]])
if A.loads:
    lines = []
    for name, color in (('Force vectors', '#bf0d8c'), ('Bolt forces', '#0b0b0b')):
        o = ov.get(name)
        if not o: continue
        off = np.array(o['off'], np.float64).reshape(o['nfo'], o['npts'], 3)
        if o['nfo'] > 1: off = off[keep]
        lines.append({'name': name, 'color': color, 'nfo': int(off.shape[0]), 'npts': o['npts'],
                      'anchor': b64(np.array(o['anchor']).astype('<u4')), 'off': b64(off.astype('<f4'))})
    res['lines'] = lines
    notes = ov['Force vectors']['notes']
    num = lambda pat: [float(re.search(pat, n).group(1)) for n in notes]
    res['loads'] = {'N': [round(v, 3) for v in np.array(num(r'N = F1 cos β = ([-\d.e+]+) kip'))[keep]],
                    'V': [round(v, 3) for v in np.array(num(r'F2 ([-\d.e+]+) kip'))[keep]],
                    'M': [round(v, 2) for v in np.array(d['charts'][0]['y'])[keep]]}
json.dump(res, open(A.out, 'w'), separators=(',', ':'))
print(f"nodes {nn}, surface vertices {nsv}, frames {len(keep)}/{nf0}, faces {len(faces)}, edges {len(d['edges'])//2}, "
      f"half-thickness max {0 if A.thin else omax:.4g}, local ×{A.local:g}, drawn deformation ×{scale_draw:.2g}, contour max {cmax:.3g}")
