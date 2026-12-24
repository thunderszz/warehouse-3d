/* The structure: floor, walls, ceiling, beams, shelves, baskets and the fixed objects. */
import * as T from 'three';
import { PORTE, SALA, CARICO, BLOCCO, TRAVI, PILASTRI, CAMPATE, PORTALI, NEON, CANALE } from './pianta.js';
import { tela, caso, FONT, bancaleG, atlante, sacchetto } from './merce.js';
import { mat, illumina, mappaNeon } from './luce.js';

const PI = Math.PI, X1 = CARICO.x, Z1 = SALA.z, H = SALA.h, ZC = CARICO.z;

/* ---------- surfaces ---------- */
const macchie = (g, w, h, n, r0, r1, f, chiaro = '255,253,245', scuro = '60,56,48') => { for (let i = 0; i < n; i++) { const x = caso() * w, y = caso() * h, r = r0 + caso() * r1, q = g.createRadialGradient(x, y, 0, x, y, r), c = caso() < .5 ? chiaro : scuro; q.addColorStop(0, `rgba(${c},${caso() * f})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { if (x + a + r < 0 || x + a - r > w || y + b + r < 0 || y + b - r > h) continue; g.save(); g.translate(a, b); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } } };
const grana = (g, w, h, n, f) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${caso() < .5 ? '255,255,250' : '40,38,32'},${caso() * f})`; const s = .6 + caso() * 2; g.fillRect(caso() * w, caso() * h, s, s); } };
const ripeti = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
/* the whole floor in one image: joints, cracks, patches, pallet truck marks */
const pianoTerra = () => tela(4096, 1536, g => {
  const w = 2048, h = 768; g.scale(2, 2);
  const X = x => x / X1 * w, Z = z => z / Z1 * h; g.fillStyle = '#c6c2b9'; g.fillRect(0, 0, w, h); macchie(g, w, h, 420, 20, 150, .1, '255,250,238', '88,82,70'); macchie(g, w, h, 160, 6, 26, .2, '232,226,212', '70,64,54');
  g.lineCap = 'round'; for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${caso() < .6 ? '70,66,58' : '236,230,216'},${.03 + caso() * .06})`; g.lineWidth = 1 + caso() * 3; const x = caso() * w, y = caso() * h, a = caso() < .7 ? caso() * .3 - .15 : 1.57 + caso() * .3, l = 60 + caso() * 260; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2 + caso() * 24 - 12, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.strokeStyle = 'rgba(84,78,68,.6)'; g.lineWidth = .6; for (const x of [4.6, 9, 12.75, 16.5, 20.25, 24, 28, 31.5, 35.25, 39.2, 42.4]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), h); g.stroke(); } for (const z of [3.35, 7.6, 12.5, 15.1]) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(w, Z(z)); g.stroke(); }
  const crepa = (x, z, a, n) => { g.beginPath(); let p = X(x), q = Z(z); g.moveTo(p, q); for (let i = 0; i < n; i++) { a += (caso() - .5) * .42; const l = 4 + caso() * 9; p += Math.cos(a) * l; q += Math.sin(a) * l; g.lineTo(p, q); if (caso() < .13) { const P = p, Q = q; let b = a + (caso() < .5 ? .9 : -.9); for (let k = 0; k < 5; k++) { b += (caso() - .5) * .4; g.lineTo(p += Math.cos(b) * 5, q += Math.sin(b) * 5); } p = P; q = Q; g.moveTo(p, q); } } g.stroke(); };
  g.strokeStyle = 'rgba(92,86,74,.42)'; g.lineWidth = .4; crepa(13.6, 6.9, 3.1, 24); crepa(11.6, 7.1, 2.2, 14); crepa(10.2, 6.8, .4, 16); crepa(26.6, 6.6, 3.0, 22); crepa(24, 7.2, 2.7, 16); crepa(29.4, 10.1, 3, 16); crepa(33.8, 6.8, .2, 20); crepa(38, 4.4, 1.2, 14); crepa(5.2, 7.4, .2, 16); crepa(21, 15.2, .1, 16);
  for (const [x, z, a, b] of [[10.6, 14.9, .5, .24], [28.1, 7.5, .5, .2], [36.4, 9.4, .7, .5], [19.2, 12.7, .4, .3], [3.6, 9.4, .5, .5]]) { g.fillStyle = 'rgba(226,220,204,.55)'; g.beginPath(); g.ellipse(X(x), Z(z), X(a), Z(b), caso(), 0, 7); g.fill(); }
});
const cemento = (base, f = .1) => tela(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); macchie(g, w, h, 90, 20, 110, f); grana(g, w, h, 2600, .09); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(60,58,52,${.05 + caso() * .12})`; g.beginPath(); g.arc(caso() * w, caso() * h, 1 + caso() * 2.4, 0, 7); g.fill(); } });
/* slab ceiling: joints every 1.2 m, east-west */
const solaio = () => tela(1024, 512, (g, w, h) => { g.fillStyle = '#d3d2ce'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2; k++) { g.fillStyle = `rgba(${k ? '255,255,250' : '40,40,38'},.05)`; g.fillRect(0, k * h / 2, w, h / 2); } macchie(g, w, h, 130, 30, 170, .1, '236,234,228', '70,70,66'); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(50,50,48,${caso() * .06})`; g.fillRect(0, caso() * h, w, 2 + caso() * 7); } grana(g, w, h, 3200, .08); for (const y of [0, h / 2]) { g.fillStyle = 'rgba(40,40,38,.42)'; g.fillRect(0, y, w, 4); g.fillStyle = 'rgba(240,240,232,.25)'; g.fillRect(0, y + 4, w, 3); } });
const legnoT = (base, n = 90) => tela(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${caso() < .5 ? '70,42,18' : '240,205,155'},${.05 + caso() * .16})`; g.lineWidth = .8 + caso() * 3; const y = caso() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + caso() * 20 - 10, w * .6, y + caso() * 20 - 10, w, y); g.stroke(); } });
const osb = () => tela(512, 512, (g, w, h) => { g.fillStyle = '#b98d54'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.save(); g.translate(caso() * w, caso() * h); g.rotate(caso() * 6.3); g.fillStyle = `rgba(${['96,62,28', '226,184,124', '160,112,60'][Math.floor(caso() * 3)]},${.1 + caso() * .3})`; g.fillRect(0, 0, 14 + caso() * 40, 3 + caso() * 8); g.restore(); } });
const forato = () => tela(64, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (const x of [18, 46]) for (const y of [32, 96]) { g.fillStyle = '#1f2325'; g.beginPath(); g.ellipse(x, y, 6, 13, 0, 0, 7); g.fill(); } });
const grecata = () => tela(256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { const q = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); q.addColorStop(0, '#5a5f61'); q.addColorStop(.25, '#c9cecf'); q.addColorStop(.5, '#e6eaea'); q.addColorStop(.62, '#7b8183'); q.addColorStop(1, '#5a5f61'); g.fillStyle = q; g.fillRect(i * 32, 0, 32, h); } });
/* basket wire: 25 cm of mesh, one wire every 2.5 cm */
const rete = () => { const t = tela(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) g.fillRect(i * 25.6 + 11, 0, 4.4, h); for (const y of [2, 130]) g.fillRect(0, y, w, 6); }, { dati: 1 }); return ripeti(t, 4, 4); };

