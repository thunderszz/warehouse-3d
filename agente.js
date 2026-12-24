/* The agent: rules decide what can be done. Sentences are understood by the rules at the bottom of this file or, when the page runs inside Claude, by Claude. */
import { ITEMS, S, nome, codice, noto, luogo, sigla, liberi, finendo, fermi, muovi, annulla, salva, cerca, preciso, norma, frase, POSTI, ultimo } from './dati.js';
import { CAMPATE } from './pianta.js';
import { app, $ } from './comune.js';

export const Cl = { sample: null, foto: false, detta: null, voce: null, pronto: false };
export const conv = { righe: null, occupata: false, giro: 0 };   // giro: buttons work for every answer to the last sentence
let sospesa = null, conferma = null;                              // an open question: what is missing, and what to do on a yes
const SCAFFALI = new Set(CAMPATE.map(c => c.id));
export const benvenuto = () => [{ c: 'lui', x: 'Tell me what happened, the way you would say it out loud. If it is clear I record it, if something does not add up I ask.' }];

/* ---------- the request to Claude ---------- */
export const catalogo = () => ITEMS.filter(x => noto(x.i)).map(x => `${x.i}|${nome(x.i)}${codice(x.i) && !nome(x.i).includes(codice(x.i)) ? ' ' + codice(x.i) : ''}|${S.q[x.i]}|${sigla(S.s[x.i])}`).join('\n');
const istruzioni = () => `You are the agent of a plumbing and heating warehouse. An employee talks to you, often by dictation: numbers as words, slang, shortened names, transcription errors. Turn the last message into actions.

Catalogue, one line per item: id|name and code|pieces in stock|bay
${catalogo()}

Reply only with a JSON object. "tipo" is one of: preso (taken), arrivato (arrived), sposta (move), nota (note), cerca (find), finendo (running low), fermo (not selling), annulla (undo).
{"azioni":[{"tipo":"preso|arrivato|sposta|nota|cerca|finendo|fermo|annulla","id":number,"quantita":number or null,"per":"customer or site","scaffale":"e.g. D4","testo":"text of the note"}],"dubbio":null}
If you are not sure which item it is: {"azioni":[],"dubbio":{"domanda":"short question","ids":[possible ids, at most 5]}}
Rules:
- "quantita" is only the quantity that was said. If none was said, use null, never invent one. A size (32, 110, 45 degrees) or a 7-digit code is not a quantity.
- Use only ids from the catalogue. If the name may refer to several items and the sentence is not enough to choose one, use "dubbio".
- PE is polyethylene, the blue fittings. Dravex is black waste pipe. Nordal Titan are the fittings in brown boxes.
- "cerca" when someone asks where something is or how many there are, "finendo" for what is missing or has to be ordered, "fermo" for goods that do not sell. "finendo" and "fermo" need no id.
- "annulla" when someone says they made a mistake and wants to undo the last movement: no id needed.
- A question (where, how many, is there) is always "cerca", never "preso". A negative sentence (I did not take) is not an action.
- Decimal numbers (2.5) are not valid quantities: use null.
- Several things in one sentence become several actions.
- If the message is not about the warehouse: {"azioni":[],"dubbio":{"domanda":"say in one sentence what you can do","ids":[]}}`;

