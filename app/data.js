/* AnggaranKu — data awal Keluarga Santoso, November 2026.
   Semua angka di situs dihitung dari data ini, jadi setiap total yang
   tampil di layar selalu sama dengan jumlah transaksi di bawah.
   Pemasukan November: Rp8.500.000. Pengeluaran November: Rp6.875.000.
   Sisa: Rp1.625.000. */

const AS_OF = '2026-11-28'; // tanggal data terakhir diperbarui
const HOUSEHOLD = {
  name: 'Keluarga Santoso',
  members: 'Ayah, Ibu, dan 2 anak',
  monthLabel: 'November 2026',
  monthDays: 30
};

const CATEGORIES = [
  { id: 'belanja',    name: 'Belanja Harian',     budget: 2000000, color: '#059669', icon: 'cart' },
  { id: 'makan',      name: 'Makan & Minum',      budget: 1200000, color: '#ea580c', icon: 'food' },
  { id: 'transport',  name: 'Transportasi',       budget: 800000,  color: '#2563eb', icon: 'bus' },
  { id: 'tagihan',    name: 'Tagihan & Utilitas', budget: 1500000, color: '#7c3aed', icon: 'bolt' },
  { id: 'pendidikan', name: 'Pendidikan',         budget: 1000000, color: '#db2777', icon: 'book' },
  { id: 'kesehatan',  name: 'Kesehatan',          budget: 500000,  color: '#0891b2', icon: 'health' },
  { id: 'hiburan',    name: 'Hiburan',            budget: 400000,  color: '#dc2626', icon: 'film' },
  { id: 'lainnya',    name: 'Lainnya',            budget: 300000,  color: '#64748b', icon: 'box' }
];

const INCOME_CATEGORIES = [
  { id: 'gaji',  name: 'Gaji' },
  { id: 'usaha', name: 'Usaha Sampingan' }
];

/* Bulan-bulan sebelum November, untuk grafik tren (agregat bulanan). */
const PREVIOUS_MONTHS = [
  { month: 'Jun 2026', income: 8200000, expense: 6900000 },
  { month: 'Jul 2026', income: 8500000, expense: 7100000 },
  { month: 'Agu 2026', income: 8500000, expense: 6600000 },
  { month: 'Sep 2026', income: 8500000, expense: 7300000 },
  { month: 'Okt 2026', income: 8500000, expense: 6950000 }
];

const GOALS_SEED = [
  { id: 'g-darurat', name: 'Dana Darurat',        target: 10000000, saved: 6250000, note: 'Target 6x pengeluaran bulanan' },
  { id: 'g-liburan', name: 'Liburan Keluarga',    target: 5000000,  saved: 2750000, note: 'Liburan akhir tahun ke pantai' },
  { id: 'g-motor',   name: 'DP Motor Baru',       target: 8000000,  saved: 1200000, note: 'Ganti motor lama yang sering mogok' }
];

/* Transaksi November 2026. Jumlah per kategori:
   belanja 1.845.000 | makan 1.062.500 | transport 742.000
   tagihan 1.485.000 | pendidikan 950.000 | kesehatan 325.000
   hiburan 285.000 | lainnya 180.500 — total pengeluaran 6.875.000. */
