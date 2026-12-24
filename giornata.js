/* A simulated day: it uses the same functions as the real one, on a copy that is thrown away afterwards. */
import { S, sigla, luogo, liberi, finendo, trovaNome as g, daCodice, muovi, iniziaProva, finisciProva, eco } from './dati.js';
import { app, $, esc, attendi } from './comune.js';
import { BOLLE } from './bolle.js';
import { st } from './pagine.js';

const didascalia = (h, chi, x) => { $('#did').innerHTML = x ? `<time>${h}</time><p>${chi ? `<b>${esc(chi)}</b> ` : ''}${esc(x)}</p>` : ''; };
export function fermaGiornata() { if (!st.giorno) return; if (!st.giorno.chiusa) finisciProva(); st.giorno = null; document.body.classList.remove('giorno'); didascalia(); const T = app.T3; T?.fermaTutti(); T?.strada(); T?.evidenzia(null); eco.cambia(); }
export async function giornata() {
  fermaGiornata(); iniziaProva(); const G = st.giorno = { feed: [], n: 0 }, T = app.T3; S.bolla = []; document.body.classList.add('giorno'); app.vai('giornata'); T?.fermaTutti(); T?.libera();
  const vivo = () => { if (st.giorno !== G) throw 'stop'; }, asp = async ms => { await attendi(ms); vivo(); };
  const riga = (h, f) => { G.feed.push({ h, ...f }); app.vai('giornata', undefined, 0); app.pan.querySelector('.diario li:last-child')?.scrollIntoView({ block: 'end' }); };
  const parla = async (h, chi, d, ms = 2300) => { didascalia(h, chi, `“${d}”`); riga(h, { chi, d }); await asp(ms); };
  const agente = (h, a, k) => { didascalia(h, 'Agent', a); const u = G.feed[G.feed.length - 1]; if (u?.h === h && !u.a) { G.feed.pop(); riga(h, { chi: u.chi, d: u.d, a, k }); } else riga(h, { a, k }); };
  const fa = m => { G.n++; muovi({ ag: 1, ...m }, { zitto: 1 }); };
  try {
    T?.vista('tutto', 1200); await asp(1500);
    await parla('07:40', 'Sam', 'What are we short of this morning?'); { const r = finendo(); T?.evidenzia(r); agente('07:40', `${r.length} items below the minimum stock. The order is ready for approval.`); } await asp(3300); T?.evidenzia(null);
    S.bolla = BOLLE[0].righe.map(r => ({ x: r[1], i: g(r[4]), q: r[5], ok: 0, dub: 0 })); T?.entra(39.2, 3.1, 96, -10, 1900); await asp(1500); T?.bancaleArriva(); didascalia('08:50', '', 'The courier is at the loading doors.'); riga('08:50', { a: 'The courier is at the loading doors.' }); await asp(2300);
    await parla('08:55', 'Leo', 'Here is the photo of the delivery note.', 1700); agente('08:55', 'Read: 5 lines, all recognised. I will wait until you open the boxes.'); await asp(2700);
    await parla('09:20', 'Leo', 'Everything arrived.', 1300); { const rr = S.bolla.slice(); T?.vista('tutto', 1300); await asp(900); T?.scarica(rr); for (const b of rr) { b.ok = 1; G.n++; muovi({ ag: 1, tipo: 'arrivato', i: b.i, n: b.q, chi: 'Leo' }, { zitto: 1, fermi: 1 }); } } agente('09:20', 'Loaded. Every box already has its shelf.'); await asp(4600);
    { const i = daCodice('4120500'); T?.regia(S.s[i]); await parla('10:15', 'Tom', 'I took ten Dravex double-socket couplings for Harris.', 1900); const da = S.q[i]; fa({ tipo: 'preso', i, n: 10, per: 'Harris', chi: 'Tom' }); agente('10:15', `Code 4120500, bay ${sigla(S.s[i])}: from ${da} a ${S.q[i]}.`); } await asp(6500);
    { const i = daCodice('3648217'); T?.regia(S.s[i]); await parla('10:50', 'Leo', 'Beep. Four of these.', 1500); fa({ tipo: 'preso', i, n: 4, chi: 'Leo' }); agente('10:50', `Read 3648217. Left: ${S.q[i]}.`); } await asp(5600);
    const c = g('Orange PVC bend 110'); S.q[c] = Math.min(S.q[c], 22); T?.regia(S.s[c]); T?.evidenzia([c]); await parla('11:35', 'Leo', 'Took sixty orange bends, one hundred and ten.', 2100); agente('11:35', `I am stopping: I only have ${S.q[c]}. To be recounted, I am adding it to the evening summary.`, 'stop'); await asp(3800); T?.evidenzia(null);
    { const i = g('Nordal Titan coupling 27'); T?.regia(S.s[i]); await parla('14:30', 'Tom', 'Two Nordal Titan twenty-sevens for the counter.', 1600); fa({ tipo: 'preso', i, n: 2, per: 'the counter', chi: 'Tom' }); agente('14:30', `Recorded. Left: ${S.q[i]}.`); } await asp(5600);
    { const i = g('Dravex branch 45° 90'), a = liberi().find(s => sigla(s) === 'D8') ?? liberi()[0]; T?.regia(S.s[i]); await parla('16:10', 'Tom', `I am moving the ninety branch to ${sigla(a)}.`, 1500); fa({ tipo: 'spostato', i, a, chi: 'Tom' }); agente('16:10', `Done. Anyone looking for it will find it in ${luogo(a)}.`); await asp(3400); T?.regia(a); await asp(4400); }
    T?.vista('tutto', 2300); await asp(1900); G.fine = 1; didascalia('18:30', 'Agent', `${G.n} movements, none written by hand. One thing to check: the 110 bends.`); riga('18:30', { a: 'Summary ready.' }); T?.evidenzia([c]);
  } catch (e) { if (e !== 'stop') console.error(e); }
}
