/* Lapan haiwan 3D dibina terus dengan kod. Hadapan haiwan ialah +Z, tapak kaki pada y = 0. */
import * as T from '../vendor/three.module.min.js';

const W = c => new T.Color(c);
// Kulit licin melalui senarai gelang [z, y, lebar, tinggi]
function kulit(titik, warna, { seg = 20, langkah = 6, x = 0 } = {}) {
  const lengkung = new T.CatmullRomCurve3(titik.map(p => new T.Vector3(0, p[1], p[0])), false, 'centripetal');
  const n = (titik.length - 1) * langkah, pos = [], idx = [];
  const jejari = (t, k) => { const f = t * (titik.length - 1), i = Math.min(Math.floor(f), titik.length - 2), u = f - i, s = u * u * (3 - 2 * u), a = titik[i], b = titik[i + 1]; return (a[k] ?? a[2]) * (1 - s) + (b[k] ?? b[2]) * s; };
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = lengkung.getPoint(t), g = lengkung.getTangent(t);
    for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2, rx = jejari(t, 2) * Math.cos(a), ry = jejari(t, 3) * Math.sin(a); pos.push(x + rx, p.y + g.z * ry, p.z - g.y * ry); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
  const h0 = pos.length / 3; pos.push(x, titik[0][1], titik[0][0], x, titik.at(-1)[1], titik.at(-1)[0]);
  for (let j = 0; j < seg; j++) { const k = (j + 1) % seg; idx.push(h0, k, j, h0 + 1, n * seg + j, n * seg + k); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals();
  return cat(o, warna);
}
function cat(o, warna) {
  const p = o.attributes.position, m = o.attributes.normal, c = new Float32Array(p.count * 3), tetap = typeof warna !== 'function' && W(warna);
  for (let i = 0; i < p.count; i++) (tetap || warna(p.getX(i), p.getY(i), p.getZ(i), m.getY(i))).toArray(c, i * 3);
  o.setAttribute('color', new T.BufferAttribute(c, 3)); return o;
}
const BAHAN = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: T.DoubleSide });
const MATA = new T.MeshStandardMaterial({ color: 0x15100c, roughness: .15 }), PUTIH = new T.MeshBasicMaterial({ color: 0xffffff });
const jala = (g, ...a) => { const m = new T.Mesh(g, BAHAN); m.castShadow = true; if (a.length) m.position.set(...a); return m; };
const bola = (r, c, s = [1, 1, 1], p = [0, 0, 0], q = [0, 0, 0]) => { const m = jala(cat(new T.SphereGeometry(r, 18, 14), c), ...p); m.scale.set(...s); m.rotation.set(...q); return m; };
const perut = (atas, bawah, y0, y1) => { const a = W(atas), b = W(bawah); return (x, y) => a.clone().lerp(b, 1 - T.MathUtils.smoothstep(y, y0, y1)); };

