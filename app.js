/* The director: brings together scene, pages, agent and barcode reader. */
import { ITEMS, S, POSTI, nome, codice, noto, luogo, sigla, daCodice, finendo, daOrdinare, cerca, eco, muovi, annulla, salva, ricomincia } from './dati.js';
import { GIRO } from './pianta.js';
import { disegnaBarre } from './barre.js';
import { app, $, esc, calmo } from './comune.js';
import { creaMappa } from './mappa.js';
import { leggiCodice } from './lettore.js';
import { conv, detta, Cl, chatta, parla, collega, mostraChat } from './agente.js';
import { BO, disegnaBolla, leggiBolla, arrivatoTutto } from './bolle.js';
import { V, st, LETTI, INIZIO, FINE } from './pagine.js';
import { giornata, fermaGiornata } from './giornata.js';

const pan = app.pan = $('#pan'); let mappa = null;

/* ---------- navigation ---------- */
const LONTANE = ['home', 'trova', 'note', 'finendo', 'fermo', 'sera', 'giornata', 'codici', 'nomi', 'movimenti', 'arrivo', 'inventario'];
const ROSSI = { trova: () => cerca($('#cerca').value), articolo: i => [i], prelievo: () => [st.art], codici: () => LETTI, finendo: () => finendo(), note: () => S.note.map(n => n.i), nomi2: id => ITEMS.filter(x => sigla(S.s[x.i]) === id && !noto(x.i)).map(x => x.i), inventario: () => [] };
export function vai(v, a, camera = 1) {
  const T = app.T3, cambia = app.pagina.v !== v || app.pagina.a !== a; if (st.giorno && v !== 'giornata') fermaGiornata();
  app.pagina = { v, a }; if (v !== 'giro') st.tour.on = false; if (v !== 'prelievo') st.lett = null;
  if (cambia) { T?.strada(); mappa?.strada(null); T?.libera(); app.detto(''); if (v !== 'trova' && v !== 'articolo') $('#cerca').value = ''; }
  const fuoco = pan.contains(document.activeElement); pan.innerHTML = V[v](a); if (cambia) { pan.scrollTop = 0; if (fuoco) pan.focus({ preventScroll: true }); } if (v === 'giro') aggTour();
  if (cambia || v === 'trova' || v === 'prelievo') { const r = ROSSI[v]?.(a) || []; if (v !== 'giornata' && v !== 'assistente') { T?.evidenzia(r.length ? r : null); mappa?.segna(r); } }
  if (!cambia || !T) return; if (!camera) return;
  if (v === 'articolo' || v === 'prelievo') { const i = v === 'articolo' ? a : st.art; T.davanti(S.s[i]); app.detto(luogo(S.s[i])); } else if ((v === 'inventario' || v === 'nomi2') && a) T.campata(a); else if (LONTANE.includes(v)) T.vista('tutto');
}
app.vai = vai; const ora = () => app.pagina, rivedi = () => vai(ora().v, ora().a, 0);
app.strada = i => { const p = app.T3?.percorso(S.s[i]); app.T3?.evidenzia([i]); app.T3?.strada(p); app.T3?.vista('alto'); mappa?.strada(p); mappa?.segna([i]); app.detto(`From the shop to ${sigla(S.s[i])}`); };

/* ---------- on phones: how much room for 3D and how much for the panel ---------- */
const COME = 'Drag to look around, tap the floor to go there'; let quota = 0; function altezza(n) { quota = Math.max(-1, Math.min(1, n)); document.body.classList.toggle('piega', quota < 0); document.body.classList.toggle('alto', quota > 0); $('#piega [data-a="piega:-1"]').disabled = quota < 0; $('#piega [data-a="piega:1"]').disabled = quota > 0; }

/* ---------- notices ---------- */
let avvisoM = null, avvisoT = 0;
app.avviso = (x, m) => { avvisoM = m || null; $('#avviso span').textContent = x; $('#avviso button').hidden = !m; $('#avviso').classList.add('on'); clearTimeout(avvisoT); avvisoT = setTimeout(() => $('#avviso').classList.remove('on'), m ? 7000 : 4200); };
eco.avvisa = (x, m) => app.avviso(x, m); eco.cambia = () => { app.T3?.rifai(); }; eco.movimento = (m, x) => { app.T3?.regia(S.s[m.i]); app.T3?.azione(m, x); };
async function copia(x, ok) { try { await navigator.clipboard.writeText(x); app.avviso(ok); } catch { pan.insertAdjacentHTML('beforeend', '<label>Copy from here<textarea readonly rows="8"></textarea></label>'); const t = pan.querySelector('label:last-child textarea'); t.value = x; t.focus(); t.select(); } }

