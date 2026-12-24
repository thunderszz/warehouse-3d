/* The floor plan. Metres. x runs west to east, z north to south, y is up. */
export const SALA = { x: 39.5, z: 17, h: 3.1, trave: 2.5, neon: 2.86 };
export const CARICO = { x: 45.6, z: 6 };                 // the part that continues north of the shop
export const BLOCCO = { x0: 9.9, x1: 13.5, z1: 6.2 };    // staircase and exit, cream walls
/* the ways into the shop: the main door and the far end of the three aisles */
export const PORTE = [[6.1, 7.3], [9.2, 10.7], [11.8, 13.3], [14.55, 16.15]];
export const TRAVI = [9, 16.5, 24, 31.5, 39];

export const PILASTRI = [
  // x, z, width in x, width in z, plinth [x, z, lx, lz, height]
  { x: 9, z: .2, w: .5, d: .4, zoc: [9.32, .3, 1.14, .6, 1.25] },
  { x: 16.5, z: .2, w: .5, d: .4 }, { x: 24, z: .2, w: .5, d: .4 }, { x: 31.5, z: .2, w: .5, d: .4 }, { x: 39, z: .2, w: .5, d: .4 },
  { x: 9, z: 16.8, w: .5, d: .4, zoc: [9.05, 16.62, 1.15, .76, 1.25], est: 1 },
  { x: 16.5, z: 16.8, w: .5, d: .4, zoc: [16.45, 16.62, 1.15, .76, 1.25] },
  { x: 24, z: 16.8, w: .5, d: .4, zoc: [24.1, 16.62, 1.1, .76, 1.25], est: 1 },
  { x: 31.5, z: 16.8, w: .5, d: .4, zoc: [31.6, 16.66, 1.0, .68, 1.25] },
  { x: 9, z: 8.3, w: .45, d: .45 }, { x: 16.5, z: 8.3, w: .45, d: .45 }, { x: 24, z: 8.65, w: .42, d: .42 }, { x: 31.5, z: 8.65, w: .42, d: .42 },
  { x: .2, z: .45, w: .4, d: .5, zoc: [.36, .44, .72, .62, 1.25] },
  { x: .2, z: 8, w: .4, d: .5, est: 2 }, { x: .2, z: 15.45, w: .4, d: .5, zoc: [.36, 15.55, .7, .8, 1.25] },
];

/* Each row: letter, type, front line from a -> b, facing direction, number of bays, depth.
   Types: M metal shelving, G zinc wire gondola, V green wire gondola. */
