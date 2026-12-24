/* Reads a Code 128 barcode from a photo, without libraries. */
import { TABELLA128 } from './barre.js';
const T = TABELLA128.map(p => [...String(p)].map(Number)), FINE = [2, 3, 3, 1, 1, 1, 2];

/* a row of brightness -> bar widths, with edges to less than a pixel */
function barre(p) {
  const n = p.length, w = Math.max(12, Math.round(n / 22)), so = new Float32Array(n);
  for (let i = 0; i < n; i += 4) { let a = 1e9, b = -1e9; for (let j = Math.max(0, i - w); j < Math.min(n, i + w); j += 1) { if (p[j] < a) a = p[j]; if (p[j] > b) b = p[j]; } const t = b - a < 22 ? -1 : (a + b) / 2; for (let j = i; j < Math.min(n, i + 4); j++) so[j] = t; }
  const x = []; let nero = p[0] < so[0], primo = nero ? 0 : 1; for (let i = 1; i < n; i++) { const q = p[i] < so[i]; if (q !== nero) { const a = p[i - 1] - so[i], b = p[i] - so[i]; x.push(i - 1 + (a === b ? .5 : Math.max(0, Math.min(1, a / (a - b))))); nero = q; } }
  return { x, primo };                                       // primo: 1 if the first transition enters a black bar
}
function simbolo(x, i) { const tot = x[i + 6] - x[i], m = tot / 11; if (!(m > .5)) return null; let best = null, e0 = 1.9; for (let k = 0; k < 106; k++) { let e = 0; for (let j = 0; j < 5 && e < e0; j++) e += Math.abs((x[i + j + 2] - x[i + j]) / m - T[k][j] - (T[k][j + 1] || 0)); for (let j = 0; j < 6 && e < e0; j++) e += .3 * Math.abs((x[i + j + 1] - x[i + j]) / m - T[k][j]); if (e < e0) { e0 = e; best = k; } } return best == null ? null : [best, m]; }
function riga(p) {
  const { x, primo } = barre(p);
  for (let i = primo ? 0 : 1; i + 18 < x.length; i += 2) {
    const a = simbolo(x, i); if (!a || a[0] < 103) continue; const v = [a[0]]; let j = i + 6;
    while (j + 6 < x.length) { const s = simbolo(x, j); if (!s || Math.abs(s[1] / a[1] - 1) > .3) break; v.push(s[0]); j += 6; }
    /* try to close where the checksum matches */
    for (let n = v.length; n >= 4; n--) { const c = v[n - 1]; let t = v[0]; for (let k = 1; k < n - 1; k++) t += k * v[k]; if (t % 103 !== c) continue; const f = i + n * 6; if (f + 7 >= x.length || Math.abs((x[f + 7] - x[f]) / a[1] - 13) > 2.2 || FINE.reduce((e, l, k) => e + Math.abs((x[f + k + 1] - x[f + k]) / a[1] - l), 0) > 2.6) continue; const r = testo(v.slice(0, n - 1)); if (r) return r; } }
  return null;
}
function testo(v) { let c = v[0] === 105 ? 'C' : v[0] === 104 ? 'B' : 'A', o = ''; for (const k of v.slice(1)) { if (c === 'C') { if (k < 100) o += String(k).padStart(2, '0'); else if (k === 100) c = 'B'; else if (k === 101) c = 'A'; } else if (k < 96) o += String.fromCharCode(k + 32); else if (k === 99) c = 'C'; else if (k === 100) c = 'B'; else if (k === 101) c = 'A'; } return /^[\x20-\x7e]{3,}$/.test(o) ? o : null; }

/* the whole photo, several angles: one row crossing the bars cleanly is enough */
export async function leggiCodice(blob) {
  const im = await createImageBitmap(blob);
  if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector({ formats: ['code_128', 'ean_13', 'ean_8', 'code_39', 'itf'] }).detect(im); if (r[0]?.rawValue) return r[0].rawValue; } catch { /* fall back to our own reader */ } }
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), t0 = performance.now(), visti = new Set();   // a code counts when two different rows agree
  for (const lato of [1100, 2000]) for (const gradi of [0, 90, 7, -7, 14, -14, 97, 83, 22, -22, 45, -45]) {
    if (performance.now() - t0 > 6000) return null; const k = Math.min(2, lato / Math.max(im.width, im.height)), a = gradi * Math.PI / 180, w = im.width * k, h = im.height * k; c.width = Math.ceil(Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))); c.height = Math.ceil(Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)));
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height / 2); g.rotate(a); g.drawImage(im, -w / 2, -h / 2, w, h); g.setTransform(1, 0, 0, 1, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, passo = Math.max(3, Math.round(c.height / 150));
    for (let y = 2; y < c.height - 2; y += passo) { const p = new Float32Array(W); for (let r = -1; r <= 1; r++) for (let x = 0, i = (y + r) * W * 4; x < W; x++, i += 4) p[x] += d[i] * .1 + d[i + 1] * .2 + d[i + 2] * .033; const r = riga(p) || riga(p.reverse()); if (!r) continue; if (visti.has(r)) return r; visti.add(r); }
  }
  return null;
}