/* ---------- the guided walk ---------- */
function aggTour() { const t = st.tour.t; let k = app.T3 ? app.T3.filma(t) : 0; while (!GIRO[k][6]) k--; app.detto(GIRO[k][6]); const r = $('#tour'); if (r && document.activeElement !== r) r.value = t; pan.querySelectorAll('.tappe button').forEach(b => { const si = b.dataset.a === 'tappa:' + k; if (si !== (b.getAttribute('aria-current') === 'true')) { b.setAttribute('aria-current', si); if (si && st.tour.on) pan.scrollTo({ top: b.offsetTop - pan.offsetTop - 220, behavior: 'smooth' }); } }); }
function suona() { let p = 0; const passo = n => { if (!st.tour.on || ora().v !== 'giro') return; if (p) st.tour.t = Math.min(FINE, st.tour.t + Math.min(.1, (n - p) / 1000) * 2.2); p = n; aggTour(); if (st.tour.t >= FINE) { st.tour.on = false; rivedi(); } else requestAnimationFrame(passo); }; requestAnimationFrame(passo); }
const ferma = () => { st.tour.on = false; const b = pan.querySelector('[data-a=suona]'); if (b) b.textContent = 'Continue'; };

/* ---------- the barcode reader ---------- */
function trovato(c) { const i = c == null ? -1 : daCodice(c); if (i >= 0) { st.art = i; st.lett = { ok: 1, x: `Read ${c}: ${nome(i)}.` }; } else st.lett = { ok: 0, cod: c, x: c == null ? 'I cannot find a barcode in this photo. Move closer, keep the label straight and try again.' : `Read ${c}. This code is not in the list yet.` }; vai('prelievo', undefined, 0); if (i >= 0) { app.T3?.davanti(S.s[i]); app.detto(luogo(S.s[i])); } }
async function leggi(blob) { st.lett = { ok: 1, x: 'Reading the code…' }; vai('prelievo', undefined, 0); let c = null; try { c = await leggiCodice(blob); } catch { /* image that does not open */ } trovato(c); }
/* a label drawn crooked and in shadow: the reader decodes it from the pixels, like a photo */
function cartellinoFinto(c, n) { const v = document.createElement('canvas'); v.width = 900; v.height = 600; const g = v.getContext('2d'); g.fillStyle = '#8f979a'; g.fillRect(0, 0, 900, 600); g.translate(450, 300); g.rotate(-.06); g.fillStyle = '#f7f5ee'; g.fillRect(-370, -150, 740, 300); g.fillStyle = '#1c1a17'; g.font = '700 78px Arial Narrow,Arial'; g.fillText(c, -340, -30, 280); g.font = '26px Arial'; g.fillText(n.toUpperCase().slice(0, 40), -340, 96, 680); disegnaBarre(g, c, -10, -115, 340, 130); g.setTransform(1, 0, 0, 1, 0, 0); const o = g.createLinearGradient(0, 0, 900, 200); o.addColorStop(0, 'rgba(0,0,0,.4)'); o.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = o; g.fillRect(0, 0, 900, 600); return v; }

