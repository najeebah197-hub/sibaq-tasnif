/* Sambungan database, simpanan peranti dan fungsi yang dikongsi oleh permainan dan panel guru */
(() => {
  const url = String(window.APP_CONFIG?.GAS_URL || '').trim();
  const sedia = /^https:\/\//.test(url);
  const baca = (k, asal) => { try { return JSON.parse(localStorage.getItem('st-' + k)) ?? asal; } catch { return asal; } };
  const simpan = (k, v) => { try { localStorage.setItem('st-' + k, JSON.stringify(v)); return true; } catch { return false; } };

  async function api(action, data = {}) {
    if (!sedia) throw Object.assign(new Error('Database belum disambung. Isi URL Apps Script dalam js/config.js.'), { code: 'TIADA' });
    const had = new AbortController(), t = setTimeout(() => had.abort(), 45000);
    let r;
    try {
      // text/plain mengelakkan semakan CORS yang tidak disokong Apps Script
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: had.signal,
        body: JSON.stringify({ action, data, token: sessionStorage.getItem('st-token') || '' })
      });
      r = await res.json();
    } catch { throw Object.assign(new Error('Tidak dapat menghubungi database. Semak sambungan internet.'), { code: 'TALIAN' }); }
    finally { clearTimeout(t); }
    if (!r.success) throw Object.assign(new Error(r.message), { code: r.code });
    return r.data;
  }

  // Keputusan disimpan dalam peranti dahulu. Ia dibuang hanya selepas database menerima atau menolaknya.
  let kerja = null, jam = 0;
  const giliran = () => baca('giliran', []);
  function hantar(siap) {
    if (!sedia) return Promise.resolve();
    clearTimeout(jam);
    return kerja ||= (async () => {
      await null; // tanpa ini, giliran kosong menyebabkan finally berjalan sebelum kerja diisi, lalu terkunci
      try {
        for (let r; (r = giliran()[0]);) {
          let h = null;
          try { h = await api('keputusan.simpan', r); } catch (e) { if (e.code !== 'TOLAK') throw e; }
          simpan('giliran', giliran().filter(x => x.id !== r.id));
          siap?.(r, h);
        }
      } catch { jam = setTimeout(() => hantar(siap), 6000 + Math.random() * 10000); }
      finally { kerja = null; }
    })();
  }

  // Formula ini mesti sama dengan markahKad_ dalam Kode.gs
  function markahKad(betul, kaliPertama, ms, turutan) {
    if (!betul) return 0;
    if (!kaliPertama) return 20;
    return 100 + Math.round(50 * Math.max(0, 1 - ms / 8000)) + Math.min(turutan - 1, 5) * 10;
  }

  // textContent sahaja, supaya teks topik atau nama pelajar tidak boleh menjadi kod HTML
  function h(tag, sifat = {}, ...anak) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(sifat)) {
      if (v === false || v == null) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e && k !== 'style' && k !== 'list') e[k] = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...anak.flat().filter(x => x != null && x !== false));
    return e;
  }
  const $ = s => document.querySelector(s);
  const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  const masa = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const kocok = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  window.ST = { api, sedia, baca, simpan, giliran, hantar, markahKad, h, $, uid, masa, kocok };
})();
