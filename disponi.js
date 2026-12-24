/* Puts the goods in place: from the state (what is where, and how much) to the pieces to draw. */
import * as T from 'three';
import { ITEMS, POSTI, S, nome, codice, noto } from './dati.js';
import { ingombro } from './percorsi.js';
import { Lotto, FORME, plastica as pieghe, rotolo, bancaleG, sacchetto, scatolaG, apertaG, atlante, pelle, sopraDi, tela, FONT } from './merce.js'; import { disegnaBarre } from './barre.js';

const h = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 11.3) * 43758.5453; return v - Math.floor(v); }, PI = Math.PI;
const C = c => new T.Color(c);
const COLORI = Object.fromEntries(Object.entries({ blu: '#1667cf', rosso: '#c81d18', verde: '#1f9e5a', verdeS: '#167a48', azzurro: '#2c93d8', bianco: '#dcdcd6', nero: '#1c1d20', giallo: '#efce12', petrolio: '#0d5b74', porpora: '#8c2350', grigio: '#9aa0a2' }).map(([k, v]) => [k, C(v)]));
const TELI = { bianco: C('#f2f3f2'), legno: C('#d8bb90'), blu: C('#1f5fb4'), crema: C('#ece6d4'), nero: C('#1a1b1d'), grigio: C('#8d9496'), arancio: C('#ef6a1a'), acqua: C('#d5e7f2'), panna: C('#efeee8'), cart: C('#bb8d5b'), rame: C('#c8713f'), celeste: C('#8fc3e8') };
const misura = n => { const m = (n.match(/\d+/g) || []).map(Number).filter(v => v > 14 && v < 260); return m[m.length - 1] || 50; };
const PEZZI = { pe: ['peM', 'peG', 'peT', 'peM', 'peB'], peM: ['peM', 'otto', 'bianco', 'peG'], ge: ['geC', 'geB', 'geM', 'geR'], geG: ['geC', 'geB', 'geM'], pp: ['geC', 'geB', 'geM', 'geR', 'geB'], misto: ['otto', 'bianco', 'geR', 'otto', 'peB'], nordal: ['bianco', 'otto', 'geR'], inoxp: ['inC', 'inT'], bianchi: ['bianco'], pvc: ['pvM', 'pvC', 'pvB'] };
const FISSE = { otto: 1.15, bianco: 1.25 };

