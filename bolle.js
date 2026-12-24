/* The delivery note: take a photo, Claude reads it, whoever opens the boxes confirms. */
import { ITEMS, S, nome, noto, sigla, luogo, trovaNome, muovi, salva } from './dati.js';
import { app, calmo, attendi } from './comune.js';
import { Cl, catalogo, segnala } from './agente.js';

export const BO = { legge: 0, img: null, fonte: '', er: '', doppia: '' }, t = trovaNome;
export const BOLLE = [
  { n: 'Printed delivery note', num: '1187', righe: [['PE0032M', 'PE COUPLING PN16 D.32', 'PC', '40', 'PE coupling 32', 40], ['PE0025G', 'PE ELBOW 90 D.25', 'PC', '30', 'PE elbow 25', 30], ['PE0020T', 'PE TEE D.20', 'PC', '20', 'PE tee 20', 20], ['PVC110C', 'ORANGE PVC BEND 110', 'PC', '12', 'Orange PVC bend 110', 12], ['LT027', 'NORDAL TITAN COUPL. 27', 'PC', '24', 'Nordal Titan coupling 27', 24]] },
  { n: 'Difficult note, crooked and with handwriting', num: '2043', storta: 1, righe: [['DX45090', 'DRAVEX ELBOW 45 D.90', 'PC', '20', 'Dravex elbow 45° 90', 20], ['4120500', 'DOUBLE SOCKET COUPL.', 'BOX', '2', 'Dravex double-socket coupling', 20], ['FI150', 'S/STEEL CLAMP D.150', 'PC', '10', 'Steel flue clamp 150', 10], ['PDC08', 'HEAT PUMP DHW 8 KW', 'PC', '1', null, 1]] }];