const Q1 = [.06, .41, .79, 1.16, 1.59, 2.26], Q2 = [.06, .45, .85, 1.25, 1.7, 2.15], QG = [.1, .5, .9, 1.28, 1.67], QP = [.1, .58, 1.07, 1.54, 1.98], QV = [.1, .62, 1.12, 1.5, 1.74];
const QS = [.06, .48, .93, 1.4, 1.95], QS1 = [.06, .44, .82, 1.2, 1.95], QS2 = [.06, .52, 1.04, 1.44, 1.98], QS3 = [.06, .48, .9, 1.32, 1.7, 2.05], QO = [.06, .52, 1.0, 1.48, 1.98];
export const FILE = [
  { l: 'A', t: 'M', a: [5.2, 1.4], b: [8.2, 1.4], f: 'S', n: 2, p: 1.2, q: [.1, .92, 1.72], m: 2.42, x: 1, nome: 'pipe insulation' },
  { l: 'B', t: 'V', a: [3.02, 4.7], b: [3.02, 2.1], f: 'E', n: 3, p: .41, q: QV, nome: 'green baskets, fittings for polyethylene pipe' },
  { l: 'C', t: 'G', a: [.92, .66], b: [3.3, .66], f: 'S', n: 2, p: .56, q: QG, nome: 'black Dravex waste pipe, end wall' },
  { l: 'D', t: 'G', a: [.64, 7.6], b: [.64, 1.0], f: 'E', n: 6, p: .54, q: QG, inv: 1, nome: 'black Dravex waste pipe' },
  { l: 'D', t: 'G', a: [.64, 15.0], b: [.64, 8.4], f: 'E', n: 6, p: .54, q: QG, inv: 1, da: 6 },
  { l: 'E', t: 'G', a: [2.2, 1.4], b: [2.2, 15.3], f: 'O', n: 13, p: .41, q: QP, nome: 'polyethylene pipe fittings, then waste pipe' },
  { l: 'F', t: 'M', a: [2.4, 16.42], b: [1.0, 16.42], f: 'N', n: 1, p: .5, q: [.08, .5, .92, 1.34, 1.76], m: 2.1, nome: 'at the end of the long aisle' },
  { l: 'G', t: 'M', a: [3.43, 16.42], b: [2.6, 16.42], f: 'N', n: 1, p: .55, q: QS1, m: 2.4, inv: 1, da: 0, nome: 'long wall: orange pipe, flues, large Dravex' },
  { l: 'G', t: 'M', a: [5.91, 16.42], b: [3.43, 16.42], f: 'N', n: 3, p: .55, q: QS2, m: 2.4, inv: 1, da: 1 },
  { l: 'G', t: 'M', a: [6.74, 16.42], b: [5.91, 16.42], f: 'N', n: 1, p: .55, q: QS3, m: 2.4, inv: 1, da: 4 },
  { l: 'G', t: 'M', a: [8.4, 16.42], b: [6.74, 16.42], f: 'N', n: 2, p: .55, q: QS, m: 2.4, inv: 1, da: 5 },
  { l: 'G', t: 'M', a: [15.6, 16.42], b: [9.8, 16.42], f: 'N', n: 5, p: .55, q: QS, m: 2.4, inv: 1, da: 7 },
  { l: 'G', t: 'M', a: [23.4, 16.42], b: [17.3, 16.42], f: 'N', n: 5, p: .55, q: QS, m: 2.4, inv: 1, da: 12 },
  { l: 'G', t: 'M', a: [31.0, 16.42], b: [24.8, 16.42], f: 'N', n: 5, p: .55, q: QS, m: 2.4, inv: 1, da: 17 },
  { l: 'G', t: 'M', a: [36.4, 16.42], b: [32.25, 16.42], f: 'N', n: 4, p: .55, q: QS, m: 2.4, inv: 1, da: 22 },
  { l: 'H', t: 'M', a: [17.6, 14.3], b: [27.3, 14.3], f: 'S', n: 7, p: .45, q: Q1, m: 2.5, nome: 'Nordal Titan fittings' },
  { l: 'H', t: 'M', a: [28.7, 14.3], b: [37.5, 14.3], f: 'S', n: 6, p: .45, q: Q1, m: 2.5, da: 7 },
  { l: 'I', t: 'M', a: [27.3, 13.4], b: [17.6, 13.4], f: 'N', n: 7, p: .45, q: Q1, m: 2.5, inv: 1, nome: 'behind the Nordal shelves' },
  { l: 'I', t: 'M', a: [37.5, 13.4], b: [28.7, 13.4], f: 'N', n: 6, p: .45, q: Q1, m: 2.5, inv: 1, da: 7 },
  { l: 'L', t: 'M', a: [17.6, 11.7], b: [27.3, 11.7], f: 'S', n: 7, p: .45, q: Q2, m: 2.22, nome: 'second row, south side' },
  { l: 'L', t: 'M', a: [28.7, 11.7], b: [37.5, 11.7], f: 'S', n: 6, p: .45, q: Q2, m: 2.22, da: 7 },
  { l: 'M', t: 'M', a: [27.3, 10.8], b: [17.6, 10.8], f: 'N', n: 7, p: .45, q: Q2, m: 2.22, inv: 1, nome: 'second row, north side' },
  { l: 'M', t: 'M', a: [37.5, 10.8], b: [28.7, 10.8], f: 'N', n: 6, p: .45, q: Q2, m: 2.22, inv: 1, da: 7 },
  { l: 'N', t: 'M', a: [17.6, 9.1], b: [23.75, 9.1], f: 'S', n: 4, p: .45, q: Q2, m: 2.3, nome: 'third row, south side' },
  { l: 'N', t: 'M', a: [24.25, 9.1], b: [27.3, 9.1], f: 'S', n: 2, p: .45, q: Q2, m: 2.3, da: 4 },
  { l: 'N', t: 'M', a: [28.7, 9.1], b: [31.25, 9.1], f: 'S', n: 2, p: .45, q: Q2, m: 2.3, da: 6 },
  { l: 'N', t: 'M', a: [31.75, 9.1], b: [37.5, 9.1], f: 'S', n: 4, p: .45, q: Q2, m: 2.3, da: 8 },
  { l: 'O', t: 'M', a: [23.75, 8.2], b: [17.6, 8.2], f: 'N', n: 4, p: .45, q: Q2, m: 2.3, inv: 1, nome: 'third row, towards the pallets' },
  { l: 'O', t: 'M', a: [27.3, 8.2], b: [24.25, 8.2], f: 'N', n: 2, p: .45, q: Q2, m: 2.3, inv: 1, da: 4 },
  { l: 'O', t: 'M', a: [31.25, 8.2], b: [28.7, 8.2], f: 'N', n: 2, p: .45, q: Q2, m: 2.3, inv: 1, da: 6 },
  { l: 'O', t: 'M', a: [37.5, 8.2], b: [31.75, 8.2], f: 'N', n: 6, p: .45, q: QO, m: 2.3, inv: 1, da: 8 },
];
export const VERSO = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] };
/* The openings through the three rows, one in line with the other */
export const PORTALI = [{ z: 13.85, p: .9, q: [2.0, 2.32] }, { z: 11.25, p: .9, q: [1.92, 2.18] }, { z: 8.65, p: .9, q: [1.95, 2.24] }].map(p => ({ ...p, x0: 27.3, x1: 28.7 }));