/* ---------- the rules ---------- */
const FERMO = { indietro: 'Stopped: this cannot be undone', piu: 'Stopped: several possible items' };
export const segnala = (x, i) => { S.guarda.unshift({ t: Date.now(), chi: S.chi, x, i }); salva(); };
const annullabile = m => ['Undo', () => { const no = annulla(m); dice(no || 'Undone, everything is as before.', [], no ? FERMO.indietro : ''); }];
function indietro() { const og = new Date().setHours(0, 0, 0, 0), m = S.log.find(m => !m.via); if (!m || m.t < og) return { x: 'There is no movement to undo today.' }; const no = annulla(m); app.T3?.evidenzia([m.i]); return no ? { x: no, r: FERMO.indietro } : { x: `Undone: ${frase(m)}. There are now ${S.q[m.i]}, in ${sigla(S.s[m.i])}.`, m }; }
const vedi = i => { const T = app.T3; if (!T) return; T.libera(); T.evidenzia([i]); T.regia(S.s[i]); };
export function applica(a, sicuro) {
  if (a.tipo === 'annulla') return indietro();
  const x = a.id != null && ITEMS[a.id] && noto(a.id) ? ITEMS[a.id] : null, i = a.id, n = a.quantita == null ? null : Math.round(+a.quantita), T = app.T3;
  if (a.tipo === 'finendo') { const r = finendo(); T?.vista('tutto'); T?.evidenzia(r); return { x: `${r.length} items are below the minimum stock. The first ones: ${r.slice(0, 3).map(k => `${nome(k)} (${S.q[k]})`).join(', ')}.`, o: [['See all', () => app.vai('finendo')]] }; }
  if (a.tipo === 'fermo') { const r = fermi(); T?.vista('tutto'); T?.evidenzia(r); return { x: `${r.length} items have not moved for over six months. The slowest: ${nome(r[0])}, ${Math.round(S.g[r[0]] / 30)} months.`, o: [['See all', () => app.vai('fermo')]] }; }
  if (!x) return { x: 'I did not understand which item you mean. Tell me its name and size, or its code.' };
  const s = S.s[i], qui = nome(i);
  if (a.tipo === 'cerca') { vedi(i); return { x: `${qui}: ${luogo(s)}. There are ${S.q[i]}.`, o: [['Show the way', () => app.strada(i)], ['Open the item', () => app.vai('articolo', i)]] }; }
  if (a.tipo === 'nota') { const t = String(a.testo || '').trim(); if (!t) return { x: `What should the note on ${qui} say?` }; S.note.push({ i, chi: S.chi, x: t }); salva(); app.rifai(); vedi(i); return { x: `Note attached to ${qui}, ${sigla(s)}: “${t}”.` }; }
  if (a.tipo === 'sposta') { const b = String(a.scaffale || '').toUpperCase().replace(/\s/g, ''); if (!SCAFFALI.has(b)) return { x: `Which bay should I move ${qui} to? For example G4.`, poi: a }; const L = liberi(), l = L.filter(k => sigla(k) === b);
    if (!l.length) { const p = POSTI.find(p => p.id === b), v = L.map(k => [Math.hypot(POSTI[k].x - p.x, POSTI[k].z - p.z), k]).sort((u, w) => u[0] - w[0])[0]; return { x: `Bay ${b} is full. The nearest free place is ${luogo(v[1])}.`, o: [['Put it there', () => esito(applica({ ...a, scaffale: sigla(v[1]) }))]], r: 'Stopped: the bay is full' }; }
    vedi(i); muovi({ tipo: 'spostato', i, a: l[0], ag: 1 }, { zitto: 1 }); return { x: `Done. ${qui} is now in ${luogo(l[0])}.`, o: [annullabile(ultimo)] }; }
  if (a.tipo !== 'preso' && a.tipo !== 'arrivato') return { x: 'I cannot do that yet.' };
  const pr = a.tipo === 'preso';
  if (!(n > 0)) { vedi(i); return { x: `${qui}: how many ${pr ? 'did you take' : 'arrived'}?`, o: (pr ? [1, 5, 10].filter(k => k <= S.q[i]) : [x.per]).map(k => [String(k), () => esito(applica({ ...a, quantita: k }))]), r: 'Stopped: the quantity is missing', poi: a }; }
  if (pr && n > S.q[i]) { vedi(i); segnala(`${qui}: ${S.chi} took ${n}, but only ${S.q[i]} are on record`, i); return { x: `I am stopping: I have ${S.q[i]} in ${sigla(s)}, not ${n}. Count the shelf when you can. I added it to the things to check this evening.`, o: POSTI[s].terra ? [] : [['Count the bay', () => app.vai('inventario', sigla(s))]], r: 'Stopped: more pieces than there are in stock' }; }
  if (!sicuro && n > Math.max(24, x.per * (pr ? 4 : 12))) { vedi(i); return { x: `${n} × ${qui} is far more than usual. Is that right?`, o: [['Yes, record ' + n, () => esito(applica(a, 1))], ['No', () => { conferma = null; sospesa = { ...a, quantita: null }; dice('All right, I have not recorded anything. How many are there?'); }]], r: 'Stopped: unusual quantity', si: () => esito(applica(a, 1)), poi: a }; }
  const da = S.q[i]; vedi(i); muovi({ tipo: a.tipo, i, n, per: pr ? String(a.per || '').trim() : '', ag: 1 }, { zitto: 1 }); const m = ultimo;
  return { x: `Done. ${qui}, ${sigla(s)}: from ${da} to ${S.q[i]}${m.per ? ', for ' + m.per : ''}.`, o: [annullabile(m)] };
}
export const dice = (x, o, r) => { (conv.righe ||= benvenuto()).push({ c: 'lui', x, o, r, g: conv.giro }); if (S.parla && Cl.voce) Cl.voce.speak(x, { language: 'en' }).catch(() => {}); };
export const esito = e => { sospesa = e.poi || null; conferma = e.si || null; dice(e.x, e.o, e.r); };
export const mostraChat = () => { app.vai('assistente', undefined, 0); app.pan.querySelector('.chat')?.lastElementChild?.scrollIntoView({ block: 'nearest' }); };

