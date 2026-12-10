import { useEffect, useRef, useState, type CSSProperties } from "react";
import { track } from "@vercel/analytics";
import { classNames } from "@/lib/classNames";

/**
 * Animated watermark of a Ferrite.jl simulation drawn behind the hero, styled like the ShowMeFEA viewers:
 * filled von Mises contours in 12 bands (blue → cyan → green → yellow → red) with a thin outline.
 *
 * Simulations live in public/sims/ (made with tools/extract_backdrop.py) and are listed in
 * public/sims/manifest.json. One is picked at random on each visit; `?sim=<id>` in the URL forces one
 * (handy for previewing a new file).
 */

/**
 * camera: az = start azimuth (deg), elev (deg), zoom, swing = ± degrees the camera rocks (≥ 180: full turns);
 * x, y = model centre on wide screens and my = height in the phone band below the text, in canvas units (−1…1, y up)
 */
type View = { az: number; elev: number; zoom: number; swing: number; x: number; y: number; my: number };
type ManifestEntry = { id: string; file: string; title: string; engine?: string; lite?: boolean; view?: Partial<View> };
const DEFAULT_VIEW: View = { az: 35, elev: 22, zoom: 1, swing: 360, x: 0.42, y: -0.02, my: 0 };
type Manifest = { sims: ManifestEntry[] };

type Series = { x: number[]; y: number[]; color: string; width?: number; opacity?: number; label?: string; static?: boolean };
/** x, y: the marker path (one point per analysis step); series: extra curves, traced with the marker unless static */
type ChartData = { title: string; xlabel: string; ylabel: string; x: number[]; y: number[]; series?: Series[]; limits?: number[] };
/** applied loads per stored frame (kip, kip-in) */
type Loads = { N: number[]; V: number[]; M: number[] };
/** viewer overlay drawn as line segments: anchor node of each point + offset per frame (nfo × npts × 3) */
type LineFile = { name: string; color: string; nfo: number; npts: number; anchor: string; off: string };
type Lines = { color: number[]; nfo: number; npts: number; anchor: Uint32Array; off: Float32Array };

type SimFile = {
  grey?: boolean; // field value 255 = grey (yielded / no value), as in the viewer
  palette?: "concrete" | "rgb";
  colors?: string[]; // "rgb" palette: hex colour of each stored value
  kf?: number[];
  charts?: ChartData[];
  loads?: Loads;
  lines?: LineFile[];
  title: string;
  nn: number;
  nf: number;
  up: number[];
  center: number[];
  size: number;
  amp: number;
  idx?: 16 | 32;
  nsv?: number;
  off?: number;
  sv_node?: string;
  sv_off?: string;
  x: string;
  disp: string;
  fv: string;
  faces?: string;
  edges: string;
  feature: string;
};

type Index = Uint16Array | Uint32Array;

type Sim = {
  id: string;
  title: string;
  engine: string;
  view: View;
  grey: boolean;
  concrete: boolean;
  colors: string[] | null;
  kf: number[] | null; // analysis step of each stored frame (the charts use every step)
  charts: ChartData[];
  loads: Loads | null;
  lines: Lines[];
  nn: number;
  nf: number;
  up: number[];
  center: number[];
  size: number;
  amp: number;
  x: Float32Array;
  disp: Int8Array;
  fv: Uint8Array;
  nsv: number;
  svNode: Index;
  svOff: Float32Array;
  faces: Index;
  edges: Index;
  feature: Index;
};

const BASE = import.meta.env.BASE_URL;

const WIDE_ASPECT = 1.15;
type SimLayout = "tall" | "wide";