/* Bays: numbered in the order you meet them while walking */
export const CAMPATE = [];
for (const r of FILE) {
  const [fx, fz] = VERSO[r.f], dx = (r.b[0] - r.a[0]) / r.n, dz = (r.b[1] - r.a[1]) / r.n, w = Math.hypot(dx, dz);
  for (let k = 0; k < r.n; k++) CAMPATE.push({ fila: r, l: r.l, n: (r.da || 0) + (r.inv ? r.n - k : k + 1), id: r.l + ((r.da || 0) + (r.inv ? r.n - k : k + 1)), t: r.t, q: r.q, m: r.m, p: r.p, w,
    x: r.a[0] + dx * (k + .5), z: r.a[1] + dz * (k + .5), fx, fz, rx: fz, rz: -fx, ry: Math.atan2(fx, fz), testa: k === 0 ? -1 : k === r.n - 1 ? 1 : 0 });
}
CAMPATE.sort((a, b) => a.l < b.l ? -1 : a.l > b.l ? 1 : a.n - b.n);

/* 1.5 m strip lights: x, z, direction (0 = along east-west, 1 = along north-south) */
export const NEON = [];
for (let z = 1.9; z < 16; z += 2.35) NEON.push([1.42, z, 1]);
for (const [z, da, a] of [[15.35, 4.6, 39], [12.55, 5.2, 39], [9.95, 5.2, 39], [6.9, 4.6, 45], [4.1, 4.8, 9], [4.1, 15.2, 45], [1.6, 4.4, 8.6], [1.6, 15.2, 45]])
  for (let x = da; x < a; x += z > 12 ? 2.5 : 2.9) if (!(z < 6.2 && x > 9 && x < 14.4) && !(z > 6 && x > 39.6 - .8) && !TRAVI.some(t => Math.abs(t - x) < .95)) NEON.push([x, z, 0]);

/* Air duct: segments [x0,z0,x1,z1] at height y */
export const CANALE = { y: 2.44, w: .38, h: .25, tratti: [[37, 7.55, 3.9, 7.55], [3.9, 7.55, 1.02, 7.55], [1.02, 7.55, 1.02, 15.2], [9.62, 7.55, 9.62, 1.1]] };

