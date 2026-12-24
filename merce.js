/* Surfaces and shapes of the goods: everything is drawn here, no outside images. */
import * as T from 'three';
import { illumina, U } from './luce.js';

let seme = 5; export const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
export const lin = c => new T.Color(c);                       // CSS colours become linear on their own
export function tela(w, h, f, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = o.dati ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 8; if (o.rip) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rip); } return t; }
const F = '"Barlow Semi Condensed","Arial Narrow",sans-serif', MANO = '"Bradley Hand","Segoe Print","Comic Sans MS",cursive';

/* ---------- the faces of the boxes, all in one image ---------- */
const C = 340, COL = 6;
export const PELLI = ['cartone', 'cartoneE', 'isowrap', 'blufit', 'fine', 'dravex', 'nordal', 'clima', 'airen', 'airenA', 'airenR', 'hotaru', 'climora', 'calden', 'righeR', 'reggette', 'bordeaux', 'bianca', 'biancaR', 'biancaB', 'biancaV', 'trenta', 'rossa', 'blu', 'verde', 'menta', 'nera', 'gialla', 'arancio', 'topC', 'topB', 'dentro', 'legno', 'radiatore', 'zinco', 'tinta', 'nordal2', 'nordal3', 'nordal4', 'grigia'];
const BRUNE = new Set(['cartone', 'cartoneE', 'isowrap', 'blufit', 'fine', 'dravex', 'nordal', 'nordal2', 'nordal3', 'nordal4', 'clima', 'airen', 'airenA', 'airenR', 'hotaru', 'climora', 'righeR', 'reggette', 'bordeaux']);
const TINTE = { rossa: '#c42a26', blu: '#2456ae', verde: '#2f9a66', menta: '#9fd4bc', nera: '#33363a', gialla: '#e2bd2e', arancio: '#e2762f', grigia: '#9aa1a4' };
export function pelle(n) { const i = PELLI.indexOf(n), r = Math.ceil(PELLI.length / COL), m = 3; return [(i % COL * C + m) / (COL * C), 1 - ((Math.floor(i / COL) + 1) * C - m) / (r * C)]; }
export const sopraDi = n => pelle(BRUNE.has(n) ? 'topC' : TINTE[n] ? n : 'topB');
const PASSO = [(C - 6) / (COL * C), (C - 6) / (Math.ceil(PELLI.length / COL) * C)];

