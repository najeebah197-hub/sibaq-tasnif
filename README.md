# سباق التصنيف (Sibaq Tasnif)

Permainan mengelaskan perkataan, dalam bentuk perlumbaan. Pelajar berlumba dengan rakaman permainan sebenar rakan mereka. Laman statik (GitHub Pages) dengan database Google Sheets melalui Apps Script.

- `index.html`: permainan. `index.html?t=ID` membuka topik tertentu.
- `guru.html`: panel guru (keputusan, analisis, topik, tetapan)
- `js/config.js`: URL database
- `js/topik-asas.js`: topik asal, digunakan jika database belum disambung
- `js/bahasa.js`: teks Bahasa Melayu, Inggeris dan Arab, serta senarai fon bagi setiap bahasa
- `js/arena3d.js`, `js/haiwan3d.js`: stadium dan haiwan 3D. Jika peranti tidak menyokong WebGL, permainan menggunakan paparan 2D.
- `vendor/`: three.js (lesen MIT). Fon dalam `fonts/`: SIL Open Font License.

`Kode.gs` tidak disimpan di sini. Lihat [PANDUAN.md](PANDUAN.md).

Kandungan asal: أ. أفيزة @ نجيبة