/* The guided walk: second, x, z, compass (0 north, 90 east), tilt, vertical field of view, title */
/* points without a title are only passed through: they do not appear in the list */
export const GIRO = [
  [.6, 14.9, 3.4, 270, -4, 59.5, 'The green door'],
  [1.9, 17.1, 3.85, 270, 3, 59.5],
  [3.2, 14.9, 5.0, 261, -11, 59.5, 'Radiators against the wall'],
  [5.2, 15.0, 5.5, 236, -9, 59.5, 'The air conditioners, just inside'],
  [9.2, 12.7, 6.95, 271, -3, 59.5, 'Around the staircase'],
  [11.5, 9.7, 7.0, 320, -2, 59.5, 'The blue coils'],
  [14, 8.75, 6.3, 0, 1, 59.5, 'The north wall, at the far end'],
  [16.5, 8.65, 4.9, 357, -4, 59.5, 'The window and the white plinth'],
  [19, 8.0, 2.95, 302, -6, 59.5, 'Pipe insulation'],
  [20.5, 8.5, 2.7, 268, -5, 59.5],
  [22, 6.9, 2.6, 265, -7, 59.5, 'Towards the green baskets'],
  [24, 5.9, 3.0, 262, -4, 59.5],
  [26, 4.1, 2.6, 267, -7, 59.5, 'The green baskets'],
  [30, 4.1, 2.55, 273, -22, 59.5, 'The first codes'],
  [32, 4.1, 2.5, 275, -17, 59.5],
  [34, 3.8, 2.35, 318, -14, 59.5],
  [36, 3.3, 1.75, 353, -15, 59.5, 'Dravex waste pipe'],
  [45.6, 1.75, 2.1, 335, -19, 59.5],
  [48, 1.55, 2.1, 320, -11, 59.5, "The corner"],
  [50.3, 1.45, 2.5, 2, -14, 59.5],
  [52.7, 1.7, 2.45, 1, -18, 59.5],
  [55, 1.65, 2.5, 2, -25, 59.5],
  [57.3, 1.75, 1.95, 318, -16, 59.5],
  [59.7, 1.6, 1.65, 262, -17, 59.5],
  [62, 1.6, 1.62, 259, -19, 59.5, 'The long aisle starts'],
  [70, 1.75, 1.55, 266, -27, 59.5, 'Code 4120500'],
  [72.4, 1.75, 1.6, 275, -36, 59.5],
  [74.8, 1.4, 1.75, 250, -32, 59.5],
  [77.2, 1.35, 2.3, 262, -28, 59.5],
  [82, 1.2, 2.3, 262, -42, 59.5],
  [86.8, 1.25, 1.4, 72, -12, 59.5],
  [89.2, 1.2, 1.7, 86, -14, 59.5],
  [94, 1.2, 1.75, 89, -13, 59.5, 'Behind the green baskets'],
  [96, 1.2, 1.9, 88, 4, 59.5],
  [98, 1.25, 2.0, 88, -18, 59.5],
  [102, 1.3, 2.3, 83, -30, 59.5, 'Blue fittings'],
  [122, 1.35, 5.4, 91, -27, 95, 'Fittings in bags'],
  [126, 1.42, 6.1, 183, -3, 95, 'The long aisle'],
  [128, 1.45, 7, 196, -5, 95],
  [134, 1.35, 9.2, 180, -6, 95, 'The long aisle, halfway'],
  [138, 1.5, 12.9, 203, -6, 95, 'The end of the aisle'],
  [142, 3.1, 14.7, 111, -8, 95, 'Orange bends and boxes'],
  [146, 5.7, 14.3, 46, 0, 95, 'The coils in the middle of the hall'],
  [148.3, 6.2, 14.5, 165, -5, 95],
  [150.7, 4.6, 15.0, 104, -2, 95],
  [153, 7.5, 15.05, 107, -2, 95, 'Along the south wall'],
  [155, 9.9, 15.05, 117, -3, 95, 'Steel flues'],
  [156.8, 11.4, 15.0, 107, -4, 95],
  [158.7, 13.4, 15.1, 106, -4, 95],
  [160.5, 15.8, 15.2, 67, -6, 95, 'The Nordal Titan shelves'],
  [163, 17.0, 15.25, 55, -5, 95],
  [165.5, 18.2, 15.3, 40, -10, 95],
  [168, 18.4, 15.1, 107, -4, 95, 'The large Dravex boxes'],
  [170, 19.2, 15.0, 150, -5, 95],
  [172, 19.9, 14.9, 151, -5, 95, 'Elbows labelled by hand'],
  [174, 19.95, 14.87, 145, -5, 95],
  [178, 22.8, 15.1, 60, -6, 95],
  [180, 24.3, 14.75, 158, -5, 95, 'Fire extinguisher and radiators'],
  [182.3, 25.2, 15.1, 70, -4, 95],
  [184.6, 26.6, 15.0, 139, -4, 95, 'The chairs'],
  [187, 27.3, 15.1, 80, -4, 95],
  [191.8, 28.1, 15.3, 5, -4, 95],
  [194.2, 28.05, 13.0, 6, -3, 95, 'Three openings in line'],
  [196.1, 28.2, 12.5, 272, 0, 95],
  [198, 28.4, 12.5, 85, 9, 95, 'The middle aisle'],
  [200.1, 28.2, 10.1, 345, -3, 95],
  [201, 28.3, 10.05, 84, 0, 95],
  [202.1, 28.3, 10.0, 292, -3, 95],
  [204.1, 28.0, 9.6, 350, 0, 95],
  [206.2, 28.0, 7.2, 280, -1, 95, 'The pallets to the north'],
  [210, 27.9, 6.8, 48, 5, 95, 'The tall cartons'],
  [214, 30.4, 7.0, 44, 2, 95, 'The teal pipe'],
  [216.3, 32.5, 7.0, 90, -2, 95],
  [218.6, 34.7, 6.75, 83, -3, 95, 'The shop door'],
  [221.1, 36.6, 6.3, 95, 3, 95],
  [223.5, 37.6, 5.2, 70, -3, 95],
  [226, 39.3, 4.3, 62, 3, 95, 'The loading doors'],
  [230, 37.6, 6.2, 262, 1, 95],
  [232, 36.9, 6.4, 281, 4, 95, 'Heading back'],
  [234, 34.5, 6.9, 268, 2, 95],
  [236, 32.2, 7.1, 271, 2, 95, 'Among the pallets again'],
  [238, 27.9, 7.2, 258, -3, 95],
  [240, 28.1, 9.7, 173, -10, 95, 'The openings, from the other side'],
  [242, 28.4, 10.0, 88, -1, 95],
  [244, 28.4, 12.5, 90, -1, 95],
  [246, 28.6, 15.2, 95, -2, 95, 'End of the walk'],
];

