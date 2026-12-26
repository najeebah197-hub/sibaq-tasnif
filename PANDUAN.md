# Panduan pemasangan

## 1. Database (Google Apps Script)

1. Buka https://script.google.com dan tekan **New project**.
2. Padam kod yang ada, tampal seluruh isi `Kode.gs`, kemudian tekan **Save**.
3. Pilih fungsi **setupAppEnvironment**, tekan **Run** dan benarkan akses.
4. Dalam **Execution log**, salin **kata laluan panel guru**. Fail "Database Sibaq Tasnif" kini ada dalam Google Drive anda.
5. Tekan **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
6. Tekan **Deploy** dan salin URL yang berakhir dengan `/exec`.

## 2. Sambungkan laman

Dalam `js/config.js`, tampal URL itu di antara tanda petikan `GAS_URL: ''`.

## 3. GitHub Pages

**Settings > Pages > Deploy from a branch**, pilih **main** dan **/ (root)**, kemudian **Save**. Laman siap dalam 1 hingga 2 minit.

## Mengurus topik (`guru.html`)

- **Tambah topik**: 2 hingga 4 kotak, taip satu perkataan setiap baris. Perkataan daripada topik lama boleh dimasukkan terus.
- **Salin**: jadikan topik lama sebagai asas topik baharu.
- **Sembunyikan / Guna semula**: simpan topik dan keluarkan semula pada bila-bila masa.
- **Musim baharu**: kosongkan papan juara untuk kumpulan baharu. Rekod lama kekal.
- **Salin pautan**: pautan yang terus membuka topik itu.

## Bahasa, fon dan paparan 3D

- Pelajar menukar bahasa dengan butang **BM / EN / ع** di halaman utama.
- Butang ⚙️ membuka pilihan fon bagi setiap bahasa dan paparan **3D** atau **2D**. Pilihan disimpan pada peranti itu.
- Tajuk topik, nama kotak dan perkataan tidak diterjemah. Ia dipaparkan seperti yang ditulis oleh guru.

## Lain-lain

- Terlupa kata laluan: jalankan fungsi `resetKataLaluan` dan lihat log.
- Selepas mengubah `Kode.gs`: **Deploy > Manage deployments > Edit > New version**. URL kekal sama.
- Nama dan kelas pelajar kelihatan pada papan juara kepada sesiapa yang ada pautan. Gunakan nama panggilan jika perlu.
- Jangan kongsi fail Google Sheets atau projek Apps Script dengan pelajar.