/* ---------- accumulator: many pieces of the same material, a single draw call. uv in metres ---------- */
class Pezzi {
  constructor() { this.m = new Map(); }
  dati(k) { let d = this.m.get(k); if (!d) this.m.set(k, d = { p: [], n: [], u: [], c: [] }); return d; }
  quad(k, a, b, c, d, col, u) { const D = this.dati(k), A = new T.Vector3().subVectors(new T.Vector3(...b), new T.Vector3(...a)), B = new T.Vector3().subVectors(new T.Vector3(...d), new T.Vector3(...a)), N = new T.Vector3().crossVectors(A, B).normalize(), w = A.length(), h = B.length(), U = u || [[0, 0], [w, 0], [w, h], [0, h]], q = new T.Color(col || '#fff'); for (const i of [0, 1, 2, 0, 2, 3]) { D.p.push(...[a, b, c, d][i]); D.n.push(N.x, N.y, N.z); D.u.push(...U[i]); D.c.push(q.r, q.g, q.b); } }
  /* box rotated by ry around its centre */
  box(k, w, h, d, x, y, z, ry = 0, col, rx = 0, rz = 0) { const E = new T.Euler(rx, ry, rz, 'YXZ'), v = (a, b, c) => { const q = new T.Vector3(a * w / 2, b * h / 2, c * d / 2).applyEuler(E); return [q.x + x, q.y + y, q.z + z]; }; const V = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]].map(q => v(...q)); for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]]) this.quad(k, ...f.map(i => V[i]), col); }
  cil(k, r, h, x, y, z, rx = 0, rz = 0, col, n = 10, r2 = r) { const E = new T.Euler(rx, 0, rz), v = (a, t, R) => { const q = new T.Vector3(Math.cos(a) * R, t * h / 2, Math.sin(a) * R).applyEuler(E); return [q.x + x, q.y + y, q.z + z]; }; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; this.quad(k, v(b, -1, r), v(a, -1, r), v(a, 1, r2), v(b, 1, r2), col); this.quad(k, v(0, 1, 0), v(b, 1, r2), v(a, 1, r2), v(a, 1, r2), col); this.quad(k, v(0, -1, 0), v(a, -1, r), v(b, -1, r), v(b, -1, r), col); } }
  monta(G, mats, o = {}) { const out = {}; for (const [k, d] of this.m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(d.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(d.c, 3)); const m = new T.Mesh(g, mats[k]); if (mats[k].userData.noAO) m.userData.noAO = true; if (mats[k].userData.ordine) m.renderOrder = mats[k].userData.ordine; G.add(m); out[k] = m; } return out; }
}
const cartello = (w, h, f) => mat('#fff', .6, 0, { map: tela(w, h, f), modo: 'sottile' });

