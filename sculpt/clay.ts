// Digital clay. Shapes are distance functions that blend into each other; mesh() turns them into smooth, light geometry.
import { MeshoptSimplifier } from 'meshoptimizer';
export type V = [number, number, number];
type D = (x: number, y: number, z: number) => number;
export interface S { d: D; b: [number, number, number, number, number, number] }
export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: V): V => mul(a, 1 / Math.hypot(...a)), mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const cube = (c: V, r: number | V): S['b'] => { const [x, y, z] = typeof r === 'number' ? [r, r, r] : r; return [c[0] - x, c[1] - y, c[2] - z, c[0] + x, c[1] + y, c[2] + z]; };
const join = (bs: S['b'][], k = 0): S['b'] => [0, 1, 2, 3, 4, 5].map(i => i < 3 ? Math.min(...bs.map(b => b[i])) - k : Math.max(...bs.map(b => b[i])) + k) as S['b'];

export type M = [V, V, V];   // columns: where local x, y and z point
export const turn = (x = 0, y = 0, z = 0): M => { const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)]; return [[c * e, a * f + b * e * d, b * f - a * e * d], [-c * f, a * e - b * f * d, b * e + a * f * d], [d, -b * c, a * c]]; };
/** Moves, turns and scales a finished shape. */
export function put(s: S, p: V, m: M = turn(), k = 1): S {
  const [X, Y, Z] = m, corners: V[] = []; for (const x of [s.b[0], s.b[3]]) for (const y of [s.b[1], s.b[4]]) for (const z of [s.b[2], s.b[5]]) corners.push(add(p, add(add(mul(X, x * k), mul(Y, y * k)), mul(Z, z * k))));
  return { d: (x, y, z) => { x -= p[0]; y -= p[1]; z -= p[2]; return s.d((x * X[0] + y * X[1] + z * X[2]) / k, (x * Y[0] + y * Y[1] + z * Y[2]) / k, (x * Z[0] + y * Z[1] + z * Z[2]) / k) * k; }, b: join(corners.map(c => [...c, ...c] as S['b'])) };
}
export const ell = (c: V, r: V, m?: M): S => { const [a, b, g] = r, s: S = { d: (x, y, z) => { const k = Math.hypot(x / a, y / b, z / g), q = Math.hypot(x / a / a, y / b / b, z / g / g); return q < 1e-9 ? -Math.min(a, b, g) : k * (k - 1) / q; }, b: cube([0, 0, 0], r) }; return put(s, c, m); };
export const ball = (c: V, r: number): S => ({ d: (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r, b: cube(c, r) });
/** A limb: round at both ends, any thickness at each. */
export const limb = (a: V, b: V, ra: number, rb = ra): S => { const e = sub(b, a), q = dot(e, e) || 1e-9; return { d: (x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; const h = Math.min(1, Math.max(0, (x * e[0] + y * e[1] + z * e[2]) / q)); return Math.hypot(x - e[0] * h, y - e[1] * h, z - e[2] * h) - ra - (rb - ra) * h; }, b: join([cube(a, ra), cube(b, rb)]) }; };
/** Ribbed hose. */
export const hose = (a: V, b: V, r: number, ribs: number, deep = 0.012): S => { const e = sub(b, a), q = dot(e, e), base = limb(a, b, r); return { d: (x, y, z) => { const h = Math.min(1, Math.max(0, ((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / q)); return base.d(x, y, z) + deep * Math.cos(h * ribs * 6.2832); }, b: join([base.b], deep) }; };
export const box = (c: V, h: V, r = 0.01, m?: M): S => put({ d: (x, y, z) => { const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, g = Math.abs(z) - h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(g, 0)) + Math.min(Math.max(a, b, g), 0) - r; }, b: cube([0, 0, 0], h) }, c, m);
export const cyl = (c: V, rad: number, h: number, r = 0.008, m?: M, top = rad): S => put({ d: (x, y, z) => { const k = Math.min(1, Math.max(0, (y / h + 1) / 2)), a = (Math.hypot(x, z) - (rad + (top - rad) * k)) + r, b = Math.abs(y) - h + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; }, b: cube([0, 0, 0], [Math.max(rad, top), h, Math.max(rad, top)]) }, c, m);
export const ring = (c: V, R: number, r: number, m?: M, sx = 1, sz = 1): S => put({ d: (x, y, z) => { const q = Math.hypot(x / sx, z / sz) - R; return Math.hypot(q, y) - r; }, b: cube([0, 0, 0], [(R + r) * sx, r, (R + r) * sz]) }, c, m);
export const U = (k: number, ...s: S[]): S => ({ d: (x, y, z) => { let m = s[0].d(x, y, z); for (let i = 1; i < s.length; i++) { const v = s[i].d(x, y, z); if (k > 0) { const h = Math.max(k - Math.abs(m - v), 0) / k; m = Math.min(m, v) - h * h * k * 0.25; } else if (v < m) m = v; } return m; }, b: join(s.map(q => q.b), k * 0.25) });
export const cut = (k: number, a: S, ...s: S[]): S => ({ d: (x, y, z) => { let m = a.d(x, y, z); for (const q of s) { const v = -q.d(x, y, z), h = k > 0 ? Math.max(k - Math.abs(m - v), 0) / k : 0; m = Math.max(m, v) + h * h * k * 0.25; } return m; }, b: a.b });
export const meet = (a: S, b: S, k = 0): S => ({ d: (x, y, z) => { const m = a.d(x, y, z), v = b.d(x, y, z), h = k > 0 ? Math.max(k - Math.abs(m - v), 0) / k : 0; return Math.max(m, v) + h * h * k * 0.25; }, b: [0, 1, 2, 3, 4, 5].map(i => i < 3 ? Math.max(a.b[i], b.b[i]) : Math.min(a.b[i], b.b[i])) as S['b'] });
export const swell = (a: S, r: number): S => ({ d: (x, y, z) => a.d(x, y, z) - r, b: join([a.b], Math.max(0, r)) });
export const both = (s: S): S => ({ d: (x, y, z) => s.d(Math.abs(x), y, z), b: [-Math.max(Math.abs(s.b[0]), Math.abs(s.b[3])), s.b[1], s.b[2], Math.max(Math.abs(s.b[0]), Math.abs(s.b[3])), s.b[4], s.b[5]] });
/** Presses a pattern into the surface. */
export const press = (a: S, deep: number, f: D): S => ({ d: (x, y, z) => { const d = a.d(x, y, z); return d > deep * 4 ? d - deep : d - deep * f(x, y, z); }, b: join([a.b], Math.abs(deep)) });
/** A layer lying on another shape: belts, stripes, straps, pockets. */
export const layer = (on: S, thick: number, where: S): S => meet(swell(on, thick), where, 0.004);
export const curve = (p: V[], r: number[] | number, k = 0.01): S => U(k, ...p.slice(1).map((b, i) => limb(p[i], b, typeof r === 'number' ? r : r[i], typeof r === 'number' ? r : r[i + 1])));
const hash = (x: number, y: number, z: number, n: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + n * 53.3) * 43758.5453; return s - Math.floor(s); };
/** Rounded lumps, for curls, fleece and popcorn. 1 on top of a lump, 0 between. */
export const lumps = (size: number): D => (x, y, z) => { x /= size; y /= size; z /= size; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); let m = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = a + i, v = b + j, w = c + k; m = Math.min(m, Math.hypot(u + 0.2 + 0.6 * hash(u, v, w, 1) - x, v + 0.2 + 0.6 * hash(u, v, w, 2) - y, w + 0.2 + 0.6 * hash(u, v, w, 3) - z)); } return 1 - Math.min(1, m * m * 1.3); };
export const noise = (size: number): D => (x, y, z) => { x /= size; y /= size; z /= size; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - a), v = f(y - b), w = f(z - c), l = (p: number, q: number, t: number) => p + (q - p) * t, h = (i: number, j: number, k: number) => hash(a + i, b + j, c + k, 7); return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); };