const HAIWAN = {
  '🐎': {
    kulit: perut('#a4561f', '#8a4517', .95, 1.2), badan: [[-.86, 1.27, .04], [-.76, 1.25, .22], [-.5, 1.22, .3, .33], [-.05, 1.17, .28, .3], [.4, 1.18, .3, .34], [.66, 1.22, .22, .28], [.8, 1.25, .06]],
    leher: [[.42, 1.2, .2, .3], [.64, 1.48, .14, .24], [.82, 1.76, .11, .18], [.92, 1.95, .1, .13]], kepala: [[.78, 2.0, .05], [.9, 1.99, .125, .15], [1.1, 1.86, .105, .13], [1.3, 1.68, .08, .09], [1.4, 1.59, .075, .075], [1.45, 1.55, .03]],
    kaki: { y: 1.12, depan: .5, belakang: -.56, x: .17, r: [.13, .062, .05], tapak: '#2b2019', warna: '#8a4517' }, mata: [.108, 1.93, 1.02, .032], telinga: [.07, 2.13, .86, .05, .13],
    tambah(b, k) { const g = '#2b1a10'; for (let i = 0; i < 9; i++) { const t = i / 8; k.add(bola(.1, g, [.35, 1, .9], [0, 1.5 + t * .6, .48 + t * .37], [-.6, 0, 0])); } k.add(jala(kulit([[1.0, 2.04, .02], [1.12, 1.96, .035, .02], [1.26, 1.83, .02]], '#fff'))); },
    ekor: [[0, 0, .04], [-.14, .02, .07], [-.3, -.22, .09], [-.36, -.55, .07], [-.36, -.75, .01]], ekorDi: [1.32, -.8], warnaEkor: '#2b1a10'
  },
  '🐪': {
    kulit: perut('#d9a25c', '#c48a45', 1.2, 1.5), badan: [[-.82, 1.5, .04], [-.7, 1.48, .22], [-.4, 1.48, .3, .32], [0, 1.5, .31, .34], [.4, 1.46, .3, .34], [.66, 1.46, .2, .26], [.8, 1.47, .05]],
    leher: [[.5, 1.42, .16, .22], [.82, 1.28, .12, .17], [1.06, 1.46, .1, .14], [1.14, 1.8, .095, .12], [1.12, 2.12, .09, .1]], kepala: [[.98, 2.2, .04], [1.1, 2.21, .115, .125], [1.28, 2.15, .1, .1], [1.44, 2.08, .09, .085], [1.52, 2.05, .035]],
    kaki: { y: 1.38, depan: .48, belakang: -.52, x: .17, r: [.12, .06, .055], tapak: '#8f6431', warna: '#c48a45' }, mata: [.1, 2.24, 1.18, .032], telinga: [.09, 2.33, 1.02, .04, .07],
    tambah(b) { b.add(jala(kulit([[-.42, 1.7, .04], [-.24, 1.86, .19, .16], [-.02, 2.02, .2, .2], [.2, 1.86, .19, .16], [.36, 1.7, .04]], '#c48a45'))); b.add(jala(kulit([[-.42, 1.72, .2, .03], [-.02, 2.0, .24, .2], [.36, 1.72, .2, .03]].map(p => [p[0] * .55, p[1] + .06, p[2], p[3]]), (x, y, z) => W(Math.abs(z * 12 % 2) < .8 ? '#ffc92e' : '#d3263b')))); },
    ekor: [[0, 0, .03], [-.08, -.12, .025], [-.1, -.4, .025], [-.1, -.5, .05], [-.1, -.6, .01]], ekorDi: [1.56, -.8], warnaEkor: '#a87436'
  },
  '🦌': {
    kulit: (x, y, z) => { const t = Math.sin(z * 23 + x * 9) * Math.sin(y * 27 + x * 11); return y > 1.12 && t > .72 && z < .5 ? W('#fff0d8') : W('#b3682f').lerp(W('#f0dcc0'), 1 - T.MathUtils.smoothstep(y, .82, 1.0)); }, padat: 12,
    badan: [[-.72, 1.14, .04], [-.62, 1.12, .19], [-.38, 1.09, .24, .27], [0, 1.05, .22, .24], [.34, 1.08, .23, .27], [.56, 1.13, .16, .22], [.68, 1.16, .05]],
    leher: [[.38, 1.1, .14, .22], [.56, 1.38, .09, .15], [.68, 1.66, .08, .1]], kepala: [[.58, 1.74, .04], [.68, 1.75, .11, .12], [.86, 1.68, .085, .09], [1.0, 1.59, .055, .055], [1.05, 1.56, .03]], hidung: [0, 1.58, 1.05, .035],
    kaki: { y: 1.02, depan: .4, belakang: -.46, x: .13, r: [.095, .042, .034], tapak: '#33241a', warna: '#a55d28' }, mata: [.095, 1.72, .78, .032], telinga: [.13, 1.85, .64, .055, .13, .9],
    tambah(b, k) { for (const s of [-1, 1]) for (const [a, z, y] of [[[[0, 0, .026], [-.08, .2, .024], [-.04, .42, .02], [.1, .6, .008]], .66, 1.84], [[[0, 0, .02], [.12, .1, .016], [.18, .22, .006]], .63, 1.98], [[[0, 0, .018], [-.1, .1, .014], [-.12, .22, .006]], .6, 2.12]]) { const m = jala(kulit(a, '#e5cfa5', { seg: 8 }), s * (.06 + (y - 1.84) * .4), y, z); m.rotation.z = -s * .42; k.add(m); } },
    ekor: [[0, 0, .05], [-.07, .05, .06], [-.13, .02, .01]], ekorDi: [1.22, -.68], warnaEkor: '#fff0d8'
  },
  '🐆': {
    kulit: (() => { const t = [], r = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; for (let i = 0; i < 430; i++) t.push([(r(i) - .5) * .7, .5 + r(i + 200) * .9, -.8 + r(i + 400) * 2.1]); return (x, y, z) => { let d = 9; for (const p of t) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2); d = Math.sqrt(d); return d < .043 ? W('#2a1a0e') : W('#f0ae3c').lerp(W('#fff1d2'), 1 - T.MathUtils.smoothstep(y, .62, .76)); }; })(), padat: 16,
    badan: [[-.8, .9, .04], [-.7, .89, .17], [-.45, .86, .22, .24], [0, .83, .2, .21], [.4, .85, .22, .25], [.62, .9, .17, .2], [.74, .93, .05]],
    leher: [[.45, .9, .16, .19], [.66, 1.02, .14, .16], [.82, 1.12, .13, .14]], kepala: [[.72, 1.18, .05], [.84, 1.19, .16, .16], [.98, 1.16, .15, .145], [1.1, 1.1, .09, .08], [1.17, 1.08, .035]], hidung: [0, 1.12, 1.16, .036],
    kaki: { y: .82, depan: .46, belakang: -.52, x: .13, r: [.1, .055, .05], tapak: '#f7dca8', warna: '#e5a033' }, mata: [.1, 1.2, 1.05, .03], bulat: [.115, 1.33, .84, .055],
    ekor: [[0, 0, .045], [-.25, -.05, .04], [-.5, .02, .04], [-.7, .22, .04], [-.76, .34, .03]], ekorDi: [.95, -.75], warnaEkor: '#e5a033'
  },
  '🐅': {
    kulit: (x, y, z) => { const g = Math.sin(z * 25 + Math.sin(y * 11 + Math.abs(x) * 8) * 1.5); return g > .55 && y > .72 ? W('#22150d') : W('#ee7d1c').lerp(W('#fff4e2'), 1 - T.MathUtils.smoothstep(y, .66, .8)); }, padat: 18,
    badan: [[-.86, .95, .04], [-.74, .94, .2], [-.45, .92, .26, .27], [0, .89, .24, .25], [.42, .91, .27, .29], [.66, .97, .2, .23], [.78, 1.0, .05]],
    leher: [[.48, .97, .19, .22], [.7, 1.08, .17, .19], [.86, 1.17, .16, .17]], kepala: [[.74, 1.24, .05], [.88, 1.25, .2, .19], [1.04, 1.21, .18, .165], [1.17, 1.14, .115, .1], [1.25, 1.11, .04]], hidung: [0, 1.17, 1.235, .042],
    kaki: { y: .88, depan: .48, belakang: -.55, x: .155, r: [.13, .072, .066], tapak: '#fff0d8', warna: '#ea7a1c' }, mata: [.12, 1.26, 1.12, .032], bulat: [.15, 1.42, .88, .065],
    ekor: [[0, 0, .05], [-.25, -.08, .045], [-.5, 0, .045], [-.68, .22, .045], [-.72, .36, .03]], ekorDi: [1.0, -.8], warnaEkor: (x, y, z) => W(Math.sin(z * 28 + y * 12) > .4 ? '#22150d' : '#ee7d1c')
  },
  '🐘': {
    kulit: perut('#8d99a8', '#7a8694', .9, 1.2), badan: [[-.86, 1.3, .06], [-.74, 1.32, .34], [-.4, 1.34, .47, .47], [.05, 1.33, .49, .48], [.42, 1.36, .43, .44], [.64, 1.4, .28, .32], [.76, 1.42, .06]],
    leher: [[.4, 1.42, .3, .34], [.68, 1.52, .27, .3]], kepala: [[.5, 1.62, .08], [.66, 1.64, .28, .31], [.9, 1.58, .27, .3], [1.06, 1.42, .17, .18], [1.18, 1.16, .115, .115], [1.24, .85, .09, .09], [1.27, .56, .072, .072], [1.38, .4, .062, .062], [1.48, .43, .03]],
    kaki: { y: 1.12, depan: .42, belakang: -.5, x: .26, r: [.19, .15, .15], tapak: '#e8dcc3', warna: '#7a8694' }, mata: [.235, 1.64, 1.0, .034],
    tambah(b, k) { for (const s of [-1, 1]) { const t = bola(.36, (x, y, z) => W('#8d99a8').lerp(W('#e6a9a6'), T.MathUtils.smoothstep(.2 - Math.hypot(y, x), 0, .12)), [.95, 1.15, .13], [s * .5, 1.56, .66], [0, s * .5, s * .1]); t.name = 'cuping'; k.add(t); k.add(jala(kulit([[0, 0, .05], [.2, -.1, .042], [.4, -.03, .012]], '#fff6e0', { seg: 10 }), s * .17, 1.3, 1.04)); } },
    ekor: [[0, 0, .03], [-.08, -.2, .022], [-.09, -.5, .022], [-.09, -.58, .045], [-.09, -.68, .01]], ekorDi: [1.42, -.82], warnaEkor: '#68737f'
  },
  '🐇': {
    kulit: perut('#f4efe8', '#ffffff', .4, .7), badan: [[-.56, .62, .05], [-.46, .62, .24], [-.2, .62, .31, .33], [.12, .58, .25, .27], [.36, .6, .18, .2], [.46, .62, .05]],
    leher: [[.28, .64, .16, .18], [.46, .78, .14, .15]], kepala: [[.32, .9, .05], [.44, .92, .18, .185], [.6, .88, .17, .165], [.72, .82, .1, .09], [.78, .8, .03]], hidung: [0, .84, .775, .028, '#ea7f97'],
    kaki: { y: .55, depan: .26, belakang: -.3, x: .15, r: [.11, .055, .06], tapak: '#fff', warna: '#f1ebe2' }, mata: [.145, .93, .62, .036],
    tambah(b, k) { for (const s of [-1, 1]) { const t = new T.Group(); t.position.set(s * .08, 1.06, .42); t.rotation.set(-.42, 0, -s * .16); t.add(bola(.3, '#f4efe8', [.24, 1, .13], [0, .27, 0]), bola(.24, '#f2a7b5', [.2, 1, .1], [0, .27, .022])); k.add(t); } b.add(bola(.13, '#fff', [1, 1, 1], [0, .7, -.6])); }
  },
  '🦅': {
    terbang: true, kulit: (x, y, z) => W(z < -.42 ? '#fff' : '#5b3518').lerp(W('#7a4a22'), z > -.42 ? .5 + .5 * Math.sin(z * 40 + y * 30) * .4 : 0), padat: 10,
    badan: [[-.6, 1.3, .03, .015], [-.52, 1.3, .2, .025], [-.34, 1.3, .12, .07], [-.1, 1.3, .2, .19], [.15, 1.32, .21, .2], [.34, 1.38, .13, .14], [.42, 1.4, .05]],
    leher: [[.24, 1.36, .14, .15], [.44, 1.47, .12, .13]], warnaLeher: '#fff', warnaKepala: '#fff', kepala: [[.34, 1.54, .05], [.44, 1.55, .135, .135], [.58, 1.53, .11, .11], [.66, 1.5, .04]], mata: [.1, 1.57, .56, .028],
    tambah(b, k) { k.add(jala(kulit([[.58, 1.52, .06, .06], [.72, 1.51, .05, .05], [.8, 1.45, .026], [.8, 1.38, .006]], '#ffb81f', { seg: 10 }))); for (const s of [-1, 1]) b.add(jala(kulit([[-.1, 1.12, .035], [-.3, 1.08, .03], [-.42, 1.06, .045], [-.5, 1.04, .01]], '#ffb81f', { seg: 8 }), s * .08, 0, 0)); }
  }
};
function sayap(s) {
  const g = new T.Group(), hujung = new T.Group(), p = ['#5b3518', '#6d4220'];
  g.add(bola(.4, p[0], [1, .1, .52], [s * .34, 0, .02])); hujung.position.x = s * .66; hujung.add(bola(.36, p[1], [1, .09, .5], [s * .26, 0, 0]));
  for (let i = 0; i < 6; i++) hujung.add(bola(.26, '#3a210f', [1, .05, .17], [s * (.36 + i * .045), 0, .15 - i * .1], [0, s * (.1 + i * .17), 0]));
  for (let i = 0; i < 5; i++) g.add(bola(.2, '#3a210f', [.3, .06, 1], [s * (.18 + i * .12), 0, -.2]));
  g.add(hujung); g.position.set(s * .12, 1.4, .06); g.userData.hujung = hujung; return g;
}