export function magazzino(sc, tel) {
  const plastica = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: 0, envMapIntensity: 1.7 }), carta = () => new T.MeshStandardMaterial({ map: atlante, roughness: .86, envMapIntensity: .5 });
  const inox = () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .17, metalness: .86, envMapIntensity: 2.6 }), velo = (o, r = .16) => new T.MeshStandardMaterial({ transparent: true, opacity: o, roughness: r, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 });
  const L = { ch: new Lotto(sc, scatolaG, carta(), { modo: 'pelle' }), ap: new Lotto(sc, apertaG, carta(), { modo: 'pelle' }), tinta: new Lotto(sc, new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness: .5 })), cil: new Lotto(sc, new T.CylinderGeometry(1, 1, 1, 22), new T.MeshStandardMaterial({ roughness: .4 })), rotolo: new Lotto(sc, rotolo(tel), new T.MeshStandardMaterial({ roughness: .32, side: T.DoubleSide })), banc: new Lotto(sc, bancaleG, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 })),
    sacco: new Lotto(sc, sacchetto(tel), new T.MeshStandardMaterial({ alphaMap: pieghe(), transparent: true, roughness: .12, depthWrite: false, envMapIntensity: 1.6 }), { noAO: true }), film: new Lotto(sc, new T.BoxGeometry(1, 1, 1), velo(.4, .14), { noAO: true }), filmC: new Lotto(sc, new T.CylinderGeometry(1, 1, 1, 26, 1), velo(.62, .2), { noAO: true }) };
  L.sacco.ordine = 2; L.film.ordine = 5; L.filmC.ordine = 5;
  for (const k in FORME) L[k] = new Lotto(sc, FORME[k], /^in/.test(k) ? inox() : k === 'otto' ? new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .6 }) : plastica());

  /* ---------- labels: a real barcode where the code is known ---------- */
  const W = 2048, GR = [512, 160], PI_ = [204, 64], sc0 = tel ? .5 : 1, grandi = ITEMS.filter(x => x.cod && !x.terra).map(x => x.i), piccoli = ITEMS.filter(x => !x.cod && noto(x.i) && !x.terra).map(x => x.i), RIS = 28 - grandi.length, y1 = 7 * GR[1], y2 = y1 + Math.ceil(piccoli.length / 10) * PI_[1], HA = y2 + PI_[1], cella = new Map(), libere = [];
  grandi.forEach((i, n) => cella.set(i, [n % 4 * GR[0], Math.floor(n / 4) * GR[1], ...GR])); for (let n = 0; n < RIS; n++) { const q = grandi.length + n; libere.push([q % 4 * GR[0], Math.floor(q / 4) * GR[1], ...GR]); } piccoli.forEach((i, n) => cella.set(i, [n % 10 * PI_[0], y1 + Math.floor(n / 10) * PI_[1], ...PI_]));
  const generica = n => [n % 10 * PI_[0], y2, ...PI_];
  const righe = (g, s, w) => { const o = ['']; for (const p of s.split(' ')) g.measureText(o[o.length - 1] + ' ' + p).width > w && o[o.length - 1] ? o.push(p) : o[o.length - 1] += (o[o.length - 1] ? ' ' : '') + p; return o; };
  const disegna = (g, [x, y, w, k], n, cod) => { g.save(); g.scale(sc0, sc0); g.beginPath(); g.rect(x, y, w, k); g.clip(); g.fillStyle = '#fbfaf6'; g.fillRect(x, y, w, k); g.fillStyle = '#23211d'; const u = k / 160;
    if (cod) { disegnaBarre(g, cod, x + 214 * u, y + 14 * u, 284 * u, 92 * u); g.font = `700 ${46 * u}px ${FONT}`; g.fillText(cod, x + 14 * u, y + 52 * u); g.font = `600 ${25 * u}px ${FONT}`; righe(g, n.replace(' ' + cod, ''), 186 * u).slice(0, 2).forEach((r, i) => g.fillText(r, x + 14 * u, y + (84 + i * 27) * u, 192 * u)); g.fillText('Scan to pick', x + 214 * u, y + 136 * u); }
    else if (n) { g.font = `700 ${36 * u}px ${FONT}`; righe(g, n, 330 * u).slice(0, 3).forEach((r, i) => g.fillText(r, x + 14 * u, y + (44 + i * 40) * u, 330 * u)); g.fillStyle = '#a9a59b'; let X = x + 356 * u; for (let i = 0; X < x + 496 * u; i++) { const q = (1 + i * 7 % 3) * 3.4 * u; g.fillRect(X, y + 26 * u, q, 92 * u); X += q + (1 + i * 5 % 3) * 3 * u; } } g.restore(); };
  const atl = tela(W * sc0, HA * sc0, g => { for (const [i, c] of cella) disegna(g, c, nome(i), codice(i)); for (let n = 0; n < 10; n++) { const c = generica(n); g.save(); g.scale(sc0, sc0); g.fillStyle = '#f7f6f1'; g.fillRect(...c); g.fillStyle = '#4a4742'; for (let r = 0; r < 3; r++) g.fillRect(c[0] + 8, c[1] + 10 + r * 11, 40 + h(n, r) * 60, 4.5); let X = c[0] + 112; for (let i = 0; X < c[0] + 194; i++) { const q = 1.5 + h(n, i + 9) * 4; g.fillRect(X, c[1] + 12, q, 36); X += q + 1.6 + h(n, i + 60) * 3; } g.restore(); } });
  const etM = new T.MeshStandardMaterial({ map: atl, roughness: .6, envMapIntensity: .5 }); L.et = new Lotto(sc, new T.PlaneGeometry(1, 1), etM, { modo: 'foglio', noAO: true }); L.et.ordine = 6;
  const uv = ([x, y, w, k]) => [x / W, 1 - (y + k) / HA, w / W, k / HA];
  const ridisegna = () => { const g = atl.image.getContext('2d'); for (const [i, c] of cella) disegna(g, c, nome(i), codice(i)); atl.needsUpdate = true; };
  const rinomina = i => { if (ITEMS[i].terra) return; let c = cella.get(i); if (!c || c[2] < 500) { const n = libere.shift(); if (n) cella.set(i, c = n); else if (!c) return; } disegna(atl.image.getContext('2d'), c, nome(i), codice(i)); atl.needsUpdate = true; };

  /* ---------- layout ---------- */
  let H = 0, LU = 1; const B = [];                                 // B: bounding box of each item, for touch
  const scat = (l, sk, x, y, z, w, k, d, ry, tono = 1) => { const a = pelle(sk), b = l === L.ap ? pelle('dentro') : sopraDi(sk); l.su(x, y, z, w, k, d, ry, 0, 0, null, LU * tono, H, a[0], a[1], b[0], b[1]); };
  const pezzo = (f, x, y, z, s, i, k, giro = 1) => L[f].su(x, y, z, s, s, s, giro ? h(i, k) * 6.28 : 0, giro ? h(i, k + 1) * 6.28 : 0, giro ? h(i, k + 2) * 6.28 : 0, null, LU * (.86 + h(i, k + 3) * .28), H);
  const scalaDi = (f, m) => FISSE[f] || (f[0] === 'p' && f[1] === 'e' ? Math.min(2, .5 + m / 58) : f.startsWith('pv') ? Math.min(1.5, m / 112) : f.startsWith('in') ? Math.min(1.35, m / 135) : Math.min(1.55, Math.max(.6, m / 64)));

  function ripiano(x, p, q) {
    const i = x.i, dav = (o, d, y) => [p.x + p.rx * o + p.fx * (p.p / 2 - d), y, p.z + p.rz * o + p.fz * (p.p / 2 - d)], pieno = Math.max(0, Math.min(1, q / x.max)), w = p.w;
    if (x.k === 'ch' || x.k === 'ap') {
      let [a, b, d] = x.d; b = Math.min(b, p.h - .015); if (!x.lungo) d = Math.min(d, p.p - .03); const nx = Math.max(1, Math.floor((w + .02) / (a + .008))), ny = x.k === 'ap' ? 1 : Math.max(1, Math.min(x.alto || 9, Math.floor((p.h + .01) / (b + .004)))), n = Math.ceil(pieno * nx * ny), passo = w / nx;
      for (let k = 0; k < n; k++) { const c = k % nx, r = Math.floor(k / nx), g = (h(i, k) - .5) * .07, P = dav((c - (nx - 1) / 2) * passo + (h(i, k + 5) - .5) * .012, (x.lungo ? p.p - d - h(i, k) * .16 : .02 + h(i, k + 7) * .03) + d / 2, p.y + b / 2 + r * (b + .003)), A = Math.min(a, passo - .008) * (.96 + h(i, k + 2) * .04);
        const sk = x.pelle === 'nordal' ? ['nordal', 'nordal2', 'nordal3', 'nordal4'][Math.floor(h(i, k + 21) * 4)] : x.pelle; if (x.k === 'ch') { scat(L.ch, sk, ...P, A, b, d, p.ry + g, .9 + h(i, k + 3) * .18); continue; }
        const aperto = h(i, k + 11) < .12 && x.fo !== 'guaina'; scat(aperto ? L.ch : L.ap, sk, ...P, A, b, d, p.ry + g, .9 + h(i, k + 3) * .18); if (aperto) continue;
        const fo = PEZZI[x.fo], m = misura(x.nome), cos = Math.cos(p.ry + g), sin = Math.sin(p.ry + g), in_ = (u, v) => [P[0] + u * cos + v * sin, P[2] - u * sin + v * cos];
        if (x.fo === 'guaina') { for (let t = 0; t < (tel ? 4 : 7); t++) { const [X, Z] = in_((h(i, k * 9 + t) - .5) * A * .7, .1 + h(i, t + 40) * .16), s = .8 + h(i, t) * .5; L.guaina.su(X, P[1] + b * (.05 + h(i, t + 20) * .38), Z, s, s, d * .9, p.ry + g + (h(i, t + 3) - .5) * .3, -.12 - h(i, t + 8) * .2, 0, null, LU, H); } continue; }
        const N = tel ? 3 : x.fo === 'geG' ? 4 : 6; if (x.sac) L.sacco.su(P[0], P[1] + b * .32, P[2], A * .4, b * .3, d * .36, h(i, k) * 6, 0, 0, null, LU * 1.1, H);
        for (let t = 0; t < N; t++) { const f = fo[Math.floor(h(i, k * 13 + t) * fo.length)], s = Math.min(scalaDi(f, m), A / .2) * (x.fo === 'misto' ? .95 : 1), [X, Z] = in_(((t % 3) / 2 - .5) * A * .58, (Math.floor(t / 3) - .35) * d * .4); pezzo(f, X, P[1] + b * (.12 + h(i, t + 70) * .14), Z, s, i, k * 17 + t * 4); }
      }
      return Math.min(p.h, Math.ceil(n / nx) * b) || .1;
    }
    if (x.k === 'sf') {
      const fo = PEZZI[x.fo], m = misura(x.nome), f0 = fo[x.fo === 'pe' || x.fo === 'ge' || x.fo === 'pp' ? (/elbow|bend/.test(x.nome) ? /PE/.test(x.nome) ? 1 : 0 : /tee|branch/.test(x.nome) ? /PE/.test(x.nome) ? 2 : 1 : /PE/.test(x.nome) ? 0 : 2 + (x.v > .5 ? 1 : 0)) : Math.floor(x.v * fo.length)] || fo[0], s = scalaDi(f0, m), D = p.p - .12;
      if (x.sac === 2) { for (let k = 0; k < 5; k++) { const P = dav((k / 4 - .5) * w * .8, .14 + h(i, k) * .1, p.y + .24); L.sacco.su(...P, .062, .24, .062, h(i, k) * 6, 0, .04, TELI.panna, 1.1, H); L.cil.su(...P, .03, .4, .03, 0, 0, .04, TELI.panna, LU, H); } return .5; }
      const piani = Math.max(1, Math.floor((p.h - .1 * s) / (.075 * s))); let n = Math.ceil(pieno * (x.sac === 3 ? .55 : 1) * Math.max(3, Math.min(tel ? 10 : 30, (x.fo === 'pe' || x.fo === 'peM' ? 34 : 18) / s ** 1.5))), col = Math.max(1, Math.floor(w * .84 / (.095 * s))), rig = Math.max(1, Math.floor(D / (.1 * s))); n = Math.min(n, col * rig * piani);
      for (let k = 0; k < n; k++) { const c = k % col, r = Math.floor(k / col) % rig, st = Math.floor(k / (col * rig)), misto = h(i, k + 90) < .12 ? fo[Math.floor(h(i, k + 91) * fo.length)] : f0; pezzo(misto, ...dav((col > 1 ? c / (col - 1) - .5 : 0) * (w * .84 - .06 * s) + (h(i, k) - .5) * .03, .07 + .05 * s + (rig > 1 ? r / (rig - 1) : .4) * (D - .09 * s) + (h(i, k + 30) - .5) * .03, p.y + .035 * s + st * .062 * s + h(i, k + 50) * .02), s, i, k * 5); }
      const ns = x.sac ? tel ? x.sac === 3 ? 2 : 1 : x.sac === 3 ? 4 : 3 : 0, chiaro = x.sac === 3 ? .8 : .4, fg = x.sac === 3 ? .8 : .55; for (let k = 0; k < ns; k++) { const P = dav((ns < 2 ? 0 : (k / (ns - 1) - .5) * .5) * w + (h(i, k + 2) - .5) * .08, .17 + h(i, k + 3) * .08, p.y + .14 + h(i, k + 4) * .04); L.sacco.su(...P, w * (.23 + h(i, k) * .07), .11 + h(i, k + 5) * .06, .15, h(i, k + 6) * 6, h(i, k) * .4, 0, h(i, k + 9) < chiaro ? TELI.panna : null, LU * 1.3, H); if (h(i, k + 9) < fg) L.tinta.su(P[0] + p.fx * .1, P[1] + .03, P[2] + p.fz * .1, .075, .055, .003, p.ry + .4, -.3, .5, TELI.panna, LU, H); }
      return .26;
    }
    /* large pieces in a row */
    const m = misura(x.nome);
    if (x.fo === 'pvc') { const s = Math.min(1.45, m / 105), f = /bend/.test(x.nome) ? 'pvC' : /branch/.test(x.nome) ? 'pvB' : 'pvM', nx = Math.max(2, Math.floor(w / (.155 * s))), n = Math.ceil(pieno * nx * 2); for (let k = 0; k < n; k++) L[f].su(...dav(((k % nx) / (nx - 1) - .5) * (w - .16 * s), .1 * s + Math.floor(k / nx) * .19, p.y + (f === 'pvM' ? .066 : f === 'pvB' ? .125 : .1) * s), s, s, s, p.ry + (f === 'pvM' ? 0 : (h(i, k) - .5) * .5 + (k % 2 ? .4 : -.3)), 0, 0, null, LU * (.92 + h(i, k) * .14), H); return .3; }
    if (x.fo === 'inox') { const s = Math.min(1.3, m / 140), kk = /bend|tee/.test(x.nome) ? 'inC' : /clamp|terminal/.test(x.nome) ? 'inK' : 'inT', r = (kk === 'inK' ? .16 : .085) * s, nx = Math.max(1, Math.floor(w / (r * 2.15))), ny = kk === 'inC' ? 1 : Math.max(1, Math.min(kk === 'inK' ? 2 : 2, Math.floor(p.h / (kk === 'inK' ? .14 * s : r * 2)))), n = Math.ceil(pieno * nx * ny); for (let k = 0; k < n; k++) { const c = k % nx, l = Math.floor(k / nx), o = nx > 1 ? (c / (nx - 1) - .5) * (w - r * 2.1) : 0; if (kk === 'inT' && x.v < .6) L.inT.su(...dav(o, .2, p.y + r + l * r * 2), s, 1.25, s, p.ry, PI / 2, 0, null, LU * 1.1, H); else L[kk].su(...dav(o, .2, p.y + (kk === 'inK' ? .066 * s + l * .134 * s : kk === 'inC' ? .11 * s : .16 * s)), s, s, s, p.ry + (kk === 'inC' ? h(i, k) - .5 : 0), 0, 0, null, LU * 1.1, H); if (kk === 'inT' && l && x.v >= .6) break; } return Math.min(p.h, .34); }
    if (x.fo === 'tuboN') { const r = .02 + m / 4200, s = r / .028, nx = Math.floor(w / (2 * r)), ny = Math.floor(.24 / (r * 1.76)), n = Math.ceil(pieno * nx * ny); for (let k = 0; k < n; k++) { const l = Math.floor(k / nx); L.tubo.su(...dav(((k % nx) + .5 + (l % 2) * .5 - nx / 2) * 2 * r * .97, p.p / 2 - .02 + h(i, k) * .05, p.y + r + l * r * 1.74), s, s, p.p - .03, p.ry, 0, 0, null, LU * (.9 + h(i, k) * .3), H); } return .26; }
    if (x.fo === 'tubiG') { const n = Math.ceil(pieno * 4); for (let k = 0; k < n; k++) { const s = .8 + h(i, k) * .5; L.tuboG.su(...dav((k / 3 - .5) * w * .74, .2, p.y + .17 * (1 + h(i, k + 3) * .4)), s, 1 + h(i, k + 3) * .4, s, h(i, k) * 6, 0, 0, null, 1, H); } return .45; }
    if (x.fo === 'rotolini') { const n = Math.ceil(pieno * 4); for (let k = 0; k < n; k++) { const c = k % 2, l = k >> 1, P = dav((c - .5) * w * .52, .22, p.y + .055 + l * .11); L.cil.su(...P, .145, .1, .145, 0, 0, 0, TELI.panna, 1, H); L.cil.su(P[0], P[1] + .003, P[2], .07, .1, .07, 0, 0, 0, TELI.cart, .8, H); L.filmC.su(...P, .15, .106, .15, 0, 0, 0, null, .8, H); } return .24; }
    if (x.fo === 'sacchi') { for (let k = 0; k < Math.ceil(pieno * 2); k++) { const P = dav((k - .5) * w * .5, .22, p.y + .13); L.sacco.su(...P, w * .27, .15, .2, h(i, k) * 6, 0, 0, TELI[x.pelle] || TELI.celeste, 1.1, H); for (let t = 0; t < 5; t++) pezzo('bianco', P[0] + (h(i, t) - .5) * .2, P[1] - .03, P[2] + (h(i, t + 5) - .5) * .2, 1.7, i, t * 4); } return .28; }
    return .2;
  }

  /* ---------- goods on the floor ---------- */
  function terra(x, o, q) {
    const i = x.i, pieno = Math.max(0, Math.min(1, q / x.max)), y0 = o.b ? .146 : .006; let alto = y0;
    if (o.b) L.banc.su(o.x, 0, o.z, 1, 1, 1, o.r || 0, 0, 0, o.b === 2 ? TELI.blu : TELI.legno, 1, H);
    if (o.k === 'sc') { const [a, b, d] = o.d, [nx, ny, nz] = o.q, n = Math.ceil(pieno * nx * ny * nz); for (let k = 0; k < n; k++) { const l = Math.floor(k / (nx * nz)), c = k % nx, r = Math.floor(k / nx) % nz; scat(L.ch, o.p, o.x + (c - (nx - 1) / 2) * (a + .006), y0 + b / 2 + l * (b + .002), o.z - (r - (nz - 1) / 2) * (d + .006), a, b, d, (r % 2 === 0 ? 0 : PI) + (h(i, k) - .5) * .018, .93 + h(i, k + 4) * .12); alto = y0 + (l + 1) * b; }
      if (o.sopra) for (const s of [-1, 1]) scat(L.ch, s > 0 ? 'cartoneE' : 'biancaR', o.x + s * .3, alto + .15, o.z, .45, .3, .4, s * .1);
      if (o.v && n) L.film.su(o.x, (y0 + alto) / 2 + .01, o.z, nx * a + .03, alto - y0 + .02, nz * d + .03, 0, 0, 0, null, 1, H); }
    else if (o.k === 'ro') { const r = o.r0, n = Math.ceil(pieno * o.q[1]), c = COLORI[o.col], uno = (k, r, k_, col, y) => { L.rotolo.su(o.x + (h(i, k) - .5) * .03, y + k_ / 2, o.z + (h(i, k + 9) - .5) * .03, r, k_ * 1.04, r, h(i, k) * 6, 0, 0, col, .94 + h(i, k + 2) * .12, H); for (let t = 0; t < 4; t++) { const a = t * PI / 2 + h(i, k) * .5; L.tinta.su(o.x + Math.cos(a) * r * 1.035, y + k_ / 2, o.z - Math.sin(a) * r * 1.035, .008, k_ * 1.0, .014, a, 0, 0, col === COLORI.bianco || col === COLORI.grigio ? TELI.grigio : TELI.panna, 1, H); if (o.et && t % 2 === 0) L.tinta.su(o.x + Math.cos(a + .35) * r * 1.03, y + k_ / 2, o.z - Math.sin(a + .35) * r * 1.03, .012, k_ * .62, .11, a + .35, 0, 0, TELI.arancio, 1, H); } };
      for (let k = 0; k < n; k++) { uno(k, r, o.h, c, alto); alto += o.h; } if (o.su && n) for (let k = 0; k < o.su[1]; k++) { uno(k + 50, r * .84, o.h * .9, COLORI[o.su[0]], alto); alto += o.h * .9; }
      if (o.sg && n) L.rotolo.su(o.x + .42, .36, o.z + .1, .36, .15, .36, .25, 0, PI / 2 - .16, c, 1, H);
      if (o.v && n) { const hh = n * o.h; L.filmC.su(o.x, y0 + hh / 2, o.z, r * 1.06, hh + .02, r * 1.06, 0, 0, 0, o.v === 2 ? TELI.panna : null, o.v === 2 ? 1.05 : .9, H); if (o.v === 2) L.filmC.su(o.x, y0 + hh / 2, o.z, r * 1.05, hh, r * 1.05, .3, 0, 0, TELI.panna, 1.05, H); } }
    else alto = ALTRO[o.a]?.(o, pieno, i) || 1;
    return alto;
  }
  const bx = (o, sk, w, k, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const a = pelle(sk), b = sk === 'tinta' ? a : sopraDi(sk); L.ch.su(o.x + x, y, o.z + z, w, k, d, ry, rx, rz, null, 1, H, a[0], a[1], b[0], b[1]); };
  const tt = (o, c, w, k, d, x, y, z, ry = 0, rx = 0, rz = 0) => L.tinta.su(o.x + x, y, o.z + z, w, k, d, ry, rx, rz, TELI[c], 1, H), cc = (o, c, r, k, x, y, z, rx = 0, rz = 0) => L.cil.su(o.x + x, y, o.z + z, r, k, r, 0, rx, rz, TELI[c], 1, H);
  const ALTRO = {
    lamiere(o, q) { bx(o, 'cartone', 1.15, .16, .22, -.02, .23, .26); bx(o, 'cartone', 1.1, .16, .24, 0, .39, .24, .04); bx(o, 'cartone', 1.12, .15, .2, .02, .22, -.02); const n = Math.ceil(q * 12); for (let k = 0; k < n; k++) { const a = pelle('zinco'); L.ch.su(o.x + .1 + h(k, 1) * .1, .2 + k * .026, o.z - .24, .82, .008, .36, .1 + (h(k, 2) - .5) * .3, .03, (h(k, 3) - .5) * .16, null, 1.15, H, a[0], a[1], a[0], a[1]); } return .6; },
    radiatori(o, q) { const n = Math.ceil(q * 6); for (let k = 0; k < n; k++) { const w = [.62, .9, .72, .8, .6, .56][k], hh = [1.02, 1.0, 1.25, .95, .86, .66][k]; bx(o, 'radiatore', .07, hh, w, -.16 + (k % 2) * .1 + (k > 3 ? .18 : 0), hh / 2 - .01, -.78 + k * .3, 0, 0, .13 + (k % 2) * .05); } return 1.25; },
    pellicola(o, q) { for (let k = 0; k < Math.ceil(q * 2); k++) { bx(o, 'radiatore', .48, 1.35, .09, -.26 + k * .52, .68, -.06, 0, -.09); L.film.su(o.x - .26 + k * .52, .69, o.z - .06, .51, 1.4, .13, 0, -.09, 0, null, 1, H); } return 1.4; },
    radiva(o, q) { for (let k = 0; k < Math.ceil(q * 3); k++) bx(o, 'cartone', .13, 2.0 - k * .16, .3, .1 - k * .13, .99 - k * .08, -.3 + k * .27, 0, 0, -.05); return 2; },
    lunghi(o, q) { for (let k = 0; k < Math.ceil(q * 5); k++) bx(o, 'cartoneE', .16, 1.55 + h(k, 5) * .5, .13, -.42 + k * .2, .8 + h(k, 5) * .24, .05 - (k % 2) * .1, .1 * (k % 3), .07); return 1.9; },
    lastre(o, q) { for (let k = 0; k < Math.ceil(q * 5); k++) tt(o, 'crema', 1.0, 1.5, .07, (h(k, 2) - .5) * .06, .75, -.16 + k * .085, 0, -.07); L.film.su(o.x, .76, o.z + .02, 1.08, 1.54, .46, 0, -.07, 0, null, 1, H); return 1.5; },
    sdraiati(o, q) { for (let k = 0; k < Math.ceil(q * 5); k++) { bx(o, 'radiatore', 1.25, .09, .56, (h(k, 2) - .5) * .04, .05 + k * .095, 0, (h(k, 3) - .5) * .04); } L.film.su(o.x, .25, o.z, 1.3, .5, .6, 0, 0, 0, null, 1, H); return .5; },
    aperti(o, q) { for (const [k, x, z, w, d, sk] of [[0, -.32, -.1, .46, .5, 'cartoneE'], [1, .2, -.12, .48, .46, 'bianca'], [2, -.05, .2, .5, .3, 'cartone']]) { if (k / 3 >= q) break; const a = pelle(sk), b = pelle('dentro'); L.ap.su(o.x + x, .146 + .16, o.z + z, w, .32, d, PI + h(k, 4) * .3, 0, 0, null, 1, H, a[0], a[1], b[0], b[1]); for (let t = 0; t < 4; t++) pezzo('inC', o.x + x + (h(k, t) - .5) * .24, .36, o.z + z + (h(k, t + 6) - .5) * .2, .7, k + 3, t * 4); } return .5; },
    espositore(o) { tt(o, 'bianco', .06, 2.05, .56, .16, 1.02, 0); tt(o, 'celeste', .02, .5, .4, .125, 1.5, 0); tt(o, 'acqua', .02, .4, .4, .125, .95, 0); L.sacco.su(o.x - .14, .42, o.z, .27, .13, .17, 0, 0, 0, TELI.bianco, 1.2, H); L.cil.su(o.x - .14, .44, o.z, .25, .05, .18, 0, 0, 0, TELI.bianco, 1.1, H); cc(o, 'bianco', .15, .2, -.05, .35, 0); return 2.05; },
    serbatoio(o) { cc(o, 'bianco', .29, 1.0, 0, .45, 0, 0, PI / 2); for (const s of [-1, 1]) L.sacco.su(o.x + s * .5, .45, o.z, .1, .28, .28, 0, 0, 0, TELI.bianco, 1.1, H); L.filmC.su(o.x, .45, o.z, .31, 1.14, .31, 0, 0, PI / 2, null, 1, H); return .8; },
    serbatoi(o, q) { for (let k = 0; k < Math.ceil(q * 2); k++) { cc(o, 'grigio', .33, 1.35, -.38 + k * .76, .82, 0); cc(o, 'grigio', .26, .12, -.38 + k * .76, 1.54, 0); for (const a of [0, 2.1, 4.2]) tt(o, 'nero', .05, .16, .05, -.38 + k * .76 + Math.cos(a) * .25, .08, Math.sin(a) * .25); } return 1.6; },
    bobina(o) { const c = COLORI.petrolio; for (const y of [.08, .92]) L.cil.su(o.x, y, o.z, .5, .035, .5, 0, 0, 0, TELI.cart, 1, H); cc(o, 'nero', .045, .02, 0, .942, 0); for (let k = 0; k < 6; k++) L.rotolo.su(o.x, .16 + k * .13, o.z, .47, .14, .47, k, 0, 0, c, 1, H); for (let k = 0; k < 3; k++) L.rotolo.su(o.x + .06 * k - .05, .97 + k * .02, o.z + .04 * k, .56 - k * .05, .03, .56 - k * .05, k, .05 * k, .08, c, 1, H); return 1.0; },
    scaffalelam(o, q) { for (const s of [-.95, .95]) for (const z of [-.3, .3]) tt(o, 'grigio', .05, 1.9, .05, s, .95, z); for (const y of [.12, .7, 1.28, 1.86]) { tt(o, 'grigio', 1.95, .04, .64, 0, y, 0); for (let k = 0; k < Math.ceil(q * 7) && y < 1.8; k++) { const a = pelle('zinco'); L.ch.su(o.x + (h(k, y * 9) - .5) * .1, y + .035 + k * .024, o.z, 1.7, .01, .52, (h(k, y) - .5) * .06, 0, 0, null, 1.1, H, a[0], a[1], a[0], a[1]); } } return 1.9; },
    barre(o, q) { for (let k = 0; k < Math.ceil(q * 14); k++) L.cil.su(o.x - .1, .12 + Math.floor(k / 5) * .05, o.z - .15 + (k % 5) * .05, .016, 1.5, .016, 0, 0, PI / 2, k % 2 ? TELI.rame : TELI.grigio, 1.2, H); for (const s of [-.5, .5]) tt(o, 'legno', .08, .1, .4, s, .05, 0); return .35; },
  };

  let ultimiRossi = null;
  /* redraws everything: a few dozen milliseconds */
  function rifai(rossi = ultimiRossi) {
    ultimiRossi = rossi; for (const k in L) L[k].apri();
    for (const x of ITEMS) {
      const p = POSTI[S.s[x.i]], q = Math.max(0, S.q[x.i]); H = rossi ? rossi.has(x.i) ? 1 : -1 : 0; LU = 1;
      if (p.terra && x.terra) { const o = p.terra, a = q || H > 0 ? terra(x, o, q || 0) : o.b ? (L.banc.su(o.x, 0, o.z, 1, 1, 1, 0, 0, 0, TELI.legno, 1, H), .15) : .1, [w, d] = ingombro(o); B[x.i] = [o.x - w / 2, 0, o.z - d / 2, o.x + w / 2, Math.max(.2, a), o.z + d / 2]; continue; }
      const a = q ? ripiano(x, p, q) : .1, ex = Math.abs(p.rx) * p.w / 2 + Math.abs(p.fx) * p.p / 2, ez = Math.abs(p.rz) * p.w / 2 + Math.abs(p.fz) * p.p / 2; B[x.i] = [p.x - ex, p.y - .02, p.z - ez, p.x + ex, p.y + Math.max(.17, a), p.z + ez];
      const c = cella.get(x.i), M = p.t === 'M', X = p.x + p.fx * (p.p / 2 + (M ? .005 : .0165)), Z = p.z + p.fz * (p.p / 2 + (M ? .005 : .0165)), Y = p.y + (M ? -.021 : .148);
      if (p.cima && !M) continue; const kk = M ? .85 : 1, u = uv(c || generica(x.i % 10)); L.et.su(X, Y, Z, .115 * kk, .036 * kk, 1, p.ry, 0, 0, null, 1.12, H > 0 ? 0 : H, ...u); if (x.i % 3 && !tel) { const s = x.i % 2 ? .17 : -.17, v = uv(generica((x.i * 7) % 10)); L.et.su(X + p.rx * s, Y, Z + p.rz * s, .09 * kk, .034 * kk, 1, p.ry, 0, 0, null, 1.05, H > 0 ? 0 : H, ...v); }
    }
    for (const k in L) L[k].chiudi();
  }
  return { L, B, rifai, ridisegna, rinomina, pezzi: () => Object.fromEntries(Object.entries(L).map(([k, l]) => [k, l.n])) };
}
