/* Tiga bahasa dan pilihan fon bagi setiap bahasa. Isi topik dipaparkan seperti yang ditulis oleh guru. */
window.BAHASA = {
  ms: { nama: 'Bahasa Melayu', pendek: 'BM', dir: 'ltr', fon: ['Baloo 2', 'Quicksand', 'Andika'], teks: {
    judul: 'Lumba Kelas Kata', slogan: 'Masukkan setiap perkataan ke dalam kotaknya sebelum lawan memintas anda', pelumba: 'Pelumba', nama: 'Nama', kelas: 'Kelas', pilih: 'Pilih', haiwan: 'Pilih haiwan anda', topik: 'Topik', mula: 'Mula berlumba',
    perkataan: n => n + ' perkataan', tiadaTopik: 'Tiada topik buat masa ini.', papan: 'Papan juara', pelajar: 'Pelajar', sekelas: 'Kelas', muat: 'Memuatkan...', tiadaKelas: 'Belum ada kelas.', tiadaPelajar: 'Belum ada pelumba. Jadilah juara pertama!', pelumbaN: n => n + ' pelumba', purata: 'Disusun mengikut purata markah kelas',
    markah: 'Markah', tempat: 'Tempat', masa: 'Masa', baki: 'Baki', arahan: 'Tekan kotak yang betul, atau seret perkataan ke kotaknya', arahan3d: 'Tekan gerbang atau kotak yang betul', rekodAnda: 'Rekod anda', mendahului: 'Anda mendahului!', naik: n => 'Anda naik ke tempat ' + n, turutan: n => n + ' berturut-turut',
    juaraBaharu: 'Juara baharu!', juaraPertama: 'Juara pertama!', rekodBaharu: 'Rekod baharu anda!', syabas: 'Syabas!', sampai: 'Anda sampai ke garisan penamat!', kedudukan: (a, b) => `Tempat ${a} daripada ${b}`, kurang: (n, x) => `Perlu ${n} markah lagi untuk memintas ${x}`, teratas: 'Anda di tempat pertama. Siapa boleh kejar?', terbaik: n => `Rekod terbaik anda ${n}`,
    sekali: 'Betul kali pertama', silap: 'Kesilapan', lagi: 'Lumba lagi', utama: 'Halaman utama', menyimpan: 'Menyimpan keputusan...', disimpan: 'Keputusan disimpan', peranti: 'Keputusan disimpan dalam peranti ini', berubah: 'Topik diubah semasa anda bermain, jadi keputusan ini tidak disimpan', ulang: 'Ulang kaji perkataan ini',
    bunyi: 'Bunyi', keluar: 'Keluar', tetapan: 'Tetapan', bahasa: 'Bahasa', fon: 'Fon bagi setiap bahasa', paparan: 'Paparan perlumbaan', tiga: '3D', dua: '2D', notaDua: 'Pilih 2D jika telefon terasa perlahan.', tiada3d: 'Peranti ini tidak dapat memaparkan 3D', bantu3d: '3D gagal dibuka. Dalam Chrome: Settings > System, hidupkan "Use graphics acceleration when available", kemudian buka semula Chrome.', siap: 'Siap', penyedia: 'Disediakan oleh: أ. أفيزة @ نجيبة', haiwanN: ['Kuda', 'Unta', 'Rusa', 'Harimau bintang', 'Gajah', 'Arnab', 'Harimau', 'Helang'] } },
  en: { nama: 'English', pendek: 'EN', dir: 'ltr', fon: ['Fredoka', 'Nunito', 'Comic Neue'], teks: {
    judul: 'Sorting Race', slogan: 'Put every word in its box before your rivals overtake you', pelumba: 'Racer', nama: 'Name', kelas: 'Class', pilih: 'Choose', haiwan: 'Choose your animal', topik: 'Topic', mula: 'Start the race',
    perkataan: n => n + (n === 1 ? ' word' : ' words'), tiadaTopik: 'No topics right now.', papan: 'Leaderboard', pelajar: 'Students', sekelas: 'Classes', muat: 'Loading...', tiadaKelas: 'No classes yet.', tiadaPelajar: 'No racers yet. Be the first champion!', pelumbaN: n => n + (n === 1 ? ' racer' : ' racers'), purata: 'Ranked by class average score',
    markah: 'Score', tempat: 'Place', masa: 'Time', baki: 'Left', arahan: 'Tap the right box, or drag the word into it', arahan3d: 'Tap the right gate or box', rekodAnda: 'Your best', mendahului: 'You are in the lead!', naik: n => 'You moved up to place ' + n, turutan: n => n + ' in a row',
    juaraBaharu: 'New champion!', juaraPertama: 'First champion!', rekodBaharu: 'New personal best!', syabas: 'Well done!', sampai: 'You reached the finish line!', kedudukan: (a, b) => `Place ${a} of ${b}`, kurang: (n, x) => `${n} more points to overtake ${x}`, teratas: 'You are in first place. Who can catch you?', terbaik: n => `Your best is ${n}`,
    sekali: 'Right first time', silap: 'Mistakes', lagi: 'Race again', utama: 'Home', menyimpan: 'Saving your result...', disimpan: 'Result saved', peranti: 'Result saved on this device', berubah: 'The topic changed while you were playing, so this result was not saved', ulang: 'Review these words',
    bunyi: 'Sound', keluar: 'Exit', tetapan: 'Settings', bahasa: 'Language', fon: 'Font for each language', paparan: 'Race view', tiga: '3D', dua: '2D', notaDua: 'Choose 2D if your phone feels slow.', tiada3d: 'This device cannot show 3D', bantu3d: '3D could not start. In Chrome: Settings > System, turn on "Use graphics acceleration when available", then restart Chrome.', siap: 'Done', penyedia: 'Prepared by: أ. أفيزة @ نجيبة', haiwanN: ['Horse', 'Camel', 'Deer', 'Leopard', 'Elephant', 'Rabbit', 'Tiger', 'Eagle'] } },
  ar: { nama: 'العربية', pendek: 'ع', dir: 'rtl', fon: ['Lalezar', 'Baloo Bhaijaan 2', 'Cairo', 'Amiri'], teks: {
    judul: 'سباق التصنيف', slogan: 'ضع كل كلمة في صندوقها قبل أن يسبقك المتسابقون', pelumba: 'المتسابق', nama: 'الاسم', kelas: 'الصف', pilih: 'اختر', haiwan: 'اختر حيوانك', topik: 'الموضوع', mula: 'ابدأ السباق',
    perkataan: n => 'الكلمات: ' + n, tiadaTopik: 'لا يوجد موضوع متاح الآن.', papan: 'لوحة الأبطال', pelajar: 'الطلاب', sekelas: 'الصفوف', muat: 'جارٍ التحميل...', tiadaKelas: 'لا توجد صفوف بعد.', tiadaPelajar: 'لا يوجد متسابقون بعد. كن أول بطل!', pelumbaN: n => 'المتسابقون: ' + n, purata: 'الترتيب بمتوسط نقاط الصف',
    markah: 'النقاط', tempat: 'المركز', masa: 'الوقت', baki: 'الباقي', arahan: 'اسحب الكلمة إلى صندوقها أو اضغط على الصندوق', arahan3d: 'اضغط على البوابة أو الصندوق الصحيح', rekodAnda: 'أفضل نتيجة لك', mendahului: 'أنت في الصدارة!', naik: n => 'تقدمت إلى المركز ' + n, turutan: n => n + ' متتالية',
    juaraBaharu: 'بطل جديد!', juaraPertama: 'أول بطل!', rekodBaharu: 'رقم قياسي جديد لك!', syabas: 'أحسنت!', sampai: 'وصلت إلى خط النهاية!', kedudukan: (a, b) => `المركز ${a} من ${b}`, kurang: (n, x) => `النقاط اللازمة لتجاوز ${x}: ${n}`, teratas: 'أنت في المركز الأول. من يستطيع اللحاق بك؟', terbaik: n => `أفضل نتيجة لك ${n}`,
    sekali: 'من أول مرة', silap: 'الأخطاء', lagi: 'سباق آخر', utama: 'الرئيسية', menyimpan: 'جارٍ حفظ النتيجة...', disimpan: 'حُفظت النتيجة', peranti: 'حُفظت النتيجة في هذا الجهاز', berubah: 'تغيّر الموضوع أثناء اللعب، فلم تُحفظ النتيجة', ulang: 'راجع هذه الكلمات',
    bunyi: 'الصوت', keluar: 'خروج', tetapan: 'الإعدادات', bahasa: 'اللغة', fon: 'الخط لكل لغة', paparan: 'عرض السباق', tiga: 'ثلاثي الأبعاد', dua: 'ثنائي الأبعاد', notaDua: 'اختر العرض الثنائي إذا كان الهاتف بطيئًا.', tiada3d: 'لا يستطيع هذا الجهاز عرض السباق ثلاثي الأبعاد', bantu3d: 'تعذّر تشغيل العرض ثلاثي الأبعاد. في Chrome افتح Settings > System وفعّل "Use graphics acceleration when available" ثم أعد تشغيل Chrome.', siap: 'تم', penyedia: 'إعداد: أ. أفيزة @ نجيبة', haiwanN: ['حصان', 'جمل', 'غزال', 'نمر أرقط', 'فيل', 'أرنب', 'ببر', 'نسر'] } }
};
(() => {
  const { baca, simpan } = ST, B = window.BAHASA;
  let kini = baca('bahasa', 'ar'); if (!B[kini]) kini = 'ar';
  const fon = Object.fromEntries(Object.keys(B).map(b => { const f = baca('fon', {})[b]; return [b, B[b].fon.includes(f) ? f : B[b].fon[0]]; }));
  // Tulisan Arab dalam antara muka Melayu atau Inggeris mengikut fon Arab yang dipilih, dan sebaliknya
  const susunan = f => f === 'Amiri' ? '"Amiri"' : `"${f}"`;
  function terap() {
    const r = document.documentElement, dua = kini === 'ar' ? 'ms' : 'ar', isi = b => fon[b] === 'Lalezar' ? 'Baloo Bhaijaan 2' : fon[b];
    r.lang = kini; r.dir = B[kini].dir;
    r.style.setProperty('--judul', `${susunan(fon[kini])},${susunan(fon[dua])},sans-serif`);
    r.style.setProperty('--huruf', `${susunan(isi(kini))},${susunan(isi(dua))},Tahoma,sans-serif`);
    const T = B[kini].teks; document.title = T.judul;
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = T[e.dataset.t]);
    document.querySelectorAll('[data-l]').forEach(e => { e.setAttribute('aria-label', T[e.dataset.l]); e.title = T[e.dataset.l]; });
  }
  window.BH = {
    get t() { return B[kini].teks; }, get kini() { return kini; }, get rtl() { return B[kini].dir === 'rtl'; }, fon, terap,
    tukar(b) { kini = b; simpan('bahasa', b); terap(); }, tukarFon(b, f) { fon[b] = f; simpan('fon', fon); terap(); }
  };
  terap();
})();
