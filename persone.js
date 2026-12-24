/* The people: they walk on real routes, pick up and put down. They are drawn and portray nobody. */
import * as T from 'three';
import { mat } from './luce.js'; import { tela, FONT } from './merce.js';

export function crea(sc, anima) {
  const targhe = [], scuro = mat('#24262a', .5), pelle = mat('#d3a07c', .65), fascia = mat('#eef1ee', .25, .3), ombra = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tela(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(12,10,6,.6)'); q.addColorStop(1, 'rgba(12,10,6,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) }), pacM = mat('#bd9060', .85);
  function persona(nome, o) {
    const g = new T.Group(), maglia = mat(o.maglia, .85), panta = mat(o.panta, .88), cap = mat(o.capelli, .9), gil = o.gilet ? mat(o.gilet, .6) : maglia, busto = new T.Group(); g.add(busto);
    const me = (geo, m, x, y, z, G) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); (G || g).add(q); return q; }, sf = (r, m, x, y, z, G) => me(new T.SphereGeometry(r, 22, 16), m, x, y, z, G), ca = (r, h, m, x, y, z, G) => me(new T.CapsuleGeometry(r, h, 6, 14), m, x, y, z, G);
    const tr = me(new T.LatheGeometry([[0, .84], [.13, .85], [.152, .92], [.143, 1.02], [.165, 1.2], [.186, 1.33], [.172, 1.41], [.09, 1.47], [0, 1.48]].map(p => new T.Vector2(...p)), 28), gil, 0, 0, 0, busto); tr.scale.z = .64;
    if (o.gilet) for (const y of [1.02, 1.15]) { const f = me(new T.CylinderGeometry(.159 + (y - 1.02) * .1, .157 + (y - 1.02) * .1, .035, 28), fascia, 0, y, 0, busto); f.scale.z = .66; }
    me(new T.CylinderGeometry(.045, .052, .1, 14), pelle, 0, 1.49, 0, busto); const te = sf(.1, pelle, 0, 1.62, .006, busto); te.scale.set(.86, 1.16, .98); const cc = me(new T.SphereGeometry(.108, 22, 14, 0, 7, 0, 1.5), cap, 0, 1.64, -.008, busto); cc.scale.set(.9, 1.1, 1); cc.rotation.x = -.3; sf(.016, pelle, 0, 1.605, .1, busto); for (const x of [-.034, .034]) sf(.0095, scuro, x, 1.64, .09, busto); for (const x of [-.087, .087]) sf(.02, pelle, x, 1.62, 0, busto).scale.set(.5, 1, .8); sf(.15, panta, 0, .88, 0).scale.set(1, .6, .68);
    const gamba = x => { const G = new T.Group(); G.position.set(x, .88, 0); ca(.072, .26, panta, 0, -.2, 0, G); const S = new T.Group(); S.position.y = -.42; G.add(S); ca(.055, .3, panta, 0, -.18, 0, S); const p = me(new T.CapsuleGeometry(.045, .15, 5, 10), scuro, 0, -.42, .05, S); p.rotation.x = Math.PI / 2; G.stinco = S; g.add(G); return G; };
    const braccio = x => { const G = new T.Group(); G.position.set(x, 1.39, 0); ca(.046, .2, maglia, 0, -.13, 0, G); ca(.036, .2, o.lunghe ? maglia : pelle, 0, -.39, .01, G); sf(.042, pelle, 0, -.55, .015, G); G.rotation.z = x > 0 ? .1 : -.1; busto.add(G); return G; };
    const G = [gamba(-.085), gamba(.085)], A = [braccio(-.205), braccio(.205)], om = me(new T.PlaneGeometry(.85, .85), ombra, 0, .012, 0); om.rotation.x = -Math.PI / 2; om.userData.noAO = true;
    const tg = new T.Sprite(new T.SpriteMaterial({ depthTest: false, toneMapped: false, map: tela(220, 60, (q, w, h) => { q.fillStyle = '#26231f'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = `600 36px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(nome, w / 2, h / 2 + 2); }) })); tg.renderOrder = 20; g.add(tg); targhe.push(tg);
    const pk = me(new T.BoxGeometry(.3, .2, .24), pacM, 0, 1.13, .33, busto); pk.visible = false; g.visible = false; sc.add(g);
    const W = { nome, g, giro: 0, n: 0, coda: Promise.resolve() };
    W.porta = v => { pk.visible = v; A.forEach(a => a.rotation.x = v ? -1.05 : 0); };
    W.metti = (x, z, r = 0) => { g.position.set(x, 0, z); g.rotation.y = r; g.visible = true; };
    W.gira = async r => { let d = (r - g.rotation.y) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; const a = g.rotation.y; await anima(Math.abs(d) * 150, k => g.rotation.y = a + d * k); };
    W.va = async (pts, v = 1.75) => { const io = W.giro; for (const p of pts) { const a = [g.position.x, g.position.z], l = Math.hypot(p[0] - a[0], p[1] - a[1]); if (l < .06) continue; await W.gira(Math.atan2(p[0] - a[0], p[1] - a[1])); if (W.giro !== io) return; await anima(l / v * 1000, k => { if (W.giro !== io) return; const f = k * l * 4.3, s = k >= 1 ? 0 : Math.sin(f) * .5; g.position.set(a[0] + (p[0] - a[0]) * k, Math.abs(Math.sin(f)) * .02, a[1] + (p[1] - a[1]) * k); G[0].rotation.x = s; G[1].rotation.x = -s; G[0].stinco.rotation.x = Math.max(0, -s) * 1.2; G[1].stinco.rotation.x = Math.max(0, s) * 1.2; if (!pk.visible) { A[0].rotation.x = -s * .8; A[1].rotation.x = s * .8; } }); } };
    W.allunga = async y => { const b = Math.max(-2.7, Math.min(-.75, -(Math.PI / 2 + Math.atan((y - 1.38) / .5)))), c = y < .7 ? .5 : 0; await anima(330, k => { A.forEach(a => a.rotation.x = b * k); busto.rotation.x = c * k; busto.position.set(0, -.04 * c * k, -.38 * c * k); }); };
    W.posa = () => { const a = busto.rotation.x, y = busto.position.y, z = busto.position.z, r = A.map(q => q.rotation.x); return anima(240, k => { const u = 1 - k; if (!pk.visible) A.forEach((q, i) => q.rotation.x = r[i] * u); busto.rotation.x = a * u; busto.position.set(0, y * u, z * u); }); };
    W.fermo = () => { W.giro++; W.n = 0; W.coda = Promise.resolve(); g.visible = false; busto.rotation.x = 0; busto.position.set(0, 0, 0); G.forEach(a => { a.rotation.x = 0; a.stinco.rotation.x = 0; }); W.porta(false); };
    return W;
  }
  return { targhe, GENTE: { Tom: persona('Tom', { maglia: '#3d4650', panta: '#2e3b52', capelli: '#33261b', gilet: '#f0c414' }), Leo: persona('Leo', { maglia: '#b9482a', panta: '#3a4048', capelli: '#a8814f', lunghe: 1 }), 'Sam': persona('Sam', { maglia: '#4d6673', panta: '#4a4238', capelli: '#cfccc4', lunghe: 1 }) } };
}
