/* Goods, places, state, search and movements. The page is never touched here: only data and rules. */
import { CAMPATE, TERRA, ZONE, FILE } from './pianta.js';

let seme = 11; const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647, uno = a => a[Math.floor(rnd() * a.length)], fra = (a, b) => a + rnd() * (b - a);

/* ---------- places: two per shelf (0 left, 1 right when facing it; 2 in the middle where there are three), then those on the floor ---------- */
const TRE = new Set(['E1.3', 'E2.4']);                      // three labels here instead of two
export const POSTI = [];
for (const [ci, c] of CAMPATE.entries()) c.q.forEach((y, l) => { const tre = TRE.has(`${c.id}.${l + 1}`); for (const d of tre ? [0, 2, 1] : [0, 1]) {
  const o = d === 2 ? 0 : (d ? 1 : -1) * c.w / (tre ? 3 : 4);
  POSTI.push({ s: POSTI.length, c: ci, id: c.id, l, d, t: c.t, cima: l === c.q.length - 1, x: c.x + c.rx * o - c.fx * c.p / 2, z: c.z + c.rz * o - c.fz * c.p / 2, y, w: c.w / (tre ? 3 : 2) - .035, h: (c.q[l + 1] || Math.min(y + .74, 2.98)) - y - .06, p: c.p, fx: c.fx, fz: c.fz, rx: c.rx, rz: c.rz, ry: c.ry });
} });
const PRIMO_TERRA = POSTI.length;
for (const o of TERRA) { const v = o.z > 13 && o.l === 'S' || o.l === 'P' || o.l === 'U' ? [0, o.l === 'P' ? -1 : 1] : o.x > 38 ? [0, 1] : [0, 1]; POSTI.push({ s: POSTI.length, c: null, id: o.id, terra: o, x: o.x, z: o.z, y: 0, w: 1.2, h: 1, p: .8, fx: v[0], fz: v[1], rx: v[1], rz: -v[0], ry: Math.atan2(v[0], v[1]) }); }

