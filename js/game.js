(() => {
  const { api, sedia, baca, simpan, giliran, hantar, markahKad, h, $, uid, masa, kocok } = ST;
  const HAIWAN = ['🐎', '🐪', '🦌', '🐆', '🐘', '🐇', '🐅', '🦅'];
  const gambar = e => h('img', { src: `gambar/h${Math.max(0, HAIWAN.indexOf(e)) + 1}.webp`, alt: '', draggable: false });
  const nama = t => t.trim().replace(/\s+/g, ' ');
  const kunci = o => (o.nama + '|' + (o.kelas || '')).toLowerCase();

  /* ---------- Bunyi ---------- */
  let ctx = null, senyap = baca('senyap', false);
  function nada(senarai, jenis = 'triangle', kuat = .22) {
    if (senyap) return;
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      senarai.forEach(([f, mula, lama]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + mula;
        o.type = jenis; o.frequency.value = f; o.connect(g).connect(ctx.destination);
        g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
        o.start(t); o.stop(t + lama);
      });
    } catch { /* peranti tanpa audio */ }
  }
  const bunyi = {
    // Nada naik satu anak tangga bagi setiap jawapan betul berturut-turut
    betul: n => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12][Math.min(n, 5)] / 12); nada([[f, 0, .16], [f * 1.5, .08, .2]]); },
    salah: () => nada([[190, 0, .18], [140, .14, .26]], 'sawtooth', .13),
    kira: a => nada([[a ? 880 : 440, 0, a ? .5 : .18]], 'square', .1),
    potong: () => nada([[659, 0, .1], [784, .09, .1], [1047, .18, .25]]),
    menang: () => nada([523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => [f, i * .13, .3]))
  };
  const papar = () => { $('#bunyi').textContent = senyap ? '🔇' : '🔊'; $('#bunyi').setAttribute('aria-pressed', !senyap); };
  $('#bunyi').onclick = () => { simpan('senyap', senyap = !senyap); papar(); };
  papar();

  /* ---------- Paparan 3D ---------- */
  // 3D ialah paparan asal; 2D hanya jika pelajar memilihnya atau peranti tidak menyokong WebGL.
  // Kegagalan tidak disimpan, jadi 3D dicuba semula pada perlumbaan berikutnya.
  let arena = null, paparan = baca('paparan-v2', '3'), muat3D = null, gagal3D = false;
  const sedia3D = () => paparan === '3' ? muat3D ||= import('./arena3d.js').then(m => { arena = m.binaArena($('#arena')); gagal3D = false; }).catch(e => { console.warn('3D gagal:', e); arena = muat3D = null; gagal3D = true; }) : Promise.resolve();

  /* ---------- Data ---------- */
  let topik = [], kelas = [], pilih = null, dipilih = false, tab = 'pelajar';
  const papan = {};           // papan juara mengikut topik
  const tertunda = new Set(); // topik yang papannya sedang diambil

  // Tanpa database, papan juara dibina daripada rekod peranti ini
  function papanPeranti(id) {
    const r = baca('peranti', {})[id] || [], k = {};
    r.forEach(x => { if (!x.kelas) return; (k[x.kelas] ||= []).push(x.markah); });
    return { pelajar: r, bilangan: r.length, kelas: Object.entries(k).map(([a, m]) => ({ kelas: a, n: m.length, purata: Math.round(m.reduce((x, y) => x + y) / m.length) })).sort((a, b) => b.purata - a.purata) };
  }
  const susun = a => a.sort((x, y) => y.markah - x.markah || x.tempoh - y.tempoh);
  function gabung(senarai, r) {
    const lama = senarai.find(x => kunci(x) === kunci(r));
    return lama && lama.markah >= r.markah ? senarai : susun([...senarai.filter(x => x !== lama), r]);
  }
  async function ambilPapan(id) {
    if (!sedia) { papan[id] = papanPeranti(id); return; }
    if (tertunda.has(id)) return;
    tertunda.add(id);
    try { papan[id] = await api('papan', { topikId: id }); } catch { papan[id] ||= papanPeranti(id); }
    tertunda.delete(id);
    if (pilih?.id === id && !$('#utama').hidden) lukisPapan($('#papan-utama'), id);
  }

  /* ---------- Halaman utama ---------- */
  function medanKelas() {
    const lama = $('#kelas')?.value ?? baca('pemain', {}).kelas ?? '';
    $('#kelas')?.remove();
    $('#medan-kelas').append(kelas.length
      ? h('select', { id: 'kelas', required: true }, h('option', { value: '', textContent: BH.t.pilih }), kelas.map(k => h('option', { value: k, textContent: k, selected: k === lama })))
      : h('input', { id: 'kelas', maxLength: 20, value: lama }));
  }
  function senaraiTopik() {
    $('#topik').replaceChildren(...topik.map(t => {
      const n = Math.min(t.pusingan || t.item.length, t.item.length);
      return h('label', { className: 'pilih' },
        h('input', { type: 'radio', name: 'topik', checked: t === pilih, onchange: () => { dipilih = true; pilihTopik(t); } }),
        h('span', {}, h('b', { textContent: t.tajuk }), h('small', { textContent: t.kategori.map(k => k.nama).join(' / ') })),
        h('span', { textContent: BH.t.perkataan(n) }));
    }));
    if (!topik.length) $('#topik').append(h('p', { className: 'nota', textContent: BH.t.tiadaTopik }));
    $('#mula').disabled = !topik.length;
  }
  function pilihTopik(t) {
    pilih = t;
    if (!t) return;
    lukisPapan($('#papan-utama'), t.id);
    ambilPapan(t.id).then(() => lukisPapan($('#papan-utama'), t.id));
  }
  function lukisPapan(tempat, id, had = 8) {
    const p = papan[id], saya = kunci({ nama: nama($('#nama').value), kelas: nama($('#kelas')?.value || '') });
    const butang = (k, t) => h('button', { type: 'button', textContent: t, 'aria-pressed': String(tab === k), onclick: () => { tab = k; lukisPapan(tempat, id, had); } });
    const isi = [h('h2', { textContent: BH.t.papan }), h('div', { className: 'tab' }, butang('pelajar', BH.t.pelajar), butang('kelas', BH.t.sekelas))];
    if (!p) isi.push(h('p', { className: 'nota', textContent: BH.t.muat }));
    else if (!p[tab].length) isi.push(h('p', { className: 'nota', textContent: tab === 'kelas' ? BH.t.tiadaKelas : BH.t.tiadaPelajar }));
    else {
      const baris = (x, i) => tab === 'pelajar'
        ? h('li', { className: `t${i + 1}` + (kunci(x) === saya ? ' saya' : '') }, h('span', { className: 'no', textContent: i + 1 }), h('span', { className: 'em' }, gambar(x.haiwan)),
          h('span', { className: 'nm' }, h('bdi', { textContent: x.nama }), h('small', { textContent: [x.kelas, masa(x.tempoh)].filter(Boolean).join(' · ') })), h('span', { className: 'mk', textContent: x.markah }))
        : h('li', { className: `t${i + 1}` }, h('span', { className: 'no', textContent: i + 1 }), h('span', { className: 'em', textContent: '🏫' }),
          h('span', { className: 'nm' }, h('bdi', { textContent: x.kelas }), h('small', { textContent: BH.t.pelumbaN(x.n) })), h('span', { className: 'mk', textContent: x.purata }));
      const semua = p[tab].map(baris), aku = p[tab].findIndex(x => tab === 'pelajar' && kunci(x) === saya);
      isi.push(h('ol', { className: 'senarai' }, semua.slice(0, had), aku >= had && semua[aku]));
      if (tab === 'kelas') isi.push(h('p', { className: 'nota', textContent: BH.t.purata }));
    }
    tempat.replaceChildren(...isi);
  }
  function terima(d) {
    topik = d.topik; kelas = d.kelas || [];
    const pautan = new URLSearchParams(location.search).get('t');
    const mahu = [dipilih && pilih?.id, pautan, baca('topik', '')].find(id => topik.some(t => t.id === id));
    medanKelas(); pilih = topik.find(t => t.id === mahu) || topik[0] || null;
    senaraiTopik(); pilihTopik(pilih);
  }
  function tunjuk(id) {
    for (const s of ['utama', 'main', 'tamat']) $('#' + s).hidden = s !== id;
    document.body.classList.toggle('di-utama', id === 'utama');
    if (id !== 'main') arena?.henti();
    scrollTo(0, 0);
  }

  const pemain = baca('pemain', {});
  $('#nama').value = pemain.nama || '';
  $('#haiwan').append(...HAIWAN.map((e, i) => h('label', {}, h('input', { type: 'radio', name: 'haiwan', value: e, checked: pemain.haiwan ? pemain.haiwan === e : !i }), gambar(e))));
  document.body.classList.add('di-utama');
  const segarBahasa = () => {
    $('#bahasa').replaceChildren(...Object.entries(BAHASA).map(([k, b]) => h('button', { type: 'button', textContent: b.pendek, lang: k, 'aria-label': b.nama, 'aria-pressed': String(k === BH.kini), onclick: () => { BH.tukar(k); segarBahasa(); } })));
    document.querySelectorAll('#haiwan input').forEach((e, i) => e.setAttribute('aria-label', BH.t.haiwanN[i]));
    if (topik.length) { medanKelas(); senaraiTopik(); lukisPapan($('#papan-utama'), pilih.id); }
  };

  /* ---------- Tetapan ---------- */
  function tetapan() {
    const pil = (senarai, kini, f, gaya) => h('div', { className: 'pil' }, senarai.map(([k, t]) => h('button', { type: 'button', textContent: t, 'aria-pressed': String(k === kini), style: gaya?.(k), onclick: () => { f(k); segarBahasa(); tetapan(); } })));
    const contoh = { ms: '', en: '', ar: ' كلمة' }, d = $('#dialog');
    d.replaceChildren(h('h2', { textContent: BH.t.tetapan }),
      h('h3', { textContent: BH.t.bahasa }), pil(Object.entries(BAHASA).map(([k, b]) => [k, b.nama]), BH.kini, BH.tukar),
      h('h3', { textContent: BH.t.fon }), ...Object.entries(BAHASA).map(([k, b]) => h('div', { className: 'fon-baris' }, h('p', { textContent: b.nama }), pil(b.fon.map(f => [f, f + contoh[k]]), BH.fon[k], f => BH.tukarFon(k, f), f => `font-family:"${f}"`))),
      h('h3', { textContent: BH.t.paparan }), pil([['3', BH.t.tiga], ['2', BH.t.dua]], paparan, v => simpan('paparan-v2', paparan = v)), h('p', { className: 'nota', textContent: gagal3D ? BH.t.bantu3d : BH.t.notaDua }),
      h('button', { type: 'button', className: 'butang', textContent: BH.t.siap, onclick: () => d.close() }));
    if (!d.open) d.showModal();
  }
  $('#tetapan').onclick = tetapan;
  terima(baca('mula', { topik: [TOPIK_ASAS] })); segarBahasa();
  if (sedia) api('mula').then(d => { simpan('mula', d); if (!$('#utama').hidden) terima(d); }).catch(() => { });
  $('#borang').onsubmit = e => {
    e.preventDefault();
    const p = { nama: nama($('#nama').value), kelas: nama($('#kelas').value), haiwan: new FormData(e.target).get('haiwan') };
    if (!p.nama) { $('#nama').value = ''; $('#nama').reportValidity(); return; }
    simpan('pemain', p); simpan('topik', pilih.id); dipilih = true;
    mulaPusingan(pilih, p);
  };

  /* ---------- Perlumbaan ---------- */
  let G = null;
  // Lawan ialah rakaman sebenar: juara, pelajar tepat di atas rekod terbaik anda, dan seorang di tengah papan
  function pilihLawan(p, saya) {
    const lain = (p?.pelajar || []).filter(x => x.garis?.length), aku = lain.findIndex(x => kunci(x) === kunci(saya));
    const calon = aku >= 0 ? [0, aku - 1, aku, aku - 2, aku + 1] : [0, Math.floor(lain.length / 2), lain.length - 1, 1, 2];
    return [...new Set(calon)].filter(i => lain[i]).slice(0, 3).map(i => ({ ...lain[i], rekodSaya: i === aku }));
  }
  async function mulaPusingan(t, p) {
    $('#mula').disabled = true; await sedia3D(); $('#mula').disabled = false;
    const tiga = paparan === '3' && !!arena;
    const kad = kocok(t.item).slice(0, t.pusingan || t.item.length);
    // Pastikan setiap kotak ada sekurang-kurangnya satu perkataan dalam set rawak
    if (kad.length >= t.kategori.length) t.kategori.forEach((_, k) => {
      if (kad.some(x => x.k === k)) return;
      const ganti = kad.findIndex(x => kad.filter(y => y.k === x.k).length > 1);
      if (ganti >= 0) kad[ganti] = kocok(t.item.filter(x => x.k === k))[0];
    });
    const lawan = pilihLawan(papan[t.id], p);
    G = { t, p, tiga, dek: kad, jumlah: kad.length, siap: 0, betul: 0, salah: 0, markah: 0, turutan: 0, log: [], garis: [], jumpa: new Set(), silap: new Map(), lawan,
      sasaran: Math.max(...lawan.map(x => x.markah), lawan.length ? 0 : kad.length * 150), mula: 0, kadMula: 0, sibuk: true, tempat: lawan.length + 1 };
    $('#trek').replaceChildren(...[...lawan, { ...p, aku: true }].map(x => {
      const l = h('div', { className: 'lorong' + (x.aku ? ' saya' : '') }, h('span', { className: 'nama' }, h('bdi', { textContent: x.rekodSaya ? BH.t.rekodAnda : x.nama })), h('div', { className: 'pelari lari' }, h('i', {}, gambar(x.haiwan))));
      (x.aku ? G : x).el = l.querySelector('.pelari');
      return l;
    }));
    $('#kotak').style.setProperty('--n', t.kategori.length); $('#kotak').dataset.n = t.kategori.length;
    $('#kotak').replaceChildren(...t.kategori.map((k, i) => h('button', { type: 'button', className: 'kotak', onclick: () => jawab(i) }, h('b', { textContent: k.nama }), k.huraian && h('small', { textContent: k.huraian }), h('div', { className: 'isi' }))));
    $('#arahan').textContent = paparan === '3' && !tiga ? BH.t.tiada3d : t.arahan || (tiga ? BH.t.arahan3d : BH.t.arahan);
    $('#turutan').textContent = ''; $('#jam').textContent = '00:00';
    $('#main').className = 'skrin' + (tiga ? ' tiga' : '');
    tunjuk('main'); lukisDek(); kemas(0);
    if (tiga) {
      const fon = getComputedStyle(document.documentElement).getPropertyValue('--judul');
      await Promise.race([document.fonts.load(`700 40px ${fon}`, t.kategori.map(k => k.nama).join('') + 'A'), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
      if (G?.p !== p || G.dek !== kad || $('#main').hidden) return;
      arena.sedia({ kategori: t.kategori.map(k => k.nama), saya: p, lawan: lawan.map(l => ({ haiwan: l.haiwan, nama: l.rekodSaya ? BH.t.rekodAnda : l.nama })), rtl: BH.rtl, fon });
    }
    undur(G);
  }
  async function undur(g) {
    const k = $('#kira'); k.hidden = false;
    for (const n of ['3', '2', '1']) {
      k.replaceChildren(h('span', { textContent: n })); bunyi.kira();
      await new Promise(r => setTimeout(r, 750));
      if (G !== g) return;
    }
    bunyi.kira(true); k.hidden = true;
    g.mula = g.kadMula = performance.now(); g.sibuk = false; if (g.tiga) arena.lari();
    requestAnimationFrame(function gelung() { if (G !== g || g.tamat) return; kemas(performance.now() - g.mula); requestAnimationFrame(gelung); });
  }
  function kemas(ms) {
    const g = G, had = g.sasaran || 1, letak = (el, m) => {
      const x = Math.min(m / had, 1), v = `translateX(calc((100% - 46px) * ${-x.toFixed(3)}))`;
      if (el.dataset.v !== v) { el.dataset.v = v; el.style.transform = v; }
    };
    let depan = 0;
    for (const l of g.lawan) {
      let m = 0; for (const [t, s] of l.garis) { if (t > ms) break; m = s; }
      letak(l.el, m); if (ms >= l.garis.at(-1)[0]) l.el.classList.remove('lari');
      if (m > g.markah) depan++;
      l.kini = [m, ms >= l.garis.at(-1)[0]];
    }
    letak(g.el, g.markah); if (g.tiga) arena.markah(g.markah, g.lawan.map(l => l.kini));
    const tempat = ms ? depan + 1 : 1;
    if (ms && g.lawan.length && g.baruJawab && tempat < g.tempat) seru(tempat === 1 ? BH.t.mendahului : BH.t.naik(tempat));
    g.tempat = tempat; g.baruJawab = false;
    tulis('#tempat', `${tempat}/${g.lawan.length + 1}`); tulis('#jam', masa(ms / 1000)); tulis('#markah', g.markah); tulis('#baki', g.jumlah - g.siap);
  }
  const tulis = (s, v) => { const e = $(s); if (e.textContent !== String(v)) e.textContent = v; };
  const main = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
  function seru(t) { $('#seru').replaceChildren(h('span', { textContent: t })); bunyi.potong(); }

  function lukisDek() {
    const saiz = t => t.length > 24 ? ' panjang' : t.length > 11 ? ' sedang' : '';
    $('#dek').replaceChildren(...G.dek.slice(0, 3).map((x, i) => h('div', { className: 'perkataan' + (i ? ' belakang' + (i > 1 ? ' belakang2' : '') : saiz(x.t)), textContent: i ? '' : x.t })).reverse());
    const kad = $('#dek').lastChild;
    if (!kad) return;
    let x0, y0, id = null;
    const bawah = e => [...document.querySelectorAll('.kotak')].findIndex(k => { const r = k.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 24 && e.clientY < r.bottom + 24; });
    const tanda = n => document.querySelectorAll('.kotak').forEach((k, i) => k.classList.toggle('atas', i === n));
    kad.onpointerdown = e => { if (G.sibuk || id !== null) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; kad.setPointerCapture(id); kad.classList.add('seret'); };
    kad.onpointermove = e => { if (e.pointerId !== id) return; kad.style.transform = `translate(${e.clientX - x0}px,${e.clientY - y0}px) rotate(${(e.clientX - x0) / 40}deg)`; tanda(bawah(e)); };
    kad.onpointerup = kad.onpointercancel = e => {
      if (e.pointerId !== id) return;
      id = null; tanda(-1); kad.classList.remove('seret');
      const n = e.type === 'pointerup' ? bawah(e) : -1;
      if (n >= 0) jawab(n); else kad.style.transform = '';
    };
  }

  function jawab(pilihan) {
    const g = G;
    if (!g || g.sibuk || g.tamat || !g.t.kategori[pilihan]) return;
    g.sibuk = true;
    const kini = performance.now(), x = g.dek.shift(), ok = pilihan === x.k, pertama = !g.jumpa.has(x.id), ms = Math.round(kini - g.kadMula);
    g.jumpa.add(x.id);
    if (ok) { g.siap++; if (pertama) { g.betul++; g.turutan++; } } else { g.salah++; g.turutan = 0; g.silap.set(x.id, x); g.dek.push(x); }
    const dapat = markahKad(ok, pertama, ms, g.turutan);
    g.markah += dapat; g.baruJawab = true;
    g.log.push([x.id, pilihan, Math.round(kini - g.mula), ms]); g.garis.push([Math.round(kini - g.mula), g.markah]);

    if (g.tiga) { arena.jawab(pilihan, ok); $('#main').classList.add('sudah'); }
    const kad = $('#dek').lastChild, kotak = $('#kotak').children[pilihan], a = kad.getBoundingClientRect(), b = kotak.getBoundingClientRect();
    if (ok) {
      bunyi.betul(g.turutan); main(kotak, 'ya'); main($('#markah'), 'naik');
      kotak.lastChild.prepend(h('span', { textContent: x.t }));
      const f = h('div', { className: 'apung', textContent: '+' + dapat, style: `left:${b.left + b.width / 2}px;top:${b.top}px` });
      document.body.append(f);
      f.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90px)', opacity: 0 }], { duration: 850, easing: 'ease-out' }).onfinish = () => f.remove();
      kad.animate([{ transform: kad.style.transform || 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.2)`, opacity: .2 }], { duration: 210, easing: 'ease-in', composite: 'replace' });
    } else { bunyi.salah(); kad.style.transform = ''; main(kad, 'salah'); main(kotak, 'tidak'); navigator.vibrate?.(90); }
    $('#turutan').textContent = g.turutan > 1 ? '🔥 ' + BH.t.turutan(g.turutan) : '';
    if (g.turutan > 1) main($('#turutan'), 'naik');

    if (!g.dek.length) { kemas(kini - g.mula); g.tamat = true; g.tempoh = Math.round((kini - g.mula) / 1000); if (g.tiga) { arena.tamat(); $('#main').classList.add('habis'); bunyi.menang(); konfeti(); } setTimeout(() => G === g && tamat(g), g.tiga ? 2300 : 700); return; }
    setTimeout(() => { if (G !== g) return; lukisDek(); if (g.tiga) arena.soalan(); g.kadMula = performance.now(); g.sibuk = false; }, ok ? 200 : 430);
  }
  addEventListener('keydown', e => {
    if (!G || $('#main').hidden || e.repeat) return;
    const n = G.t.kategori.length, i = n === 2 && e.key === (BH.rtl ? 'ArrowRight' : 'ArrowLeft') ? 0 : n === 2 && e.key === (BH.rtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : /^[1-4]$/.test(e.key) ? e.key - 1 : -1;
    if (i >= 0) { e.preventDefault(); jawab(i); }
  });
  $('#arena').onclick = e => { const i = G?.tiga && !G.sibuk ? arena.pilih(e.clientX, e.clientY) : -1; if (i >= 0) jawab(i); };
  $('#keluar').onclick = () => { G = null; $('#kira').hidden = true; tunjuk('utama'); };

  /* ---------- Tamat ---------- */
  function tamat(g) {
    const r = { ...g.p, markah: g.markah, tempoh: g.tempoh, garis: g.garis }, id = g.t.id;
    const lama = papan[id] || papanPeranti(id), terbaik = lama.pelajar.find(x => kunci(x) === kunci(r)), juara = lama.pelajar[0];
    const rekod = !terbaik || r.markah > terbaik.markah, p = gabung(lama.pelajar, r);
    papan[id] = { ...lama, pelajar: p, bilangan: Math.max(p.length, lama.bilangan) };
    const semua = baca('peranti', {}); semua[id] = gabung(semua[id] || [], r).slice(0, 40); simpan('peranti', semua);
    const rek = { id: uid(), topikId: id, ...g.p, jumlah: g.jumlah, log: g.log };
    simpan('giliran', [...giliran(), rek].slice(-200));
    if (!sedia) papan[id] = papanPeranti(id);

    // Kedudukan bagi pusingan ini, bukan rekod terbaik
    const depan = lama.pelajar.filter(x => kunci(x) !== kunci(r) && x.markah >= r.markah), tempat = depan.length + 1, hadapan = depan.at(-1);
    const juaraBaharu = tempat === 1 && rekod;
    const kepala = juaraBaharu ? (juara ? BH.t.juaraBaharu : BH.t.juaraPertama) : rekod && terbaik ? BH.t.rekodBaharu : tempat <= 3 ? BH.t.syabas : BH.t.sampai;
    const cabaran = h('p', { textContent: hadapan ? BH.t.kurang(hadapan.markah - r.markah + 1, '\u2068' + hadapan.nama + '\u2069') : juaraBaharu ? BH.t.teratas : BH.t.terbaik(terbaik.markah) });
    const status = h('p', { className: 'nota', id: 'status', textContent: sedia ? BH.t.menyimpan : BH.t.peranti });
    status.style.color = 'inherit';
    const kadPapan = h('section', { className: 'kad' });
    $('#tamat').replaceChildren(
      h('section', { className: 'kad hasil' }, h('div', { className: 'em' }, gambar(g.p.haiwan)), h('h1', { textContent: kepala }),
        h('div', { className: 'besar-no', textContent: g.markah }), h('p', { textContent: BH.t.kedudukan(tempat, Math.max(papan[id].bilangan, tempat)) }), cabaran,
        h('div', { className: 'fakta' }, h('div', {}, h('b', { textContent: `${g.betul}/${g.jumlah}` }), BH.t.sekali), h('div', {}, h('b', { textContent: g.salah }), BH.t.silap), h('div', {}, h('b', { textContent: masa(g.tempoh) }), BH.t.masa)),
        h('div', { className: 'butiran' }, h('button', { className: 'butang', textContent: BH.t.lagi, onclick: () => mulaPusingan(g.t, g.p) }), h('button', { className: 'butang putih', textContent: BH.t.utama, onclick: () => { tunjuk('utama'); terima(baca('mula', { topik: [TOPIK_ASAS] })); } })), status),
      h('div', { className: 'lajur' },
        g.silap.size > 0 && h('section', { className: 'kad' }, h('h2', { textContent: BH.t.ulang }), h('ul', { className: 'ulang' }, [...g.silap.values()].map(x => h('li', {}, h('span', { textContent: x.t }), h('span', { textContent: g.t.kategori[x.k].nama }))))),
        kadPapan));
    tab = 'pelajar'; lukisPapan(kadPapan, id, 6); tunjuk('tamat');
    if (!g.tiga) { bunyi.menang(); if (tempat <= 3 || rekod) konfeti(); }
    hantar(selesai(rek.id, kadPapan));
  }
  // Panggilan ini mungkin tiba kemudian jika talian lambat, jadi semak dahulu sama ada halaman tamat masih dibuka
  let semasa = null;
  const selesai = (id, kad) => { semasa = { id, kad }; return terimaRekod; };
  function terimaRekod(r, hasil) {
    if (hasil?.papan) papan[r.topikId] = hasil.papan;
    if (semasa?.id !== r.id || !$('#status')) return;
    $('#status').textContent = hasil ? BH.t.disimpan : BH.t.berubah;
    lukisPapan(semasa.kad, r.topikId, 6);
  }
  function konfeti() {
    const w = ['#ffc92e', '#1f55dc', '#d92f78', '#fffdf4', '#d4633a'];
    for (let i = 0; i < 70; i++) {
      const k = h('div', { className: 'konfeti', style: `left:${Math.random() * 100}%;background:${w[i % 5]};animation-delay:${Math.random() * .7}s` });
      document.body.append(k); setTimeout(() => k.remove(), 3500);
    }
  }
  hantar(terimaRekod); addEventListener('online', () => hantar(terimaRekod));
})();