export function disegnaBolla(k) {
  const b = BOLLE[k], c = document.createElement('canvas'); c.width = 1000; c.height = 1180; const g = c.getContext('2d'), q = (f, x, y, s, col = '#23221f') => { g.fillStyle = col; g.font = f; g.fillText(s, x, y); }, mano = '44px "Bradley Hand","Segoe Script","Comic Sans MS",cursive', cor = (n, p = '') => `${p}${n}px "Courier New",monospace`;
  g.fillStyle = b.storta ? '#8a7a63' : '#d8d5cc'; g.fillRect(0, 0, 1000, 1180); g.save(); if (b.storta) { g.translate(500, 590); g.rotate(-.045); g.scale(.95, .95); g.translate(-500, -590); }
  g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = b.storta ? '#f3eedd' : '#fdfcf8'; g.fillRect(40, 40, 920, 1100); g.shadowColor = 'transparent';
  q('700 40px Arial', 80, 115, 'Sample supplier'); q('22px Arial', 80, 150, 'Plumbing and heating supplies, made-up document', '#6b675f'); q('700 30px Arial', 610, 115, 'Delivery note ' + b.num); q('24px Arial', 610, 150, 'dated ' + new Date().toLocaleDateString('en-GB')); q('22px Arial', 80, 215, 'Deliver to: sample warehouse');
  g.strokeStyle = '#23221f'; g.lineWidth = 2; g.strokeRect(80, 250, 840, 470); for (const [x, s] of [[98, 'Code'], [240, 'Description'], [735, 'Unit'], [820, 'Qty']]) q('700 22px Arial', x, 284, s); g.fillRect(80, 300, 840, 2);
  b.righe.forEach((r, i) => { const y = 355 + i * 78; q(cor(24), 98, y, r[0]); q(cor(26, '700 '), 240, y, r[1]); q(cor(24), 735, y, r[2]); q(cor(28, '700 '), 832, y, r[3]); g.fillStyle = '#c9c4b6'; g.fillRect(80, y + 26, 840, 1); });
  q('22px Arial', 80, 790, `Packages: ${b.righe.length}     Contents: boxes     Carriage: paid`); q('22px Arial', 80, 1060, 'Received by'); g.beginPath(); g.moveTo(330, 1062); g.lineTo(640, 1062); g.stroke();
  if (b.storta) { g.save(); g.translate(560, 860); g.rotate(-.09); q(mano, 0, 0, 'boxes of 10,', '#1f3f9a'); q(mano, 0, 54, '1 box missing', '#1f3f9a'); g.restore(); g.strokeStyle = 'rgba(120,70,20,.28)'; g.lineWidth = 11; g.beginPath(); g.arc(250, 930, 78, .3, 6); g.stroke(); }
  g.restore(); if (b.storta) { const s = g.createLinearGradient(0, 0, 1000, 900); s.addColorStop(0, 'rgba(0,0,0,.34)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(0, 0, 1000, 1180); } return c;
}
const richiesta = () => `The image is a delivery note that arrived at a plumbing and heating warehouse. Read the lines of goods and match them to the catalogue.

Catalogue, one line per item: id|name and code|pieces in stock|bay
${catalogo()}

Reply only with a JSON object: {"righe":[{"testo":"description as written","id":number or null,"quantita":total pieces,"sicuro":true or false,"perche":"only if you are not sure, a few words"}],"note":"handwriting or important warnings, otherwise an empty string"}
- "quantita" is in pieces: if the line is in boxes, multiply by the pieces per box and say so in "perche".
- If the right item is not in the catalogue, set id to null. Do not force the closest match.
- If a word or a number is hard to read, "sicuro" is false.
- If the image is not a delivery note: {"righe":[],"note":"say what you see"}`;
const ERR = { image_rejected: 'This image does not open. Try a JPG or PNG photo.', not_granted: 'Without permission to use Claude I cannot read the photo.', rate_limited: 'Too many requests to Claude for now. Try again in a few minutes.' };
export async function leggiBolla(blob, url, k) {
  if (BO.legge) return; Object.assign(BO, { legge: 1, img: url, er: '', fonte: '', doppia: '' }); app.vai('arrivo'); const da = performance.now(); let r = null;
  if (Cl.sample && Cl.foto) { try { r = await Cl.sample.json(richiesta(), { images: blob, effort: 'low' }); BO.fonte = 'claude'; } catch (e) { BO.er = ERR[e?.code] || 'Claude could not read the delivery note. Try again with a sharper photo.'; } }
  if (!r && k != null) { r = { righe: BOLLE[k].righe.map(x => ({ testo: x[1], id: x[4] && t(x[4]), quantita: x[5], sicuro: x[2] !== 'BOX' && !!x[4], perche: x[2] === 'BOX' ? '2 boxes of 10' : '' })), note: k ? 'By hand: “boxes of 10, 1 box missing”' : '' }; BO.fonte = 'finta'; BO.er = ''; }
  else if (!r && !BO.er) BO.er = 'Reading your own photo needs Claude, which is not connected here. Try one of the two sample notes.';
  const manca = 1800 - (performance.now() - da); if (manca > 0 && !calmo) await attendi(manca); BO.legge = 0;
  if (r) { const rr = (Array.isArray(r.righe) ? r.righe : []).slice(0, 40).filter(x => x && typeof x === 'object').map(x => { const i = x.id != null && ITEMS[+x.id] && noto(+x.id) ? +x.id : null, ok = +x.quantita >= 1; return { x: String(x.testo || ''), i, q: ok ? Math.min(9999, Math.round(+x.quantita)) : 1, dub: x.sicuro === false || i == null || !ok ? 1 : 0, p: ok ? String(x.perche || '') : 'Quantity not read: check the number', ok: 0 }; }); if (rr.length) { const gia = S.bolle.find(b => b.f === impronta(rr)); BO.doppia = gia ? `This note seems to have been loaded already on ${new Date(gia.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} at ${new Date(gia.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}. Check before you confirm.` : ''; S.bolla = rr; S.bt = Date.now(); S.bn = String(r.note || ''); salva(); } else BO.er = 'I cannot find any lines of goods here. ' + String(r.note || ''); }
  if (app.pagina.v === 'arrivo') { app.vai('arrivo'); if (r && S.bolla.length) { app.T3?.entra(39.2, 3.1, 96, -10, 1600); app.T3?.bancaleArriva(); } }
}
const impronta = r => r.map(b => `${b.i ?? b.x}:${b.q}`).join('|');
export function arrivatoTutto() {
  const rr = S.bolla.map((b, k) => ({ ...b, k })).filter(b => !b.ok && b.i != null); if (!rr.length) return; const T = app.T3; T?.libera(); T?.vista('tutto', 1100); T?.scarica(rr); S.bolle.unshift({ f: impronta(S.bolla), t: Date.now(), bt: S.bt }); S.bolle.length = Math.min(S.bolle.length, 60);
  rr.forEach(b => { S.bolla[b.k].ok = 1; muovi({ tipo: 'arrivato', i: b.i, n: b.q, riga: b.k, bt: S.bt, ag: 1 }, { zitto: 1, fermi: 1 }); });
  S.bolla.filter(b => b.i == null && !b.ok).forEach(b => { b.ok = 2; segnala(`New item on the delivery note, to be created: ${b.x}, ${b.q} pcs`, null); }); if (S.bn) segnala('Written on the delivery note. ' + S.bn, null); salva(); app.vai('arrivo', undefined, 0); app.avviso(`Loaded ${rr.length} lines. Quantities are up to date.`);
}