/* ---------- names of the recognised types ---------- */
const giro = (nomi, mis) => { const l = []; for (const m of mis) for (const n of nomi) l.push(`${n} ${m}`); let k = 0; return () => l[k++ % l.length] + (k > l.length ? `, box ${Math.ceil(k / l.length)}` : ''); };
const N = {
  iso: giro(['ISOWRAP pipe insulation', 'Cellaro insulation'], ['18', '22', '28', '35', '42', '48', '60', '76']),
  pe: giro(['PE coupling', 'PE elbow', 'PE tee', 'PE male adapter', 'PE female adapter', 'PE cap', 'PE reducer', 'PE threaded elbow'], ['32', '25', '20', '40', '50', '63', '75', '90']),
  ge: giro(['Dravex elbow 45°', 'Dravex elbow 88°', 'Dravex branch 45°', 'Dravex electric coupling', 'Dravex reducer', 'Dravex cap', 'Dravex access pipe', 'Dravex socket', 'Dravex branch 88°'], ['50', '75', '110', '40', '90', '63', '56', '125', '32', '160', '200', '250']),
  pp: giro(['Push-fit bend', 'Push-fit branch', 'Push-fit coupling', 'Push-fit reducer', 'Push-fit cap', 'Push-fit extension', 'Push-fit trap', 'Push-fit collar'], ['40', '50', '32', '75', '90', '110', '125', '160']),
  pvc: giro(['Orange PVC bend', 'Orange PVC branch', 'Orange PVC coupling', 'Orange PVC cap'], ['110', '125', '160', '200']),
  inox: giro(['Steel flue pipe', 'Steel flue bend 45°', 'Steel flue bend 90°', 'Steel flue tee', 'Steel flue clamp', 'Steel flue terminal'], ['130', '80', '100', '150', '180', '200']),
  liv: giro(['Nordal Titan coupling', 'Nordal Titan elbow', 'Nordal Titan tee', 'Nordal Titan reducer'], ['27', '22', '28', '35', '42', '48', '52', '15', '18', '54', '60', '64', '76', '89', '108', '114', '133', '139']),
};
const SCRITTE = ['Dravex elbow 110', 'Dravex elbows ø50 45°', 'Dravex elbow 75 45°', 'Dravex elbow ø75 30°', 'Dravex elbow 250 45°', 'Dravex reducer 200-75', 'Dravex reducer 125-160'];
/* labels with a code: bay, level from the bottom, side -> code, name, certainty */
const LETTI = {
  'D1.2.1': ['4120500', 'Dravex double-socket coupling', 1], 'D1.1.1': ['7263900', 'Black Dravex fitting 7263900', 1], 'D1.3.0': ['1904418', 'Black Dravex fitting 1904418', 1], 'D1.1.0': ['3357206', 'Black Dravex fitting 3357206', 0],
  'C2.3.1': ['5210874', 'Black Dravex fitting 5210874', 1], 'C2.4.1': ['4639152', 'Black Dravex fitting 4639152', 0], 'C1.2.1': ['1482637', 'Black Dravex fitting 1482637', 0],
  'B3.3.1': ['4871320', 'Blue PE fitting 4871320', 1], 'B3.3.0': ['3590483', 'Blue PE fitting 3590483', 1], 'B3.4.1': ['7168246', 'Blue PE fitting 7168246', 0], 'B3.4.0': ['6405738', 'Blue PE fitting 6405738', 0],
  'E1.3.0': ['8317092', 'BLUFIT PE fitting 8317092', 1], 'E1.3.2': ['8526470', 'BLUFIT PE fitting 8526470', 1], 'E1.3.1': ['0914365', 'PE fitting 0914365', 1], 'E2.4.2': ['1276084', 'PE fitting 1276084', 1],
  'E2.3.0': ['3648217', 'PE 90° fitting 3648217', 1], 'E2.3.1': ['5793610', 'PE fitting 5793610', 0], 'E2.2.0': ['5046928', 'PE fitting 5046928', 0], 'E2.2.1': ['2385746', 'PE fitting 2385746', 0],
};
const FINE = { 'E1.5.0': 'BLUFIT carton, PE fittings', 'E1.5.1': 'End of line ø32', 'E2.5.0': 'End of line 27', 'E2.5.1': 'End of line ø50', 'E3.5.0': 'PE fittings ø63' };