export const SENARAI = Object.keys(HAIWAN);
export function binaHaiwan(jenis) {
  const s = HAIWAN[jenis] || HAIWAN['🐎'], akar = new T.Group(), badan = new T.Group(), kepala = new T.Group(), kaki = [], o = { langkah: s.padat || 6, seg: s.padat ? 40 : 22 };
  akar.add(badan); badan.add(kepala, jala(kulit(s.badan, s.kulit, o)));
  kepala.add(jala(kulit(s.leher, s.warnaLeher || s.kulit, o)), jala(kulit(s.kepala, s.warnaKepala || s.kulit, o)));
  for (const x of [-1, 1]) {
    const [mx, my, mz, r] = s.mata, m = new T.Mesh(new T.SphereGeometry(r, 14, 10), MATA), k = new T.Mesh(new T.SphereGeometry(r * .34, 8, 6), PUTIH);
    m.position.set(x * mx, my, mz); k.position.set(x * (mx + r * .62), my + r * .45, mz + r * .5); kepala.add(m, k);
    const c = typeof s.kulit === 'function' ? s.kulit(0, 9, 0) : s.kulit;
    if (s.telinga) { const [tx, ty, tz, tr, tt, buka = .25] = s.telinga; kepala.add(bola(tr, () => c, [.75, tt / tr, .4], [x * tx, ty, tz], [0, 0, -x * buka])); }
    if (s.bulat) { const [tx, ty, tz, tr] = s.bulat; kepala.add(bola(tr, s.kaki.warna, [1, 1, .5], [x * tx, ty, tz]), bola(tr * .6, '#3a2416', [1, 1, .5], [x * tx, ty, tz + tr * .3])); }
  }
  if (s.hidung) { const [x, y, z, r, c = '#2a1712'] = s.hidung; kepala.add(bola(r, c, [1.1, .8, .8], [x, y, z])); }
  s.tambah?.(badan, kepala);
  const leher = s.leher[0]; // pangkal leher sebagai pusat pusingan kepala
  kepala.children.forEach(m => { m.position.y -= leher[1]; m.position.z -= leher[0]; }); kepala.position.set(0, leher[1], leher[0]);
  let ekor;
  if (s.ekor) { ekor = jala(kulit(s.ekor, s.warnaEkor, { seg: 12, langkah: 8 }), 0, ...s.ekorDi); badan.add(ekor); }
  if (s.kaki) for (const [z, x, fasa] of [[s.kaki.depan, 1, 0], [s.kaki.depan, -1, .9], [s.kaki.belakang, 1, 3.3], [s.kaki.belakang, -1, 4.1]]) {
    const { y, r, tapak, warna } = s.kaki, atas = new T.Group(), bawah = new T.Group(), h = y / 2;
    atas.position.set(x * s.kaki.x, y, z); bawah.position.y = -h;
    atas.add(jala(kulit([[0, .16, r[0] * .5], [0, .05, r[0], r[0] * 1.25], [0, -h * .5, (r[0] + r[1]) / 2, (r[0] + r[1]) / 1.8], [0, -h, r[1]]], warna, { seg: 12 })), bawah);
    bawah.add(jala(kulit([[0, .03, r[1] * .9], [0, -h * .5, r[2]], [0, -h * .82, r[2] * 1.02]], warna, { seg: 12 })), jala(kulit([[0, -h * .8, r[2] * 1.06], [.02, -h * .93, r[2] * 1.3], [.02, -h, r[2] * 1.3]], tapak, { seg: 12 })));
    badan.add(atas); kaki.push({ atas, bawah, fasa, depan: z > 0 });
  }
  const kepak = s.terbang ? [sayap(-1), sayap(1)] : null; if (kepak) badan.add(...kepak);
  const lompat = jenis === '🐇', berat = jenis === '🐘';
  // Fasa larian dalam radian, laju 0 (berdiri) hingga 1.6 (memecut)
  akar.gerak = (f, laju) => {
    const a = Math.min(laju, 1.3) * (berat ? .55 : .8);
    kaki.forEach(k => { const q = f + (lompat ? (k.depan ? 0 : 2.6) : k.fasa); k.atas.rotation.x = -Math.sin(q) * a; k.bawah.rotation.x = Math.max(0, Math.cos(q + .5)) * a * 1.5; });
    badan.position.y = Math.abs(Math.sin(f / (lompat ? 2 : 1) + .6)) * (lompat ? .42 : berat ? .05 : .13) * Math.min(1, laju) + (s.terbang ? .25 + Math.sin(f * .5) * .12 : 0);
    badan.rotation.x = Math.sin(f + 1) * .07 * laju; kepala.rotation.x = -Math.sin(f + .4) * .11 * laju;
    if (ekor) ekor.rotation.set(.3 * laju + Math.sin(f) * .16, Math.sin(f * .5) * .3, 0);
    if (kepak) kepak.forEach((k, i) => { const x = i ? 1 : -1, b = Math.sin(f * .8); k.rotation.z = x * b * .6; k.userData.hujung.rotation.z = x * Math.sin(f * .8 - .8) * .5; });
  };
  akar.gerak(0, 0);
  return akar;
}
