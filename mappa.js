/* The floor map at the bottom: where you are, where you look, where to go. A tap takes you there. */
import { PORTE, SALA, CARICO, BLOCCO, CAMPATE, PORTALI, TERRA, PILASTRI } from './pianta.js';
import { POSTI, S } from './dati.js';
import { ingombro } from './percorsi.js';
import { app } from './comune.js';

const M = 1.1, L = CARICO.x + M * 2, A = SALA.z + M * 2, COL = { M: '#7d8a90', G: '#4d9bd6', V: '#2f9a66' };
export function creaMappa(cv) {
  const k = Math.min(3, (devicePixelRatio || 1) * 1.5), w = 300, h = w * A / L, base = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = base.width = w * k; cv.height = base.height = h * k; const s = w * k / L, X = x => (x + M) * s, Z = z => (z + M) * s;
  { const b = base.getContext('2d'); b.fillStyle = '#fff'; b.beginPath(); b.moveTo(X(0), Z(0)); for (const [x, z] of [[CARICO.x, 0], [CARICO.x, CARICO.z], [SALA.x, CARICO.z], [SALA.x, SALA.z], [0, SALA.z]]) b.lineTo(X(x), Z(z)); b.closePath(); b.fill(); b.lineWidth = .28 * s; b.strokeStyle = '#26231f'; b.stroke(); b.fillStyle = '#fff'; for (const [a, z] of PORTE) b.fillRect(X(SALA.x) - .25 * s, Z(a), .5 * s, (z - a) * s); b.fillStyle = '#26231f'; b.fillRect(X(BLOCCO.x0), Z(0), (BLOCCO.x1 - BLOCCO.x0) * s, BLOCCO.z1 * s); for (const p of PILASTRI) b.fillRect(X(p.x - p.w / 2), Z(p.z - p.d / 2), p.w * s, p.d * s);
    for (const o of TERRA) { const [a, d] = ingombro(o); b.fillStyle = '#d2ab7c'; b.fillRect(X(o.x - a / 2), Z(o.z - d / 2), a * s * .92, d * s * .92); }
    for (const c of CAMPATE) { const a = Math.abs(c.rx) * c.w + Math.abs(c.fx) * c.p, d = Math.abs(c.rz) * c.w + Math.abs(c.fz) * c.p; b.fillStyle = COL[c.t]; b.fillRect(X(c.x - c.fx * c.p / 2 - a / 2), Z(c.z - c.fz * c.p / 2 - d / 2), a * s - 1, d * s - 1); }
    for (const p of PORTALI) { b.fillStyle = '#b9c2c6'; b.fillRect(X(p.x0), Z(p.z - p.p / 2), (p.x1 - p.x0) * s, p.p * s); } }
  let io = [0, 0, null], rossi = [], via = null;
  const disegna = () => { g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
    if (via) { g.strokeStyle = '#cf2a18'; g.lineWidth = .32 * s; g.lineJoin = g.lineCap = 'round'; g.setLineDash([.1 * s, .7 * s]); g.beginPath(); via.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#cf2a18'; for (const i of rossi.slice(0, 200)) { const p = POSTI[S.s[i]]; g.beginPath(); g.arc(X(p.x), Z(p.z), .5 * s, 0, 7); g.fill(); }
    if (io[2] != null) { const [x, z, r] = io, f = .62; g.fillStyle = 'rgba(255,205,28,.5)'; g.beginPath(); g.moveTo(X(x), Z(z)); g.arc(X(x), Z(z), 4.2 * s, -Math.PI / 2 - r - f, -Math.PI / 2 - r + f); g.fill(); g.fillStyle = '#ffcd1c'; g.strokeStyle = '#26231f'; g.lineWidth = .22 * s; g.beginPath(); g.arc(X(x), Z(z), .72 * s, 0, 7); g.fill(); g.stroke(); } };
  cv.addEventListener('click', e => { const b = cv.getBoundingClientRect(); app.T3?.salta((e.clientX - b.left) / b.width * L - M, (e.clientY - b.top) / b.height * A - M); });
  disegna(); return { muovi(x, z, r) { if (io[2] === r && Math.hypot(x - io[0], z - io[1]) < .02) return; io = [x, z, r]; disegna(); }, segna(ids) { rossi = ids || []; disegna(); }, strada(p) { via = p; disegna(); } };
}