/* ---------- what happens on tap ---------- */
let giroC = 0, ultimoP = -1e9; const taglia = v => Math.min(9999, Math.max(0, Math.round(+v) || 0));
const FAI = {
  pannello: () => { document.body.classList.toggle('solo'); (document.body.classList.contains('solo') ? $('#apri') : $('#chiudi')).focus({ preventScroll: true }); },
  vai: (v, a) => vai(v, a), apri: i => vai('articolo', +i), piega: d => altezza(quota + +d),
  vista: v => { const T = app.T3; if (!T) return; altezza(Math.min(quota, 0)); T.strada(); mappa?.strada(null); if (ora().v === 'giro') vai('home', undefined, 0); app.detto(v === 'cammina' ? COME : ''); T.libera(); if (v !== 'tutto' && v !== 'alto') { T.evidenzia(null); mappa?.segna([]); } T.vista(v); },
  cerca: x => { $('#cerca').value = x; vai('trova'); },
  cammina: () => { altezza(Math.min(quota, 0)); st.tour.t = INIZIO; st.tour.on = true; vai('giro'); suona(); }, suona: () => { if (st.tour.t >= FINE) st.tour.t = INIZIO; st.tour.on = !st.tour.on; rivedi(); if (st.tour.on) suona(); }, tappa: k => { ferma(); st.tour.t = GIRO[+k][0]; aggTour(); },
  strada: i => { altezza(Math.min(quota, 0)); app.strada(+i); }, accompagna: i => { const T = app.T3; if (!T) return; altezza(Math.min(quota, 0)); T.strada(T.percorso(S.s[+i])); mappa?.strada(T.percorso(S.s[+i])); T.accompagna(S.s[+i], () => { T.strada(); app.detto(`Here it is: ${luogo(S.s[+i])}`); }); app.detto(`From the shop to ${sigla(S.s[+i])}`); },
  prendi: i => { st.art = +i; vai('prelievo'); }, piu: d => { const q = $('#quanti'); q.value = Math.max(1, Math.min(S.q[st.art], (+q.value || 0) + +d)); },
  scatta: () => $('#fcod').click(), provaCod: () => { const i = LETTI.filter(k => ITEMS[k].f === 'cod')[giroC++ % LETTI.filter(k => ITEMS[k].f === 'cod').length]; cartellinoFinto(codice(i), nome(i)).toBlob(leggi, 'image/jpeg', .8); },
  preleva: () => { if (performance.now() - ultimoP < 1200) return; const n = Math.round(+$('#quanti').value); if (!(n > 0)) return app.avviso('Enter how many you are taking.'); if (n > S.q[st.art]) return app.avviso(`There are only ${S.q[st.art]}. Check the shelf or do a count.`); const per = $('#perchi').value.trim(); app.T3?.libera(); ultimoP = performance.now(); muovi({ tipo: 'preso', i: st.art, n, per }); st.lett = { ok: 1, x: `Recorded: ${n} × ${nome(st.art)}. Left: ${S.q[st.art]}.` }; rivedi(); pan.scrollTop = 0; },
  battezza: i => { i = +i; const n = $('#nn').value.trim(), c = $('#nc').value.trim(), nq = $('#nq'); if (!n) return $('#nn').focus(); if (c && daCodice(c) >= 0 && daCodice(c) !== i) return app.avviso(`Code ${c} is already on ${nome(daCodice(c))}.`);
    if (n === ITEMS[i].nome) delete S.nomi[i]; else S.nomi[i] = n; if (c !== (codice(i) || '')) S.cod[i] = c; if (nq) S.q[i] = taglia(nq.value); salva(); app.T3?.rinomina(i); rivedi(); app.avviso(`Saved. You can now find “${n}” with the search.`); },
  codGiusto: i => { S.cod[+i] = codice(+i); salva(); rivedi(); app.avviso('Marked as checked.'); },
  nota: i => { const x = $('#nota').value.trim(); if (!x) return $('#nota').focus(); S.note.push({ i: +i, chi: S.chi, x }); salva(); app.T3?.rifai(); rivedi(); }, togliNota: k => { const [n] = S.note.splice(+k, 1), fine = () => { salva(); app.T3?.rifai(); rivedi(); }; fine(); app.avviso('Note removed.', () => { S.note.splice(+k, 0, n); fine(); }); },
  sposta: i => { i = +i; app.T3?.libera(); muovi({ tipo: 'spostato', i, a: +$('#nuovo').value }); rivedi(); app.detto(luogo(S.s[i])); },
  bolla: k => { const c = disegnaBolla(+k); c.toBlob(b => leggiBolla(b, c.toDataURL('image/jpeg', .85), +k), 'image/jpeg', .9); }, arrivato: () => arrivatoTutto(),
  fatto: k => { S.guarda[+k].ok = 1; salva(); rivedi(); }, annulla: k => { const no = annulla(S.log[+k]); rivedi(); app.avviso(no || 'Undone.'); }, annullaUltimo: () => { const f = avvisoM, no = typeof f === 'function' ? f() : annulla(f); rivedi(); app.avviso(no || 'Undone.'); },
  di: x => chatta(x), opzione: x => { const [k, n] = x.split('.'), u = conv.righe[+k], o = u?.o?.[+n]; if (!o) return; u.o = null; o[1](); if (ora().v === 'assistente') mostraChat(); },
  salvaConta: id => { const troppi = [...pan.querySelectorAll('[data-c]')].find(c => +c.value > 9999); if (troppi) { troppi.focus(); return app.avviso('One of the numbers is too large: please check it.'); } let k = 0; for (const c of pan.querySelectorAll('[data-c]')) { const i = +c.dataset.c, q = c.value === '' ? S.q[i] : Math.max(0, Math.round(+c.value)), n = q - S.q[i]; if (n) { k++; muovi({ tipo: 'contato', i, n }, { zitto: 1 }); } } S.conta[id] = Date.now(); salva(); vai('inventario'); app.avviso(k ? `Bay ${id} counted: ${k === 1 ? 'one difference corrected' : k + ' differences corrected'}.` : `Bay ${id} counted: all correct.`); },
  giornata: () => { if (st.giorno && !st.giorno.fine) { fermaGiornata(); vai('home'); } else giornata(); },
  ordine: () => copia(finendo().map(i => `${daOrdinare(i)} × ${nome(i)}${codice(i) ? ` (${codice(i)})` : ''}`).join('\n'), 'Order copied.'),
  ricomincia: (_, b) => { if (!b.dataset.sicuro) { b.dataset.sicuro = 1; b.textContent = 'Sure? Tap again'; return; } ricomincia(); conv.righe = null; conv.occupata = false; BO.img = null; BO.er = ''; app.T3?.rifai(); vai('home', undefined, 0); app.avviso('Quantities and places are back to the start. The names you typed are still there.'); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [f, ...r] = b.dataset.a.split(':'); if (f === 'di' || f === 'cerca') FAI[f](r.join(':'), b); else if (f === 'vai') vai(r[0], r[1]); else FAI[f](r[0], b); });
