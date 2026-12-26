/* Stadium 3D: haiwan pemain berlari menuju gerbang jawapan; lawan berlari di lorong tepi */
import * as T from '../vendor/three.module.min.js';
import { binaHaiwan } from './haiwan3d.js';

const WARNA = ['#1f55dc', '#ffc92e', '#d92f78', '#6a3bd0'], UNIT = 24, BIL = 6, PANJANG = UNIT * BIL;
const { lerp, clamp, damp } = T.MathUtils;

function kanvas(w, h, lukis) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; lukis(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function papanTeks(teks, latar, tinta, fon, w = 512, h = 160) {
  return kanvas(w, h, g => {
    g.fillStyle = latar; g.beginPath(); g.roundRect(0, 0, w, h, h * .22); g.fill();
    g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = /[\u0590-\u08ff]/.test(teks) ? 'rtl' : 'ltr';
    let s = h * .68; do { g.font = `700 ${s}px ${fon}`; s -= 3; } while (g.measureText(teks).width > w * .9 && s > 16);
    g.fillText(teks, w / 2, h * .54);
  });
}
const rawak = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();

export function binaArena(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let mutu = Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(mutu);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), K = new T.PerspectiveCamera(50, 1, .1, 260);
  S.background = kanvas(4, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#2f8fe0'); l.addColorStop(.5, '#a9dcf7'); l.addColorStop(1, '#e4f5ee'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
  S.fog = new T.Fog('#cdebf3', 55, 135);
  S.add(new T.HemisphereLight(0xffffff, 0x7fa06a, 1.9));
  const suria = new T.DirectionalLight(0xfff0d0, 2.7); suria.position.set(-9, 16, 9); suria.target.position.set(0, 0, -5); suria.castShadow = true;
  suria.shadow.mapSize.set(1024, 1024); Object.assign(suria.shadow.camera, { left: -13, right: 13, top: 17, bottom: -13, near: 1, far: 50 }); suria.shadow.normalBias = .04; S.add(suria, suria.target);
  const bahan = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });

  /* Tanah */
  const tRumput = kanvas(8, 128, g => { g.fillStyle = '#4fae52'; g.fillRect(0, 0, 8, 128); g.fillStyle = '#45a049'; g.fillRect(0, 0, 8, 64); }); tRumput.wrapT = tRumput.wrapS = T.RepeatWrapping; tRumput.repeat.set(1, 20);
  const rumput = new T.Mesh(new T.PlaneGeometry(240, 240), bahan('#fff', { map: tRumput })); rumput.rotation.x = -Math.PI / 2; rumput.position.set(0, -.02, -80); rumput.receiveShadow = true; S.add(rumput);
  const tTanah = kanvas(256, 256, g => { g.fillStyle = '#d4633a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = rawak() > .5 ? '#c85a33' : '#dd7049'; g.fillRect(rawak() * 256, rawak() * 256, 2, 5); } }); tTanah.wrapT = T.RepeatWrapping; tTanah.repeat.set(1, 24);
  const trek = new T.Mesh(new T.PlaneGeometry(1, 240), bahan('#fff', { map: tTanah })); trek.rotation.x = -Math.PI / 2; trek.position.z = -80; trek.receiveShadow = true; S.add(trek);
  const putih = bahan('#fffdf4'); let garis = [];

  /* Tepi stadium: satu unit diulang supaya larian tidak berpenghujung */
  const unit = [], G = new T.Object3D();
  const warnaBaju = ['#ffc92e', '#1f55dc', '#d92f78', '#fffdf4', '#1c9a8f', '#d3263b', '#6a3bd0'], kulit = ['#c98d5e', '#e0ac7d', '#9c6239'];
  const geo = { badan: new T.CapsuleGeometry(.27, .4, 3, 8), kepala: new T.SphereGeometry(.2, 10, 8), tudung: new T.SphereGeometry(.25, 10, 8) };
  function tepi(sisi) {
    const g = new T.Group(), tambah = (geom, b, x, y, z, bayang) => { const m = new T.Mesh(geom, b); m.position.set(sisi * x, y, z); m.castShadow = !!bayang; m.receiveShadow = true; g.add(m); return m; };
    for (const y of [.55, 1.0]) tambah(new T.BoxGeometry(.08, .1, UNIT), putih, .5, y, 0);
    const tiang = new T.InstancedMesh(new T.BoxGeometry(.12, 1.1, .12), putih, 8); for (let i = 0; i < 8; i++) { G.position.set(sisi * .5, .55, i * 3 - UNIT / 2 + 1.5); G.rotation.set(0, 0, 0); G.scale.setScalar(1); G.updateMatrix(); tiang.setMatrixAt(i, G.matrix); } g.add(tiang);
    const batu = bahan('#dfe5da'), kerusi = bahan('#2c6e8f');
    for (let i = 0; i < 5; i++) { tambah(new T.BoxGeometry(1.3, .8 + i * .75, 17), batu, 5 + i * 1.3, .4 + i * .375, 0); tambah(new T.BoxGeometry(.5, .16, 17), kerusi, 5.2 + i * 1.3, .88 + i * .75, 0); }
    const bumbung = tambah(new T.BoxGeometry(7.6, .2, 18), bahan('#d3263b'), 8.6, 7.3, 0); bumbung.rotation.z = sisi * .14;
    for (const z of [-8, 8]) tambah(new T.CylinderGeometry(.13, .13, 7.4, 8), putih, 11.4, 3.7, z);
    const n = 85, b = new T.InstancedMesh(geo.badan, bahan('#fff'), n), k = new T.InstancedMesh(geo.kepala, bahan('#fff'), n), t = new T.InstancedMesh(geo.tudung, bahan('#fff'), n), d = [];
    for (let i = 0; i < n; i++) {
      const r = i % 5; d.push([sisi * (5.2 + r * 1.3), 1.3 + r * .75, Math.floor(i / 5) * .98 - 7.8 + rawak() * .3, rawak() * 6, rawak() > .45]);
      b.setColorAt(i, new T.Color(warnaBaju[Math.floor(rawak() * 7)])); k.setColorAt(i, new T.Color(kulit[Math.floor(rawak() * 3)])); t.setColorAt(i, new T.Color(warnaBaju[Math.floor(rawak() * 7)]));
    }
    g.add(b, k, t);
    const daun = bahan('#2f8b46'), batang = bahan('#7a5233');
    for (const z of [-10.4, 10.4]) { tambah(new T.CylinderGeometry(.18, .26, 2.4, 7), batang, 5.6, 1.2, z); tambah(new T.IcosahedronGeometry(1.5, 1), daun, 5.6, 3.3, z, true); tambah(new T.IcosahedronGeometry(1.0, 1), daun, 6.4, 4.3, z + .2); }
    tambah(new T.CylinderGeometry(.06, .06, 6, 6), putih, 2.4, 3, 0);
    const bendera = new T.Mesh(new T.PlaneGeometry(1.7, 1, 6, 1), bahan(warnaBaju[Math.floor(rawak() * 7)], { side: T.DoubleSide })); bendera.position.set(sisi * 2.4 + .87, 5.4, 0); g.add(bendera);
    return { g, orang: [b, k, t], d, bendera, sisi };
  }
  for (let i = 0; i < BIL; i++) { const u = { z: i * UNIT, tepi: [tepi(-1), tepi(1)] }; u.tepi.forEach(t => S.add(t.g)); unit.push(u); }
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(20 + rawak() * 14, 16, 10), bahan(i % 2 ? '#5dae78' : '#4f9f6c')); b.position.set(-120 + i * 30, -10, -118 - rawak() * 10); S.add(b); }
  const awan = []; for (let i = 0; i < 7; i++) { const g = new T.Group(); for (let j = 0; j < 4; j++) { const m = new T.Mesh(new T.IcosahedronGeometry(2 + rawak() * 2, 1), new T.MeshBasicMaterial({ color: '#fff', fog: false })); m.position.set(j * 2.7 - 4, rawak(), rawak() * 2); m.scale.y = .55; g.add(m); } g.position.set(-70 + i * 23, 25 + rawak() * 11, -100); S.add(g); awan.push(g); }

  /* Debu dan percikan */
  const nz = 90, zarah = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), new T.MeshBasicMaterial({ color: '#fff' }), nz), Z = Array.from({ length: nz }, () => ({ h: 0 })); let iz = 0; zarah.frustumCulled = false; S.add(zarah);
  function percik(x, y, z, n, w, kuat) { for (let i = 0; i < n; i++) { const p = Z[iz = (iz + 1) % nz]; Object.assign(p, { h: 1, x, y, z, vx: (Math.random() - .5) * kuat, vy: Math.random() * kuat * .8, vz: (Math.random() - .3) * kuat, s: .6 + Math.random() }); zarah.setColorAt(iz, new T.Color(w[i % w.length])); } zarah.instanceColor && (zarah.instanceColor.needsUpdate = true); }

  let A = null, id = 0, lepas = 0, jarak = 0, lama = [], turun = 0;
  const buang = o => { S.remove(o); o.traverse(m => { m.geometry?.dispose(); if (m.material?.map) m.material.map.dispose(); }); };

  function gerbang() {
    const g = new T.Group(), pintu = [];
    A.kategori.forEach((nama, i) => {
      const p = new T.Group(), b = bahan(WARNA[i], { roughness: .5 }), w = A.lebar - .3; p.position.x = A.xPintu(i);
      for (const s of [-1, 1]) { const t = new T.Mesh(new T.CylinderGeometry(.15, .19, 3.3, 12), b); t.position.set(s * w / 2, 1.65, 0); t.castShadow = true; p.add(t); }
      const atas = new T.Mesh(new T.BoxGeometry(w + .3, .95, .32), b); atas.position.y = 3.6; atas.castShadow = true; p.add(atas);
      const label = new T.Mesh(new T.PlaneGeometry(w + .24, .9), new T.MeshBasicMaterial({ map: A.label[i], transparent: true })); label.position.set(0, 3.6, .17); p.add(label);
      const tirai = new T.Mesh(new T.PlaneGeometry(w - .3, 3.1), new T.MeshBasicMaterial({ color: WARNA[i], transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false })); tirai.position.y = 1.55; tirai.userData.i = i; p.add(tirai);
      g.add(p); pintu.push({ p, tirai });
    });
    S.add(g); return { g, pintu, z: -46, t: 0, lalu: false };
  }

  function saiz() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); K.aspect = w / h;
    K.fov = K.aspect < .85 ? 68 : 58; K.updateProjectionMatrix();
  }
  const pantau = new ResizeObserver(saiz); pantau.observe(canvas);

  function bingkai(kini) {
    id = requestAnimationFrame(bingkai);
    const nyata = (kini - lepas) / 1000, dt = Math.min(nyata, .05); lepas = kini;
    if (!A) return;
    // Peranti perlahan: turunkan ketajaman, kemudian matikan bayang
    lama.push(nyata); if (lama.length > 45) { const p = lama.sort((a, b) => a - b)[22]; lama = []; if (p > .034 && turun < 2) { turun++; if (turun === 1) R.setPixelRatio(mutu = Math.min(1, mutu)); else suria.castShadow = false; saiz(); } }
    A.t += dt;
    A.laju = damp(A.laju, A.mula ? A.sasarLaju : 0, 3, dt); if (A.sasarLaju !== 11) { A.pecut -= dt; if (A.pecut <= 0) A.sasarLaju = A.tamat ? 5 : 11; }
    jarak += A.laju * dt; tTanah.offset.y = jarak / 10 % 1; tRumput.offset.y = jarak / 12 % 1;
    for (const u of unit) {
      const z = ((u.z + jarak) % PANJANG) - PANJANG + UNIT * 1.1;
      u.tepi.forEach((t, s) => {
        t.g.position.set((s ? 1 : -1) * A.W / 2, 0, z); if (z < -75 || z > 12) return;
        const sorak = A.tamat ? .5 : .13 + A.gembira * .4;
        t.d.forEach(([x, y, zz, f, tudung], i) => { const l = Math.max(0, Math.sin(A.t * 7 + f)) * sorak; G.rotation.set(0, 0, 0); G.scale.setScalar(1); G.position.set(x, y + l, zz); G.updateMatrix(); t.orang[0].setMatrixAt(i, G.matrix); G.position.y += .62; G.updateMatrix(); t.orang[1].setMatrixAt(i, G.matrix); G.position.y += .03; G.position.x += t.sisi * .09; if (!tudung) G.scale.setScalar(0); G.updateMatrix(); t.orang[2].setMatrixAt(i, G.matrix); });
        t.orang.forEach(o => { o.instanceMatrix.needsUpdate = true; o.frustumCulled = false; });
        const p = t.bendera.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(A.t * 6 - p.getX(i) * 3) * .16 * (p.getX(i) + .85)); p.needsUpdate = true;
      });
    }
    A.gembira = Math.max(0, A.gembira - dt); awan.forEach((a, i) => { a.position.x += dt * (.4 + i * .05); if (a.position.x > 85) a.position.x = -85; });

    // Gerbang mendekat ketika bonus kelajuan menyusut
    A.set.forEach(s => {
      s.t += dt;
      if (s.lalu) { s.v += dt * 90; s.z += s.v * dt; } else s.z = damp(s.z, lerp(-25, -A.dekat, clamp(s.t / 8, 0, 1)), 5, dt);
      s.g.position.z = s.z; s.pintu.forEach((p, i) => { p.tirai.material.opacity = .25 + Math.sin(A.t * 4 + i) * .07; if (p.goyang > 0) { p.goyang -= dt; p.p.position.z = Math.sin(p.goyang * 45) * .14; } });
      if (s.lalu && !s.letup && s.z > -1) { s.letup = true; percik(A.x, 1.4, -1, 26, [WARNA[s.i], '#ffc92e', '#ffffff'], 9); }
    });
    A.set = A.set.filter(s => { if (s.z > 13) { buang2(s.g); return false; } return true; });

    // Pemain
    const xLama = A.x; A.x = damp(A.x, A.xSasar, A.xSasar ? 13 : 4, dt); if (A.xBalik > 0 && (A.xBalik -= dt) <= 0) A.xSasar = 0;
    A.f += dt * (5 + A.laju * .75) * (A.laju > .3 ? 1 : .12); A.lompat = Math.max(0, A.lompat - dt * 2.1);
    const h = A.saya; h.gerak(A.f, A.laju < .3 ? .06 : Math.min(1.35, A.laju / 11)); h.position.set(A.x, Math.sin(A.lompat * Math.PI) * .9, 0);
    A.pusing = damp(A.pusing, A.tamat ? Math.PI * .8 : 0, 2.6, dt);
    h.rotation.set(0, Math.PI - (A.x - xLama) / Math.max(dt, .001) * .05, A.goncang > 0 ? Math.sin(A.goncang * 40) * .16 : 0); A.goncang -= dt;
    if (A.laju > 5 && (A.debu += dt) > .09) { A.debu = 0; percik(A.x + (Math.random() - .5) * .4, .1, .7, 1, ['#eab08d'], 1.6); }
    A.lawan.forEach((l, i) => {
      l.z = damp(l.z, A.tamat ? 7 + i * 2 : clamp((A.markah - l.markah) * .017, -21, 3), A.tamat ? 5 : 2.2, dt); l.nama.visible = !A.tamat; l.f += dt * (l.habis && !A.tamat ? 6 : 12.5);
      l.h.gerak(l.f + i, A.mula ? 1 : .06); l.h.position.set(l.x, 0, l.z); l.nama.position.set(l.x, 2.95, l.z);
    });
    for (let i = 0; i < nz; i++) { const p = Z[i]; if (p.h > 0) { p.h -= dt * 1.7; p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += (p.vz + A.laju * .5) * dt; } G.position.set(p.x || 0, p.y || 0, p.z || 0); G.rotation.set(0, 0, 0); G.scale.setScalar(Math.max(0, p.h) * (p.s || 0)); G.updateMatrix(); zarah.setMatrixAt(i, G.matrix); } zarah.instanceMatrix.needsUpdate = true;

    // Kamera mengekori; pada garis penamat ia berpusing ke hadapan haiwan
    const potret = K.aspect < .85, r = lerp(potret ? 9.6 : 8.8, potret ? 4.4 : 4.6, A.pusing / 2.5), a = A.pusing;
    K.position.set(A.x * .55 * (a < .1) + Math.sin(a) * r + (a >= .1) * A.x * .55, lerp(potret ? 4.8 : 4.4, 1.9, a / 2.5), Math.cos(a) * r);
    const tengah = potret ? 1.1 : 1.8; K.lookAt(A.x * .45, lerp(tengah, 1.1, a / 2.5), lerp(-7, 0, Math.min(1, a / 1.2)));
    R.render(S, K);
  }
  const buang2 = g => { S.remove(g); g.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); };

  return {
    sedia({ kategori, saya, lawan, rtl, fon }) {
      this.henti(); jarak = 0;
      const n = kategori.length, potret = canvas.clientWidth < canvas.clientHeight * .85, lebar = potret ? [2.3, 1.9, 1.55][n - 2] : [2.9, 2.45, 2.1][n - 2];
      A = { t: 0, f: 0, x: 0, xSasar: 0, xBalik: 0, laju: 0, sasarLaju: 11, pecut: 0, lompat: 0, goncang: 0, gembira: 0, debu: 0, pusing: 0, markah: 0, mula: false, tamat: false, kategori, lebar, dekat: n > 2 ? 12 : 10,
        W: n * lebar + 4.2, set: [], xPintu: i => (i - (n - 1) / 2) * lebar * (rtl ? -1 : 1), label: kategori.map((k, i) => papanTeks(k, WARNA[i], i === 1 ? '#12261d' : '#fff', fon)) };
      trek.scale.x = A.W; garis.forEach(buang2); garis = [-A.W / 2 + .1, A.W / 2 - .1, -n * lebar / 2, n * lebar / 2].map((x, i) => { const g = new T.Mesh(new T.PlaneGeometry(i < 2 ? .16 : .09, 240), putih); g.rotation.x = -Math.PI / 2; g.position.set(x, .012, -80); g.receiveShadow = true; S.add(g); return g; });
      A.saya = binaHaiwan(saya.haiwan); S.add(A.saya);
      A.lawan = lawan.map((l, i) => {
        const h = binaHaiwan(l.haiwan), sisi = i % 2 ? -1 : 1, nama = new T.Sprite(new T.SpriteMaterial({ map: papanTeks(l.nama, '#fffdf4', '#12261d', fon, 384, 110), depthWrite: false }));
        h.scale.setScalar(.86); h.rotation.y = Math.PI; nama.scale.set(1.4, .4, 1); S.add(h, nama);
        return { h, nama, x: sisi * (n * lebar / 2 + (i > 1 ? 1.7 : .65)), z: -1.5 - i * 1.4, f: i * 2, markah: 0 };
      });
      saiz(); lepas = performance.now(); lama = []; id = requestAnimationFrame(bingkai);
    },
    lari() { A.mula = true; A.set.push(gerbang()); },
    // Betul: haiwan meluncur melalui gerbang. Salah: haiwan terlanggar tirai dan gerbang kekal.
    jawab(i, ok) {
      const s = A.set.find(x => !x.lalu); A.xSasar = A.xPintu(i) || .001; A.xBalik = ok ? .5 : .3; A.pecut = .45;
      if (ok) { A.sasarLaju = 27; A.lompat = 1; A.gembira = 1; if (s) { s.lalu = true; s.v = 34; s.i = i; } }
      else { A.sasarLaju = 2.5; A.goncang = .4; if (s) s.pintu[i].goyang = .4; percik(A.xPintu(i) * .6, 1, -1.5, 14, ['#d3263b', '#ffffff'], 6); }
    },
    soalan() { if (!A.set.some(x => !x.lalu)) A.set.push(gerbang()); else A.set.find(x => !x.lalu).t = 0; },
    markah(saya, lawan) { if (!A) return; A.markah = saya; lawan.forEach(([m, habis], i) => { const l = A.lawan[i]; if (l) { l.markah = m; l.habis = habis; } }); },
    tamat() { A.tamat = true; A.xSasar = 0; A.pecut = .5; A.sasarLaju = 26; },
    pilih(x, y) {
      const s = A?.set.find(q => !q.lalu); if (!s) return -1;
      const b = canvas.getBoundingClientRect(), r = new T.Raycaster(); r.setFromCamera(new T.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), K);
      return r.intersectObjects(s.pintu.map(p => p.tirai))[0]?.object.userData.i ?? -1;
    },
    henti() {
      cancelAnimationFrame(id); if (!A) return;
      A.set.forEach(s => buang2(s.g)); buang(A.saya); A.lawan.forEach(l => { buang(l.h); l.nama.material.map.dispose(); l.nama.material.dispose(); S.remove(l.nama); }); A.label.forEach(t => t.dispose()); A = null;
    }
  };
}