/* ---------- what is on each shelf ---------- */
const ch = (pelle, d, o) => ({ k: 'ch', pelle, d, ...o }), ap = (pelle, d, fo, o) => ({ k: 'ap', pelle, d, fo, ...o }), sf = (fo, o) => ({ k: 'sf', fo, sac: 0, ...o }), pz = (fo, o) => ({ k: 'pz', fo, ...o });
const NOMI = { bianca: 'White boxes', biancaR: 'White and red boxes', biancaB: 'White and blue boxes', biancaV: 'White and green boxes', rossa: 'Red boxes', blu: 'Blue boxes', verde: 'Green boxes', menta: 'Mint green boxes', nera: 'Black boxes', gialla: 'Yellow boxes', arancio: 'Orange boxes', grigia: 'Grey trays', cartone: 'Cartons', cartoneE: 'Cartons with label', trenta: 'White boxes “35”' };
const ig = (r, n) => ({ n: n || (r.k === 'ap' ? r.pelle.startsWith('cart') ? 'Open cartons' : NOMI[r.pelle] + ', open' : NOMI[r.pelle] || 'Loose pieces'), f: 'ign', ...r });
const gr = (a = .3, b = .42) => [fra(a, b), fra(.24, .34), .38];
function arreda(c, l, d) {
  const L = c.l, n = c.n, top = l === c.q.length - 1, r = rnd();
  const cima = pelli => ig(ch(uno(pelli), gr()));
  if (L === 'A') return top ? { n: N.iso(), f: 'tip', ...ch('isowrap', [.6, .5, .55]) } : { n: N.iso(), f: 'tip', ...ap(rnd() < .7 ? 'isowrap' : 'cartoneE', [.36, l ? .5 : .56, .56], 'guaina', { nz: 2 }) };
  if (L === 'B') return top ? ig(ch('cartoneE', [.4, .34, .38]), 'Cartons of fittings') : { n: N.pe(), f: 'tip', ...sf('pe', { sac: r < .15 ? 1 : 0 }) };
  if (L === 'C' || L === 'D') { if (top) return r < .1 ? null : ig(ch(uno(['cartoneE', 'cartone', 'cartoneE', 'dravex', 'biancaB']), gr(.36, .5))); if (r < .05) return null;
    if (L === 'D' && n > 3 && l === 2 && r < .5) return { n: N.ge(), f: 'tip', ...ch(r < .25 ? 'biancaB' : 'cartoneE', [.24, .15, .4]) }; if (L === 'D' && n > 2 && l === 3 && r < .55) return { n: `Black Dravex pipe ${uno(['40', '50', '56', '63'])}, short bars ${n}${d ? 'b' : 'a'}`, f: 'tip', ...pz('tuboN') }; return { n: N.ge(), f: 'tip', ...sf('ge', { sac: r < .8 ? 1 : 0 }) }; }
  if (L === 'E') { if (top) return r < .06 ? null : ig(ch(uno(n < 4 ? ['blufit', 'cartoneE', 'cartoneE'] : ['cartoneE', 'cartone', 'cartoneE', 'cartoneE']), [fra(.38, .5), fra(.24, .32), .38], { alto: n > 4 ? 2 : 1 })); if (r < .04) return null; return n < 6 ? { n: N.pe(), f: 'tip', ...sf(n > 3 && r < .6 ? 'peM' : 'pe', { sac: n > 3 ? 3 : r < .8 ? 1 : 0 }) } : { n: N.pp(), f: 'tip', ...sf(r < .3 ? 'peM' : 'pp', { sac: r < .85 ? 1 : 0 }) }; }
  if (L === 'F') return ig(ap(uno(['cartoneE', 'cartone']), [.3, .24, .42], 'misto'));
  if (L === 'G') {                                         // the long wall, bay by bay
    const pvc = () => ({ n: N.pvc(), f: 'tip', ...pz('pvc') });
    if (n === 1) return top ? { n: 'Pipes in bags', f: 'ign', ...sf('bianchi', { sac: 2 }) } : ig(ap('cartoneE', [.32, .25, .5], 'ge'));
    if (n === 2) return l < 2 ? pvc() : ig(ch('bianca', [.33, l === 3 ? .16 : .26, .42]));
    if (n === 3) return l < 2 ? pvc() : l === 2 ? ig(ch(d ? 'cartoneE' : 'bianca', [.28, .15, .44], { alto: 1 })) : l === 3 ? null : ig(ch('cartone', [.4, .26, .44], { alto: 1 }));
    if (n === 4) return !l || l === 1 && d ? pvc() : l < 4 ? ig(ch('bianca', [.1, l === 1 ? .44 : .36, .46]), 'White panels, upright') : ig(ch('cartoneE', [.38, .3, .44], { alto: 1 }));
    if (n === 5) return top ? ig({ k: 'pz', fo: 'sacchi', pelle: 'panna' }, 'Clear bags') : l === 1 ? pvc() : l === 4 ? ig(ch('rossa', [.38, .12, .46], { alto: 1 })) : l === 3 ? ig(d ? ap('rossa', [.36, .22, .46], 'misto') : ch('bianca', [.3, .28, .3])) : ig(ch('cartone', [.38, l ? .18 : .3, .48]));
    if (n < 8) return top ? cima(['cartone', 'cartoneE']) : l === 3 && d ? ig(ch('gialla', [.36, .12, .46])) : l < 2 ? ig(ap(uno(['cartoneE', 'cartone']), [.36, .26, .5], 'inoxp'), 'Metal bends') : ig(ch(uno(['cartoneE', 'cartone', 'cartoneE']), [.36, fra(.18, .3), .48]));
    if (n === 12 && l < 3 && r < .75) return { n: N.inox(), f: 'tip', ...pz('inox') };
    if (n < 13) return top ? r < .22 ? { n: `Large black Dravex pipe, short bars ${n}${d ? 'b' : 'a'}`, f: 'tip', ...pz('tubiG') } : cima(['cartone', 'cartoneE']) : r < .7 ? { n: N.inox(), f: 'tip', ...pz('inox') } : ig(l === 2 && r < .8 ? ch('gialla', [.4, .1, .46]) : ap(uno(['cartoneE', 'cartone', 'bianca']), [.34, .28, .5], 'inoxp'));
    if (n < 18) return top ? r < .2 ? { n: N.ge(), f: 'tip', ...pz('tubiG') } : cima(['dravex', 'dravex', 'cartoneE']) : { ...(SCRITTE.length && r < .5 ? { n: SCRITTE.shift(), f: 'scr' } : { n: N.ge(), f: 'tip' }), ...ap('dravex', [r < .4 ? .54 : .36, .3, .5], 'geG', { mano: 1, sac: r < .5 ? 1 : 0 }) };
    if (n < 23) return top ? cima(['cartone', 'cartoneE', 'verde', 'bianca']) : l === 3 ? ig(n === 18 ? ap('cartoneE', [.32, .26, .5], 'misto') : ch(n < 22 ? 'verde' : 'biancaV', [.27, .13, .42])) : l === 2 && n > 18 && n < 21 ? ig(ch('biancaB', [.2, .3, .42])) : l === 0 && r < .4 ? ig(ch('bianca', [.32, .28, .42])) : ig(ap(uno(['cartoneE', 'cartone', 'cartoneE', 'biancaR']), [.31, .24, .5], 'misto'));
    return top ? cima(['cartone', 'cartoneE', 'bianca']) : ig(r < .5 ? ch(uno(['bianca', 'biancaV', 'menta', 'cartoneE']), [.24, .22, .42]) : ap('cartoneE', [.32, .22, .5], 'misto'));
  }
  if (L === 'H') { if (n < 8) return top ? ig({ k: 'pz', fo: 'rotolini', pelle: '' }, 'White rolls') : { n: N.liv(), f: 'tip', ...ap('nordal', [n < 5 && l < 3 ? .3 : .21, .24, .4], 'nordal') };
    return top ? ig(ch(uno(['bianca', 'biancaB', 'cartone']), [.32, .22, .4])) : ig(r < .55 ? ap(uno(['cartoneE', 'biancaR', 'cartone']), [.27, .2, .4], 'misto') : ch(uno(['biancaR', 'bianca', 'rossa', 'gialla', 'cartoneE']), [.22, .2, .4])); }
  if (L === 'I') { const vic = n > 5 && n < 10; return vic && l > 3 ? ig(ch(n % 2 ? 'rossa' : top ? 'blu' : 'biancaB', [.24, .28, .38])) : top ? r < .3 ? null : ig(ch(uno(['bianca', 'cartoneE', 'cartone', 'biancaR']), [.3, .2, .38], { alto: 1 })) : r < .06 ? null : ig(r < .7 ? ap(uno(['cartoneE', 'bianca', 'cartone']), [.23, .17, .4], 'misto') : ch(uno(['gialla', 'nera', 'cartoneE']), [.23, .16, .38])); }
  if (L === 'L') { if (n === 7) return ig(ch('trenta', [.34, .37, .4])); return top ? ig(ch(uno(['cartoneE', 'bianca', 'cartone', 'verde']), [.3, .2, .38])) : ig(r < .6 ? ap(uno(['cartone', 'cartoneE', 'bianca']), [.22, .2, .4], 'misto') : ch(uno(['bianca', 'bianca', 'cartoneE']), [.2, .15, .38])); }
  if (L === 'M' && n > 7) return top ? ig(ch(uno(['cartoneE', 'cartone', 'bianca']), [.3, .16, .38], { alto: 1 })) : l === 4 ? ig(r < .55 ? { k: 'pz', fo: 'sacchi', pelle: 'panna' } : ch(uno(['bianca', 'biancaR']), [.3, .26, .4]), r < .55 ? 'White bags' : '') : l < 2 ? ig(ap(uno(['cartone', 'cartoneE']), [.32, .24, .42], 'misto')) : ig(ap('grigia', [.21, .13, .42], 'misto'), 'Grey trays');
  if (L === 'M') return top ? ig(ch('bianca', [.34, .36, .42])) : l === 0 ? ig(ap('nera', [.33, .22, .42], 'ge'), 'Black containers') : l === 4 && r < .8 ? ig(ch('arancio', [.2, .24, .38])) : ig(r < .7 ? ch(uno(['bianca', 'biancaR', 'cartoneE', 'bianca']), [.18, .15, .38]) : ap(uno(['cartone', 'bianca']), [.22, .18, .4], 'misto'));
  if (L === 'N' && n > 6) return top ? ig(ch('cartone', [.3, .11, .92], { lungo: 1, alto: 3 }), 'Long cartons') : ig(l === 1 && r < .3 ? ch('biancaV', [.24, .16, .38]) : r < .5 ? ch(uno(['cartone', 'cartoneE', 'cartone', 'cartoneE', 'bianca']), [.27, .22, .4]) : ap(uno(['cartone', 'cartoneE']), [.27, .2, .4], 'misto'));
  if (L === 'N') return top ? ig(ch(uno(['bianca', 'bianca', 'cartone']), [.36, .38, .42])) : ig(ch(uno(['menta', 'verde', 'menta', 'biancaV', 'bianca', l === 2 ? 'cartoneE' : 'menta', l === 3 ? 'gialla' : 'biancaV']), [.2, l < 2 ? .22 : .13, .38]));
  /* O: towards the pallets. 7 and 8, before the pillar, hold the black boxes; from 9 on, cartons and light blue bags */
  if (n > 8) return top ? n > 12 || r < .15 ? ig({ k: 'pz', fo: 'sacchi', pelle: '' }, 'Light blue bags') : ig(ch(uno(['cartone', 'cartoneE', 'cartone', 'bianca']), [.42, fra(.24, .34), .42], { alto: 2 })) : l === 0 && n > 10 && r < .7 ? ig(ch('blu', [.3, .28, .4])) : l === 1 && r < .3 ? ig(ch('bianca', [.42, .08, .42])) : ig(r < .62 ? ap(uno(['cartoneE', 'cartone', 'cartoneE']), [.3, .24, .42], 'misto') : ch(uno(['cartoneE', 'cartone', 'cartone', 'menta']), [.28, .24, .4]));
  if (n > 6) return top ? ig(ch('cartone', [.45, .3, .42])) : ig(ch(l === 2 && d ? 'menta' : uno(['nera', 'nera', 'nera', 'cartone']), [.21, .32, .4]));
  return top ? r < .2 ? null : ig(ch(uno(['cartone', 'cartone', 'cartoneE', 'bianca']), [.45, .26, .42])) : ig(r < .5 ? ap(uno(['cartoneE', 'cartone', 'bianca']), [.28, .22, .42], 'misto') : ch(uno(['bianca', 'cartoneE', 'cartone', 'cartone']), [.26, .2, .4]));
}