/* ---------- a sentence, typed or spoken ---------- */
const ERRORI = { rate_limited: 'Claude has received too many requests. Meanwhile I answer with the written rules.', session_expired: 'The Claude session has expired: sign in again and retry. Meanwhile I use the written rules.', lento: 'Claude is taking too long. Meanwhile I answer with the written rules.' }, NEGATI = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
let gia = false; const entro = p => { const ms = gia ? 25000 : 60000; return Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'lento' }), ms))]); };   // the first time there is also the permission to grant
export async function chatta(x) {
  x = x.trim(); if (!x) return; if (conv.occupata) { $('#dici').value = x; return app.avviso('One moment, I am still working on the previous sentence.'); }
  const R = conv.righe ||= benvenuto(); conv.giro++; R.push({ c: 'io', x, g: conv.giro }); app.T3?.libera(); mostraChat();
  if (subito(x)) return mostraChat(); if (!Cl.sample) { aRegole(x); return mostraChat(); }
  sospesa = null; conv.occupata = true; const t = { c: 'lui', x: 'Working it out…', tmp: 1 }; R.push(t); mostraChat(); let r = null, av = '';
  try { const prima = R.filter(c => !c.tmp).slice(-7, -1).map(c => `${c.c === 'io' ? 'Employee' : 'Agent'}: ${c.x}`).join('\n'); r = await entro(Cl.sample.json(`${istruzioni()}\n\n${prima ? 'Latest messages, only to understand what it refers to:\n' + prima + '\n\n' : ''}Message to turn into actions: ${x}`, { cache: false, effort: 'low' })); if (!r || typeof r !== 'object') throw { code: 'invalid_json' }; gia = true; }
  catch (e) { r = null; if (NEGATI.includes(e?.code)) Cl.sample = null; av = ERRORI[e?.code] || 'Claude did not answer: I am using the written rules.'; }
  conv.occupata = false; if (conv.righe !== R) return; R.splice(R.indexOf(t), 1);          // meanwhile everything was reset
  if (!r) { dice(av); aRegole(x); } else {
    const az = (Array.isArray(r.azioni) ? r.azioni : []).slice(0, 6).filter(a => a && typeof a === 'object'), d = r.dubbio; for (const a of az) esito(applica({ ...a, id: a.id == null ? null : +a.id }));
    if (d?.domanda) { const ids = (Array.isArray(d.ids) ? d.ids : []).map(Number).filter(k => ITEMS[k] && noto(k)).slice(0, 5); if (ids.length) { app.T3?.vista('tutto'); app.T3?.evidenzia(ids); } dice(String(d.domanda), ids.map(k => [nome(k), () => chatta(nome(k))]), ids.length ? FERMO.piu : ''); }
    if (!az.length && !d) dice('I did not understand. Try with name, size and quantity.'); }
  if (['assistente', 'home'].includes(app.pagina.v)) mostraChat();
}