// ---------- Figures ----------
export const K = { cloth: 0, skin: 1, chrome: 2, glow: 3, leather: 4, glass: 5, hair: 6, enamel: 7, feature: 8 };
export interface Part { s: S; c: number; k?: number; cell?: number; j: string | string[]; paint?: (x: number, y: number, z: number) => number | null; keep?: number; fine?: number }
export interface Joint { p: V; up: string | null; tip?: V }
export interface Figure { joints: Record<string, Joint>; parts: Part[] }

function nets(s: S, cell: number) {
  const o = [s.b[0] - cell * 2, s.b[1] - cell * 2, s.b[2] - cell * 2], n = [0, 1, 2].map(i => Math.ceil((s.b[i + 3] - s.b[i]) / cell) + 5), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz).fill(9), at = (i: number, j: number, k: number) => i + nx * (j + ny * k), B = 4;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const m = s.d(o[0] + (i + 1.5) * cell, o[1] + (j + 1.5) * cell, o[2] + (k + 1.5) * cell); if (Math.abs(m) > cell * 7) { if (m < 0) for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) g[at(a, b, c)] = -9; continue; }
    for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) g[at(a, b, c)] = s.d(o[0] + a * cell, o[1] + b * cell, o[2] + c * cell);
  }
  const id = new Int32Array(g.length).fill(-1), pos: number[] = [], tri: number[] = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, c = 0; const v = (a: number, b: number, d: number) => g[at(i + a, j + b, k + d)], e = (a: V, b: V) => { const p = v(...a), q = v(...b); if (p < 0 === q < 0) return; const t = p / (p - q); x += a[0] + (b[0] - a[0]) * t; y += a[1] + (b[1] - a[1]) * t; z += a[2] + (b[2] - a[2]) * t; c++; };
    for (const a of [0, 1]) for (const b of [0, 1]) { e([0, a, b], [1, a, b]); e([a, 0, b], [a, 1, b]); e([a, b, 0], [a, b, 1]); }
    if (c) { id[at(i, j, k)] = pos.length / 3; pos.push(o[0] + (i + x / c) * cell, o[1] + (j + y / c) * cell, o[2] + (k + z / c) * cell); }
  }
  const quad = (a: number, b: number, c: number, d: number, f: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) tri.push(a, b, c, a, c, d); else tri.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const p = g[at(i, j, k)] < 0;
    if (p !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], p);
    if (p !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], p);
    if (p !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], p); }
  return { pos: new Float32Array(pos), tri: new Uint32Array(tri) };
}
const segment = (p: V, a: V, b: V) => { const e = sub(b, a), q = dot(e, e) || 1e-9, h = Math.min(1, Math.max(0, dot(sub(p, a), e) / q)); return Math.hypot(...sub(p, add(a, mul(e, h)))); };

