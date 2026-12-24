/* The few things every page needs. */
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const PERSONE = ['Sam', 'Tom', 'Leo'];
/* T3 = the scene, vai = change page, avviso = strip at the top, detto = caption on the scene */
export const app = { T3: null, pagina: { v: '' }, vai() {}, avviso() {}, detto(x = '') { $('#detto').textContent = x; }, rifai() { app.T3?.rifai(); }, pan: null };
export const attendi = ms => new Promise(f => setTimeout(f, ms));