/* ---------- numbers said as words: “one hundred and ten” is 110, “two twenty-five” is 2 and 25 ---------- */
const NUM = {}; 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').forEach((w, n) => { NUM[w] = n; }); 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w, k) => { NUM[w] = (k + 2) * 10; });
const GRUPPI = { couple: 2, pair: 2, dozen: 12 }, NUMERO = new RegExp(`\\b(?:${Object.keys(NUM).join('|')})\\b(?:[\\s-]+(?:and\\s+)?(?:${Object.keys(NUM).join('|')}|hundred|thousand)\\b)*`, 'gi');
function inCifre(tutto) {
  if (/^(zero|one)$/i.test(tutto)) return tutto; const o = []; let v = null;      // “one” on its own is handled as a quantity
  const chiudi = () => { if (v != null) o.push(v); v = null; };
  for (const w of tutto.toLowerCase().split(/[\s-]+/)) {
    if (w === 'and') { if (v == null || v < 100 || v % 100) { chiudi(); o.push('and'); } continue; }
    if (w === 'hundred' || w === 'thousand') { v = (v || 1) * (w === 'hundred' ? 100 : 1000); continue; }
    const n = NUM[w], attacca = v != null && (v >= 100 && v % 100 === 0 || n > 0 && n < 10 && v % 100 >= 20 && v % 10 === 0); if (attacca) v += n; else { chiudi(); v = n; }
  }
  chiudi(); return o.join(' ');
}
export const parole = x => x.replace(/\bhalf a dozen\b/gi, '6').replace(/\ba (?=hundred|thousand)/gi, 'one ').replace(/\ba\s+(couple|pair|dozen)\s+(?:of\s+)?/gi, (_, g) => GRUPPI[g.toLowerCase()] + ' ').replace(NUMERO, inCifre);

/* ---------- short answers: yes, no, undo, a number. They always apply, with Claude too ---------- */
function subito(x) {
  const n = norma(parole(x)).replace(/\s+/g, ' ').trim(), a = sospesa, si = conferma, basta = () => { sospesa = conferma = null; };
  if (/^(yes|yep|yeah|ok|okay|sure|right|correct|exactly|confirm|confirmed|go ahead|record it|that s (right|correct)|yes (please|sure|confirm|record it|(that s |it s )?(right|correct)))$/.test(n)) { basta(); if (si) si(); else if (a) { sospesa = a; dice(a.id != null && a.tipo !== 'sposta' ? 'I still need the quantity: just tell me the number.' : 'I still need one more thing: answer the question above.'); } else dice('There is nothing to confirm. Tell me what happened.'); return true; }
  if ((a || si) && /^(no|nope|no thanks|nothing|cancel|undo|leave it|forget it|never mind|no (leave it|forget it|cancel|never mind))$/.test(n)) { basta(); dice('All right, I have not recorded anything.'); return true; }
  const SBAGLIO = '(?:i )?(?:made a mistake|was wrong|got it wrong|got that wrong)|my mistake', c = n.match(new RegExp(`^(?:no )?(?:sorry )?(?:${SBAGLIO})(?: with the (?:quantity|number))? (?:it was |there were |they were |i took )?(\\d{1,4})(?: pieces| pcs)?$`));
  if (new RegExp(`\\b(undo|cancel|${SBAGLIO}|go back)\\b`).test(n)) { basta(); const e = indietro(); if (c && e.m && ['preso', 'arrivato'].includes(e.m.tipo)) { const m = e.m; esito(applica({ tipo: m.tipo, id: m.i, quantita: +c[1], per: m.per })); } else esito(e.m && !/^(undo|cancel|go back)( (it|that|last|everything|(the )?last( one| movement)?))?$/.test(n) ? { ...e, x: e.x + ' Now tell me the right one.' } : e); return true; }
  if (a && a.id != null && a.tipo !== 'sposta') { const q = n.replace(/\b(no|it|was|were|there|they|i|we|ve|have|had|took|taken|take|arrived|are|pieces?|pcs?|only|just|about|around)\b/g, ' ').trim(); if (/^\d{1,5}$/.test(q)) { basta(); esito(applica({ ...a, quantita: +q })); return true; } }
  conferma = null; return false;
}