/** light: fewer triangles, for the game itself. The full version is only used to print the comic. */
export async function bake(name: string, f: Figure, light = false) {
  await MeshoptSimplifier.ready; const names = Object.keys(f.joints), P: number[] = [], N: number[] = [], T: number[] = [], KI: number[] = [], SI: number[] = [], SW: number[] = [], I: number[] = [];
  const near = (b: S['b'], x: number, y: number, z: number) => Math.hypot(Math.max(b[0] - x, 0, x - b[3]), Math.max(b[1] - y, 0, y - b[4]), Math.max(b[2] - z, 0, z - b[5]));
  for (const p of f.parts) {
    const cell = (p.cell ?? 0.013) * (light ? 1.22 : 1), m = nets(p.s, cell); if (!m.tri.length) throw new Error(`${name}: an empty part near ${p.s.b.map(v => v.toFixed(2))}`);
    const span = Math.max(p.s.b[3] - p.s.b[0], p.s.b[4] - p.s.b[1], p.s.b[5] - p.s.b[2]);
    for (let i = 0; i < m.pos.length; i += 3) for (let r = 0; r < 2; r++) { const [x, y, z] = m.pos.subarray(i, i + 3), e = cell * 0.4, d = p.s.d(x, y, z); let a = p.s.d(x + e, y, z) - p.s.d(x - e, y, z), b = p.s.d(x, y + e, z) - p.s.d(x, y - e, z), c = p.s.d(x, y, z + e) - p.s.d(x, y, z - e); const l = Math.hypot(a, b, c) || 1, s = Math.max(-cell * 0.6, Math.min(cell * 0.6, d)); m.pos[i] -= a / l * s; m.pos[i + 1] -= b / l * s; m.pos[i + 2] -= c / l * s; }
    const [tri] = MeshoptSimplifier.simplify(m.tri, m.pos, 3, Math.max(36, Math.floor(m.tri.length * Math.min(1, (p.keep ?? 0.34) * (light ? 0.2 : 0.45) * (p.fine ?? 1)) / 3) * 3), Math.min(0.02, cell * (light ? 0.85 : 0.5) / span / (p.fine ?? 1))), map = new Map<number, number>(), js = typeof p.j === 'string' ? [p.j] : p.j;
    for (const v of tri) {
      let k = map.get(v);
      if (k === undefined) {
        k = P.length / 3; map.set(v, k); const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2], e = cell * 0.55; let a = p.s.d(x + e, y, z) - p.s.d(x - e, y, z), b = p.s.d(x, y + e, z) - p.s.d(x, y - e, z), c = p.s.d(x, y, z + e) - p.s.d(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
        let shut = 0, sum = 0; for (const [h, w] of [[0.018, 1], [0.045, 0.9], [0.1, 0.7], [0.2, 0.45]]) { const X = x + a * h, Y = y + b * h, Z = z + c * h; let d = h; for (const q of f.parts) if (near(q.s.b, X, Y, Z) < d) d = Math.min(d, q.s.d(X, Y, Z)); shut += w * Math.max(0, 1 - Math.max(0, d) / h); sum += w; }
        const col = p.paint?.(x, y, z) ?? p.c; P.push(x, y, z); N.push(a, b, c); T.push(col >> 16, col >> 8 & 255, col & 255, Math.round(255 * Math.max(0, 1 - shut / sum * 1.1))); KI.push(p.k ?? 0);
        let ws = js.map(n => { const j = f.joints[n]; if (!j) throw new Error(`${name}: no joint "${n}"`); return [names.indexOf(n), 1 / Math.pow(segment([x, y, z], j.p, j.tip ?? j.p) + 0.012, 7)] as [number, number]; }).sort((u, v) => v[1] - u[1]).slice(0, 4); const t = ws.reduce((s, w) => s + w[1], 0); while (ws.length < 4) ws.push([0, 0]);
        const q = ws.map(w => Math.round(w[1] / t * 255)); q[0] += 255 - q[0] - q[1] - q[2] - q[3]; SI.push(...ws.map(w => w[0])); SW.push(...q);
      }
      I.push(k);
    }
  }
  const big = P.reduce((m, v) => Math.max(m, Math.abs(v)), 0), n = P.length / 3, b64 = (a: ArrayBufferView) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
  console.log(name.padEnd(12), f.parts.length, "parts", n, 'points', I.length / 3, 'triangles');
  return { size: big, joints: f.joints, count: n, pos: b64(Int16Array.from(P, v => Math.round(v / big * 32767))), nrm: b64(Int8Array.from(Array.from({ length: n * 4 }, (_, i) => i % 4 === 3 ? KI[i >> 2] : Math.round(N[(i >> 2) * 3 + i % 4] * 127)))), tint: b64(Uint8Array.from(T)), si: b64(Uint8Array.from(SI)), sw: b64(Uint8Array.from(SW)), idx: b64(Uint32Array.from(I)) };
}