/* ---------- items. f: cod code read, dub code to be checked, scr name read from the box, tip type recognised, ign contents unknown ---------- */
export const ITEMS = [];
for (const p of POSTI) {
  let o; if (p.terra) o = { ...p.terra, r: undefined, terra: p.terra };
  else { const c = CAMPATE[p.c], k = `${c.id}.${p.l + 1}.${p.d}`; o = arreda(c, p.l, p.d); if (!o) continue;
    const t = LETTI[k]; if (t) o = { ...sf(o.fo || (c.l === 'E' || c.l === 'B' ? 'pe' : 'ge'), { sac: +t[0] % 2 ? 1 : 0 }), n: t[1], cod: t[0], f: t[2] ? 'cod' : 'dub' }; if (FINE[k]) o = { ...o, n: FINE[k], f: 'scr', pelle: k === 'E1.5.0' ? 'blufit' : 'fine' }; }
  const i = ITEMS.length, cap = o.k === 'ch' || o.k === 'ap' ? 1 : 0, per = o.terra ? 1 : o.k === 'sf' ? 1 : o.k === 'pz' ? 1 : uno([5, 10, 10, 20, 25]);
  const max = o.terra ? (o.q ? o.q[0] * o.q[1] * o.q[2] : 4) * (o.k === 'ro' ? o.q[1] ? 1 : 1 : 1) : o.k === 'sf' ? uno([20, 30, 40, 60]) : o.k === 'pz' ? uno([8, 12, 16]) : per * Math.max(1, Math.floor(p.w / (o.d[0] + .01))) * (o.k === 'ap' ? 1 : Math.max(1, Math.min(o.alto || 9, Math.floor(p.h / (o.d[1] + .005)))));
  const min = Math.max(1, Math.round(max * .2)), q0 = o.terra ? max : Math.max(1, Math.round(max * (rnd() < .07 && o.f !== 'ign' && o.f !== 'cod' ? fra(.02, .16) : fra(.55, 1))));
  ITEMS.push({ ...o, i, nome: o.n, cod: o.cod || '', per, max, min, q0, s0: p.s, g0: rnd() < .08 ? Math.round(fra(200, 640)) : Math.round(fra(0, 70)), v: rnd(), v2: rnd(), cap });
}
ITEMS.forEach(x => { if (x.f === 'cod' && x.cod === '4120500') { x.q0 = 34; x.max = 60; x.min = 10; x.g0 = 2; } });

