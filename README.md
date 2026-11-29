# AnggaranKu — Situs Anggaran Rumah Tangga

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arrahman13/budget-site-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arrahman13/budget-site-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga berbahasa Indonesia untuk Keluarga Santoso —
pantau pemasukan, pengeluaran, anggaran tiap kategori, grafik tren, dan
tabungan dalam satu tempat. Semua angka dihitung langsung dari data
transaksi, bukan angka tempelan.

## Isi situs

- **Dashboard** — ringkasan November 2026: pemasukan Rp8.500.000,
  pengeluaran Rp6.875.000, sisa Rp1.625.000, tingkat tabungan 19%,
  insight otomatis, pengeluaran per kategori, dan tabungan.
- **Transaksi** — 34 transaksi November yang bisa ditambah, diubah, dan
  dihapus; filter jenis, kategori, dan pencarian; total dihitung ulang
  otomatis setiap ada perubahan.
- **Anggaran** — batas belanja 8 kategori (total Rp7.700.000) dengan
  progress bar dan sisa anggaran; batasnya bisa diubah.
- **Grafik** — tren pemasukan vs pengeluaran Juni–November 2026, donat
  pembagian pengeluaran, dan pengeluaran per minggu.
- **Tabungan** — 3 tujuan (Dana Darurat, Liburan Keluarga, DP Motor Baru)
  dengan progres; tambah dana atau buat tujuan baru.
- **Laporan** — insight (kategori terbesar, perubahan vs bulan lalu, sisa
  anggaran, rasio tabungan), 5 pengeluaran terbesar, tabel anggaran vs
  realisasi, unduh CSV, dan salin ringkasan.

## Data

Data contoh November 2026: gaji Rp7.500.000 + usaha sampingan
Rp1.000.000; pengeluaran Rp6.875.000 dari 32 transaksi yang dirinci per
kategori dan dijumlahkan persis ke totalnya. Perubahan yang Anda buat
tersimpan di peramban (localStorage) dan tidak dikirim ke mana pun;
tombol reset di halaman Laporan mengembalikan data contoh.

## Menjalankan lokal

```sh
cd app && python3 -m http.server 8129
# buka http://localhost:8129/
```

Tidak ada build step, tidak ada request jaringan: semua file ada di `app/`.

## Struktur

- `app/index.html` — kerangka situs dan navigasi
- `app/style.css` — seluruh gaya, responsif sampai lebar ponsel
- `app/data.js` — data contoh (transaksi, kategori, target tabungan)
- `app/store.js` — state, penyimpanan, dan semua hitungan
- `app/charts.js` — grafik batang, donat, dan progress bar (SVG)
- `app/views.js` — render tiap halaman dari data
- `app/main.js` — router hash dan semua aksi tombol/form
- `main.ts` — entrypoint: menyalin `app/` + `screenshots/` dan menulis `dossier.json`
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa diubah

Entri untuk [best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457).