const TRANSACTIONS_SEED = [
  { id: 't01', type: 'income',  category: 'gaji',       amount: 7500000, date: '2026-11-01', note: 'Gaji bulanan — PT Nusantara Jaya' },
  { id: 't02', type: 'expense', category: 'transport',  amount: 150000,  date: '2026-11-01', note: 'Bensin motor' },
  { id: 't03', type: 'expense', category: 'belanja',    amount: 320000,  date: '2026-11-02', note: 'Belanja pasar pagi' },
  { id: 't04', type: 'expense', category: 'makan',      amount: 45000,   date: '2026-11-03', note: 'Warung makan siang' },
  { id: 't05', type: 'expense', category: 'pendidikan', amount: 600000,  date: '2026-11-03', note: 'SPP sekolah anak' },
  { id: 't06', type: 'expense', category: 'makan',      amount: 30000,   date: '2026-11-04', note: 'Jajan anak sekolah' },
  { id: 't07', type: 'expense', category: 'belanja',    amount: 485000,  date: '2026-11-05', note: 'Belanja mingguan supermarket' },
  { id: 't08', type: 'expense', category: 'hiburan',    amount: 85000,   date: '2026-11-05', note: 'Langganan streaming' },
  { id: 't09', type: 'expense', category: 'tagihan',    amount: 450000,  date: '2026-11-06', note: 'Listrik PLN' },
  { id: 't10', type: 'expense', category: 'tagihan',    amount: 180000,  date: '2026-11-06', note: 'Air PDAM' },
  { id: 't11', type: 'expense', category: 'tagihan',    amount: 350000,  date: '2026-11-07', note: 'Internet rumah' },
  { id: 't12', type: 'expense', category: 'makan',      amount: 385000,  date: '2026-11-08', note: 'Makan malam keluarga' },
  { id: 't13', type: 'expense', category: 'pendidikan', amount: 175000,  date: '2026-11-08', note: 'Buku & alat tulis' },
  { id: 't14', type: 'expense', category: 'belanja',    amount: 275000,  date: '2026-11-09', note: 'Belanja pasar pagi' },
  { id: 't15', type: 'expense', category: 'kesehatan',  amount: 125000,  date: '2026-11-09', note: 'Obat & vitamin apotek' },
  { id: 't16', type: 'expense', category: 'transport',  amount: 150000,  date: '2026-11-10', note: 'Bensin motor' },
  { id: 't17', type: 'expense', category: 'tagihan',    amount: 255000,  date: '2026-11-10', note: 'BPJS Kesehatan' },
  { id: 't18', type: 'expense', category: 'makan',      amount: 62500,   date: '2026-11-11', note: 'Sarapan & kopi' },
  { id: 't19', type: 'expense', category: 'transport',  amount: 62000,   date: '2026-11-12', note: 'Parkir & tol' },
  { id: 't20', type: 'expense', category: 'lainnya',    amount: 180500,  date: '2026-11-13', note: 'Perbaikan keran dapur' },
  { id: 't21', type: 'expense', category: 'makan',      amount: 85000,   date: '2026-11-14', note: 'Warung makan siang' },
  { id: 't22', type: 'expense', category: 'pendidikan', amount: 175000,  date: '2026-11-14', note: 'Les tambahan matematika' },
  { id: 't23', type: 'income',  category: 'usaha',      amount: 1000000, date: '2026-11-15', note: 'Usaha sampingan — katering akhir pekan' },
  { id: 't24', type: 'expense', category: 'tagihan',    amount: 250000,  date: '2026-11-15', note: 'Pulsa & paket data' },
  { id: 't25', type: 'expense', category: 'belanja',    amount: 410000,  date: '2026-11-16', note: 'Belanja mingguan supermarket' },
  { id: 't26', type: 'expense', category: 'kesehatan',  amount: 200000,  date: '2026-11-17', note: 'Periksa dokter keluarga' },
  { id: 't27', type: 'expense', category: 'makan',      amount: 275000,  date: '2026-11-18', note: 'Makan malam keluarga' },
  { id: 't28', type: 'expense', category: 'transport',  amount: 150000,  date: '2026-11-19', note: 'Bensin motor' },
  { id: 't29', type: 'expense', category: 'makan',      amount: 25000,   date: '2026-11-20', note: 'Jajan anak sekolah' },
  { id: 't30', type: 'expense', category: 'transport',  amount: 230000,  date: '2026-11-21', note: 'Servis motor berkala' },
  { id: 't31', type: 'expense', category: 'hiburan',    amount: 200000,  date: '2026-11-22', note: 'Bioskop keluarga' },
  { id: 't32', type: 'expense', category: 'belanja',    amount: 355000,  date: '2026-11-23', note: 'Belanja pasar pagi' },
  { id: 't33', type: 'expense', category: 'makan',      amount: 95000,   date: '2026-11-25', note: 'Warung makan siang' },
  { id: 't34', type: 'expense', category: 'makan',      amount: 60000,   date: '2026-11-27', note: 'Kopi & camilan' }
];
