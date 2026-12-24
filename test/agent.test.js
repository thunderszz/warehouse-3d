/* The agent and the search, without a browser: the page is replaced by a minimal stand-in. */
import test from 'node:test';
import assert from 'node:assert/strict';

const el = new Proxy(function () {}, { get: (t, k) => k === 'classList' ? { toggle() {}, add() {}, remove() {} } : k === 'querySelector' ? () => null : t[k], set: (t, k, v) => { t[k] = v; return true; } });
globalThis.document = { querySelector: () => el }; globalThis.matchMedia = () => ({ matches: true }); globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {} };
const D = await import('../dati.js'), A = await import('../agente.js'), { app } = await import('../comune.js');
app.pan = el;

const di = async x => { await A.chatta(x); return A.conv.righe[A.conv.righe.length - 1]; };
const id = n => { const i = D.trovaNome(n); assert.ok(i >= 0, `missing item: ${n}`); return i; };
const pulito = () => { D.ricomincia(); A.conv.righe = null; };

test('numbers as words', () => {
  for (const [a, b] of [['one hundred and ten', '110'], ['two twenty-five', '2 25'], ['ten', '10'], ['a dozen of elbows', '12 elbows'], ['half a dozen elbows', '6 elbows'], ['a hundred and twenty five', '125'], ['two and three', '2 and 3'], ['two hundred', '200'], ['one elbow', 'one elbow'], ['often', 'often']]) assert.equal(A.parole(a), b);
});
test('takes the quantity and the customer', async () => {
  pulito(); const i = id('Dravex double-socket coupling'), q = D.S.q[i]; const r = await di('I took ten Dravex double-socket couplings for Harris');
  assert.match(r.x, /^Done\./); assert.equal(D.S.q[i], q - 10); assert.equal(D.S.log[0].per, 'Harris');
});
test('two items in one sentence', async () => {
  pulito(); const a = D.daCodice('3648217'), b = id('PE elbow 25'), qa = D.S.q[a] = 20, qb = D.S.q[b] = 20; await di('Took 4 pieces of 3648217 and two PE elbows 25');
  assert.equal(D.S.q[a], qa - 4); assert.equal(D.S.q[b], qb - 2);
});
test('stops when there are not enough pieces', async () => {
  pulito(); const i = id('Orange PVC bend 110'); D.S.q[i] = 22; const r = await di('I took 60 orange PVC bends 110'); assert.match(r.r, /more pieces than/); assert.equal(D.S.q[i], 22); assert.equal(D.S.guarda.length, 1);
});
test('asks when the item is ambiguous, then accepts the answer', async () => {
  pulito(); const r = await di('Took three couplings 110'); assert.match(r.r, /several possible/); assert.ok(r.o.length > 1); assert.match((await di('the push-fit one')).x, /Push-fit coupling 110/);
});
test('asks for the quantity', async () => {
  pulito(); const i = id('PE elbow 25'); D.S.q[i] = 20; assert.match((await di('Took PE elbows 25')).r, /quantity is missing/); await di('it was 3'); assert.equal(D.S.q[i], 17);
});
test('answers questions without recording anything', async () => {
  pulito(); assert.match((await di('Where are the push-fit collars 50?')).x, /Push-fit collar 50: [A-O]\d/); assert.match((await di('How many PE elbows 25 are there?')).x, /There are \d+/); assert.equal(D.S.log.length, 0);
});
test('moves, undoes, corrects', async () => {
  pulito(); const i = id('Dravex branch 45° 90'), s = D.S.s[i]; const r = await di('Move the Dravex branch 45° 90 to D8'); assert.match(r.x, /D8|full/);
  if (/Done/.test(r.x)) { await di('undo'); assert.equal(D.S.s[i], s); }
  const c = id('PE elbow 25'); D.S.q[c] = 20; await di('Took 5 PE elbows 25'); await di('Sorry, I made a mistake, it was 3'); assert.equal(D.S.q[c], 17);
});
test('arrivals, sizes in mm, unusual quantities', async () => {
  pulito(); const i = id('PE coupling 32'), q = D.S.q[i]; await di('We received 20 PE couplings 32 mm'); assert.equal(D.S.q[i], q + 20);
  const r = await di('600 PE couplings 32 arrived'); assert.match(r.r, /unusual/); await di('yes'); assert.equal(D.S.q[i], q + 620);
});
test('does not act on negatives, deletions or decimals', async () => {
  pulito(); assert.match((await di("I didn't take the PE elbows 25")).x, /record nothing/); assert.match((await di('Delete all the PE elbows')).r, /outside/); assert.match((await di('Took 2.5 PE elbows 25')).r, /quantity is missing/); assert.equal(D.S.log.length, 0);
});
test('what is low and what does not move', async () => {
  pulito(); assert.match((await di('What do we have to order?')).x, /below the minimum/); assert.match((await di("What hasn't sold for months?")).x, /over six months/);
});
test('search', () => {
  pulito(); const n = q => D.cerca(q).map(D.nome);
  assert.deepEqual(n('4120500'), ['Dravex double-socket coupling']); assert.ok(n('pe elbow 25').includes('PE elbow 25')); assert.ok(n('pe elbwo 25').includes('PE elbow 25')); assert.ok(n('dravex elbow 110').length); assert.ok(n('nordal 27').length); assert.ok(n('air conditioner').length > 3); assert.ok(n('push fit collars 50').includes('Push-fit collar 50')); assert.ok(n('D1').length); assert.equal(n('xyz').length, 0);
});
test('barcodes: every known code is unique', () => { const c = D.ITEMS.map(x => x.cod).filter(Boolean); assert.equal(c.length, 19); assert.equal(new Set(c).size, 19); });