/* ---------- state, saved only in this browser ---------- */
const CH = 'warehouse3d-v1';
export const trovaNome = n => ITEMS.findIndex(x => x.nome === n);
/* a code may be the shop's own, printed large, or the manufacturer's inside the bars: linked once, it works from then on */
export const daCodice = c => S.alt[c] ?? ITEMS.findIndex(x => codice(x.i) === c);
export function nuovo() { return { v: 4, n: ITEMS.length, q: ITEMS.map(x => x.q0), s: ITEMS.map(x => x.s0), g: ITEMS.map(x => x.g0), nomi: {}, cod: {}, alt: {}, bolle: [], conta: {}, log: [], note: [], bolla: [], bt: 0, bn: '', guarda: [], parla: 0, chi: 'Sam' }; }
export let S = nuovo();
let prova = null;                                        // the real state, set aside while the simulated day runs: nothing is saved there
export const carica = d => { if (d && d.v === 4 && d.n === ITEMS.length) S = Object.assign(nuovo(), d); };
try { carica(JSON.parse(localStorage.getItem(CH))); } catch { /* nothing saved */ }
export const salva = () => { if (prova) return; try { localStorage.setItem(CH, JSON.stringify(S)); } catch { /* storage not available */ } };
export const istantanea = () => prova || S;
const daCapo = () => { const { nomi, cod, alt, chi, parla } = S; return { ...nuovo(), nomi: { ...nomi }, cod: { ...cod }, alt: { ...alt }, chi, parla }; };
export const iniziaProva = () => { prova = S; S = daCapo(); };           // the day always starts from the initial quantities
export const finisciProva = () => { if (prova) { S = prova; prova = null; } };
export const ricomincia = () => { S = daCapo(); salva(); };