/* Goods on the floor. k: sc = boxes (skin, size [w,h,d], how many [x,y,z]), ro = coils (colour, radius, height, count),
   al = other (shape drawn separately). b: pallet (1 wood, 2 blue). v: wrapped in film.
   f: where the name comes from (scr = read from the box, tip = type recognised, ign = contents unknown) */
const sc = (x, z, n, f, p, d, q, o) => ({ x, z, n, f, k: 'sc', p, d, q, b: 1, r: 0, ...o });
const ro = (x, z, n, col, r, h, q, o) => ({ x, z, n, f: 'tip', k: 'ro', col, r0: r, h, q: [1, q, 1], b: 1, r: 0, ...o });
export const ZONE = { P: 'in front of the door', R: 'coil area', S: 'in the middle of the hall', T: 'long wall aisle', U: 'pallets to the north', W: 'loading area' };
export const TERRA = Object.entries({
  P: [
    sc(12.4, 8.75, 'Air conditioner, outdoor unit 9', 'tip', 'clima', [.9, .6, .4], [1, 3, 2]),
    sc(11.12, 8.8, 'Air conditioner, outdoor unit 12', 'tip', 'clima', [.9, .6, .4], [1, 2, 2]),
    { x: 9.86, z: 8.75, n: 'Long cartons and zinc sheets', f: 'tip', k: 'al', a: 'lamiere', b: 1, r: 0 },
    sc(13.9, 8.9, 'White boxes in film', 'ign', 'bianca', [.4, .34, .39], [3, 3, 2], { v: 1 }),
    { x: 13.78, z: 5.1, n: 'Packed radiators', f: 'tip', k: 'al', a: 'radiatori', b: 0, r: 0, wx: .6, wz: 2.1 },
    { x: 12.9, z: 6.42, n: 'Radiators in film', f: 'tip', k: 'al', a: 'pellicola', b: 0, r: 0, wx: 1.0, wz: .4 },
    { x: 9.62, z: 5.35, n: 'Long Radiva carton', f: 'scr', k: 'al', a: 'radiva', b: 0, r: 0, wx: .5, wz: 1 },
    { x: 8.95, z: 7.75, n: 'Long cartons, upright', f: 'ign', k: 'al', a: 'lunghi', b: 0, r: 0, wx: 1.2, wz: .5 },
  ],
  R: [
    ro(7.0, 4.95, 'Blue corrugated pipe 63', 'blu', .52, .24, 7), ro(6.0, 5.2, 'Blue corrugated pipe 50', 'blu', .5, .24, 3),
    { x: 7.35, z: 3.85, n: 'White insulation boards', f: 'tip', k: 'al', a: 'lastre', b: 0, r: 0, wx: 1.1, wz: .5 },
    ro(4.95, 3.75, 'Red corrugated pipe 50', 'rosso', .48, .22, 6), ro(6.05, 3.9, 'Green corrugated pipe 32', 'verde', .4, .2, 3, { su: ['azzurro', 2] }),
    ro(4.95, 5.0, 'White multilayer pipe', 'bianco', .42, .2, 5, { v: 1 }), ro(5.3, 6.2, 'Large white flexible pipe', 'bianco', .45, .26, 2, { b: 0 }),
    ro(7.15, 8.15, 'Light blue corrugated pipe, wrapped', 'azzurro', .45, .22, 5, { v: 2 }), ro(6.0, 8.3, 'Blue corrugated pipe 40, wrapped', 'blu', .45, .22, 5, { v: 2 }), ro(4.95, 8.95, 'Blue corrugated pipe 32', 'blu', .5, .22, 3),
  ],
  S: [
    sc(9.75, 10.5, 'Air conditioner, indoor unit 9', 'tip', 'clima', [.85, .3, .36], [1, 5, 2]), sc(11.1, 10.5, 'Air conditioner, indoor unit 12', 'tip', 'clima', [.9, .32, .38], [1, 4, 2]),
    sc(12.45, 10.5, 'Large brown cartons', 'ign', 'cartone', [.58, .5, .39], [2, 3, 2]), sc(13.8, 10.5, 'White boxes with green tape', 'ign', 'biancaV', [.38, .3, .38], [3, 4, 2]), sc(15.15, 10.5, 'White boxes with red tape', 'ign', 'biancaR', [.38, .3, .38], [3, 3, 2]),
    sc(15.25, 8.95, 'Sealed cartons', 'ign', 'cartoneE', [.55, .42, .38], [2, 3, 2]),
    ro(4.9, 10.5, 'Grey insulated pipe', 'grigio', .46, .24, 4, { v: 1 }), ro(6.1, 10.5, 'Light blue corrugated pipe 25', 'azzurro', .44, .2, 5), sc(7.4, 10.5, 'Tall cartons', 'ign', 'cartone', [.55, .9, .7], [1, 2, 1]),
    ro(6.35, 12.05, 'Black pipe with orange label', 'nero', .46, .165, 10, { et: 1 }), ro(7.35, 12.95, 'Yellow gas pipe', 'giallo', .37, .17, 3, { sg: 1 }), ro(5.15, 12.9, 'Thin yellow gas pipe', 'giallo', .4, .14, 2),
    sc(8.45, 12.1, 'Tall brown cartons', 'ign', 'cartoneE', [.5, .75, .6], [2, 2, 1]),
    ro(9.6, 13.55, 'White and grey insulated pipe', 'bianco', .56, .2, 8), ro(8.45, 13.6, 'Green garden hose', 'verdeS', .4, .15, 2, { b: 0 }),
    ro(10.0, 12.1, 'Green pipe in film', 'verdeS', .42, .15, 4, { v: 1 }), ro(11.2, 12.1, 'Green pipe 25', 'verdeS', .42, .15, 5),
    sc(11.95, 13.45, 'Cartons with burgundy band', 'ign', 'bordeaux', [.55, .62, .4], [2, 2, 2]), sc(13.35, 13.45, 'Calden, boiler', 'scr', 'calden', [.5, .8, .42], [2, 2, 1]), sc(14.75, 13.4, 'Large white boxes', 'ign', 'bianca', [.58, .5, .39], [2, 3, 2]),
    sc(12.6, 12.0, 'Mixed small cartons', 'ign', 'cartone', [.38, .3, .38], [3, 3, 2]), sc(14.0, 12.0, 'Blue and white boxes', 'ign', 'biancaB', [.38, .3, .38], [3, 3, 2]), sc(15.4, 12.0, 'Cartons with label', 'ign', 'cartoneE', [.58, .4, .39], [2, 3, 2]),
  ],
  T: [
    sc(16.95, 14.1, 'Hotaru, gas water heater', 'scr', 'hotaru', [.62, .34, .5], [1, 5, 1]), sc(16.5, 15.95, 'Hotaru, cartons by the pillar', 'scr', 'hotaru', [.45, .62, .4], [2, 1, 1], { b: 0 }),
    sc(20.9, 14.85, 'Large carton on pallet', 'ign', 'cartoneE', [.72, .85, .62], [1, 1, 1]),
    { x: 24.05, z: 15.85, n: 'Radiators lying in film', f: 'tip', k: 'al', a: 'sdraiati', b: 0, r: 0, wx: 1.4, wz: .7 },
    { x: 11.9, z: 15.72, n: 'Open cartons by the steel flues', f: 'ign', k: 'al', a: 'aperti', b: 1, r: 0 },
    { x: 30.4, z: 15.85, n: 'Display with wall-hung toilet', f: 'tip', k: 'al', a: 'espositore', b: 0, r: 0, wx: .6, wz: .6 },
  ],
  U: [
    sc(16.3, 5.2, 'Air conditioner, outdoor unit 18', 'tip', 'clima', [.95, .68, .4], [1, 2, 2]), sc(17.7, 5.2, 'White boxes with writing', 'ign', 'bianca', [.55, .42, .39], [2, 3, 2]), sc(19.1, 5.2, 'Airen, outdoor unit', 'scr', 'airen', [.9, .62, .4], [1, 3, 2]), sc(20.5, 5.2, 'Brown cartons', 'ign', 'cartone', [.58, .45, .39], [2, 3, 2]), sc(21.9, 5.2, 'Climora, outdoor unit', 'scr', 'climora', [.95, .66, .4], [1, 2, 2]),
    sc(23.2, 6.0, 'Tall carton on blue pallet', 'ign', 'cartone', [.58, 1.5, .55], [1, 1, 1], { b: 2 }), sc(24.5, 5.6, 'Airen in film', 'scr', 'airen', [.55, 1.1, .55], [1, 1, 1], { v: 1 }), sc(25.74, 5.3, 'Airen, heat pump water heater', 'scr', 'airenA', [.62, 1.45, .62], [1, 1, 1]), sc(26.95, 4.6, 'Airen, red cartons', 'scr', 'airenR', [.6, 1.2, .55], [1, 1, 1]),
    { x: 27.0, z: 5.75, n: 'White tank in film', f: 'tip', k: 'al', a: 'serbatoio', b: 1, r: 0 },
    sc(29.2, 5.45, 'Climora, large carton', 'scr', 'climora', [1.05, .55, .85], [1, 1, 1]), sc(29.35, 3.95, 'Tall cartons with red lines', 'ign', 'righeR', [.56, .82, .56], [2, 3, 1]), sc(30.45, 4.35, 'Tall brown carton', 'ign', 'cartoneE', [.6, 1.25, .6], [1, 1, 1], { b: 0 }),
    { x: 31.35, z: 5.6, n: 'Reel of teal pipe', f: 'tip', k: 'al', a: 'bobina', b: 0, r: 0, wx: 1.1, wz: 1.1 },
    ro(31.7, 4.05, 'White pipe, wrapped', 'bianco', .48, .22, 7, { v: 2, su: ['petrolio', 3] }), ro(32.75, 3.9, 'Teal pipe 25', 'petrolio', .4, .18, 8, { v: 1 }),
    sc(33.4, 5.35, 'Air conditioner, indoor unit 18', 'tip', 'clima', [.95, .34, .4], [1, 4, 2]), sc(34.0, 3.9, 'Air conditioner, white and green pallet', 'tip', 'biancaV', [.55, .36, .39], [2, 5, 2]), sc(34.65, 5.1, 'Brown carton, tall', 'ign', 'cartone', [.5, 1.05, .5], [1, 1, 1], { b: 0 }), sc(35.4, 3.9, 'White boxes', 'ign', 'bianca', [.55, .45, .39], [2, 4, 2]), sc(36.15, 5.35, 'Strapped carton', 'ign', 'reggette', [.68, .98, .55], [1, 1, 1], { b: 0 }), sc(36.8, 3.9, 'Cartons with label', 'ign', 'cartoneE', [.58, .5, .39], [2, 3, 2]),
    sc(16.4, 3.2, 'White boxes with red band', 'ign', 'biancaR', [.55, .42, .39], [2, 3, 2]), sc(17.8, 3.2, 'Large cartons', 'ign', 'cartone', [.58, .6, .39], [2, 2, 2]), sc(19.2, 3.2, 'Airen, indoor unit', 'scr', 'airen', [.85, .32, .38], [1, 5, 2]), sc(20.6, 3.2, 'Hotaru, pallet', 'scr', 'hotaru', [.55, .4, .39], [2, 3, 2]), sc(22.0, 3.2, 'Blue boxes', 'ign', 'biancaB', [.55, .4, .39], [2, 3, 2]), sc(23.4, 3.2, 'Tall cartons with red writing', 'ign', 'righeR', [.56, .9, .56], [2, 2, 1]), sc(24.8, 3.2, 'Air conditioner, outdoor unit 24', 'tip', 'clima', [.95, .72, .4], [1, 2, 2]), sc(26.2, 3.1, 'Climora, indoor unit', 'scr', 'climora', [.9, .34, .4], [1, 4, 2]), sc(27.6, 3.4, 'Low brown cartons', 'ign', 'cartone', [.58, .4, .39], [2, 2, 2]),
    sc(16.4, 1.25, 'Cartons at the far end', 'ign', 'cartoneE', [.58, .5, .39], [2, 3, 2]), { x: 17.9, z: 1.2, n: 'Grey tanks', f: 'tip', k: 'al', a: 'serbatoi', b: 0, r: 0, wx: 1.5, wz: .8 }, sc(19.4, 1.25, 'White boxes at the far end', 'ign', 'bianca', [.38, .34, .38], [3, 4, 2]), { x: 20.9, z: 1.05, n: 'Insulation panels', f: 'tip', k: 'al', a: 'lastre', b: 0, r: 0, wx: 1.1, wz: .5 }, sc(22.3, 1.25, 'Stacked cartons', 'ign', 'cartone', [.55, .45, .39], [2, 4, 2]), sc(25.0, 1.25, 'Airen, pallet at the far end', 'scr', 'airen', [.9, .62, .4], [1, 3, 2]),
    ro(26.5, 1.2, 'Grey pipe, wrapped', 'grigio', .46, .22, 6, { v: 1 }), { x: 28.6, z: .62, n: 'Shelf with metal sheets', f: 'tip', k: 'al', a: 'scaffalelam', b: 0, r: 0, wx: 2, wz: .8 },
    ro(30.6, 1.3, 'Teal pipe 32', 'petrolio', .5, .2, 9), ro(31.8, 1.3, 'Teal pipe 40', 'petrolio', .5, .2, 8), ro(33.0, 1.3, 'Large white pipe', 'bianco', .5, .22, 7, { v: 2 }), sc(34.4, 1.25, 'Brown cartons at the far end', 'ign', 'cartone', [.55, .5, .39], [2, 4, 2]), sc(35.8, 1.25, 'Cartons against the wall', 'ign', 'cartoneE', [.55, .6, .39], [2, 3, 2]), sc(37.2, 1.25, 'White boxes against the wall', 'ign', 'bianca', [.55, .5, .39], [2, 4, 2]),
  ],
  W: [
    sc(38.9, 1.2, 'White and blue boxes', 'ign', 'biancaB', [.38, .36, .38], [3, 5, 2]), sc(40.3, 1.2, 'White boxes with red writing', 'ign', 'biancaR', [.38, .36, .38], [3, 4, 2], { sopra: 1 }),
    ro(41.5, .95, 'Red corrugated pipe 40', 'rosso', .44, .2, 5), ro(42.55, .95, 'Green corrugated pipe 50', 'verde', .5, .22, 6, { b: 0 }), ro(42.3, 2.1, 'Green corrugated pipe 40', 'verde', .48, .2, 3, { b: 0 }), ro(43.65, 1.0, 'Green corrugated pipe 63', 'verde', .5, .24, 5, { b: 0 }), ro(44.8, 1.1, 'Black pipe in coils', 'nero', .5, .2, 7),
    ro(41.1, 2.2, 'Purple pipe', 'porpora', .4, .18, 3), sc(40.4, 4.95, 'Tall carton near the shop', 'ign', 'cartoneE', [.62, 1.7, .6], [1, 1, 1]), sc(41.7, 4.9, 'Airen, pallet near the shop', 'scr', 'airen', [.9, .55, .4], [1, 3, 2]), sc(43.1, 4.9, 'Air conditioner, pallet near the shop', 'tip', 'clima', [.9, .5, .4], [1, 3, 2]),
    { x: 44.6, z: 5.6, n: 'Copper bars and straight pipes', f: 'tip', k: 'al', a: 'barre', b: 0, r: 0, wx: 1.6, wz: .6 },
  ],
}).flatMap(([l, v]) => v.map((o, k) => ({ ...o, l, id: l + (k + 1) })));