function b64(s: string): ArrayBuffer {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

function modelAspect(sim: Pick<Sim, "x" | "nn" | "up">): number {
  const { x, nn, up } = sim;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < nn; i++) {
    const j = i * 3;
    for (let k = 0; k < 3; k++) {
      const v = x[j + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  }
  const ext = [0, 1, 2].map((k) => max[k] - min[k]);
  const upAbs = [Math.abs(up[0]), Math.abs(up[1]), Math.abs(up[2])];
  const upAxis = upAbs[0] >= upAbs[1] && upAbs[0] >= upAbs[2] ? 0 : upAbs[1] >= upAbs[2] ? 1 : 2;
  const height = Math.max(ext[upAxis], 1e-6);
  const width = Math.max(...ext.filter((_, i) => i !== upAxis), 1e-6);
  return width / height;
}

async function loadSim(): Promise<Sim | null> {
  const m: Manifest = await fetch(`${BASE}sims/manifest.json`).then((r) => r.json());
  if (!m.sims?.length) return null;
  const want = new URLSearchParams(window.location.search).get("sim");
  // a different simulation on every visit (?sim=<id> forces one); phones pick from the light files only
  const lite = m.sims.filter((s) => s.lite);
  const pool = isPhone() && lite.length ? lite : m.sims;
  const entry = m.sims.find((s) => s.id === want) ?? pool[Math.floor(Math.random() * pool.length)];
  const f: SimFile = await fetch(`${BASE}sims/${entry.file}`).then((r) => r.json());
  const ix = (s?: string): Index => (!s ? new Uint16Array(0) : f.idx === 16 ? new Uint16Array(b64(s)) : new Uint32Array(b64(s)));
  // ?az=&elev=&zoom=&swing= override the manifest (for choosing a view)
  const q = new URLSearchParams(window.location.search);
  const view = { ...DEFAULT_VIEW, ...entry.view };
  for (const k of Object.keys(view) as (keyof View)[]) if (q.get(k)) view[k] = Number(q.get(k));
  return {
    id: entry.id,
    engine: entry.engine ?? "Ferrite.jl simulation",
    title: entry.title || f.title,
    view,
    grey: !!f.grey,
    concrete: f.palette === "concrete",
    colors: f.palette === "rgb" && f.colors ? f.colors : null,
    kf: f.kf ?? null,
    charts: f.charts ?? [],
    loads: f.loads ?? null,
    lines: (f.lines ?? []).map((l) => ({
      color: [1, 3, 5].map((i) => parseInt(l.color.slice(i, i + 2), 16) / 255),
      nfo: l.nfo,
      npts: l.npts,
      anchor: new Uint32Array(b64(l.anchor)),
      off: new Float32Array(b64(l.off)),
    })),
    nn: f.nn,
    nf: f.nf,
    up: f.up,
    center: f.center,
    size: f.size,
    amp: f.amp,
    // thick shells: surface vertices = node + half-thickness offset (v1 files: the mid-surface nodes themselves)
    nsv: f.nsv ?? f.nn,
    svNode: f.sv_node ? ix(f.sv_node) : Uint32Array.from({ length: f.nn }, (_, i) => i),
    svOff: f.sv_off ? Float32Array.from(new Int8Array(b64(f.sv_off)), (q) => (q / 127) * (f.off ?? 0)) : new Float32Array(f.nn * 3),
    x: new Float32Array(b64(f.x)),
    disp: new Int8Array(b64(f.disp)),
    fv: new Uint8Array(b64(f.fv)),
    faces: ix(f.faces),
    edges: ix(f.edges),
    feature: ix(f.feature),
  };
}

const VS = `
attribute vec4 a;            // xyz world position, w = field value 0..1
uniform mat3 R;              // columns: screen right, screen up, toward viewer
uniform vec3 c;
uniform vec4 v;              // scale, aspect, x offset, y offset
uniform mediump float sz;   // same precision as in the fragment shader, or linking fails
varying float f;
varying vec3 vp;
void main() {
  vec3 p = (a.xyz - c) * R;
  f = a.w;
  vp = p;
  gl_Position = vec4(p.x * v.x / v.y + v.z, p.y * v.x + v.w, -p.z / sz * 0.5, 1.0);
}`;

// filled surfaces: ShowMeFEA's 12-band spectrum (HSV hue 240° → 0°, s 0.82, v 0.96), lit by a head light
const FS_FACE = `
#extension GL_OES_standard_derivatives : enable
precision mediump float;
uniform float sz;
uniform float grey;   // 1: f ≈ 1 (stored 255) is drawn grey
uniform float concrete; // 1: lab-test look (stored 0 crack face, 1…201 concrete tone, 250 steel, 254 load)
uniform float rgb;      // 1: stored value is an index into the colour table
uniform sampler2D pal;  // colour table, 256 × 1
varying float f;
varying vec3 vp;
vec3 hsv(float h, float s, float v) {
  vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return v * mix(vec3(1.0), k, s);
}
void main() {
  float band = min(floor(clamp(f, 0.0, 1.0) * 12.0), 11.0);
  vec3 col = hsv((1.0 - band / 11.0) * 240.0 / 360.0, 0.82, 0.96);
  col = mix(col, vec3(0.62), grey * step(0.998, f));
  if (concrete > 0.5) {
    float g = f * 255.0;
    col = g < 0.5 ? vec3(0.13, 0.12, 0.11)
        : g > 253.5 ? vec3(0.78, 0.06, 0.55)
        : g > 249.5 ? vec3(0.45, 0.50, 0.57)
        : mix(vec3(0.69, 0.68, 0.65), vec3(0.79, 0.78, 0.75), (g - 1.0) / 200.0);
  }
  if (rgb > 0.5) col = texture2D(pal, vec2((f * 255.0 + 0.5) / 256.0, 0.5)).rgb;
  vec3 n = normalize(cross(dFdx(vp), dFdy(vp)));
  float lit = 0.5 + 0.5 * abs(n.z);
  float dep = clamp(vp.z / sz + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(col * lit * mix(0.82, 1.0, dep), 1.0);
}`;

const FS_LINE = `
precision mediump float;
uniform vec4 lc;
void main() { gl_FragColor = vec4(lc.rgb * lc.a, lc.a); }`;

const PHONE_ANIM_DELAY = 8000; // ms a phone waits (absent any touch or scroll) before the animation starts
const LOAD_PERIOD = 18; // s for one cycle: load to the last step, hold, reset
const ORBIT_PERIOD = 90; // s for one turn of the camera
const SWING_PERIOD = 40; // s for one rock of the camera back and forth

function cross(a: number[], b: number[]) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a: number[]) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

export function SimBackdrop({ animate, className }: { animate: boolean; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [title, setTitle] = useState<string | null>(null);
  const [engine, setEngine] = useState("Ferrite.jl simulation");
  const [ready, setReady] = useState(false);
  const [charts, setCharts] = useState<ChartData[]>([]);
  const [layout, setLayout] = useState<SimLayout>("tall");
  const [shape, setShape] = useState(1.6);
  const stageRef = useRef<HTMLDivElement>(null);
  const chartUpdate = useRef<ChartUpdate | null>(null);
  const [hasLoads, setHasLoads] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    const start = (sim: Sim) => {
      const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
      if (!gl) return;
      const big = sim.faces instanceof Uint32Array || sim.nsv > 65535;
      if (big && !gl.getExtension("OES_element_index_uint")) return;
      const deriv = !!gl.getExtension("OES_standard_derivatives");
      const itype = big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;

      const program = (fs: string) => {
        const p = gl.createProgram()!;
        for (const [type, src] of [
          [gl.VERTEX_SHADER, VS],
          [gl.FRAGMENT_SHADER, fs],
        ] as const) {
          const s = gl.createShader(type)!;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          gl.attachShader(p, s);
        }
        gl.bindAttribLocation(p, 0, "a");
        gl.linkProgram(p);
        if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
        console.warn("SimBackdrop: shader link failed", gl.getProgramInfoLog(p));
        return null;
      };
      // without derivatives (rare), fall back to unlit bands
      const faceProg = program(deriv ? FS_FACE : FS_FACE.replace(/#extension.*\n/, "").replace(/vec3 n = .*\n.*\n/, "float lit = 1.0;\n"));
      const lineProg = program(FS_LINE);
      if (!faceProg || !lineProg) return;
      const uni = (p: WebGLProgram) => ({
        R: gl.getUniformLocation(p, "R"),
        c: gl.getUniformLocation(p, "c"),
        v: gl.getUniformLocation(p, "v"),
        sz: gl.getUniformLocation(p, "sz"),
        lc: gl.getUniformLocation(p, "lc"),
        grey: gl.getUniformLocation(p, "grey"),
        concrete: gl.getUniformLocation(p, "concrete"),
        rgb: gl.getUniformLocation(p, "rgb"),
        pal: gl.getUniformLocation(p, "pal"),
      });
      const uf = uni(faceProg), ul = uni(lineProg);

      const { nn, nf, nsv, svNode, svOff, x, disp, fv, amp } = sim;
      const node = new Float32Array(nn * 4);
      const verts = new Float32Array(nsv * 4);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      const ibo = (arr: Index) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        return b;
      };
      const fb = ibo(sim.faces), eb = ibo(sim.edges), kb = ibo(sim.feature);
      const hasFaces = sim.faces.length > 0;
      // colour table for "rgb" files: one texel per stored value
      let palTex: WebGLTexture | null = null;
      if (sim.colors) {
        const px = new Uint8Array(256 * 4);
        sim.colors.slice(0, 256).forEach((h, i) => {
          for (let c = 0; c < 3; c++) px[i * 4 + c] = parseInt(h.slice(2 * c, 2 * c + 2), 16);
          px[i * 4 + 3] = 255;
        });
        palTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, palTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      }
      // load arrows (force vectors, anchor forces): positions rebuilt every frame
      const nLinePts = sim.lines.reduce((a, l) => a + l.npts, 0);
      const lineVerts = new Float32Array(nLinePts * 4);
      const lvbo = nLinePts ? gl.createBuffer() : null;
      if (lvbo) {
        gl.bindBuffer(gl.ARRAY_BUFFER, lvbo);
        gl.bufferData(gl.ARRAY_BUFFER, lineVerts.byteLength, gl.DYNAMIC_DRAW);
      }

      // camera basis around the model's up axis
      const up = norm(sim.up);
      const a0 = norm(Math.abs(up[0]) < 0.9 ? cross(up, [1, 0, 0]) : cross(up, [0, 1, 0]));
      const b0 = cross(up, a0);
      const deg = Math.PI / 180;
      const { az: az0, elev: el0, swing } = sim.view;
      const elev = el0 * deg;

      const fitBox = (() => {
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        const grow = (px: number, py: number, pz: number) => {
          if (px < lo[0]) lo[0] = px;
          if (py < lo[1]) lo[1] = py;
          if (pz < lo[2]) lo[2] = pz;
          if (px > hi[0]) hi[0] = px;
          if (py > hi[1]) hi[1] = py;
          if (pz > hi[2]) hi[2] = pz;
        };
        const k = amp / 127;
        const frames = new Set<number>([0, nf - 1]);
        for (let s = 1; s < 8; s++) frames.add(Math.round(((nf - 1) * s) / 8));
        for (let i = 0; i < nn; i++) {
          const j = i * 3;
          grow(x[j], x[j + 1], x[j + 2]);
        }
        for (const fr of frames) {
          const o = fr * nn * 3;
          for (let i = 0; i < nn; i++) {
            const j = i * 3;
            grow(x[j] + k * disp[o + j], x[j + 1] + k * disp[o + j + 1], x[j + 2] + k * disp[o + j + 2]);
          }
        }
        const bodyLo = [...lo], bodyHi = [...hi];
        for (const l of sim.lines) {
          for (let f = 0; f < l.nfo; f++)
            for (let i = 0; i < l.npts; i++) {
              const n = l.anchor[i] * 3, o = (f * l.npts + i) * 3;
              grow(x[n] + l.off[o], x[n + 1] + l.off[o + 1], x[n + 2] + l.off[o + 2]);
            }
        }
        const c = sim.center;
        const boxCorners = (l: number[], h: number[]) => {
          const out: number[][] = [];
          for (const a of [l[0], h[0]]) for (const b of [l[1], h[1]]) for (const d of [l[2], h[2]]) out.push([a - c[0], b - c[1], d - c[2]]);
          return out;
        };
        const corners = boxCorners(lo, hi);
        const bodyCorners = boxCorners(bodyLo, bodyHi);
        const full = swing >= 180;
        const steps = full ? 48 : 16;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, b0y = Infinity, b1y = -Infinity;
        for (let s = 0; s <= steps; s++) {
          const az = full ? (2 * Math.PI * s) / steps : az0 * deg + swing * deg * (-1 + (2 * s) / steps);
          const ce = Math.cos(elev), se = Math.sin(elev);
          const eye = [0, 1, 2].map((m) => ce * (Math.cos(az) * a0[m] + Math.sin(az) * b0[m]) + se * up[m]);
          const right = norm(cross(up, eye));
          const cup = cross(eye, right);
          for (const p of corners) {
            const px = p[0] * right[0] + p[1] * right[1] + p[2] * right[2];
            const py = p[0] * cup[0] + p[1] * cup[1] + p[2] * cup[2];
            if (px < x0) x0 = px;
            if (px > x1) x1 = px;
            if (py < y0) y0 = py;
            if (py > y1) y1 = py;
          }
          for (const p of bodyCorners) {
            const py = p[0] * cup[0] + p[1] * cup[1] + p[2] * cup[2];
            if (py < b0y) b0y = py;
            if (py > b1y) b1y = py;
          }
        }
        return {
          cx: (x0 + x1) / 2,
          cy: (y0 + y1) / 2,
          hw: Math.max((x1 - x0) / 2, 1e-6),
          hh: Math.max((y1 - y0) / 2, 1e-6),
          bodyCy: (b0y + b1y) / 2,
        };
      })();
      setShape(fitBox.hw / fitBox.hh);

      const fit = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
        return { aspect: w / Math.max(h, 1) };
      };

      const isDark = () => document.documentElement.classList.contains("dark");
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(canvas);

      const t0 = performance.now();
      let lastDy = NaN;
      const draw = (now: number) => {
        const t = animate ? (now - t0) / 1000 : LOAD_PERIOD * 0.8;
        // load forward through the steps (never backwards along a softening branch), hold, then ease back to zero
        const ph = (t % LOAD_PERIOD) / LOAD_PERIOD;
        const smooth = (u: number) => u * u * (3 - 2 * u);
        const back = ph < 0.88 ? 0 : smooth((ph - 0.88) / 0.12);
        const e = ph < 0.7 ? smooth(ph / 0.7) : ph < 0.88 ? 1 : 1 - back;
        const fr = e * (nf - 1);
        const k0 = Math.floor(fr), k1 = Math.min(k0 + 1, nf - 1), w1 = fr - k0, w0 = 1 - w1;
        const sc = amp / 127;
        const o0 = k0 * nn * 3, o1 = k1 * nn * 3, g0 = k0 * nn, g1 = k1 * nn;
        for (let i = 0; i < nn; i++) {
          const j = i * 3, q = i * 4;
          node[q] = x[j] + sc * (w0 * disp[o0 + j] + w1 * disp[o1 + j]);
          node[q + 1] = x[j + 1] + sc * (w0 * disp[o0 + j + 1] + w1 * disp[o1 + j + 1]);
          node[q + 2] = x[j + 2] + sc * (w0 * disp[o0 + j + 2] + w1 * disp[o1 + j + 2]);
          node[q + 3] = (w0 * fv[g0 + i] + w1 * fv[g1 + i]) / 255;
        }
        for (let i = 0; i < nsv; i++) {
          const n = svNode[i] * 4, q = i * 4, j = i * 3;
          verts[q] = node[n] + svOff[j];
          verts[q + 1] = node[n + 1] + svOff[j + 1];
          verts[q + 2] = node[n + 2] + svOff[j + 2];
          verts[q + 3] = node[n + 3];
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts);
        let lp = 0;
        for (const l of sim.lines) {
          const a = l.nfo > 1 ? k0 : 0, b = l.nfo > 1 ? k1 : 0;
          for (let i = 0; i < l.npts; i++, lp++) {
            const n = l.anchor[i] * 4, p0 = (a * l.npts + i) * 3, p1 = (b * l.npts + i) * 3, q = lp * 4;
            for (let m = 0; m < 3; m++) lineVerts[q + m] = node[n + m] + w0 * l.off[p0 + m] + w1 * l.off[p1 + m];
            lineVerts[q + 3] = 0;
          }
        }
        const step = sim.kf ? sim.kf[k0] * w0 + sim.kf[k1] * w1 : fr;
        const ld = sim.loads;
        const loadNow = ld ? { N: w0 * ld.N[k0] + w1 * ld.N[k1], V: w0 * ld.V[k0] + w1 * ld.V[k1], M: w0 * ld.M[k0] + w1 * ld.M[k1] } : null;
        chartUpdate.current?.(step, 1 - back, loadNow);

        const az = az0 * deg + (swing >= 180 ? (2 * Math.PI * t) / ORBIT_PERIOD : swing * deg * Math.sin((2 * Math.PI * t) / SWING_PERIOD));
        const ce = Math.cos(elev), se = Math.sin(elev);
        const eye = [0, 1, 2].map((m) => ce * (Math.cos(az) * a0[m] + Math.sin(az) * b0[m]) + se * up[m]);
        const right = norm(cross(up, eye));
        const cup = cross(eye, right);
        const R = [...right, ...cup, ...eye];

        const { aspect } = fit();
        const fill = 0.98;
        const scale = Math.min((fill * aspect) / fitBox.hw, fill / fitBox.hh);
        const view: [number, number, number, number] = [scale, aspect, (-fitBox.cx * scale) / aspect, -fitBox.cy * scale];
        const dy = Math.round((fitBox.cy - fitBox.bodyCy) * scale * (canvas.clientHeight / 2));
        if (dy !== lastDy) {
          lastDy = dy;
          stageRef.current?.style.setProperty("--body-dy", `${dy}px`);
        }
        const setCommon = (u: ReturnType<typeof uni>) => {
          gl.uniformMatrix3fv(u.R, false, R);
          gl.uniform3fv(u.c, sim.center);
          gl.uniform4fv(u.v, view);
          gl.uniform1f(u.sz, sim.size);
        };

        gl.clearColor(0, 0, 0, 0);
        gl.clearDepth(1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);

        if (hasFaces) {
          gl.disable(gl.BLEND);
          gl.enable(gl.POLYGON_OFFSET_FILL);
          gl.polygonOffset(1, 1);
          gl.useProgram(faceProg);
          setCommon(uf);
          gl.uniform1f(uf.grey, sim.grey ? 1 : 0);
          gl.uniform1f(uf.concrete, sim.concrete ? 1 : 0);
          gl.uniform1f(uf.rgb, palTex ? 1 : 0);
          if (palTex) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, palTex);
            gl.uniform1i(uf.pal, 0);
          }
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fb);
          gl.drawElements(gl.TRIANGLES, sim.faces.length, itype, 0);
          gl.disable(gl.POLYGON_OFFSET_FILL);
        }

        // outline (free edges, part boundaries and creases) on top
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.useProgram(lineProg);
        setCommon(ul);
        const ink = isDark() ? [0.03, 0.06, 0.12] : [0.04, 0.07, 0.14];
        if (!hasFaces && sim.edges.length) {
          // line-only files: the mesh is the picture; with filled surfaces only the outline is drawn
          gl.uniform4f(ul.lc, ink[0], ink[1], ink[2], 0.1);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
          gl.drawElements(gl.LINES, sim.edges.length, itype, 0);
        }
        gl.uniform4f(ul.lc, ink[0], ink[1], ink[2], 0.75);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, kb);
        gl.drawElements(gl.LINES, sim.feature.length, itype, 0);
        if (lvbo) {
          // loads on top of everything, as in the viewer
          gl.disable(gl.DEPTH_TEST);
          gl.bindBuffer(gl.ARRAY_BUFFER, lvbo);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineVerts);
          gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
          let first = 0;
          for (const l of sim.lines) {
            gl.uniform4f(ul.lc, l.color[0], l.color[1], l.color[2], 0.95);
            gl.drawArrays(gl.LINES, first, l.npts);
            first += l.npts;
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
          gl.enable(gl.DEPTH_TEST);
        }
        gl.depthMask(true);
      };

      // phones: 30 frames a second is plenty for a slow backdrop and halves the work
      let last = 0;
      const loop = (now: number) => {
        const minGap = isPhone() ? 32 : 0;
        if (visible && !document.hidden && now - last >= minGap) {
          last = now;
          draw(now);
        }
        raf = requestAnimationFrame(loop);
      };
      if (animate && isPhone()) {
        draw(performance.now());
        const events = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
        let timer = 0;
        const begin = () => {
          events.forEach((ev) => window.removeEventListener(ev, begin));
          window.clearTimeout(timer);
          if (!disposed) raf = requestAnimationFrame(loop);
        };
        events.forEach((ev) => window.addEventListener(ev, begin, { once: true, passive: true }));
        timer = window.setTimeout(begin, PHONE_ANIM_DELAY);
        cleanup = () => {
          events.forEach((ev) => window.removeEventListener(ev, begin));
          window.clearTimeout(timer);
        };
      } else if (animate) raf = requestAnimationFrame(loop);
      else {
        draw(performance.now());
        const ro = new ResizeObserver(() => draw(performance.now()));
        ro.observe(canvas);
        cleanup = () => ro.disconnect();
      }
      setReady(true);
      const prev = cleanup;
      cleanup = () => {
        prev();
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    };

    // load after the page has painted so the backdrop never delays the hero text
    const ric = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback?.bind(window);
    const idle = (cb: () => void) => (ric ? ric(cb, { timeout: 1500 }) : setTimeout(cb, 300));
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    const go = () => idle(() => {
      loadSim()
        .then((sim) => {
          if (disposed || !sim) return;
          setTitle(sim.title);
          setEngine(sim.engine);
          track("sim_view", { sim: sim.id });
          setCharts(sim.charts);
          setLayout(modelAspect(sim) >= WIDE_ASPECT ? "wide" : "tall");
          setHasLoads(!!sim.loads);
          start(sim);
        })
        .catch(() => {});
    });
    // phones: wait for the page itself to finish loading before fetching the model
    if (!isPhone() || document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [animate]);

  const hasCharts = charts.length > 0;
  const stacked = layout === "wide" || !hasCharts;

  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
  const vars = {
    "--ar": clamp(shape, 1.2, hasCharts ? 2.2 : 2),
    "--ar-lg": clamp(shape, 1.2, hasCharts ? 3.4 : 2.4),
    "--basis": `${Math.round(clamp(30 + shape * 24, 36, 52))}%`,
  } as CSSProperties;

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      style={vars}
      className={classNames(
        "sim-stage pointer-events-none relative flex flex-col transition-opacity duration-[1500ms] ease-out lg:justify-center",
        ready ? "opacity-100" : "opacity-0",
        layout === "wide" && hasCharts && "lg:pl-8 xl:pl-14 2xl:pl-20",
        className
      )}
      data-layout={layout}
    >
      <div
        className={classNames(
          "sim-stage-frame relative flex min-h-0 flex-1 gap-4 sm:gap-5 lg:flex-none",
          layout === "wide" && hasCharts ? "lg:gap-2" : "lg:gap-6",
          stacked ? "flex-col" : "flex-col sm:flex-row sm:items-stretch sm:justify-center sm:pb-10"
        )}
      >
        <div
          className={classNames(
            "sim-canvas-cell relative min-h-0 min-w-0",
            stacked
              ? "min-h-[9rem] w-full flex-none [aspect-ratio:var(--ar)] md:[aspect-ratio:var(--ar-lg)] " +
                  (hasCharts ? "max-h-[22rem] lg:max-h-[min(23rem,46vh)]" : "max-h-[26rem] lg:max-h-[min(34rem,62vh)]")
              : "aspect-[3/4] min-h-[14rem] max-h-[22rem] flex-none sm:aspect-auto sm:max-h-none sm:min-h-[18rem] sm:min-w-[11rem] sm:basis-[var(--basis)] " +
                  (shape < 0.6
                    ? "sm:min-h-[22rem] lg:min-h-[27rem] xl:min-h-[32rem] 2xl:min-h-[36rem]"
                    : "lg:min-h-[22rem] xl:min-h-[26rem] 2xl:min-h-[29rem]")
          )}
        >
          <canvas ref={canvasRef} className="sim-canvas absolute inset-0 h-full w-full" />
        </div>

        {hasCharts && (
          <SimCharts
            layout={layout}
            charts={charts}
            loads={hasLoads}
            register={(fn) => {
              chartUpdate.current = fn;
            }}
          />
        )}
      </div>

      {title && (
        <div
          className={classNames(
            "mt-2 truncate px-1 text-[10px] tracking-wide text-muted/75 sm:text-[11px] md:mt-2.5",
            layout === "wide" && hasCharts && "text-center"
          )}
        >
          {engine} · {title}
        </div>
      )}
    </div>
  );
}