/* ---------- names and places ---------- */
export const nome = i => S.nomi[i] || ITEMS[i].nome;
export const codice = i => S.cod[i] ?? ITEMS[i].cod;
export const noto = i => ITEMS[i].f !== 'ign' || !!S.nomi[i];
export const fonte = i => S.nomi[i] ? 'Name typed by you' : { cod: 'Code read from the label', dub: 'Code read from the label, to be checked', scr: 'Name read from the writing on the box', tip: 'The type is recognised, the size still has to be checked', ign: 'Nobody has recorded what is inside' }[ITEMS[i].f];
export const posto = i => POSTI[S.s[i]];
export const occupato = s => S.s.indexOf(s);
export const sigla = s => POSTI[s].id;
const VICINO = { P: 'on the floor, in front of the green door', R: 'on the floor, among the coils', S: 'on the floor, in the middle of the hall', T: 'on the floor, in the long aisle', U: 'on the floor, among the pallets to the north', W: 'on the floor, towards the loading doors' };
export const dove = s => { const p = POSTI[s]; if (p.terra) return VICINO[p.terra.l]; return `${p.cima ? 'top shelf' : p.l ? `shelf ${p.l + 1} from the bottom` : 'bottom shelf'}, ${['left', 'right', 'centre'][p.d]}`; };
export const luogo = s => `${sigla(s)}, ${dove(s)}`;
export const nomeFila = l => ZONE[l] || FILE.find(f => f.l === l)?.nome || '';
export const liberi = () => { const o = new Set(S.s); return POSTI.filter(p => !p.terra && !o.has(p.s)).map(p => p.s); };
export const inCampata = id => ITEMS.filter(x => POSTI[S.s[x.i]].id === id).map(x => x.i).sort((a, b) => S.s[b] - S.s[a]);
export const finendo = () => ITEMS.filter(x => noto(x.i) && !x.terra && S.q[x.i] < x.min).map(x => x.i);
export const fermi = () => ITEMS.filter(x => noto(x.i) && S.g[x.i] > 180 && S.q[x.i] > 0).map(x => x.i).sort((a, b) => S.g[b] - S.g[a]);
export const daOrdinare = i => { const x = ITEMS[i]; return Math.max(1, Math.ceil((x.max - S.q[i]) / x.per)) * x.per; };