function brunaBase(g, w, tono = '#b98d5f') {
  g.fillStyle = tono; g.fillRect(0, 0, w, w);
  for (let y = 0; y < w; y += 2) { g.fillStyle = `rgba(${caso() < .5 ? '80,50,22' : '235,200,150'},${.02 + caso() * .05})`; g.fillRect(0, y, w, 1.4); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(70,45,20,${caso() * .06})`; g.fillRect(caso() * w, caso() * w, 10 + caso() * 90, 1 + caso() * 3); }
  const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, 'rgba(255,235,205,.12)'); q.addColorStop(1, 'rgba(50,30,10,.2)'); g.fillStyle = q; g.fillRect(0, 0, w, w);
}
const bordo = (g, w, c = 'rgba(60,38,16,.55)') => { g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, w - 4); };
const nastro = (g, w, giu = .2) => { g.fillStyle = 'rgba(232,205,160,.55)'; g.fillRect(w * .43, 0, w * .14, w * giu); g.fillStyle = 'rgba(80,50,20,.35)'; g.fillRect(w * .43, 0, 1.5, w * giu); g.fillRect(w * .57, 0, 1.5, w * giu); };
function etichetta(g, x, y, w, h) { g.fillStyle = '#f6f4ee'; g.fillRect(x, y, w, h); g.fillStyle = '#2a2824'; for (let i = 0; i < 3; i++) g.fillRect(x + w * .07, y + h * (.1 + i * .12), w * (.3 + caso() * .5), h * .05); let X = x + w * .07; while (X < x + w * .9) { const k = 1 + Math.floor(caso() * 3); g.fillRect(X, y + h * .52, k, h * .36); X += k + 1 + Math.floor(caso() * 3); } }
const testo = (g, x, y, s, f, c, r = 0, al = 'center') => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = c; g.font = f; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); };
const frecce = (g, x, y, c = 'rgba(50,32,14,.7)') => { g.strokeStyle = c; g.lineWidth = 4; for (const d of [0, 22]) { g.beginPath(); g.moveTo(x + d, y + 34); g.lineTo(x + d, y); g.moveTo(x + d - 7, y + 10); g.lineTo(x + d, y); g.lineTo(x + d + 7, y + 10); g.stroke(); } };
const biancaBase = (g, w) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, w); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(110,105,95,${caso() * .035})`; g.fillRect(caso() * w, caso() * w, 20 + caso() * 120, 2 + caso() * 6); } const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(90,86,78,.16)'); g.fillStyle = q; g.fillRect(0, 0, w, w); };
const DIS = {
  cartone(g, w) { brunaBase(g, w, '#bf9569'); nastro(g, w); frecce(g, w * .8, w * .8); },
  cartoneE(g, w) { brunaBase(g, w, '#bf9465'); nastro(g, w, .16); etichetta(g, w * .5, w * .36, w * .36, w * .27); g.strokeStyle = 'rgba(50,32,14,.5)'; g.lineWidth = 3; g.strokeRect(w * .1, w * .66, w * .2, w * .2); },
  isowrap(g, w) { brunaBase(g, w, '#b68a59'); testo(g, w * .5, w * .4, 'ISOWRAP', `700 ${w * .21}px ${F}`, '#8f2418'); testo(g, w * .5, w * .6, 'CELLARO', `700 ${w * .12}px ${F}`, 'rgba(40,24,10,.75)'); etichetta(g, w * .62, w * .72, w * .28, w * .18); },
  blufit(g, w) { brunaBase(g, w, '#c29a69'); g.fillStyle = '#2f7a3c'; g.fillRect(0, w * .84, w, w * .16); testo(g, w * .5, w * .92, 'pipe fittings', `600 ${w * .08}px ${F}`, '#f0f4e8'); testo(g, w * .32, w * .42, 'BLUFIT', `700 ${w * .17}px ${F}`, '#4a3a28'); etichetta(g, w * .5, w * .1, w * .42, w * .24); etichetta(g, w * .1, w * .54, w * .42, w * .22); },
  fine(g, w) { brunaBase(g, w, '#c39a68'); nastro(g, w, .12); testo(g, w * .5, w * .34, 'END OF LINE', `700 ${w * .15}px ${MANO}`, '#2b2622', -.04); testo(g, w * .42, w * .6, 'ø 32', `700 ${w * .2}px ${MANO}`, '#2b2622', .03); etichetta(g, w * .62, w * .66, w * .3, w * .18); },
  dravex(g, w) { brunaBase(g, w, '#bd8f5c'); g.fillStyle = '#2f6fb2'; g.fillRect(w * .05, w * .3, w * .045, w * .5); testo(g, w * .135, w * .55, 'DRAVEX', `700 ${w * .075}px ${F}`, '#2f6fb2', -Math.PI / 2); testo(g, w * .56, w * .5, 'ELBOW', `600 ${w * .14}px ${MANO}`, 'rgba(45,34,24,.85)', -.05); testo(g, w * .58, w * .68, '75 45°', `600 ${w * .14}px ${MANO}`, 'rgba(45,34,24,.85)', -.03); },
  nordal2(g, w) { DIS.nordal(g, w, '22', '#bd9264'); }, nordal3(g, w) { DIS.nordal(g, w, '35', '#b18353'); }, nordal4(g, w) { DIS.nordal(g, w, '48', '#c29a6b'); },
  nordal(g, w, mis = '27', fondo = '#b88c5d') { brunaBase(g, w, fondo); g.fillStyle = '#efece4'; g.fillRect(w * .16, w * .3, w * .68, w * .42); g.fillStyle = '#2a2824'; g.beginPath(); g.arc(w * .32, w * .55, w * .075, 0, 7); g.fill(); testo(g, w * .5, w * .37, 'NORDAL TITAN', `700 ${w * .075}px ${F}`, '#8a231d'); let X = w * .46; while (X < w * .78) { const k = 1 + Math.floor(caso() * 3); g.fillStyle = '#2a2824'; g.fillRect(X, w * .47, k, w * .12); X += k + 2; } testo(g, w * .42, w * .86, mis, `700 ${w * .15}px ${MANO}`, '#26211c'); },
  clima(g, w) { brunaBase(g, w, '#bb8b57'); g.fillStyle = '#1d9a86'; g.fillRect(0, w * .8, w, w * .12); g.fillRect(w * .04, w * .08, w * .24, w * .26); testo(g, w * .55, w * .2, 'AIR CONDITIONER', `700 ${w * .075}px ${F}`, '#4b3218'); etichetta(g, w * .62, w * .34, w * .28, w * .3); g.strokeStyle = 'rgba(60,38,16,.7)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) g.strokeRect(w * (.08 + i * .16), w * .52, w * .12, w * .16); },
  airen(g, w) { brunaBase(g, w, '#b98a57'); g.fillStyle = '#2f55a4'; g.fillRect(0, 0, w, w * .2); g.fillRect(0, w * .88, w, w * .12); testo(g, w * .5, w * .1, 'Airen', `700 ${w * .15}px ${F}`, '#e9e4d8'); etichetta(g, w * .6, w * .34, w * .3, w * .22); testo(g, w * .3, w * .5, 'Heat Pump', `600 ${w * .08}px ${F}`, '#2f55a4'); frecce(g, w * .16, w * .66, '#2f55a4'); },
  airenA(g, w) { brunaBase(g, w, '#b98a57'); g.fillStyle = '#2f55a4'; g.fillRect(0, 0, w, w * .05); g.beginPath(); g.moveTo(0, w); g.lineTo(0, w * .58); g.lineTo(w * .3, w * .78); g.lineTo(w * .3, w); g.fill(); testo(g, w * .55, w * .17, 'Airen', `700 ${w * .13}px ${F}`, '#2f55a4'); testo(g, w * .58, w * .32, 'Heat Pump', `600 ${w * .07}px ${F}`, '#2f55a4'); testo(g, w * .58, w * .39, 'Water Heater', `600 ${w * .07}px ${F}`, '#2f55a4'); etichetta(g, w * .5, w * .06, w * .2, w * .06); g.strokeStyle = 'rgba(47,85,164,.9)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) g.strokeRect(w * (.36 + i * .13), w * .82, w * .1, w * .06); },
  airenR(g, w) { brunaBase(g, w, '#b5522f'); g.fillStyle = '#b32a22'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, w * .7, w, w * .3); testo(g, w * .5, w * .22, 'Airen', `700 ${w * .17}px ${F}`, '#f3ebdf'); etichetta(g, w * .12, w * .42, w * .3, w * .16); },
  hotaru(g, w) { brunaBase(g, w, '#b98c56'); g.fillStyle = 'rgba(96,112,60,.55)'; g.fillRect(0, w * .84, w, w * .1); testo(g, w * .7, w * .42, 'Hotaru', `700 ${w * .17}px ${F}`, '#b3362a'); frecce(g, w * .12, w * .3); g.fillStyle = 'rgba(240,225,190,.5)'; g.fillRect(w * .3, 0, w * .05, w); },
  climora(g, w) { brunaBase(g, w, '#bd9258'); testo(g, w * .5, w * .22, 'Climora', `700 ${w * .13}px ${F}`, '#4a361f'); g.strokeStyle = 'rgba(70,48,22,.8)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) g.strokeRect(w * (.1 + i * .165), w * .68, w * .12, w * .15); etichetta(g, w * .6, w * .36, w * .28, w * .2); },
  calden(g, w) { biancaBase(g, w); g.fillStyle = '#17826a'; g.fillRect(0, w * .7, w, w * .3); testo(g, w * .5, w * .3, 'Calden', `700 ${w * .19}px ${F}`, '#17826a'); etichetta(g, w * .58, w * .44, w * .3, w * .18); },
  righeR(g, w) { brunaBase(g, w, '#c0905c'); g.fillStyle = '#a63a2a'; g.fillRect(0, 0, w, w * .04); g.fillRect(0, w * .95, w, w * .05); testo(g, w * .3, w * .5, 'FRAGILE', `700 ${w * .12}px ${F}`, 'rgba(150,50,36,.85)', -Math.PI / 2); g.fillStyle = 'rgba(150,50,36,.8)'; for (let i = 0; i < 4; i++) g.fillRect(w * .6, w * (.3 + i * .1), w * .2, w * .03); frecce(g, w * .66, w * .74, 'rgba(150,50,36,.8)'); },
  reggette(g, w) { brunaBase(g, w, '#ad7f4c'); g.fillStyle = 'rgba(240,236,225,.85)'; g.fillRect(0, w * .28, w, w * .022); g.fillRect(0, w * .74, w, w * .022); etichetta(g, w * .3, w * .1, w * .16, w * .12); },
  bordeaux(g, w) { brunaBase(g, w, '#bb8f5e'); g.fillStyle = '#7c2430'; g.fillRect(0, w * .3, w, w * .24); etichetta(g, w * .12, w * .62, w * .3, w * .2); },
  bianca(g, w) { biancaBase(g, w); nastro(g, w, .1); etichetta(g, w * .1, w * .6, w * .32, w * .2); testo(g, w * .7, w * .32, 'THERMO', `700 ${w * .07}px ${F}`, 'rgba(120,60,60,.75)'); },
  biancaR(g, w) { biancaBase(g, w); g.fillStyle = '#b8322c'; g.fillRect(0, w * .72, w, w * .13); g.beginPath(); g.moveTo(w, 0); g.lineTo(w, w * .3); g.lineTo(w * .7, 0); g.fill(); etichetta(g, w * .1, w * .34, w * .34, w * .22); },
  biancaB(g, w) { biancaBase(g, w); g.fillStyle = '#4f97d4'; g.fillRect(0, 0, w, w * .26); g.fillRect(w * .82, 0, w * .18, w); etichetta(g, w * .1, w * .5, w * .34, w * .24); },
  biancaV(g, w) { biancaBase(g, w); g.fillStyle = '#27906a'; g.fillRect(0, w * .14, w, w * .12); g.fillRect(0, w * .84, w, w * .08); etichetta(g, w * .48, w * .42, w * .36, w * .24); },
  trenta(g, w) { biancaBase(g, w); testo(g, w * .5, w * .24, 'HYDRO', `700 ${w * .13}px ${F}`, '#b9484e'); g.fillStyle = '#4a4848'; for (let i = 0; i < 4; i++) g.fillRect(0, w * (.8 + i * .045), w, w * .018); testo(g, w * .5, w * .62, '35', `700 ${w * .2}px ${F}`, '#4a4848'); },
  topC(g, w) { brunaBase(g, w, '#bf9364'); g.fillStyle = 'rgba(70,42,16,.5)'; g.fillRect(0, w / 2 - 1.5, w, 3); g.fillStyle = 'rgba(235,210,168,.55)'; g.fillRect(0, w * .43, w, w * .14); },
  topB(g, w) { biancaBase(g, w); g.fillStyle = 'rgba(80,75,66,.4)'; g.fillRect(0, w / 2 - 1, w, 2); g.fillStyle = 'rgba(214,205,186,.5)'; g.fillRect(0, w * .44, w, w * .12); },
  dentro(g, w) { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#a47a4d'); q.addColorStop(.5, '#4c351d'); q.addColorStop(1, '#1c130a'); g.fillStyle = q; g.fillRect(0, 0, w, w); },
  legno(g, w) { g.fillStyle = '#d3b487'; g.fillRect(0, 0, w, w); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${caso() < .5 ? '90,56,22' : '240,205,150'},${.08 + caso() * .16})`; g.lineWidth = 1 + caso() * 2.4; const y = caso() * w; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + caso() * 16 - 8, w * .6, y + caso() * 16 - 8, w, y); g.stroke(); } },
  radiatore(g, w) { g.fillStyle = '#dcdfdf'; g.fillRect(0, 0, w, w); for (let x = 0; x < w; x += w / 14) { const q = g.createLinearGradient(x, 0, x + w / 14, 0); q.addColorStop(0, '#a9aeae'); q.addColorStop(.3, '#f7f8f8'); q.addColorStop(1, '#c5caca'); g.fillStyle = q; g.fillRect(x, 0, w / 14, w); } g.fillStyle = '#b98d5f'; for (const [x, y, a, b] of [[0, 0, w, w * .1], [0, w * .9, w, w * .1], [0, 0, w * .08, w], [w * .92, 0, w * .08, w], [w * .42, 0, w * .16, w * .16]]) g.fillRect(x, y, a, b); etichetta(g, w * .3, w * .5, w * .3, w * .2); },
  zinco(g, w) { g.fillStyle = '#b9bebf'; g.fillRect(0, 0, w, w); for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(${caso() < .5 ? '255,255,255' : '80,88,92'},${caso() * .13})`; g.beginPath(); const x = caso() * w, y = caso() * w, r = 10 + caso() * 34; for (let a = 0; a < 6; a++) g.lineTo(x + Math.cos(a) * r * (.5 + caso()), y + Math.sin(a) * r * (.5 + caso())); g.fill(); } },
  tinta(g, w) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); },
};
function disegnaPelli(g) { seme = 5; PELLI.forEach((n, i) => { g.save(); g.translate(i % COL * C, Math.floor(i / COL) * C); g.beginPath(); g.rect(0, 0, C, C); g.clip(); if (TINTE[n]) { g.fillStyle = TINTE[n]; g.fillRect(0, 0, C, C); const q = g.createLinearGradient(0, 0, 0, C); q.addColorStop(0, 'rgba(255,255,255,.14)'); q.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = q; g.fillRect(0, 0, C, C); etichetta(g, C * .3, C * .4, C * .4, C * .28); } else DIS[n](g, C); if (!/tinta|dentro|legno|zinco|radiatore/.test(n)) bordo(g, C, BRUNE.has(n) || n === 'topC' ? undefined : 'rgba(70,66,58,.4)'); g.restore(); }); }
export const atlante = tela(COL * C, Math.ceil(PELLI.length / COL) * C, disegnaPelli);
export const ridisegnaPelli = () => { disegnaPelli(atlante.image.getContext('2d')); atlante.needsUpdate = true; };