// ---- charts that follow the animation (load–deformation, anchor law, …) --------------------------------------

const ML = 44, MR = 12, MT = 8, MB = 28;

function chartSize(layout: SimLayout, count: number): { cw: number; ch: number } {
  if (layout === "tall") return { cw: count > 1 ? 340 : 300, ch: count > 1 ? 148 : 190 };
  return { cw: count > 1 ? 340 : 420, ch: count > 1 ? 150 : 168 };
}

function niceTicks(lo: number, hi: number, n = 3): number[] {
  const span = hi - lo || 1;
  const raw = span / n, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9 * span; v += step) out.push(Math.abs(v) < 1e-12 ? 0 : v);
  return out;
}
const fmtTick = (v: number) => (v === 0 ? "0" : Math.abs(v) >= 10 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1) : v.toPrecision(2));

type LoadNow = { N: number; V: number; M: number } | null;
type ChartUpdate = (step: number, alpha: number, loads: LoadNow) => void;

/** path through the points of (x, y) up to fractional index `st` */
function tracePath(x: number[], y: number[], st: number, sx: (v: number) => number, sy: (v: number) => number) {
  const n = x.length, s = Math.max(0, Math.min(st, n - 1));
  const i = Math.floor(s), w = s - i;
  let d = `M${sx(x[0]).toFixed(1)},${sy(y[0]).toFixed(1)}`;
  for (let j = 1; j <= i; j++) d += `L${sx(x[j]).toFixed(1)},${sy(y[j]).toFixed(1)}`;
  const xe = i + 1 < n ? x[i] + w * (x[i + 1] - x[i]) : x[i];
  const ye = i + 1 < n ? y[i] + w * (y[i + 1] - y[i]) : y[i];
  return { d: d + `L${sx(xe).toFixed(1)},${sy(ye).toFixed(1)}`, xe, ye };
}