export function costruisci(sc) {
  const fisso = new T.Group(), tetto = new T.Group(); sc.add(fisso, tetto); mappaNeon();
  const VC = { vertexColors: true }, P = new Pezzi(), A = new Pezzi();
  const M = {
    muro: mat('#dcd9d4', .93, 0, { ...VC, map: ripeti(cemento('#f1efe9', .07), .25, .25) }), cem: mat('#dad8d4', .9, 0, { ...VC, map: ripeti(cemento('#e6e4dd', .13), .5, .5) }), liscio: mat('#fff', .55, .05, VC), opaco: mat('#fff', .85, 0, VC), lucido: mat('#fff', .28, .1, VC), metallo: mat('#fff', .36, .5, VC),
    zinco: mat('#d6dbdc', .4, .28, { ...VC }), forato: mat('#d2d7d8', .4, .28, { ...VC, map: ripeti(forato(), 20, 10) }), grecata: mat('#cfd4d4', .5, .25, { ...VC, map: ripeti(grecata(), .7, 1), side: T.DoubleSide }), legno: mat('#fff', .8, 0, { ...VC, map: ripeti(legnoT('#d9c29d'), .8, .8) }), marrone: mat('#fff', .6, 0, { ...VC, map: ripeti(legnoT('#93653a', 60), .5, .5) }), osb: mat('#fff', .85, 0, { ...VC, map: ripeti(legnoT('#cfa873', 46), .42, .3) }), lamiera: mat('#c9cecf', .36, .32, VC),
    rete: mat('#fff', .4, .55, { ...VC, alphaMap: rete(), transparent: true, depthWrite: false, side: T.DoubleSide, modo: 'sottile' }), striscia: mat('#e9eef0', .18, 0, { ...VC, transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide, modo: 'sottile' }),
    gomma: mat('#fff', .6, 0, VC), vetro: new T.MeshBasicMaterial({ color: '#eef6ff', toneMapped: false }), neon: new T.MeshBasicMaterial({ color: new T.Color(3.4, 3.35, 3.2) }), negozio: new T.MeshBasicMaterial({ vertexColors: true }), verdeV: mat('#fff', .5, 0, { ...VC }),
  };
  M.rete.userData = { noAO: 1, ordine: 3 }; M.striscia.userData = { noAO: 1, ordine: 4 };

  /* ---------- floor ---------- */
  {
    const dett = ripeti(cemento('#f4f2ec', .16), .42, .42), tutto = pianoTerra(); const m = new T.MeshStandardMaterial({ map: tutto, roughness: .62, envMapIntensity: .2 }); m.userData.lucido = { value: 1 };
    illumina(m, 'terra', s => { s.uniforms.dett = { value: dett }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dett;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),texture2D(dett,vPW.xz*.42).rgb*1.09,.85)*mix(vec3(1.),texture2D(dett,vPW.zx*.071+.3).rgb*1.06,.8);'); });
    const s = new T.Shape([[0, 0], [X1, 0], [X1, -ZC], [SALA.x, -ZC], [SALA.x, -Z1], [0, -Z1]].map(p => new T.Vector2(...p))), g = new T.ShapeGeometry(s); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / X1, 1 + p.getY(i) / Z1); g.rotateX(-PI / 2); const o = new T.Mesh(g, m); fisso.add(o); M.terra = m;
    P.box('opaco', SALA.x, .22, Z1, SALA.x / 2, -.125, Z1 / 2, 0, '#6d6a62'); P.box('opaco', X1 - SALA.x, .22, ZC, (X1 + SALA.x) / 2, -.125, ZC / 2, 0, '#6d6a62');
  }
  /* ---------- walls: one side only, they disappear from outside ---------- */
  const muro = (x0, z0, x1, z1, y0, y1, col, k = 'muro') => P.quad(k, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], col);
  muro(0, Z1, 0, 0, 0, H, '#d3d2cc', 'cem'); muro(0, 0, BLOCCO.x0, 0, 0, H, '#dcdad6'); muro(BLOCCO.x1, 0, X1, 0, 0, H, '#e9e5dd'); muro(X1, 0, X1, ZC, 0, H, '#e9e5dd'); muro(SALA.x, Z1, 0, Z1, 0, H, '#dddbd7');
  muro(X1, ZC, SALA.x, ZC, 0, 2.45, '#fff', 'osb'); muro(X1, ZC, SALA.x, ZC, 2.45, H, '#e4dfd1');
  muro(SALA.x, ZC, SALA.x, 6.1, 0, H, '#fff', 'osb'); muro(SALA.x, 6.1, SALA.x, 7.3, 2.1, H, '#fff', 'osb'); muro(SALA.x, 7.3, SALA.x, 8.2, 0, 2.2, '#a9adae', 'liscio'); muro(SALA.x, 7.3, SALA.x, 8.2, 2.2, H, '#fff', 'osb'); muro(SALA.x, 8.2, SALA.x, Z1, 2.52, H, '#dcd8cc'); { let da = 8.2; for (const [a, b] of [...PORTE.slice(1), [Z1, Z1]]) { muro(SALA.x, da, SALA.x, a, 0, 2.52, '#fff', 'osb'); if (b > a) muro(SALA.x, a, SALA.x, b, 2.1, 2.52, '#fff', 'osb'); da = b; } }
  for (const [a, b] of PORTE.slice(1)) { for (const z of [a, b]) P.box('legno', .15, 2.16, .07, SALA.x, 1.08, z, 0, '#d9b480'); P.box('legno', .15, .08, b - a, SALA.x, 2.14, (a + b) / 2, 0, '#d9b480'); }
  /* the edge of the walls: only visible from above, as in architectural models */
  { const s = .16, bo = (x0, z0, x1, z1) => P.quad('opaco', [x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0], '#f4f2ec'); bo(-s, -s, BLOCCO.x0, 0); bo(BLOCCO.x0, -s, BLOCCO.x1, BLOCCO.z1); bo(BLOCCO.x1, -s, X1 + s, 0); bo(X1, 0, X1 + s, ZC + s); bo(SALA.x, ZC, X1, ZC + s); bo(SALA.x, ZC + s, SALA.x + s, Z1 + s); bo(-s, Z1, SALA.x, Z1 + s); bo(-s, 0, 0, Z1); }
  /* cream block with the green door */
  muro(BLOCCO.x0, 0, BLOCCO.x0, BLOCCO.z1, 0, H, '#ece7dc'); muro(BLOCCO.x0, BLOCCO.z1, BLOCCO.x1, BLOCCO.z1, 0, H, '#ece7dc'); muro(BLOCCO.x1, BLOCCO.z1, BLOCCO.x1, 0, 0, H, '#ece7dc');
  { const x = BLOCCO.x1 + .02, z = 3.4; P.box('liscio', .08, 2.3, 2.02, x, 1.15, z, 0, '#1f4a38'); for (const s of [-1, 1]) { P.box('verdeV', .06, 2.16, .93, x + .03, 1.1, z + s * .47, 0, '#1c6a4b'); P.box('lucido', .045, .05, .84, x + .12, 1.02, z + s * .46, 0, '#e9ebe8'); P.box('gomma', .1, .2, .055, x + .1, 1.03, z + s * .07, 0, '#33363a'); P.box('gomma', .1, .1, .05, x + .1, 1.02, z + s * .86, 0, '#33363a'); } P.box('verdeV', .07, 2.2, .05, x + .05, 1.1, z, 0, '#17573d');
    P.box('lucido', .025, .035, 1.7, BLOCCO.x1 + .02, 1.62, 5.35, 0, '#f4f2ea'); P.box('lucido', 1.8, .035, .025, 12.6, 1.62, BLOCCO.z1 + .02, 0, '#f4f2ea'); P.box('lucido', .05, .1, .14, BLOCCO.x1 + .03, 1.1, 5.95, 0, '#f1efe8'); }
  { const x = BLOCCO.x0 - .02; P.box('liscio', .06, 2.1, .95, x, 1.05, 2.3, 0, '#285b48'); P.box('gomma', .06, .05, .14, x - .05, 1.02, 2.66, 0, '#222'); P.box('lucido', .02, .3, .42, x - .02, 1.75, 1.2, 0, '#f3f3f0'); }
  /* high windows on the north wall, and loading doors */
  for (const [x, w] of [[7.4, 1.6], [19, 1.6], [34, 1.6]]) { P.box('gomma', w + .12, .5, .08, x, 2.47, .02, 0, '#2d3a42'); P.quad('vetro', [x - w / 2, 2.29, .07], [x + w / 2, 2.29, .07], [x + w / 2, 2.65, .07], [x - w / 2, 2.65, .07]); P.box('gomma', .05, .4, .1, x, 2.47, .04, 0, '#2d3a42'); }
  for (let k = 0; k < 2; k++) { const z = 2.05 + k * 2.12; P.box('liscio', .08, 2.0, 2.1, X1 - .1 - k * .07, 1.0, z, 0, '#87919a'); for (let i = 0; i < 8; i++) P.box('liscio', .02, 1.96, .02, X1 - .15 - k * .07, 1.0, z - .92 + i * .26, 0, '#6b757c'); P.box('gomma', .04, .22, .05, X1 - .18 - k * .07, 1.05, z + (k ? -.9 : .9), 0, '#30343a'); P.box('opaco', .012, .2, .28, X1 - .155 - k * .07, 1.35, z - .2, 0, '#e9e7e0'); }
  P.quad('vetro', [X1 - .06, 2.03, 1.0], [X1 - .06, 2.03, 5.22], [X1 - .06, 2.36, 5.22], [X1 - .06, 2.36, 1.0]); for (const z of [1.0, 2.05, 3.1, 4.16, 5.22]) P.box('liscio', .1, .36, .05, X1 - .08, 2.2, z, 0, '#6b757c'); P.box('zinco', .16, .14, 4.7, X1 - .12, 2.45, 3.1, 0, '#aeb4b8');
  /* shop door */
  { const x = SALA.x, z = 6.02, X2 = 43.9, Z2 = Z1, h = 2.86, N = 'negozio'; for (const [w, k, y, q] of [[.09, 2.16, 1.08, 6.1], [.09, 2.16, 1.08, 7.3], [1.3, .1, 2.15, 6.7]]) P.box('legno', .15, k, w, x, y, q, 0, '#f0d2a0');
    P.quad(N, [X2, 0, z], [X2, 0, Z2], [X2, h, Z2], [X2, h, z], '#e6e0d2'); P.quad(N, [x, 0, z], [X2, 0, z], [X2, h, z], [x, h, z], '#ddd6c6'); P.quad(N, [X2, 0, Z2], [x, 0, Z2], [x, h, Z2], [X2, h, Z2], '#d9d2c2'); P.quad(N, [x, .004, Z2], [X2, .004, Z2], [X2, .004, z], [x, .004, z], '#cdbb9c'); P.quad(N, [x, h, z], [X2, h, z], [X2, h, Z2], [x, h, Z2], '#c9c8c4');
    for (const q of [7.1, 9.6, 12.5, 15.3]) P.box('neon', 2.4, .03, .1, 41.9, h - .04, q);
    P.quad('vetro', [X2 - .03, .08, 6.35], [X2 - .03, .08, 7.25], [X2 - .03, 2.1, 7.25], [X2 - .03, 2.1, 6.35]); for (const q of [6.33, 6.8, 7.27]) P.box(N, .06, 2.14, .05, X2 - .05, 1.07, q, 0, '#3c3f44'); P.box(N, .05, .3, .3, X2 - .08, 1.5, 6.57, 0, '#c43a30'); P.box(N, .05, .16, .3, X2 - .08, 1.1, 7.03, 0, '#e9e6df');
    for (const [zs, n] of [[7.72, 7], [11.75, 14]]) for (const y of [.5, .95, 1.4, 1.85, 2.3]) { P.box(N, .34, .03, n * .205 + .04, X2 - .18, y - .02, zs + (n - 1) * .1025, 0, '#8a5f38'); for (let k = 0; k < n; k++) if (caso() < .9) P.box(N, .2, .16 + caso() * .18, .15, X2 - .2, y + .12, zs + k * .205, 0, ['#d9d4c6', '#b8352d', '#2f5da6', '#c9a06c', '#e2b63a', '#efece4'][Math.floor(caso() * 6)]); }
    P.box(N, .6, .82, 3.5, 42.2, .61, 10.55, 0, '#9a4f22'); P.box(N, .56, .2, 3.5, 42.2, .1, 10.55, 0, '#e3d3b2'); P.box(N, .74, .05, 3.6, 42.18, 1.045, 10.55, 0, '#5d3417'); for (const q of [9.5, 11.95]) { P.box(N, .05, .3, .44, 42.2, 1.28, q, 0, '#26282c'); P.box(N, .12, .1, .12, 42.24, 1.1, q, 0, '#26282c'); } P.box(N, .3, .02, .22, 42.1, 1.08, 10.9, 0, '#f3f1ea'); P.box(N, .02, .36, .46, 41.88, .8, 10.0, 0, '#efe6c8');
    /* brown board with sheets, at the end of the south aisle */ P.box(N, .06, 1.86, 1.15, 41.2, 1.13, 15.15, 0, '#a14f22'); P.box(N, .05, .2, 1.15, 41.2, .1, 15.15, 0, '#e3d3b2'); for (const [y, q, a, b] of [[1.75, 14.82, .26, .16], [1.55, 14.82, .26, .16], [1.35, 14.82, .26, .16], [1.15, 14.82, .26, .16], [1.52, 15.18, .24, .34], [1.6, 15.5, .16, .22]]) P.box(N, .02, b, a, 41.16, y, q, 0, '#f1e8cd'); P.box(N, .5, .9, .5, 41.3, .45, 16.15, 0, '#e4e2dc'); P.box(N, .3, .3, .34, 41.25, 1.05, 16.15, 0, '#3f5fa8'); P.box(N, .5, 1.25, .46, 40.1, .63, 7.42, 0, '#e7e5df');
    for (const y of [.62, 1.1]) P.box('legno', .4, .03, .86, x - .2, y, 7.75); P.box('legno', .36, .62, .03, x - .2, .31, 7.36); P.box('legno', .36, .62, .03, x - .2, .31, 8.14); for (const [y, z, c] of [[.78, 7.55, '#d8d8d4'], [.74, 7.85, '#b9322c'], [1.24, 7.6, '#e8e6df'], [1.22, 7.92, '#c9c6bd']]) P.box('opaco', .22, .24, .2, x - .2, y, z, .1, c); }
  /* slats on the panels, bags in the corner, upright pallets at the head of row O */
  for (const y of [.78, 1.6, 2.42]) P.box('legno', X1 - SALA.x, .05, .03, (X1 + SALA.x) / 2, y, ZC - .02, 0, '#c79a62'); for (let x = SALA.x + .02; x < X1; x += 1.22) P.box('legno', .06, 2.44, .03, x, 1.22, ZC - .02, 0, '#d2a66c'); P.box('legno', .03, .05, 2.2, SALA.x - .02, 2.3, 7.1, 0, '#c79a62'); P.box('legno', .07, H, .07, SALA.x, H / 2, ZC, 0, '#d8b27a');
  { const sg = sacchetto(true); for (const [x, y, z, a, b, k] of [[39.12, .27, 5.62, .33, .3, '#dcd04a'], [39.2, .3, 5.0, .34, .33, '#a9adab'], [39.62, .26, 5.55, .27, .29, '#b9bdba']]) { const o = new T.Mesh(sg, mat(k, .35, 0, { flatShading: true })); o.position.set(x, y, z); o.scale.set(a, b, a); o.rotation.y = x * 9; fisso.add(o); } }
  for (const [x, z] of [[37.66, 7.86], [37.82, 7.66]]) { for (let i = 0; i < 6; i++) P.box('legno', .022, 1.2, .09, x + .05, .6, z - .34 + i * .136, 0, '#f0d5a4', 0, .13); for (const y of [.08, .6, 1.12]) P.box('legno', .08, .09, .8, x - (y - .6) * .13, y, z, 0, '#dcb986'); }
  P.box('lucido', .13, 2.3, .07, 31.66, 1.14, 8.06, 0, '#efece4', -.05); P.box('lucido', .05, 2.3, .13, 31.6, 1.14, 8.0, 0, '#e3dfd4', -.05);
  /* ---------- ceiling, beams, strip lights, duct ---------- */
  { const m = mat('#dddcd8', .95, 0, { map: ripeti(solaio(), .22, 1 / 2.4) }); const s = new T.ShapeGeometry(new T.Shape([[0, 0], [X1, 0], [X1, ZC], [SALA.x, ZC], [SALA.x, Z1], [0, Z1]].map(p => new T.Vector2(...p)))); s.rotateX(PI / 2); s.translate(0, H, 0); tetto.add(new T.Mesh(s, m)); }
  for (const x of TRAVI) { const l = x > 38 ? ZC : Z1; A.box('cem', .5, H - SALA.trave, l, x, (H + SALA.trave) / 2, l / 2, 0, '#d8d6cf'); }
  A.box('cem', .34, H - SALA.trave, Z1, .17, (H + SALA.trave) / 2, Z1 / 2, 0, '#d8d6cf');
  for (const [x, z, v] of NEON) { const w = v ? .13 : 1.52, d = v ? 1.52 : .13; A.box('lucido', w, .05, d, x, SALA.neon + .055, z, 0, '#f1f1ec'); A.box('neon', v ? .085 : 1.47, .035, v ? 1.47 : .085, x, SALA.neon + .013, z); for (const s of [-.6, .6]) A.cil('metallo', .006, .16, x + (v ? 0 : s), H - .08, z + (v ? s : 0), 0, 0, '#999', 5); }
  for (const z of [1.6, 4.1, 6.9, 9.95, 12.55, 15.35]) for (let k = 0; k < TRAVI.length; k++) { const a = k ? TRAVI[k - 1] + .25 : 1.5, b = TRAVI[k] - .25; if (z < 6.2 && k === 1) continue; A.cil('lucido', .011, b - a, (a + b) / 2, H - .03, z + .1, 0, PI / 2, '#cfcfca', 6); }
  /* on the beams: grey box, four bent pipes, light fitting */
  for (const x of TRAVI) for (const [z, l] of [[7.15, -1], [11.2, 1]]) { if (x > 38) continue; const X = x + l * .28; A.box('lucido', .09, .2, .26, X, 2.79, z, 0, '#d5d6d2'); A.box('lucido', .07, .12, .62, X, 2.79, z - .56, 0, '#efefe9'); for (let i = 0; i < 4; i++) { const zz = z + .18 + i * .05; A.cil('lucido', .012, .16 + i * .05, X, 2.75 - i * .025, zz, 0, 0, '#c4c6c3', 6); A.cil('lucido', .012, .2 + i * .05, X, 2.66 - i * .05, zz + .1 + i * .03, PI / 2, 0, '#c4c6c3', 6); } A.cil('lucido', .012, 5, X, 2.62, z + 2.9, PI / 2, 0, '#c4c6c3', 6); }
  { const { y, w, h, tratti } = CANALE; for (const [x0, z0, x1, z1] of tratti) { const l = Math.hypot(x1 - x0, z1 - z0), ew = z0 === z1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; A.box('lamiera', ew ? l : w, h, ew ? w : l, cx, y + h / 2, cz); for (let s = 0; s <= l; s += 1.5) { const k = s / l; A.box('lamiera', ew ? .035 : w + .05, h + .05, ew ? w + .05 : .035, x0 + (x1 - x0) * k, y + h / 2, z0 + (z1 - z0) * k, 0, '#d9dddd'); if (Math.floor(s / 1.5) % 2) for (const q of [-1, 1]) A.cil('metallo', .005, H - y - h, x0 + (x1 - x0) * k + (ew ? 0 : q * w * .55), (H + y + h) / 2, z0 + (z1 - z0) * k + (ew ? q * w * .55 : 0), 0, 0, '#bbb', 4); } }
    A.box('lamiera', .46, .6, .46, 9.62, 2.2, 1.0, .0, '#c6cbcb', .5); }
  for (const z of [4.4, 11.9]) A.cil('lucido', .05, 38, 20, 2.98, z, 0, PI / 2, '#b9bcb9', 8);

  /* ---------- pillars ---------- */
  for (const p of PILASTRI) { P.box('cem', p.w, H, p.d, p.x, H / 2, p.z, 0, '#d5d3cc'); if (p.zoc) { const [x, z, a, b, h] = p.zoc; P.box('muro', a, h, b, x, h / 2, z, 0, '#f0eee8'); P.box('muro', a + .03, .025, b + .03, x, h + .01, z, 0, '#dad7cd'); }
    if (p.est) { const s = p.est === 2 ? 1 : -1, ex = p.est === 2 ? p.x + .3 : p.x + .12, ez = p.est === 2 ? p.z + .1 : p.zoc[1] - p.zoc[3] / 2 - .12; const y = 1.05; P.cil('lucido', .075, .5, ex, y, ez, 0, 0, '#c3221c', 14); P.cil('lucido', .035, .08, ex, y + .29, ez, 0, 0, '#c3221c', 10); P.box('gomma', .1, .035, .05, ex, y + .35, ez, .4, '#1c1c1c'); P.cil('gomma', .012, .4, ex + .08, y + .05, ez, .15, 0, '#1c1c1c', 6); } }
  const estint = cartello(128, 170, (g, w, h) => { g.fillStyle = '#c3221c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(34, 34, 34, 84); g.fillRect(42, 18, 18, 18); g.fillRect(56, 22, 30, 8); g.fillRect(80, 26, 8, 40); g.fillRect(20, 134, 88, 10); g.fillRect(34, 150, 60, 6); });
  const uscita = cartello(200, 100, (g, w, h) => { g.fillStyle = '#148a57'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(118, 18, 46, 66); g.fillStyle = '#148a57'; g.fillRect(126, 26, 30, 58); g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(78, 34); g.lineTo(64, 56); g.lineTo(80, 80); g.moveTo(64, 56); g.lineTo(44, 78); g.moveTo(74, 42); g.lineTo(98, 48); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(84, 22, 9, 0, 7); g.fill(); });
  const lastra = (m, w, h, x, y, z, ry, G = fisso) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.userData.noAO = true; G.add(o); return o; };
  lastra(estint, .2, .27, 9.02, 1.72, 16.23, PI); lastra(estint, .2, .27, 24.1, 1.72, 16.23, PI); lastra(estint, .2, .27, .42, 1.72, 8.1, PI / 2); lastra(uscita, .42, .21, SALA.x - .07, 2.36, 6.7, -PI / 2); for (const z of [12.55, 15.35]) lastra(uscita, .42, .21, SALA.x - .09, 2.32, z, -PI / 2); lastra(uscita, .42, .21, 16.23, 2.72, 15.3, -PI / 2, tetto); lastra(uscita, .42, .21, 24.27, 2.72, 7.0, PI / 2, tetto);

  /* ---------- shelves ---------- */
  const alzate = new Set();
  for (const c of CAMPATE) {
    const { fx, fz, rx, rz, w, p, q, ry } = c, at = (o, d) => [c.x + rx * o - fx * d, c.z + rz * o - fz * d], bx = (k, a, h, b, o, d, y, col) => { const [x, z] = at(o, d); P.box(k, a, h, b, x, y, z, ry, col); }, top = q[q.length - 1];
    if (c.t === 'M') {
      for (const s of [-1, 1]) for (const d of [.02, p - .02]) { const [x, z] = at(s * w / 2, d), k = x.toFixed(1) + z.toFixed(1); if (alzate.has(k)) continue; alzate.add(k); P.box('forato', .05, c.m, .045, x, c.m / 2, z, ry); P.box('zinco', .09, .012, .09, x, .006, z, ry); }
      for (const y of q) { bx('zinco', w - .05, .012, p - .05, 0, p / 2, y - .006, '#dfe3e3'); for (const d of [.012, p - .012]) bx('zinco', w - .05, .042, .02, 0, d, y - .021, '#f2f5f5'); }
      if (c.testa || c.l === 'A') for (const s of c.l === 'A' ? [-1, 1] : [c.testa * (c.fila.inv ? 1 : 1)]) { const l = Math.hypot(p, .9); for (let k = 0; k < 2; k++) { const y0 = .35 + k * 1.0, [x, z] = at(s * w / 2, p / 2); P.box('zinco', .012, .025, l, x, y0 + .45, z, ry, '#e9ecec', (k ? 1 : -1) * Math.atan2(.9, p)); } }
    } else {
      const v = c.t === 'V', col = v ? '#1f8a55' : '#dfe4e4', mk = v ? 'verdeV' : 'zinco', lab = .16;
      for (const s of [-1, 1]) { const [x, z] = at(s * w / 2, p - .03), k = 'g' + x.toFixed(1) + z.toFixed(1); if (!alzate.has(k)) { alzate.add(k); P.box(mk, .045, top, .05, x, top / 2, z, ry, col); const [X, Z] = at(s * w / 2, p / 2); P.box(mk, .04, .06, p, X, .05, Z, ry, col); } }
      if (c.l !== 'E') { const [x, z] = at(0, p - .008); P.box('liscio', w - .04, top - .12, .006, x, top / 2 + .06, z, ry, v ? '#c2c8c3' : '#dad8d1'); }
      q.forEach((y, l) => {
        if (l === q.length - 1) { bx('legno', w, .022, p + .06, 0, p / 2, y - .011, '#f3e3c4'); for (const o of [-.35, .35]) bx('legno', .07, .04, p + .06, o * w, p / 2, y - .042, '#e0c594'); return; }
        const pt = (o, d, h) => { const [x, z] = at(o, d); return [x, y + h, z]; }, W = w / 2 - .02, alto = Math.min(.36, (q[l + 1] - y) * .8);
        P.quad('rete', pt(-W, .05, 0), pt(W, .05, 0), pt(W, p - .03, 0), pt(-W, p - .03, 0), col); P.quad('rete', pt(-W, .05, 0), pt(W, .05, 0), pt(W, .0, lab), pt(-W, .0, lab), col); if (c.l === 'E' || v) P.quad('rete', pt(-W, p - .03, 0), pt(W, p - .03, 0), pt(W, p - .03, alto), pt(-W, p - .03, alto), col);
        for (const o of [-W, 0, W]) { const L = p - .03; P.quad('rete', pt(o, .05, 0), pt(o, L, 0), pt(o, L, alto), pt(o, .0, lab), col, [[0, 0], [L, 0], [L, alto], [-.05, lab]]); const a = pt(o, 0, lab), b = pt(o, L, alto), m = a.map((n, i) => (n + b[i]) / 2), len = Math.hypot(...a.map((n, i) => n - b[i])); P.box(mk, .007, .007, len, ...m, ry, col, Math.atan2(alto - lab, L)); }
        for (const h of [0, lab]) { const [x, z] = at(0, h ? 0 : .05); P.box(mk, w - .02, .009, .009, x, y + h, z, ry, col); }
        { const [x, z] = at(0, -.012); P.box('striscia', w - .03, .052, .006, x, y + lab - .012, z, ry); P.box('zinco', w - .03, .006, .012, x, y + lab - .04, z, ry, '#fff'); }
      });
    }
  }
  /* openings: two high shelves, corrugated sheet below */
  for (const p of PORTALI) { const cx = (p.x0 + p.x1) / 2, w = p.x1 - p.x0; for (const y of p.q) { for (const s of [-1, 1]) P.box('zinco', w, .06, .025, cx, y - .03, p.z + s * (p.p / 2 - .012), 0, '#e9ecec'); P.quad('grecata', [p.x0, y - .012, p.z + p.p / 2], [p.x1, y - .012, p.z + p.p / 2], [p.x1, y - .012, p.z - p.p / 2], [p.x0, y - .012, p.z - p.p / 2]); }
    [...Array(5)].forEach((_, i) => { const X = p.x0 + .17 + i * .265; if (caso() < .85) P.box('opaco', .24, .2 + caso() * .16, .36, X, p.q[1] + .14, p.z + .2, 0, p.z < 11 ? '#e9e7e1' : '#c9a47c'); if (caso() < .7) P.box('opaco', .22, .2, .36, X, p.q[0] + .1, p.z - .2, 0, i % 2 ? '#ecebe6' : '#c99d6d'); }); }

  arredo(P);
  P.monta(fisso, M); A.monta(tetto, M);
  return { fisso, tetto, M };
}