$('#mic').addEventListener('click', parla);
$('#zona').addEventListener('change', e => { const v = e.target.value; e.target.value = ''; if (v) FAI.vista(v); });
$('#cerca').addEventListener('input', () => vai('trova')); $('#cerca').addEventListener('keydown', e => { if (e.key === 'Enter') { const r = cerca(e.target.value); if (r.length) { e.target.blur(); vai('articolo', r[0]); } } });
$('#parla').addEventListener('submit', e => { e.preventDefault(); const c = $('#dici'), x = c.value; if (detta.on) return parla(); if (!x.trim()) return c.focus(); c.value = ''; c.blur(); chatta(x); });
pan.addEventListener('input', e => { const t = e.target;
  if (t.dataset.rq) { S.bolla[+t.dataset.rq].q = Math.max(1, taglia(t.value)); salva(); } if (t.id === 'tour') { ferma(); st.tour.t = +t.value; aggTour(); }
  if (t.dataset.c) { const d = [...pan.querySelectorAll('[data-c]')].filter(c => c.value !== '' && +c.value !== S.q[c.dataset.c]); $('#diff').innerHTML = d.length ? d.map(c => { const n = Math.round(+c.value) - S.q[c.dataset.c]; return `<b class="male">${esc(nome(+c.dataset.c))}: ${n > 0 ? '+' : ''}${n}</b>`; }).join('<br>') : '<b>All correct.</b>'; } });
pan.addEventListener('change', e => { const t = e.target, f = t.files?.[0];
  if (t.id === 'chi') { S.chi = t.value; salva(); } if (t.id === 'parlaCk') { S.parla = t.checked ? 1 : 0; salva(); if (!S.parla) Cl.voce?.stop?.(); } if (t.id === 'lega' && t.value) { const c = st.lett.cod, i = +t.value; S.alt[c] = i; salva(); st.art = i; st.lett = { ok: 1, x: `Linked: code ${c} is now ${nome(i)}.` }; rivedi(); app.T3?.davanti(S.s[i]); app.detto(luogo(S.s[i])); }
  if (t.id === 'preart' && t.value) { st.art = +t.value; st.lett = null; rivedi(); app.T3?.davanti(S.s[st.art]); app.detto(luogo(S.s[st.art])); }
  if (t.dataset.ri) { const b = S.bolla[+t.dataset.ri]; b.i = t.value === '' ? null : +t.value; b.dub = b.i == null ? 1 : 0; b.p = ''; salva(); rivedi(); } if (t.id === 'fcod' && f) leggi(f); if (t.id === 'fbolla' && f) { if (BO.img?.startsWith('blob:')) URL.revokeObjectURL(BO.img); leggiBolla(f, URL.createObjectURL(f), null); } });

/* ---------- start ---------- */
async function avvia() {
  vai('home', undefined, 0);
  const lenta = setTimeout(() => { const s = $('#attesa span'); if (s) s.textContent = 'The connection is slow, this may take a while. Search and the other pages already work.'; }, 15000);
  try { mappa = creaMappa($('#mappa'));
    const { monta } = await import('./scena.js'), T = await monta($('#scena'), { tocca: { fila: r => app.detto(`Row ${r.l}`), entrato: () => app.detto(COME), articolo: i => { document.body.classList.remove('solo'); vai('articolo', i, app.T3.lontano(S.s[i]) ? 1 : 0); }, film: ferma }, dopo: (x, z, r) => mappa.muovi(x, z, r), cambiaVista: v => document.querySelectorAll('#viste [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)) });
    app.T3 = T; $('#attesa').remove(); T.apri(); app.detto('Tap a letter or the floor to go in');
  } catch (e) { console.error(e); $('#attesa').innerHTML = '<b>The 3D view does not open</b><span>It may be the connection or this device. You can still try the other features.</span>'; } clearTimeout(lenta);
  collega(); }
avvia();