function SimCharts({
  layout,
  charts,
  loads,
  register,
}: {
  layout: SimLayout;
  charts: ChartData[];
  loads: boolean;
  register: (fn: ChartUpdate) => void;
}) {
  const traceRefs = useRef<(SVGPathElement | null)[][]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const loadRef = useRef<HTMLDivElement | null>(null);
  const { cw: CW, ch: CH } = chartSize(layout, charts.length);

  const scales = charts.map((c) => {
    const all = [{ x: c.x, y: c.y }, ...(c.series ?? [])];
    const xs = all.flatMap((s) => s.x), ys = all.flatMap((s) => s.y);
    const [x0, x1, y0, y1] = c.limits ?? [Math.min(0, ...xs), Math.max(...xs), Math.min(0, ...ys), Math.max(...ys) * 1.08 || 1];
    const sx = (v: number) => ML + ((Math.min(Math.max(v, x0), x1) - x0) / (x1 - x0 || 1)) * (CW - ML - MR);
    const sy = (v: number) => CH - MB - ((Math.min(Math.max(v, y0), y1) - y0) / (y1 - y0 || 1)) * (CH - MT - MB);
    return { sx, sy, xt: niceTicks(x0, x1), yt: niceTicks(y0, y1) };
  });
  // curves traced with the animation: the given series (not static), or the marker path itself
  const traced = (c: ChartData): Series[] =>
    c.series ? c.series.filter((s) => !s.static) : [{ x: c.x, y: c.y, color: "#2d5da8", width: 2 }];

  useEffect(() => {
    register((step, alpha, ld) => {
      charts.forEach((c, k) => {
        const { sx, sy } = scales[k];
        traced(c).forEach((s, j) => {
          const tr = traceRefs.current[k]?.[j];
          if (!tr) return;
          tr.setAttribute("d", tracePath(s.x, s.y, step, sx, sy).d);
          tr.setAttribute("opacity", String(alpha));
        });
        const { xe, ye } = tracePath(c.x, c.y, step, sx, sy);
        const dot = dotRefs.current[k];
        if (dot) {
          dot.setAttribute("cx", sx(xe).toFixed(1));
          dot.setAttribute("cy", sy(ye).toFixed(1));
          dot.setAttribute("opacity", String(alpha));
        }
      });
      if (loadRef.current && ld)
        loadRef.current.innerHTML =
          `<span style="color:#bf0d8c">━</span> axial <b>${ld.N.toFixed(1)}</b> kip &nbsp;·&nbsp; ` +
          `lateral <b>${Math.abs(ld.V).toFixed(2)}</b> kip &nbsp;·&nbsp; base moment <b>${ld.M.toFixed(1)}</b> kip-in`;
    });
  });

  return (
    <div
      className={classNames(
        "sim-charts flex min-h-0 min-w-0",
        layout === "wide"
          ? classNames(
              "w-full shrink-0 justify-center gap-3",
              charts.length > 1 ? "flex-col sm:flex-row" : "flex-col items-stretch sm:items-center"
            )
          : "w-full flex-1 flex-col justify-center gap-2.5 sm:w-auto sm:min-w-0 sm:max-w-[26rem] sm:gap-3 sm:[transform:translateY(var(--body-dy,0px))]"
      )}
    >
      {loads && (
        <div
          ref={loadRef}
          className="rounded-xl border border-line/70 bg-white/70 px-3 py-1.5 text-[10px] tabular-nums text-heading/80 shadow-soft backdrop-blur-sm sm:text-[11px] dark:bg-card/70"
        />
      )}
      <div
        className={classNames(
          "flex min-w-0 gap-3",
          layout === "wide" && charts.length > 1 ? "flex-col sm:flex-row sm:items-stretch" : "flex-col",
          layout === "wide" && charts.length === 1 && "mx-auto w-full max-w-[30rem] lg:max-w-[28rem] xl:max-w-[32rem]"
        )}
      >
        {charts.map((c, k) => {
          const { sx, sy, xt, yt } = scales[k];
          const path = (s: { x: number[]; y: number[] }) =>
            s.x.map((x, j) => `${j ? "L" : "M"}${sx(x).toFixed(1)},${sy(s.y[j]).toFixed(1)}`).join("");
          const legend = (c.series ?? []).filter((s) => s.label);
          return (
            <figure
              key={c.title}
              className={classNames(
                "min-w-0 rounded-xl border border-line/70 bg-white/75 px-2.5 pb-1 pt-2 shadow-soft backdrop-blur-sm dark:bg-card/75 sm:px-3",
                layout === "wide" && charts.length > 1 ? "flex-1" : "w-full"
              )}
            >
              <figcaption className="px-1 text-[11px] font-semibold leading-tight text-heading/85 sm:text-xs">
                {c.title}
              </figcaption>
              <svg
                viewBox={`0 0 ${CW} ${CH}`}
                className="mt-0.5 block h-auto w-full overflow-visible text-muted"
                preserveAspectRatio="xMidYMid meet"
                role="img"
              >
                {yt.map((v) => (
                  <g key={`y${v}`}>
                    <line x1={ML} x2={CW - MR} y1={sy(v)} y2={sy(v)} stroke="currentColor" strokeOpacity={0.15} />
                    <text x={ML - 5} y={sy(v) + 3} textAnchor="end" fontSize={10} fill="currentColor">
                      {fmtTick(v)}
                    </text>
                  </g>
                ))}
                {xt.map((v) => (
                  <text key={`x${v}`} x={sx(v)} y={CH - MB + 13} textAnchor="middle" fontSize={10} fill="currentColor">
                    {fmtTick(v)}
                  </text>
                ))}
                <line x1={ML} x2={ML} y1={MT} y2={CH - MB} stroke="currentColor" strokeOpacity={0.4} />
                <line x1={ML} x2={CW - MR} y1={CH - MB} y2={CH - MB} stroke="currentColor" strokeOpacity={0.4} />
                <text x={(ML + CW - MR) / 2} y={CH - 2} textAnchor="middle" fontSize={10.5} fill="currentColor">
                  {c.xlabel}
                </text>
                <text
                  transform={`translate(11 ${(MT + CH - MB) / 2}) rotate(-90)`}
                  textAnchor="middle"
                  fontSize={10.5}
                  fill="currentColor"
                >
                  {c.ylabel}
                </text>
                {(c.series ?? [])
                  .filter((s) => s.static)
                  .map((s, j) => (
                    <path
                      key={`s${j}`}
                      d={path(s)}
                      fill="none"
                      stroke={s.color}
                      strokeOpacity={s.opacity ?? 1}
                      strokeWidth={s.width ?? 1.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  ))}
                {traced(c).map((s, j) => (
                  <g key={`t${j}`}>
                    <path d={path(s)} fill="none" stroke={s.color} strokeOpacity={0.18} strokeWidth={1.5} />
                    <path
                      ref={(el) => ((traceRefs.current[k] ??= [])[j] = el)}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={s.width ?? 2.25}
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
                {legend.length > 0 && (
                  <g transform={`translate(${CW - MR - 86} ${CH - MB - 10 - 12 * legend.length})`}>
                    {legend.map((s, j) => (
                      <g key={s.label} transform={`translate(0 ${12 * j})`}>
                        <line
                          x1={0}
                          x2={16}
                          y1={4}
                          y2={4}
                          stroke={s.color}
                          strokeOpacity={s.opacity ?? 1}
                          strokeWidth={Math.min(s.width ?? 2, 4)}
                        />
                        <text x={20} y={7} fontSize={10} fill="currentColor">
                          {s.label}
                        </text>
                      </g>
                    ))}
                  </g>
                )}
                <circle ref={(el) => (dotRefs.current[k] = el)} r={4.5} fill="#f97316" stroke="white" strokeWidth={1.5} />
              </svg>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