/* ---------- search ---------- */
export const norma = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f°ø]/g, '').replace(/(\d)\s*mm\b/g, '$1').replace(/[^a-z0-9/ ]/g, ' ');
const VUOTE = new Set('the a an of for with in on to at from and or i we ve have has had took take taken taking picked removed used sold arrived arrive received delivered loaded came where is are was were how many much there do does did find look looking for move moved put note s mm pieces piece pcs pc unit units what please me my us need needed it them those these that this some code degrees degree deg size one'.split(' '));
export const radice = w => /\d/.test(w) ? w : w.length > 3 ? w.replace(/(ch|sh|x)es$/, '$1').replace(/([^s])s$/, '$1') : w;
/* one letter wrong, extra, missing or swapped */
function quasi(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); }
export function cerca(q, max = 40) {
  const n = norma(q).trim(), tutte = n.split(/\s+/).filter(Boolean); if (!tutte.length) return [];
  if (/^[a-o]\s?\d{1,2}$/.test(n)) { const r = inCampata(n.replace(/\s/, '').toUpperCase()).filter(noto); if (r.length) return r.slice(0, max); }
  let ws = tutte.filter(w => !VUOTE.has(w)); if (!ws.length) ws = tutte; ws = ws.map(radice); const sola = ws.length === 1;
  const prova = (ws, vicino) => ITEMS.filter(x => { if (!noto(x.i)) return false; const cod = norma(codice(x.i) || ''), parole = norma(nome(x.i)).split(/[\s/]+/); return ws.every(w => cod && n.length > 2 && cod.startsWith(n) || (cod && cod.startsWith(w) && (w.length > 3 || sola && w.length > 2 || cod === w)) || w.split('/').every(w => parole.some(p => /\d/.test(w) ? p === w : p.startsWith(w) || vicino && w.length > 4 && quasi(w, p.slice(0, w.length)) || vicino && w.length > 4 && (quasi(w, p.slice(0, w.length - 1)) || quasi(w, p.slice(0, w.length + 1)))))); }).map(x => x.i);
  let r = prova(ws); if (!r.length) r = prova(ws.map(w => w.startsWith('elbow') ? 'bend' : w.startsWith('bend') ? 'elbow' : w === 'polyethylene' ? 'pe' : w)); if (!r.length) r = prova(ws, 1);
  for (const [c, i] of Object.entries(S.alt)) if (n.length > 2 && norma(c).startsWith(n) && !r.includes(i)) r.unshift(i);
  return r.sort((a, b) => 'cod dub scr tip ign'.indexOf(ITEMS[a].f) - 'cod dub scr tip ign'.indexOf(ITEMS[b].f)).slice(0, max);
}

