(() => {
  const { api, sedia, h, $, masa } = ST;
  const isi = $('#isi'), dialog = $('#dialog');
  let topik = [], kelas = [], rekod = [], halaman = 'keputusan', tapis = { topik: '', kelas: '', cari: '' };

  let jam;
  const maklum = t => { const m = $('#makluman'); m.textContent = t; m.classList.add('on'); clearTimeout(jam); jam = setTimeout(() => m.classList.remove('on'), 3500); };
  const b = (t, f, k = '') => h('button', { type: 'button', className: 'b ' + k, textContent: t, onclick: f });
  const bdi = t => h('bdi', { textContent: t });
  const tarikh = s => new Date(s).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const peratus = (a, n) => n ? Math.round(a / n * 100) : 0;

  // Semua panggilan melalui fungsi ini: butang dikunci semasa menunggu, dan log masuk tamat dikendalikan di satu tempat
  async function buat(butang, kerja) {
    if (butang) butang.disabled = true;
    try { return await kerja(); }
    catch (e) { if (e.code === 'MASUK') { sessionStorage.removeItem('st-token'); dialog.close(); masuk(e.message); } else maklum(e.message); }
    finally { if (butang) butang.disabled = false; }
  }

  function masuk(mesej = '') {
    $('#keluar').hidden = true;
    const kata = h('input', { type: 'password', autocomplete: 'current-password', required: true }), ralat = h('p', { className: 'ralat', textContent: sedia ? mesej : 'Database belum disambung. Ikut PANDUAN.md, kemudian isi URL dalam js/config.js.' });
    const btn = h('button', { className: 'b utama', textContent: 'Log masuk', disabled: !sedia });
    isi.replaceChildren(h('form', { className: 'kad masuk', onsubmit: async e => {
      e.preventDefault(); btn.disabled = true; btn.textContent = 'Menyemak...';
      try { sessionStorage.setItem('st-token', (await api('guru.masuk', { kata: kata.value })).token); await muat(); }
      catch (x) { ralat.textContent = x.message; btn.disabled = false; btn.textContent = 'Log masuk'; }
    } }, h('h2', { textContent: 'Log masuk guru' }), h('label', {}, 'Kata laluan', kata), btn, ralat));
  }
  async function muat() {
    isi.replaceChildren(h('p', { textContent: 'Memuatkan data...' }));
    const [t, r] = await Promise.all([api('topik.semua'), api('keputusan.senarai')]);
    topik = t.topik; kelas = t.kelas; rekod = r; $('#keluar').hidden = false; lukis();
  }
  $('#keluar').onclick = () => { sessionStorage.removeItem('st-token'); masuk(); };

  const HAL = { keputusan: ['Keputusan pelajar', halKeputusan], analisis: ['Analisis perkataan', halAnalisis], topik: ['Topik', halTopik], tetapan: ['Tetapan', halTetapan] };
  function lukis() {
    isi.replaceChildren(h('nav', { className: 'menu' }, Object.entries(HAL).map(([k, [t]]) => h('button', { type: 'button', textContent: t, 'aria-current': k === halaman && 'page', onclick: () => { halaman = k; lukis(); } }))),
      h('div', {}, HAL[halaman][1]()));
  }

  /* ---------- Keputusan ---------- */
  function penapis(segar, cari) {
    const kls = [...new Set(rekod.map(r => r.kelas).filter(Boolean))].sort(), tpk = [...new Map([...topik.map(t => [t.id, t.tajuk]), ...rekod.filter(r => !topik.some(t => t.id === r.topikId)).map(r => [r.topikId, r.topik + ' (dipadam)'])])];
    const s = (label, k, pilihan) => h('label', {}, label, h('select', { onchange: e => { tapis[k] = e.target.value; segar(); } }, h('option', { value: '', textContent: 'Semua' }), pilihan.map(([v, t]) => h('option', { value: v, textContent: t, selected: tapis[k] === v }))));
    return [s('Topik', 'topik', tpk), s('Kelas', 'kelas', kls.map(k => [k, k])), cari && h('label', {}, 'Cari nama', h('input', { type: 'search', value: tapis.cari, oninput: e => { tapis.cari = e.target.value; segar(); } }))];
  }
  const ditapis = cari => rekod.filter(r => (!tapis.topik || r.topikId === tapis.topik) && (!tapis.kelas || r.kelas === tapis.kelas) && (!cari || r.nama.toLowerCase().includes(tapis.cari.trim().toLowerCase())));
  const kosong = t => h('p', { textContent: t });

  function halKeputusan() {
    const tempat = h('div');
    const segar = () => {
      const r = ditapis(true);
      if (!r.length) return tempat.replaceChildren(kosong(rekod.length ? 'Tiada rekod sepadan dengan tapisan ini.' : 'Belum ada pelajar yang bermain. Kongsi pautan permainan untuk bermula.'));
      const jb = r.reduce((a, x) => a + x.betul, 0), jj = r.reduce((a, x) => a + x.jumlah, 0);
      tempat.replaceChildren(
        h('div', { className: 'ringkas' }, h('div', {}, h('b', { textContent: r.length }), 'permainan'), h('div', {}, h('b', { textContent: new Set(r.map(x => (x.nama + '|' + x.kelas).toLowerCase())).size }), 'pelajar'), h('div', {}, h('b', { textContent: peratus(jb, jj) + '%' }), 'betul pada cubaan pertama')),
        h('div', { className: 'bekas' }, h('table', {}, h('thead', {}, h('tr', {}, ['Nama', 'Kelas', 'Topik'].map(t => h('th', { textContent: t })), ['Betul', 'Salah', 'Masa', 'Markah', 'Dimainkan'].map(t => h('th', { className: 'n', textContent: t })))),
          h('tbody', {}, r.slice(0, 300).map(x => h('tr', { className: 'klik', onclick: () => butiran(x) }, h('td', {}, h('button', { type: 'button', className: 'nama' }, bdi(x.nama))), h('td', {}, bdi(x.kelas)), h('td', {}, bdi(x.topik)),
            [`${x.betul}/${x.jumlah}`, x.salah, masa(x.tempoh), x.markah, tarikh(x.masa)].map(v => h('td', { className: 'n', textContent: v }))))))),
        r.length > 300 ? kosong('300 rekod terkini dipaparkan. Muat turun CSV untuk melihat semua.') : '');
    };
    segar();
    return h('div', {}, h('div', { className: 'alat' }, penapis(segar, true), b('Muat semula', e => buat(e.target, async () => { rekod = await api('keputusan.senarai'); lukis(); })), b('Muat turun CSV', () => csv(ditapis(true)))), tempat);
  }
  function butiran(x) {
    dialog.replaceChildren(h('h2', {}, bdi(x.nama), x.kelas && ' ', x.kelas && bdi(`(${x.kelas})`)), h('p', {}, bdi(x.topik), `: ${x.markah} markah, ${x.betul}/${x.jumlah} betul pada cubaan pertama`),
      h('div', { className: 'bekas' }, h('table', {}, h('thead', {}, h('tr', {}, ['Perkataan', 'Jawapan pelajar', 'Jawapan betul', 'Semakan'].map(t => h('th', { textContent: t })), h('th', { className: 'n', textContent: 'Saat' }))),
        h('tbody', {}, x.butiran.map(([t, pilih, betul, ok, s]) => h('tr', {}, h('td', {}, bdi(t)), h('td', {}, bdi(pilih)), h('td', {}, bdi(betul)), h('td', { className: ok ? 'ya' : 'tidak', textContent: ok ? '✓ Betul' : '✗ Salah' }), h('td', { className: 'n', textContent: s })))))),
      h('div', { className: 'kaki' }, b('Padam rekod ini', e => { if (confirm(`Padam rekod ${x.nama}? Tindakan ini tidak boleh dibatalkan.`)) buat(e.target, async () => { await api('keputusan.padam', { id: x.id }); rekod = rekod.filter(r => r !== x); dialog.close(); lukis(); maklum('Rekod dipadam.'); }); }, 'bahaya'), b('Tutup', () => dialog.close(), 'utama')));
    dialog.showModal(); dialog.scrollTop = 0;
  }
  function csv(r) {
    // Tanda ' menghalang Excel daripada menjalankan teks pelajar sebagai formula
    const s = v => { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const baris = [['Nama', 'Kelas', 'Topik', 'Markah', 'Betul', 'Jumlah', 'Salah', 'Saat', 'Masa', 'Perkataan yang salah']];
    r.forEach(x => baris.push([x.nama, x.kelas, x.topik, x.markah, x.betul, x.jumlah, x.salah, x.tempoh, new Date(x.masa).toLocaleString('ms-MY'), [...new Set(x.butiran.filter(j => !j[3]).map(j => j[0]))].join('، ')]));
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + baris.map(x => x.map(s).join(',')).join('\r\n')], { type: 'text/csv' })), download: 'keputusan-pelajar.csv' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ---------- Analisis ---------- */
  function halAnalisis() {
    const tempat = h('div');
    const segar = () => {
      const p = new Map();
      ditapis(false).forEach(r => {
        const nampak = new Set();
        r.butiran.forEach(([t, pilih, betul, ok]) => {
          if (nampak.has(t)) return; // cubaan pertama sahaja
          nampak.add(t);
          const k = r.topikId + '|' + t, x = p.get(k) || { t, topik: r.topik, betul, n: 0, ok: 0, silap: {} };
          x.n++; if (ok) x.ok++; else x.silap[pilih] = (x.silap[pilih] || 0) + 1;
          p.set(k, x);
        });
      });
      const s = [...p.values()].sort((a, c) => a.ok / a.n - c.ok / c.n || c.n - a.n);
      tempat.replaceChildren(!s.length ? kosong('Belum ada jawapan untuk dianalisis.') : h('div', {}, kosong('Perkataan paling sukar di atas, dikira daripada cubaan pertama pelajar.'), h('div', { className: 'bekas' }, h('table', {},
        h('thead', {}, h('tr', {}, ['Perkataan', 'Jawapan betul', 'Topik', 'Kerap tersalah pilih'].map(t => h('th', { textContent: t })), h('th', { className: 'n', textContent: 'Betul' }), h('th'))),
        h('tbody', {}, s.map(x => { const q = peratus(x.ok, x.n), silap = Object.entries(x.silap).sort((a, c) => c[1] - a[1])[0]; return h('tr', {}, h('td', {}, h('b', {}, bdi(x.t))), h('td', {}, bdi(x.betul)), h('td', {}, bdi(x.topik)), h('td', {}, silap ? bdi(silap[0]) : '-', silap && ` (${silap[1]} kali)`), h('td', { className: 'n', textContent: `${q}% (${x.ok}/${x.n})` }), h('td', {}, h('div', { className: 'palang' + (q < 60 ? ' lemah' : '') }, h('i', { style: `width:${q}%` })))); }))))));
    };
    segar();
    return h('div', {}, h('div', { className: 'alat' }, penapis(segar, false)), tempat);
  }

  /* ---------- Topik ---------- */
  const muatTopik = async () => { topik = (await api('topik.semua')).topik; lukis(); };
  const salinTeks = async t => { try { await navigator.clipboard.writeText(t); maklum('Pautan disalin.'); } catch { prompt('Salin pautan ini:', t); } };
  function halTopik() {
    const kad = t => h('div', { className: 'topik-item' + (t.aktif ? '' : ' arkib') },
      h('div', {}, h('h3', {}, bdi(t.tajuk)), h('p', {}, bdi(t.kategori.map(k => k.nama).join(' / ')), `, ${t.item.length} perkataan`), h('p', { textContent: `Dimainkan ${rekod.filter(r => r.topikId === t.id).length} kali` + (t.aktif ? '' : ', disembunyikan daripada pelajar') })),
      h('div', { className: 'tindakan' },
        b('Sunting', () => borang(t)), b('Salin', () => borang({ ...t, id: '', tajuk: t.tajuk + ' (2)' })),
        t.aktif && b('Salin pautan', () => salinTeks(new URL('index.html?t=' + encodeURIComponent(t.id), location.href).href)),
        b(t.aktif ? 'Sembunyikan' : 'Guna semula', e => buat(e.target, async () => { await api('topik.aktif', { id: t.id, aktif: !t.aktif }); await muatTopik(); maklum(t.aktif ? 'Topik disembunyikan. Ia masih tersimpan.' : 'Topik dipaparkan semula kepada pelajar.'); })),
        b('Musim baharu', e => { if (confirm(`Mulakan musim baharu untuk "${t.tajuk}"? Papan juara bermula kosong. Rekod lama kekal dalam panel ini.`)) buat(e.target, async () => { await api('topik.musim', { id: t.id }); maklum('Papan juara topik ini bermula semula.'); }); }),
        !t.aktif && b('Padam', e => { if (confirm(`Padam topik "${t.tajuk}" selama-lamanya? Rekod jawapan pelajar tidak dipadam.`)) buat(e.target, async () => { await api('topik.padam', { id: t.id }); await muatTopik(); maklum('Topik dipadam.'); }); }, 'bahaya')));
    return h('div', {}, h('div', { className: 'alat' }, b('+ Tambah topik', () => borang({ id: '', tajuk: '', arahan: '', kategori: [{ nama: '', huraian: '' }, { nama: '', huraian: '' }], item: [], pusingan: 0 }), 'utama')),
      h('div', { className: 'topik-senarai' }, [...topik].sort((a, c) => c.aktif - a.aktif).map(kad)));
  }

  function borang(t) {
    const kotak = t.kategori.map((k, i) => ({ ...k, kata: t.item.filter(x => x.k === i).map(x => x.t).join('\n') }));
    const tajuk = h('input', { value: t.tajuk, dir: 'auto', maxLength: 120 }), arahan = h('input', { value: t.arahan, dir: 'auto', maxLength: 160, placeholder: 'Pilihan' }), pusingan = h('input', { type: 'number', min: 0, max: 150, value: t.pusingan || '', placeholder: 'Semua' });
    const ralat = h('p', { className: 'ralat', role: 'alert' }), ruang = h('div', { className: 'kotak-borang' }), tambah = b('+ Tambah kotak', () => { kotak.push({ nama: '', huraian: '', kata: '' }); lukisKotak(); }), sasar = h('select');
    const lukisKotak = () => {
      ruang.replaceChildren(...kotak.map((k, i) => h('section', {},
        h('label', {}, `Nama kotak ${i + 1}`, h('input', { value: k.nama, dir: 'auto', maxLength: 60, oninput: e => { k.nama = e.target.value; lukisSasar(); } })),
        h('label', {}, 'Penerangan ringkas', h('input', { value: k.huraian, dir: 'auto', maxLength: 120, placeholder: 'Pilihan', oninput: e => k.huraian = e.target.value })),
        h('label', {}, 'Perkataan, satu setiap baris', h('textarea', { value: k.kata, dir: 'auto', oninput: e => k.kata = e.target.value })),
        kotak.length > 2 && b('Buang kotak', () => { if (!k.kata.trim() || confirm('Buang kotak ini bersama perkataannya?')) { kotak.splice(i, 1); lukisKotak(); } }, 'bahaya'))));
      tambah.disabled = kotak.length >= 4; lukisSasar();
    };
    const lukisSasar = () => { const v = sasar.value; sasar.replaceChildren(...kotak.map((k, i) => h('option', { value: i, textContent: k.nama || `Kotak ${i + 1}` }))); if (v && v < kotak.length) sasar.value = v; };
    // Guna semula perkataan daripada mana-mana kotak dalam topik lama
    const sumber = h('select', {}, topik.flatMap(x => x.kategori.map((k, i) => h('option', { value: x.id + '|' + i, textContent: `${x.tajuk}: ${k.nama} (${x.item.filter(y => y.k === i).length})` }))));
    const guna = () => {
      const [id, i] = sumber.value.split('|'), k = kotak[sasar.value || 0], ada = k.kata.split('\n').map(s => s.trim()).filter(Boolean);
      const baru = topik.find(x => x.id === id).item.filter(x => x.k === +i && !ada.includes(x.t)).map(x => x.t);
      k.kata = [...ada, ...baru].join('\n'); lukisKotak(); maklum(`${baru.length} perkataan dimasukkan.`);
    };
    const simpan = async e => {
      ralat.textContent = '';
      const item = kotak.flatMap((k, i) => k.kata.split('\n').map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean).map(s => ({ id: t.id && t.item.find(x => x.t === s)?.id, t: s, k: i }))), kali = item.map(x => x.t), dua = kali.find((x, i) => kali.indexOf(x) !== i);
      if (dua) { ralat.textContent = `"${dua}" ditulis lebih daripada sekali. Setiap perkataan perlu berada dalam satu kotak sahaja.`; return; }
      if (item.length > 150) { ralat.textContent = 'Had satu topik ialah 150 perkataan.'; return; }
      const btn = e.target; btn.disabled = true;
      try { await api('topik.simpan', { id: t.id, tajuk: tajuk.value, arahan: arahan.value, pusingan: +pusingan.value || 0, kategori: kotak.map(({ nama, huraian }) => ({ nama, huraian })), item }); dialog.close(); await buat(null, muatTopik); maklum('Topik disimpan.'); }
      catch (x) { if (x.code === 'MASUK') { dialog.close(); masuk(x.message); } else ralat.textContent = x.message; }
      btn.disabled = false;
    };
    lukisKotak();
    dialog.replaceChildren(h('h2', { textContent: t.id ? 'Sunting topik' : 'Topik baharu' }), h('label', {}, 'Tajuk', tajuk),
      h('div', { className: 'dua' }, h('label', {}, 'Arahan kepada pelajar', arahan), h('label', {}, 'Bilangan perkataan rawak setiap pusingan', pusingan)), ruang, h('p', {}, tambah),
      topik.length > 0 && h('div', { className: 'guna' }, h('label', {}, 'Guna perkataan daripada topik lama', sumber), h('label', {}, 'Masukkan ke dalam', sasar), b('Masukkan', guna)),
      ralat, h('div', { className: 'kaki' }, b('Batal', () => dialog.close()), b('Simpan topik', simpan, 'utama')));
    dialog.showModal();
  }

  /* ---------- Tetapan ---------- */
  function halTetapan() {
    const senarai = h('textarea', { value: kelas.join('\n'), dir: 'auto' }), lama = h('input', { type: 'password', autocomplete: 'current-password' }), baru = h('input', { type: 'password', autocomplete: 'new-password' });
    return h('div', { className: 'tetap' },
      h('section', { className: 'kad' }, h('h2', { textContent: 'Senarai kelas' }), h('p', { textContent: 'Pelajar memilih daripada senarai ini, jadi nama kelas sentiasa seragam. Jika kosong, pelajar menaip sendiri.' }), h('label', {}, 'Satu kelas setiap baris', senarai),
        b('Simpan kelas', e => buat(e.target, async () => { kelas = await api('tetapan.kelas', { kelas: senarai.value.split('\n') }); senarai.value = kelas.join('\n'); maklum('Senarai kelas disimpan.'); }), 'utama')),
      h('section', { className: 'kad' }, h('h2', { textContent: 'Kata laluan' }), h('label', {}, 'Kata laluan sekarang', lama), h('label', {}, 'Kata laluan baharu, sekurang-kurangnya 8 aksara', baru),
        b('Tukar kata laluan', e => buat(e.target, async () => { sessionStorage.setItem('st-token', (await api('guru.tukar', { lama: lama.value, baru: baru.value })).token); lama.value = baru.value = ''; maklum('Kata laluan ditukar.'); }), 'utama')));
  }

  if (sedia && sessionStorage.getItem('st-token')) muat().catch(e => masuk(e.message)); else masuk();
})();