/* ---------- without Claude: a few written rules ---------- */
const VERBI = "i|we|i've|we've|have|has|took|take|taken|taking|grabbed|picked|pulled|removed|used|sold|are|arrived|received|delivered|loaded|unloaded|record|about|around|another", DOPO = new RegExp(`^\\s*(\\d{1,5})(?=\\s+(?!mm\\b)\\S)|\\b(?:${VERBI})\\s+(\\d{1,5})(?!\\S|\\s*mm\\b)`, 'i'), TUTTI = new RegExp(`\\b(?:${VERBI}|mov\\w*|how many|came in)\\b`, 'gi');
/* the quantity is the number said right after the verb or followed by “pieces”; the other numbers are sizes */
function quantita(t) {
  t = t.replace(/\b(\d{1,3}),(\d{3})\b/g, '$1$2').replace(/^[\s,.]+/, ''); if (/(^|\s)\d+[.,]\d+(?=\s+[a-z])/i.test(t)) return [null, t.replace(/(^|\s)\d+[.,]\d+(?=\s+[a-z])/i, ' ')];
  for (const re of [/(?:^|[^\d/])(\d{1,5})\s*(?:pieces?|pcs?|units?)\b/i, DOPO, /\d{7}/.test(t) ? /(?:^|\s)(\d{1,4})(?=\s|$)/ : null]) { const m = re && t.match(re); if (m) { const v = m[1] ?? m[2], k = m.index + m[0].lastIndexOf(v); return [+v, t.slice(0, k) + ' ' + t.slice(k + v.length)]; } }
  return [/\b(an?|one)\b/i.test(t) ? 1 : null, t];
}
/* “for Harris” is the customer only if the whole sentence is not already an item */
function leggi(t, conta = true) { const prova = t => { const [q, u] = conta ? quantita(t) : [null, t], cosa = u.replace(TUTTI, ' '); return { q, per: '', r: preciso(cosa, cerca(cosa, 999)) }; }, tutto = prova(t); if (tutto.r.length) return tutto; const p = t.match(/^(.+?)\s+for\s+(.+)$/i), e = p && prova(p[1]); if (e?.r.length) return { ...e, per: p[2].replace(/[\s.?!]+$/, '') }; return conta ? tutto : leggi(t); }
export function aRegole(x) {
  x = parole(x.replace(/’/g, "'")); const n = norma(x), a = sospesa; sospesa = null;
  if (/\b(delet|eras|wipe|clear|empty|reset)/.test(n)) return dice('I do not delete or reset anything: that stays with you, by hand.', [], 'Stopped: outside what I am allowed to do');
  if (/\b(slow moving|dead stock|not selling|gathering dust|unsold)\b|\b(what|which|items|stock|goods|anything)\b.*\b(not|n t|t|never) (been )?(mov|sell|sold)/.test(n)) return esito(applica({ tipo: 'fermo' }));
  if (/\b(not|didn t|haven t|hasn t|wasn t|weren t|never)\s+(\w+\s+)?(take|took|taken|arriv|mov|receiv|remov)/.test(n)) return dice('If it did not happen I record nothing. Just tell me what went out or came in.');
  const chiede = /\b(where|how many|how much|is there|are there|do we have|have we got|any|find|looking for)\b/.test(n), sc = x.match(/\b([a-o])\s?(\d{1,2})\b/i);
  if (a?.tipo === 'sposta' && a.id != null && sc && !chiede) return esito(applica({ ...a, scaffale: sc[1] + sc[2] }));
  if (a?.ids && !chiede && !/\b(mov|took|take|remov|arriv|receiv|deliver|missing|order|running)/.test(n)) { const r = preciso(x, cerca(x, 999).filter(i => a.ids.includes(i))); if (r.length === 1) return esito(applica({ ...a, id: r[0] })); if (r.length) return quale(r, a); }
  if (/\b(running (low|out)|low (on|stock)|short of|out of stock|missing|reorder|restock|(to|we|i) order)\b/.test(n)) return esito(applica({ tipo: 'finendo' }));
  const v = x.match(/\b(took|taken|take|removed|picked|used|sold|received|arrived)\b/i), pz = x.replace(/^\s*(?:(?:i|we)(?:'ve)?\s+)?(?:have\s+)?/i, '').split(/\s*,(?!\d)\s*|\s+and\s+/i).filter(Boolean); if (v && !chiede && pz.length > 1 && pz.every(p => leggi(p).r.length)) { const per = leggi(pz[pz.length - 1]).per; pz.forEach((p, k) => aRegole((k ? v[0] + ' ' : '') + p + (per && !leggi(p).per ? ' for ' + per : ''))); return; }
  const pr = !chiede && /\b(took|take|taken|taking|grabbed|picked|pulled|removed|used|sold)\b/.test(n), ar = !chiede && /\b(arriv|receiv|deliver|came in|load|unload)/.test(n), sp = !chiede && /\bmov(e|ed|ing)\b/.test(n); let resto = x, b = null;
  if (sp) { const m = [...resto.matchAll(/\b(?:to|in|into|on|onto|at)\s+(?:(?:bay|shelf|rack)\s+)?([a-o])\s?(\d{1,2})\b/gi)].pop(); if (m) { b = m[1] + m[2]; resto = resto.slice(0, m.index) + ' ' + resto.slice(m.index + m[0].length); } }
  if (/^\s*\d+(\s*(pieces?|pcs?))?\s*$/.test(n)) return dice(`${n.match(/\d+/)[0]} of which item? Tell me the name and the size too.`);
  const { q, per, r } = leggi(resto, pr || ar), z = { tipo: pr ? 'preso' : ar ? 'arrivato' : sp ? 'sposta' : 'cerca', quantita: q, per, scaffale: b };
  if (!r.length) return dice('I could not find the item. Type its name and size, for example “PE elbow 25”, or its code.'); if (r.length === 1) return esito(applica({ ...z, id: r[0] })); quale(r, z);
}
function quale(r, a) { app.T3?.vista('tutto'); app.T3?.evidenzia(r); sospesa = { ...a, id: null, ids: r }; dice(a.quantita ? `${a.quantita} of which one? I found ${r.length}: choose one or tell me the size.` : `I found ${r.length}. Which one?`, r.slice(0, 6).map(i => [nome(i), () => { sospesa = null; conv.righe.push({ c: 'io', x: nome(i), g: conv.giro }); esito(applica({ ...a, ids: undefined, id: i })); }]), FERMO.piu); }

/* ---------- voice, only inside Claude ---------- */
export const detta = { on: false, x: '' };
export const micro = () => { const b = $('#mic'); b.hidden = !Cl.detta; b.setAttribute('aria-pressed', detta.on); b.setAttribute('aria-label', detta.on ? 'Stop and send' : 'Speak'); };
export function parla() {
  if (!Cl.detta) return; if (detta.on) { Cl.detta.stop().catch(() => {}); return; } detta.on = true; detta.x = ''; $('#dici').value = ''; micro(); Cl.voce?.stop?.();
  Cl.detta.start({ language: 'en' }).catch(e => { detta.on = false; micro(); if (e.code === 'not_granted' || e.code === 'unavailable') { Cl.detta = null; micro(); app.avviso('Voice is not available here. Use the microphone on your keyboard.'); } else if (e.code !== 'stopped' && e.code !== 'dismissed') app.avviso('The microphone did not start. Try again in a moment.'); });
}
export function collega() {
  if (!window.claude?.use) { Cl.pronto = true; return; } const u = n => claude.use(n).catch(() => null), riapri = (...v) => { if (v.includes(app.pagina.v) && !conv.occupata) app.vai(app.pagina.v, app.pagina.a, 0); };
  u('sample').then(async s => { Cl.sample = s; Cl.foto = !!(s && (await s.limits().catch(() => null))?.images); Cl.pronto = true; riapri('assistente', 'arrivo'); }); u('tts').then(t => { Cl.voce = t; riapri('assistente'); });
  u('dictation').then(d => { Cl.detta = d; micro(); if (!d) return; const c = $('#dici'); d.onPartial(({ text }) => { if (detta.on) c.value = (detta.x + text).trimStart(); }); d.onFinal(({ text }) => { detta.x += text; c.value = detta.x.trimStart(); }); d.onState(({ state, reason }) => { if (state !== 'idle') return; const x = detta.x.trim(), era = detta.on; detta.on = false; micro(); if (era && x && (reason === 'stopped' || reason === 'viewer_stopped')) { c.value = ''; chatta(x); } }); });
}