/* ---------- fixed objects ---------- */
function arredo(P) {
  const b = (...a) => P.box(...a), c = (...a) => P.cil(...a);
  const transpallet = (x, z, r) => { const g = (w, h, d, X, y, Z, col, rx = 0) => { const s = Math.sin(r), k = Math.cos(r); b(col === '#1d1d1d' ? 'gomma' : 'lucido', w, h, d, x + X * k + Z * s, y, z - X * s + Z * k, r, col, rx); }; for (const s of [-.19, .19]) g(.15, .05, 1.12, s, .085, -.3, '#e3b71b'); g(.52, .22, .2, 0, .17, .34, '#e3b71b'); g(.12, .3, .12, 0, .34, .42, '#1d1d1d'); g(.045, .95, .045, 0, .85, .54, '#1d1d1d', -.16); g(.34, .035, .035, 0, 1.31, .62, '#1d1d1d'); g(.34, .035, .035, 0, 1.12, .59, '#1d1d1d'); for (const s of [-.16, .16]) g(.03, .22, .03, s, 1.215, .605, '#1d1d1d'); for (const s of [-.11, .11]) g(.06, .15, .15, s, .08, .44, '#1d1d1d'); for (const s of [-.19, .19]) g(.09, .07, .07, s, .045, -.76, '#1d1d1d'); };
  transpallet(14.55, 8.15, 2.2);
  /* upright white board and black plastic chair, near the insulation */
  b('lucido', .3, 2.2, .1, 8.02, 1.1, 2.02, .1, '#f2efe6'); b('lucido', .06, 2.2, .14, 7.86, 1.1, 2.06, .1, '#e6e2d6');
  { const x = 8.62, z = 1.75, k = '#1b1b1c'; for (const [a, d] of [[-.2, -.18], [.2, -.18], [-.2, .2], [.2, .2]]) b('gomma', .035, .44, .035, x + a, .22, z + d, .2, k); b('gomma', .46, .035, .44, x, .45, z, .2, k); b('opaco', .36, .05, .34, x, .49, z, .3, '#d9d6cc'); for (const a of [-.21, .21]) { b('gomma', .035, .42, .035, x + a, .66, z - .2, .2, k); b('gomma', .04, .03, .42, x + a, .66, z, .2, k); } for (const y of [.62, .74, .86]) b('gomma', .42, .05, .03, x, y, z - .21, .2, k); }
  /* on top of the plinths: boards, cartons, spray cans with red caps */
  for (const [x, w, h, d, z, col] of [[9.05, .1, .6, .3, .4, '#d9b27c'], [9.4, .32, .5, .06, .3, '#c79a62'], [9.62, .1, .75, .05, .28, '#e3c793']]) b('legno', w, h, d, x, 1.27 + h / 2, z, .2, col, 0, .1); b('opaco', .4, .05, .2, 9.4, 1.29, .5, .1, '#b5342c');
  for (let i = 0; i < 9; i++) { const x = .28 + (i % 3) * .085, z = .3 + Math.floor(i / 3) * .085; c('lucido', .033, .2, x, 1.36, z, 0, 0, '#eceae4', 10); c('lucido', .026, .045, x, 1.48, z, 0, 0, '#c8281f', 10); } b('opaco', .3, .16, .24, .5, 1.34, .55, .2, '#efece4'); b('opaco', .28, .12, .22, .5, 1.48, .55, .1, '#e6e2d8');
  for (const [x, z, w, h, d, k] of [[9.0, 16.6, .5, .4, .42, '#b98d5f'], [8.62, 16.6, .2, .26, .3, '#c9302a'], [16.3, 16.6, .55, .42, .45, '#b98d5f'], [16.8, 16.6, .3, .5, .4, '#c39b6c'], [24.3, 16.6, .42, .35, .42, '#c39b6c'], [31.5, 16.65, .6, .35, .4, '#ece9e2'], [.3, 15.5, .4, .32, .5, '#c39b6c'], [23.85, 16.62, .3, .22, .3, '#dcdad2']]) b('opaco', w, h, d, x, 1.27 + h / 2, z, .06, k);
  /* aluminium ladder leaning in the long aisle */
  { const x0 = 1.78, x1 = 2.22, h = 2.75, l = Math.hypot(x1 - x0, h), a = Math.atan2(x1 - x0, h); for (const z of [6.55, 6.95]) b('metallo', .03, l, .07, (x0 + x1) / 2, h / 2, z, 0, '#d4d7d7', 0, -a); for (let i = 1; i < 10; i++) c('metallo', .016, .4, x0 + (x1 - x0) * i / 10, h * i / 10, 6.75, PI / 2, 0, '#c9cccc', 8); }
  { for (const z of [15.98, 16.3]) b('metallo', .03, 1.9, .06, 33.2, .95, z, 0, '#d4d7d7', 0, .1); for (let i = 1; i < 7; i++) b('metallo', .1, .025, .32, 33.29 - i * .027, i * .27, 16.14, 0, '#c4c8c8'); }
  /* office chairs */
  for (const [x, z, r] of [[28.05, 15.9, .6], [28.95, 15.75, -.5], [29.6, 15.98, 1.1]]) { const k = '#232426'; b('gomma', .46, .09, .46, x, .48, z, r, k); b('gomma', .42, .5, .07, x + Math.sin(r) * .24, .82, z + Math.cos(r) * .24, r, k); c('metallo', .025, .36, x, .27, z, 0, 0, '#777', 8); for (let i = 0; i < 5; i++) { const a = i * 1.257 + r; b('gomma', .28, .03, .04, x + Math.cos(a) * .14, .08, z - Math.sin(a) * .14, a, k); c('gomma', .028, .04, x + Math.cos(a) * .28, .03, z - Math.sin(a) * .28, PI / 2, 0, k, 8); } }
  /* grey-blue hoses hanging from the opening */
  for (let i = 0; i < 9; i++) { const r = .3 + i * .012, x = 28.76, z = 14.36 + i * .014; for (let k = 0; k < 20; k++) { const a = k / 20 * 2 * PI, s = 1.9, A = [x + Math.cos(a) * r * .36, 1.15 + Math.sin(a) * r * s], e = (k + 1) / 20 * 2 * PI, B = [x + Math.cos(e) * r * .36, 1.15 + Math.sin(e) * r * s]; c('lucido', .011, Math.hypot(B[0] - A[0], B[1] - A[1]) + .004, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, 0, Math.atan2(-(B[0] - A[0]), B[1] - A[1]), i % 3 ? '#a9b4c2' : '#4f7fc2', 6); } }
  /* “35” boxes next to the second opening, carton at the foot */
  b('opaco', .3, .42, .3, 27.12, .21, 11.95, .15, '#b98d5f');
  /* shopping trolley */
  { const x = 27.05, z = 7.6, m = '#c9cdcd'; for (const y of [.95, .6, .42]) { for (const d of [-.2, .2]) b('metallo', .62, .01, .01, x, y, z + d, 0, m); for (const d of [-.31, .31]) b('metallo', .01, .01, .4, x + d, y, z, 0, m); } for (let i = 0; i < 9; i++) for (const d of [-.2, .2]) b('metallo', .006, .54, .006, x - .3 + i * .075, .68, z + d, 0, m); for (let i = 0; i < 6; i++) for (const d of [-.31, .31]) b('metallo', .006, .54, .006, x + d, .68, z - .2 + i * .08, 0, m); b('gomma', .03, .03, .44, x - .4, 1.0, z, 0, '#b3282a'); for (const d of [-.18, .18]) { b('metallo', .02, .5, .02, x - .28, .3, z + d, 0, m); b('metallo', .6, .02, .02, x, .14, z + d, 0, m); for (const e of [-.26, .26]) c('gomma', .05, .03, x + e, .05, z + d, PI / 2, 0, '#333', 10); } }
  /* near the loading doors: upright pallets, stepladder, bars */
  for (const [x, z, r] of [[41.3, 5.45, 1.57], [42.75, 5.5, 1.45]]) for (let i = 0; i < 7; i++) b('legno', .03, 1.18, .09, x + i * .0, .62, z - .36 + i * .12, r, '#edd3a2', 0, .16);
  for (let i = 0; i < 14; i++) b(i % 3 ? 'metallo' : 'lucido', 5.2, .03, .03, 42.4, .9 + (i % 7) * .16, 5.95 - Math.floor(i / 7) * .06, 0, i % 3 ? '#c9cdcd' : '#d88a5a'); for (const x of [40.2, 42.4, 44.6]) b('zinco', .05, 2.1, .05, x, 1.05, 5.88, 0, '#9aa');
  /* sheets and cards on the floor, just a few */
  for (const [x, z, r] of [[21.7, 15.3, .4], [12.2, 7.4, 1], [27.9, 12.4, .2]]) b('opaco', .09, .005, .06, x, .004, z, r, '#efeee8');
}