/* ---------- shapes ---------- */
/* merges several solids into one, with one colour per piece */
export function fondi(parti) {
  const pos = [], nor = [], col = [], uv = [];
  for (const [g0, c = '#fff', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0] of parti) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z)); const k = lin(c), n = g.attributes.position.count; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...(g.attributes.uv ? g.attributes.uv.array : new Float32Array(n * 2))); for (let i = 0; i < n; i++) col.push(k.r, k.g, k.b); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return o;
}
const cil = (a, b, h, n = 10, ap = false) => new T.CylinderGeometry(a, b, h, n, 1, ap), tor = (r, t, arco = Math.PI * 2, n = 8, m = 7) => new T.TorusGeometry(r, t, m, n, arco), scat = (w, h, d) => new T.BoxGeometry(w, h, d), Z = Math.PI / 2;
const BLU = '#78a6ea', NE = '#3d3e43', NB = '#17171a';
/* ring with a real hole: side, rim, inside, dark bottom. verso: which way the hole faces */
const fetta = (r0, y0, r1, y1, n = 14) => new T.LatheGeometry([new T.Vector2(r0, y0), new T.Vector2(r1, y1)], n);
const dado = (x, y, rz, c = BLU, verso = 1) => { const q = verso > 0 ? 0 : Math.PI, v = (g, k) => [g, k, x, y, 0, 0, 0, rz + q]; return [v(fetta(.034, -.018, .034, .004), c), v(fetta(.034, .004, .029, .018), c), v(fetta(.029, .018, .022, .018), c), v(fetta(.022, .018, .02, -.004), c), v(fetta(.02, -.004, 0, -.006), '#1d2128'), v(fetta(0, -.018, .034, -.018), c)]; };
const manico = (r, h, c) => [[cil(r, r, h, 12, true), c], [cil(r * 1.14, r * 1.14, h * .2, 12), c, 0, h * .42, 0], [cil(r * .86, r * .86, h * 1.02, 12), NB]];
const curva = (r, c, a = Z) => [[tor(r * 2, r, a, 6, 9), c], [cil(r * 1.16, r * 1.16, r * .9, 11), c, r * 2, -r * .4, 0], [cil(r * .84, r * .84, r * .96, 10), NB, r * 2, -r * .4, 0], [cil(r * 1.16, r * 1.16, r * .9, 11), c, Math.cos(a) * r * 2 - Math.sin(a) * r * .4, Math.sin(a) * r * 2 + Math.cos(a) * r * .4, 0, 0, 0, a], [cil(r * .84, r * .84, r * .96, 10), NB, Math.cos(a) * r * 2 - Math.sin(a) * r * .4, Math.sin(a) * r * 2 + Math.cos(a) * r * .4, 0, 0, 0, a]];
const braga = (r, c) => [[cil(r, r, r * 5, 12), c], [cil(r, r, r * 2.6, 12), c, r * 1.3, r * .5, 0, 0, 0, -Z * .55], [cil(r * 1.16, r * 1.16, r * .8, 12), c, 0, r * 2.3, 0], [cil(r * .84, r * .84, r * .86, 11), NB, 0, r * 2.3, 0], [cil(r * 1.16, r * 1.16, r * .8, 12), c, r * 2.1, r * 1.05, 0, 0, 0, -Z * .55], [cil(r * .84, r * .84, r * .86, 11), NB, r * 2.1, r * 1.05, 0, 0, 0, -Z * .55]];
export const FORME = {
  peM: fondi([[cil(.024, .024, .07, 12), NE], ...dado(0, .042, 0), ...dado(0, -.042, 0, BLU, -1)]),
  peG: fondi([[new T.SphereGeometry(.027, 12, 8), NE], ...dado(0, .04, 0), ...dado(.04, 0, -Z)]),
  peT: fondi([[cil(.024, .024, .08, 12), NE], ...dado(0, .046, 0), ...dado(0, -.046, 0, BLU, -1), ...dado(.042, 0, -Z)]),
  peB: fondi([[cil(.022, .022, .07, 10), '#d9d6cd'], ...dado(0, .042, 0, '#d9d6cd'), ...dado(0, -.042, 0, '#d9d6cd', -1)]),
  geC: fondi(curva(.03, NE)), geM: fondi(manico(.042, .1, NE)), geB: fondi(braga(.03, NE)), geR: fondi([[cil(.026, .044, .05, 12), NE], [cil(.044, .044, .04, 12), NE, 0, -.045, 0], [cil(.026, .026, .04, 11), NE, 0, .04, 0], [cil(.021, .021, .042, 10), NB, 0, .042, 0]]),
  pvC: fondi(curva(.056, '#ec5a1e')), pvB: fondi(braga(.05, '#ec5a1e')), pvM: fondi(manico(.062, .13, '#ec5a1e')),
  inT: fondi([[cil(.075, .075, .3, 20, true), '#d5d8d9'], [cil(.079, .079, .035, 20, true), '#eceeee', 0, 0, .0, 0, 0, 0], [cil(.079, .079, .03, 20, true), '#c3c7c8', 0, .12, 0], [cil(.079, .079, .03, 20, true), '#c3c7c8', 0, -.12, 0], [cil(.07, .07, .298, 18), '#2b2e30']]),
  inC: fondi(curva(.062, '#d5d8d9')), inK: fondi([[cil(.15, .15, .13, 24), '#cfd3d4'], [cil(.155, .155, .02, 24), '#eceeee', 0, .055, 0], [cil(.155, .155, .02, 24), '#eceeee', 0, -.055, 0]]),
  tubo: fondi([[cil(.028, .028, 1, 9, true), NE, 0, 0, 0, Z], [cil(.0235, .0235, 1.002, 9), NB, 0, 0, 0, Z]]),
  tuboG: fondi([[cil(.08, .08, .34, 16, true), NE], [cil(.09, .09, .05, 16), NE, 0, .13, 0], [cil(.07, .07, .345, 14), NB]]),
  guaina: fondi([[cil(.036, .036, 1, 9, true), '#25262a', 0, 0, 0, Z], [cil(.018, .018, 1.004, 7), '#050506', 0, 0, 0, Z]]),
  otto: fondi([[cil(.016, .016, .06, 8), '#c9a24a', 0, 0, 0, 0, 0, Z], [new T.SphereGeometry(.021, 8, 6), '#d8b45c'], [scat(.07, .006, .014), '#b3282a', .02, .034, 0]]),
  bianco: fondi([[cil(.02, .026, .05, 9), '#e6e4dd'], [cil(.03, .03, .012, 10), '#d2cfc6', 0, .02, 0]]),
};
/* coil of pipe: wavy profile, so every turn shows */
export const rotolo = tel => { const p = [], g = 5, r = .1, F = tel ? 2 : 3; const onda = (x0, y0, x1, y1, n, nx, ny) => { for (let i = 0; i < n; i++) for (let k = 0; k < F; k++) { const t = (i + k / F) / n, s = Math.sin(k / F * Math.PI) * r * .62; p.push(new T.Vector2(x0 + (x1 - x0) * t + nx * s, y0 + (y1 - y0) * t + ny * s)); } }; onda(.62, -.44, .94, -.44, 3, 0, -1); onda(.94, -.44, .94, .44, g, 1, 0); onda(.94, .44, .62, .44, 3, 0, 1); onda(.62, .44, .62, -.44, g, -1, 0); p.push(p[0].clone()); const o = new T.LatheGeometry(p, tel ? 16 : 28); o.computeVertexNormals(); return o; };
/* pallet */
export const bancaleG = (() => { const l = []; for (let i = 0; i < 7; i++) l.push([scat(.1, .022, .8), i % 2 ? '#fff' : '#f3ead9', -.55 + i * 1.1 / 6, .133, 0]); for (const z of [-.35, 0, .35]) { l.push([scat(1.2, .022, .1), '#f2e6d2', 0, .111, z], [scat(1.2, .02, .1), '#e6d8c0', 0, .01, z]); for (const x of [-.53, 0, .53]) l.push([scat(.13, .08, .1), '#d9c7a8', x, .06, z]); } return fondi(l); })();
/* plastic bag: a dented bubble */
export const sacchetto = tel => { const g = new T.IcosahedronGeometry(1, tel ? 2 : 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * Math.sin(x * 7 + y * 5) + .12 * Math.sin(z * 9 - y * 6) + .08 * Math.sin(x * 15 + z * 13); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
/* clear plastic: only the folds that catch light are visible */
export const plastica = () => tela(512, 512, (g, w, h) => { g.fillStyle = '#2c2c2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(255,255,255,${.02 + caso() * .09})`; const x = caso() * w, y = caso() * h; g.beginPath(); for (let k = 0; k < 3; k++) g.lineTo(x + (caso() - .5) * 150, y + (caso() - .5) * 150); g.fill(); } g.lineCap = 'round'; for (let i = 0; i < 210; i++) { g.strokeStyle = `rgba(255,255,255,${.15 + caso() ** 2 * .8})`; g.lineWidth = .6 + caso() ** 3 * 6; const x = caso() * w, y = caso() * h, a = caso() * 6.3, l = 14 + caso() * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l / 2 + caso() * 24 - 12, y + Math.sin(a) * l / 2 + caso() * 24 - 12, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, { dati: 1, rip: [1, 1] });
/* closed box: aLato says which tile each face uses (0 side, 1 top or inside) */
export const scatolaG = (() => { const g = new T.BoxGeometry(1, 1, 1), a = new Float32Array(24); for (let i = 8; i < 16; i++) a[i] = 1; g.setAttribute('aLato', new T.BufferAttribute(a, 1)); return g; })();
/* open box, with the front cut lower */
export const apertaG = (() => {
  const pos = [], nor = [], uv = [], la = [], D = .74, s = .5, q = (a, b, c, d, n, l) => { const P = [a, b, c, a, c, d]; for (const v of P) { pos.push(...v); nor.push(...n); la.push(l); uv.push(Math.abs(n[0]) ? v[2] * -Math.sign(n[0]) * (l ? -1 : 1) + .5 : v[0] * (n[2] < 0 ? -1 : 1) + .5, v[1] + .5); } };
  const h = y => y - .5, A = [-s, h(0), s], B = [s, h(0), s], Cc = [s, h(D), s], Dd = [-s, h(D), s], E = [s, h(0), -s], G = [s, h(1), -s], H = [-s, h(1), -s], I = [-s, h(0), -s];
  q(A, B, Cc, Dd, [0, 0, 1], 0); q(B, E, G, Cc, [1, 0, 0], 0); q(E, I, H, G, [0, 0, -1], 0); q(I, A, Dd, H, [-1, 0, 0], 0);
  const t = .965, i = v => [v[0] * t, v[1] < 0 ? h(.02) : v[1], v[2] * t], a = i(A), b = i(B), c = i(Cc), d = i(Dd), e = i(E), g = i(G), hh = i(H), ii = i(I);
  q(b, a, d, c, [0, 0, -1], 1); q(e, b, c, g, [-1, 0, 0], 1); q(ii, e, g, hh, [0, 0, 1], 1); q(a, ii, hh, d, [1, 0, 0], 1); q(a, b, e, ii, [0, 1, 0], 1);
  q(Dd, Cc, c, d, [0, 1, 0], 1); q(Cc, G, g, c, [0, 1, 0], 1); q(G, H, hh, g, [0, 1, 0], 1); q(H, Dd, d, hh, [0, 1, 0], 1);
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setAttribute('aLato', new T.Float32BufferAttribute(la, 1)); return o; })();

/* ---------- batches: thousands of equal pieces in a single draw call ---------- */
const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), P = new T.Vector3(), V = new T.Vector3();
/* adds to the material: image tile per piece, red highlight, appearing at start */
function vivo(m, modo) {
  m.onBeforeCompile = s => {
    s.uniforms.uN = U.uN; s.uniforms.uT = U.uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aH; varying float vH; uniform float uN;${modo === 'pelle' ? 'attribute vec4 aR; attribute float aLato;' : modo === 'foglio' ? 'attribute vec4 aR;' : ''}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvH=aH;${modo === 'pelle' ? `vMapUv=uv*vec2(${PASSO[0].toFixed(6)},${PASSO[1].toFixed(6)})+(aLato>.5?aR.zw:aR.xy);` : modo === 'foglio' ? 'vMapUv=uv*aR.zw+aR.xy;' : ''}`)
      .replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
vec3 iP=instanceMatrix[3].xyz;float fN=clamp(uN*2.4-length(iP.xz-vec2(14.,5.))/22.-iP.y*.1,0.,1.);mvPosition.xyz*=smoothstep(0.,.3,fN);mvPosition=instanceMatrix*mvPosition;mvPosition.y+=(1.-fN)*(1.-fN)*1.6;
#endif
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uT;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat gG=dot(diffuseColor.rgb,vec3(.3,.55,.15));if(vH>.5)diffuseColor.rgb=vec3(.86,.045,.02)*(.5+gG);else if(vH<-.5)diffuseColor.rgb=mix(vec3(gG*.75+.1),diffuseColor.rgb,.16);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nif(vH>.5)totalEmissiveRadiance+=vec3(.34,.02,.005)*(.75+.25*sin(uT*4.));`);
  }; m.customProgramCacheKey = () => 'v' + (modo || ''); return illumina(m, modo === 'foglio' ? 'sottile' : '');
}
export class Lotto {
  constructor(sc, geo, mat, { modo, ombra = true, riceve = true, noAO = false } = {}) { Object.assign(this, { sc, geo, mat: vivo(mat, modo), modo, ombra, riceve, noAO, n: 0, cap: 0, mesh: null }); }
  apri() { this.n = 0; return this; }
  cresci() { const cap = Math.max(64, Math.ceil(this.cap * 1.7)), geo = this.geo.clone(), m = new T.InstancedMesh(geo, this.mat, cap); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); const aH = new T.InstancedBufferAttribute(new Float32Array(cap), 1); geo.setAttribute('aH', aH); let aR; if (this.modo) { aR = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); geo.setAttribute('aR', aR); }
    if (this.mesh) { m.instanceMatrix.array.set(this.mesh.instanceMatrix.array); m.instanceColor.array.set(this.mesh.instanceColor.array); aH.array.set(this.aH.array); aR && aR.array.set(this.aR.array); this.sc.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.dispose(); }
    m.frustumCulled = false; m.castShadow = this.ombra; m.receiveShadow = this.riceve; m.userData.noAO = this.noAO; if (this.ordine) m.renderOrder = this.ordine; this.sc.add(m); Object.assign(this, { mesh: m, aH, aR, cap }); }
  su(x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0, c = null, luce = 1, h = 0, r0 = 0, r1 = 0, r2 = 0, r3 = 0) { if (this.n >= this.cap) this.cresci(); const n = this.n++; P.set(x, y, z); Eu.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(Eu); V.set(sx, sy, sz); M.compose(P, Q, V); M.toArray(this.mesh.instanceMatrix.array, n * 16); const k = this.mesh.instanceColor.array; k[n * 3] = (c ? c.r : 1) * luce; k[n * 3 + 1] = (c ? c.g : 1) * luce; k[n * 3 + 2] = (c ? c.b : 1) * luce; this.aH.array[n] = h; if (this.aR) this.aR.array.set([r0, r1, r2, r3], n * 4); }
  chiudi() { if (!this.mesh) return; const m = this.mesh; m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = this.aH.needsUpdate = true; if (this.aR) this.aR.needsUpdate = true; }
}

export const FONT = F;