/* if the whole name is in the sentence, that is the one: “PE elbows 32” is the plain elbow, not the threaded one */
export function preciso(q, ids) { const ws = new Set(norma(q).split(/\s+/).map(radice)), e = ids.filter(i => norma(nome(i)).split(/\s+/).filter(w => w && !VUOTE.has(w)).every(w => ws.has(radice(w)))); return e.length === 1 ? e : ids; }

/* ---------- movements: everything can be undone ---------- */
export const eco = { cambia() {}, movimento() {}, avvisa() {} };   // the page hooks in here
export let ultimo = null;
export function muovi(m, { zitto, fermi: f } = {}) {
  m.t = Date.now(); m.chi = m.chi || S.chi; const i = m.i; m.g = S.g[i];
  if (m.tipo === 'preso') S.q[i] -= m.n;
  if (m.tipo === 'arrivato' || m.tipo === 'contato') S.q[i] += m.n;
  if (m.tipo === 'spostato') { m.da = S.s[i]; S.s[i] = m.a; }
  if (m.tipo !== 'contato') S.g[i] = 0;
  S.log.unshift(m); ultimo = m; salva(); eco.cambia();
  if (!f && m.tipo !== 'contato') eco.movimento(m, m.tipo === 'preso' ? `−${m.n}, left: ${S.q[i]}` : m.tipo === 'arrivato' ? `+${m.n}, now ${S.q[i]}` : 'It is here now');
  if (!zitto) eco.avvisa(frase(m) + '.', m);
  return m;
}
/* undoes a movement. Returns '' if it worked, otherwise why it cannot be done */
export function annulla(m) {
  if (!m || m.via || !S.log.includes(m)) return 'This movement has already been undone.'; const i = m.i;
  if (m.tipo === 'spostato') {
    if (S.s[i] !== m.a) return `${nome(i)} has been moved again: undo the latest move first.`;
    const altro = occupato(m.da); if (altro >= 0) return `I cannot put it back in ${luogo(m.da)}: that place now holds ${nome(altro)}.`; S.s[i] = m.da;
  } else {
    const q = S.q[i] + (m.tipo === 'preso' ? m.n : -m.n); if (q < 0) return `Not possible: ${nome(i)} would end up at ${q}. More were taken afterwards, undo those first.`; S.q[i] = q;
  }
  const dopo = S.log.slice(0, S.log.indexOf(m)).some(x => x.i === i && !x.via && x.tipo !== 'contato'); if (m.g != null && !dopo) S.g[i] = m.g;
  if (m.riga != null && m.bt === S.bt && S.bolla[m.riga]) { S.bolla[m.riga].ok = 0; S.bolle = S.bolle.filter(b => b.bt !== m.bt); }
  m.via = 1; salva(); eco.cambia(); return '';
}
export const frase = m => { const n = nome(m.i); return m.tipo === 'preso' ? `${m.chi} took ${m.n} × ${n}${m.per ? ', for ' + m.per : ''}` : m.tipo === 'arrivato' ? `${m.chi} put away ${m.n} × ${n}` : m.tipo === 'spostato' ? `${m.chi} moved ${n} to ${luogo(m.a)}` : m.n ? `${m.chi} counted ${n}: ${m.n > 0 ? '+' : ''}${m.n}` : `${m.chi} counted ${n}: all correct`; };
