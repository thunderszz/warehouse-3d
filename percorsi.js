/* Where you can walk, and the shortest route between two points. */
import { CAMPATE, PILASTRI, TERRA, BLOCCO, SALA, CARICO } from './pianta.js';
const P = .15, W = Math.ceil(CARICO.x / P), H = Math.ceil(SALA.z / P), muri = [], G = new Uint8Array(W * H);
export const ingombro = o => o.k === 'sc' ? [Math.max(o.q[0] * o.d[0], o.b ? 1.2 : 0), Math.max(o.q[2] * o.d[2], o.b ? .8 : 0)] : o.k === 'ro' ? [Math.max(2 * o.r0, o.b ? 1.1 : 0), Math.max(2 * o.r0, o.b ? .9 : 0)] : [o.wx || 1.2, o.wz || .8];
const piena = (x0, z0, x1, z1, h, m = .2) => { muri.push([x0, z0, x1, z1, h]); for (let j = Math.max(0, Math.floor((z0 - m) / P)); j < Math.min(H, Math.ceil((z1 + m) / P)); j++) for (let i = Math.max(0, Math.floor((x0 - m) / P)); i < Math.min(W, Math.ceil((x1 + m) / P)); i++) G[j * W + i] = 1; };
for (const c of CAMPATE) { const cx = c.x - c.fx * c.p / 2, cz = c.z - c.fz * c.p / 2, a = c.fx ? c.p : c.w, b = c.fx ? c.w : c.p; piena(cx - a / 2, cz - b / 2, cx + a / 2, cz + b / 2, c.q[c.q.length - 1] + .3, .16); }
for (const p of PILASTRI) { piena(p.x - p.w / 2, p.z - p.d / 2, p.x + p.w / 2, p.z + p.d / 2, 3); if (p.zoc) { const [x, z, a, b, h] = p.zoc; piena(x - a / 2, z - b / 2, x + a / 2, z + b / 2, h); } }
for (const o of TERRA) { const [a, b] = ingombro(o), h = o.k === 'sc' ? .15 + o.q[1] * o.d[1] : o.k === 'ro' ? .15 + o.q[1] * o.h : 1.6; piena(o.x - a / 2, o.z - b / 2, o.x + a / 2, o.z + b / 2, h, .13); }
piena(BLOCCO.x0, 0, BLOCCO.x1, BLOCCO.z1, 3.1); piena(SALA.x, CARICO.z, CARICO.x, SALA.z, 3.1); piena(-1, -1, CARICO.x, .1, 3.1); piena(-1, SALA.z - .1, CARICO.x, SALA.z + 1, 3.1); piena(-1, 0, .1, SALA.z, 3.1); piena(CARICO.x - .1, 0, CARICO.x + 1, 6, 3.1);
export const OSTACOLI = muri;
const cella = (x, z) => Math.floor(z / P) * W + Math.floor(x / P);
export const libero = (x, z) => x > 0 && z > 0 && x < CARICO.x && z < SALA.z && !G[cella(x, z)];
/* is there a straight way through? */
export function dritto(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .08); for (let k = 0; k <= n; k++) if (!libero(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; }
/* is a point visible? the height of the obstacles counts too */
export function siVede(x0, y0, z0, x1, y1, z1, fine = .3) { const L = Math.hypot(x1 - x0, z1 - z0) || 1, fino = 1 - fine / L; for (const [a, b, c, d, h] of muri) { let t0 = 0, t1 = fino; const dx = x1 - x0, dz = z1 - z0; if (Math.abs(dx) < 1e-6) { if (x0 < a || x0 > c) continue; } else { const p = (a - x0) / dx, q = (c - x0) / dx; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (Math.abs(dz) < 1e-6) { if (z0 < b || z0 > d) continue; } else { const p = (b - z0) / dz, q = (d - z0) / dz; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (t0 < t1 && Math.min(y0 + (y1 - y0) * t0, y0 + (y1 - y0) * t1) < h) return false; } return true; }
export function vicinoLibero(x, z, rmax = 4) { if (libero(x, z)) return [x, z]; for (let r = P; r < rmax; r += P) { let best = null, bd = 9; for (let a = 0; a < 6.28; a += .2) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (libero(X, Z)) { const d = Math.abs(X - x) + Math.abs(Z - z); if (d < bd) { bd = d; best = [X, Z]; } } } if (best) return best; } return [x, z]; }
/* A* on the grid, then the corners are smoothed */
export function strada(a, b) {
  a = vicinoLibero(...a); b = vicinoLibero(...b); if (dritto(a, b)) return [a, b];
  const s = cella(...a), t = cella(...b), tx = t % W, tz = Math.floor(t / W), g = new Float32Array(W * H).fill(1e9), da = new Int32Array(W * H).fill(-1), coda = [], ch = new Uint8Array(W * H);
  const h = c => { const dx = Math.abs(c % W - tx), dz = Math.abs(Math.floor(c / W) - tz); return Math.max(dx, dz) + .41 * Math.min(dx, dz); };
  const metti = (c, f) => { coda.push([f, c]); let i = coda.length - 1; while (i) { const p = i - 1 >> 1; if (coda[p][0] <= coda[i][0]) break; [coda[p], coda[i]] = [coda[i], coda[p]]; i = p; } };
  const togli = () => { const r = coda[0], u = coda.pop(); if (coda.length) { coda[0] = u; let i = 0; for (;;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < coda.length && coda[k][0] < coda[m][0]) m = k; if (m === i) break; [coda[m], coda[i]] = [coda[i], coda[m]]; i = m; } } return r[1]; };
  g[s] = 0; metti(s, h(s));
  while (coda.length) { const c = togli(); if (c === t) break; if (ch[c]) continue; ch[c] = 1; const x = c % W, z = Math.floor(c / W);
    for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const X = x + dx, Z = z + dz, k = Z * W + X; if (X < 0 || Z < 0 || X >= W || Z >= H || G[k] || (dx && dz && (G[z * W + X] || G[Z * W + x]))) continue; const n = g[c] + (dx && dz ? 1.41 : 1); if (n < g[k]) { g[k] = n; da[k] = c; metti(k, n + h(k)); } } }
  if (da[t] < 0) return [a, b];
  const p = [b]; for (let c = da[t]; c >= 0 && c !== s; c = da[c]) p.push([(c % W + .5) * P, (Math.floor(c / W) + .5) * P]); p.push(a); p.reverse();
  const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 60); while (j > i + 1 && !dritto(p[i], p[j])) j--; o.push(p[j]); i = j; } return o;
}
export const lunga = p => p.reduce((a, q, i) => i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
