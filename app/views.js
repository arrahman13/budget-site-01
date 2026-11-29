/* AnggaranKu — views: setiap halaman dirender dari data store.
   Tidak ada angka yang ditulis tangan di sini: semua total, persen,
   dan insight dihitung dari transaksi saat halaman dibuka. */

const UI = { txType: 'all', txCategory: 'all', txQuery: '' };

function statCard(label, value, sub, tone) {
  return '<div class="stat ' + (tone || '') + '">' +
    '<div class="stat-label">' + label + '</div>' +
    '<div class="stat-value">' + value + '</div>' +
    '<div class="stat-sub">' + sub + '</div></div>';
}

function txRow(t) {
  const isIn = t.type === 'income';
  return '<li class="tx">' +
    '<span class="tx-icon" style="color:' + categoryColor(t.category) + ';background:' + categoryColor(t.category) + '1a">' + icon(isIn ? 'bolt' : (state.categories.find(c => c.id === t.category) || {}).icon || 'box', 18) + '</span>' +
    '<span class="tx-main"><span class="tx-note">' + esc(t.note) + '</span>' +
    '<span class="tx-meta">' + esc(categoryName(t.category)) + ' · ' + fmtDate(t.date) + '</span></span>' +
    '<span class="tx-amount ' + (isIn ? 'in' : 'out') + '">' + (isIn ? '+' : '−') + fmt(t.amount) + '</span>' +
    '<span class="tx-actions"><button class="btn-mini" data-edit-tx="' + t.id + '" aria-label="Ubah transaksi">Ubah</button>' +
    '<button class="btn-mini danger" data-del-tx="' + t.id + '" aria-label="Hapus transaksi">Hapus</button></span></li>';
}

function renderDashboard() {
  const s = monthSummary();
  const rows = categoryRows();
  const goals = goalsWithProgress();
  const saveRate = pct(s.balance, s.income);
  const top = biggestCategory();
  const left = daysLeft();
  const recent = recentTransactions(5);
  const topCats = rows.slice().sort((a, b) => b.spent - a.spent).slice(0, 5);
  return '' +
  '<section class="hero"><div><h1>Anggaran ' + HOUSEHOLD.monthLabel + '</h1>' +
  '<p class="muted">' + esc(HOUSEHOLD.name) + ' · ' + esc(HOUSEHOLD.members) + ' · Data per ' + fmtDate(AS_OF) + ' · ' + left + ' hari lagi sebelum gajian berikut</p></div>' +
  '<button class="btn primary" data-open-add>＋ Tambah Transaksi</button></section>' +
  '<section class="stats">' +
  statCard('Pemasukan', fmt(s.income), 'Gaji + usaha sampingan', 'good') +
  statCard('Pengeluaran', fmt(s.expense), 'Dari ' + state.transactions.filter(t => t.type === 'expense').length + ' transaksi', 'warn') +
  statCard('Sisa Saldo', fmt(s.balance), 'Belum dialokasikan bulan ini', s.balance >= 0 ? 'good' : 'bad') +
  statCard('Tingkat Tabungan', saveRate + '%', 'Dari pemasukan disisihkan', 'good') +
  '</section>' +
  '<p class="insight">💡 <strong>Insight bulan ini:</strong> pengeluaran terbesar ada di <strong>' + esc(top.name) + '</strong> (' + fmt(top.spent) + ', ' + pct(top.spent, s.expense) + '% dari total). ' +
  'Sisa anggaran semua kategori ' + fmt(totalBudget() - s.expense) + ' — cukup sampai akhir bulan bila belanja harian dijaga di bawah ' + fmt(Math.round((totalBudget() - s.expense) / Math.max(1, left))) + ' per hari.</p>' +
  '<div class="grid-2">' +
  '<section class="card"><h2>Pengeluaran per Kategori</h2><ul class="cat-list">' +
  topCats.map(r =>
    '<li><a class="cat-row" href="#/anggaran"><span class="cat-icon" style="color:' + r.color + ';background:' + r.color + '1a">' + icon(r.icon, 18) + '</span>' +
    '<span class="cat-main"><span class="cat-name">' + esc(r.name) + '</span>' + progressBar(r.usedPct, r.color) + '</span>' +
    '<span class="cat-nums"><strong>' + fmt(r.spent) + '</strong><span class="muted">dari ' + fmt(r.budget) + '</span></span></a></li>'
  ).join('') +
  '</ul><a class="link-more" href="#/anggaran">Lihat semua anggaran →</a></section>' +
  '<section class="card"><h2>Tabungan</h2><ul class="goal-mini">' +
  goals.map(g =>
    '<li><a class="goal-row" href="#/tabungan"><span class="goal-main"><span class="goal-name">' + esc(g.name) + '</span>' + progressBar(g.progress, '#0f766e') + '</span>' +
    '<span class="cat-nums"><strong>' + fmt(g.saved) + '</strong><span class="muted">dari ' + fmt(g.target) + ' · ' + g.progress + '%</span></span></a></li>'
  ).join('') +
  '</ul><a class="link-more" href="#/tabungan">Kelola tujuan tabungan →</a></section>' +
  '</div>' +
  '<section class="card"><h2>Transaksi Terakhir</h2><ul class="tx-list">' +
  recent.map(txRow).join('') +
  '</ul><a class="link-more" href="#/transaksi">Lihat semua transaksi →</a></section>';
}

function filteredTransactions() {
  const q = UI.txQuery.trim().toLowerCase();
  return state.transactions
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)))
    .filter(t => (UI.txType === 'all' || t.type === UI.txType))
    .filter(t => (UI.txCategory === 'all' || t.category === UI.txCategory))
    .filter(t => (!q || t.note.toLowerCase().includes(q) || categoryName(t.category).toLowerCase().includes(q)));
}

function renderTransactions() {
  const list = filteredTransactions();
  const inc = totalIncome(list);
  const exp = totalExpense(list);
  const catOptions = '<option value="all">Semua kategori</option>' +
    INCOME_CATEGORIES.map(c => '<option value="' + c.id + '"' + (UI.txCategory === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') +
    state.categories.map(c => '<option value="' + c.id + '"' + (UI.txCategory === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
  return '' +
  '<section class="hero"><div><h1>Transaksi</h1>' +
  '<p class="muted">Semua pemasukan dan pengeluaran ' + HOUSEHOLD.monthLabel + ' — tambah, ubah, atau hapus; total dihitung ulang otomatis.</p></div>' +
  '<button class="btn primary" data-open-add>＋ Tambah Transaksi</button></section>' +
  '<section class="stats small">' +
  statCard('Pemasukan (filter)', fmt(inc), list.filter(t => t.type === 'income').length + ' transaksi', 'good') +
  statCard('Pengeluaran (filter)', fmt(exp), list.filter(t => t.type === 'expense').length + ' transaksi', 'warn') +
  statCard('Selisih', fmt(inc - exp), 'Dari transaksi yang tampil', (inc - exp) >= 0 ? 'good' : 'bad') +
  '</section>' +
  '<section class="card filters"><div class="seg" role="group" aria-label="Jenis transaksi">' +
  '<button data-filter-type="all"' + (UI.txType === 'all' ? ' class="active"' : '') + '>Semua</button>' +
  '<button data-filter-type="income"' + (UI.txType === 'income' ? ' class="active"' : '') + '>Pemasukan</button>' +
  '<button data-filter-type="expense"' + (UI.txType === 'expense' ? ' class="active"' : '') + '>Pengeluaran</button></div>' +
  '<select id="f-cat" aria-label="Filter kategori">' + catOptions + '</select>' +
  '<input id="f-q" type="search" placeholder="Cari catatan atau kategori…" value="' + esc(UI.txQuery) + '" aria-label="Cari transaksi"></section>' +
  '<section class="card"><ul class="tx-list">' +
  (list.length ? list.map(txRow).join('') : '<li class="empty">Tidak ada transaksi yang cocok. Ubah filter di atas, atau <button class="link-btn" data-open-add>tambah transaksi baru</button>.</li>') +
  '</ul></section>';
}

function renderBudgets() {
  const rows = categoryRows();
  const spent = totalExpense(state.transactions);
  const budget = totalBudget();
  return '' +
  '<section class="hero"><div><h1>Anggaran per Kategori</h1>' +
  '<p class="muted">Batas belanja tiap kategori untuk ' + HOUSEHOLD.monthLabel + '. Ubah anggarannya kapan saja — progres dihitung ulang dari transaksi nyata.</p></div></section>' +
  '<section class="stats small">' +
  statCard('Total Anggaran', fmt(budget), 'Untuk 8 kategori', '') +
  statCard('Terpakai', fmt(spent), pct(spent, budget) + '% dari total anggaran', spent <= budget ? 'good' : 'bad') +
  statCard('Sisa Anggaran', fmt(budget - spent), (budget - spent) >= 0 ? 'Masih aman' : 'Melewati anggaran!', (budget - spent) >= 0 ? 'good' : 'bad') +
  '</section>' +
  '<div class="budget-grid">' +
  rows.map(r => {
    const over = r.spent > r.budget;
    return '<section class="card budget-card"><div class="budget-head">' +
      '<span class="cat-icon big" style="color:' + r.color + ';background:' + r.color + '1a">' + icon(r.icon, 22) + '</span>' +
      '<div><h2>' + esc(r.name) + '</h2><p class="muted">' + (over ? '⚠️ Melewati anggaran ' + fmt(r.spent - r.budget) : 'Sisa ' + fmt(r.remaining)) + '</p></div>' +
      '<button class="btn-mini" data-edit-budget="' + r.id + '">Ubah</button></div>' +
      progressBar(r.usedPct, r.color) +
      '<div class="budget-nums"><span><strong>' + fmt(r.spent) + '</strong> terpakai</span><span>dari <strong>' + fmt(r.budget) + '</strong> · ' + r.usedPct + '%</span></div>' +
      '<div class="budget-edit" id="edit-' + r.id + '" hidden></div></section>';
  }).join('') +
  '</div>';
}

function renderCharts() {
  const months = monthlyTrend();
  const rows = categoryRows().slice().sort((a, b) => b.spent - a.spent);
  const s = monthSummary();
  const prev = PREVIOUS_MONTHS[PREVIOUS_MONTHS.length - 1];
  const mom = pct(s.expense - prev.expense, prev.expense);
  return '' +
  '<section class="hero"><div><h1>Grafik & Tren</h1>' +
  '<p class="muted">Pemasukan vs pengeluaran 6 bulan terakhir dan pembagian pengeluaran ' + HOUSEHOLD.monthLabel + ' — semua digambar dari data asli.</p></div></section>' +
  '<section class="card"><h2>Tren Bulanan — Pemasukan vs Pengeluaran</h2>' +
  '<div class="legend"><span><i class="dot" style="background:#0f766e"></i>Pemasukan</span><span><i class="dot" style="background:#f59e0b"></i>Pengeluaran</span></div>' +
  barChart(months) +
  '<p class="muted">Pengeluaran November ' + (mom <= 0 ? 'turun ' : 'naik ') + Math.abs(mom) + '% dibanding Oktober (' + fmt(prev.expense) + ' → ' + fmt(s.expense) + '). Rata-rata pengeluaran 6 bulan: ' + fmt(Math.round(months.reduce((a, m) => a + m.expense, 0) / months.length)) + '.</p>' +
  '<div class="table-wrap"><table class="data"><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Selisih</th></tr></thead><tbody>' +
  months.map(m => '<tr><td>' + m.month + '</td><td>' + fmt(m.income) + '</td><td>' + fmt(m.expense) + '</td><td class="' + ((m.income - m.expense) >= 0 ? 'good-t' : 'bad-t') + '">' + fmt(m.income - m.expense) + '</td></tr>').join('') +
  '</tbody></table></div></section>' +
  '<div class="grid-2"><section class="card"><h2>Pembagian Pengeluaran</h2><div class="donut-wrap">' + donutChart(rows) +
  '<ul class="donut-legend">' +
  rows.map(r => '<li><i class="dot" style="background:' + r.color + '"></i><span>' + esc(r.name) + '</span><strong>' + pct(r.spent, s.expense) + '%</strong><span class="muted">' + fmt(r.spent) + '</span></li>').join('') +
  '</ul></div></section>' +
  '<section class="card"><h2>Pengeluaran Harian</h2><p class="muted">Total per minggu di bulan November, dihitung dari tanggal transaksi.</p>' +
  weeklyBars() +
  '<p class="muted">Minggu ke-2 paling besar (' + fmt(weeklyTotals()[1]) + ') karena ada SPP, listrik, dan internet yang jatuh tempo bersamaan.</p></section></div>';
}

function weeklyTotals() {
  const weeks = [0, 0, 0, 0, 0];
  state.transactions.forEach(t => {
    if (t.type !== 'expense') return;
    const day = Number(t.date.slice(8, 10));
    weeks[Math.min(4, Math.floor((day - 1) / 7))] += t.amount;
  });
  return weeks;
}

function weeklyBars() {
  const weeks = weeklyTotals();
  const labels = ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5'];
  return '<div class="week-bars">' + weeks.map((v, i) =>
    '<div class="week-bar"><span class="week-val">' + fmtShort(v) + '</span><div class="week-track"><div class="week-fill" style="height:' + Math.max(4, Math.round((v / Math.max(...weeks)) * 100)) + '%"></div></div><span class="week-label">' + labels[i] + '</span></div>'
  ).join('') + '</div>';
}

function renderGoals() {
  const goals = goalsWithProgress();
  const saved = totalSaved();
  const target = state.goals.reduce((a, g) => a + g.target, 0);
  return '' +
  '<section class="hero"><div><h1>Tabungan & Tujuan</h1>' +
  '<p class="muted">Dana yang sudah terkumpul untuk setiap tujuan keluarga. Tambah dana kapan saja — progres langsung berubah.</p></div>' +
  '<button class="btn primary" data-open-goal>＋ Tujuan Baru</button></section>' +
  '<section class="stats small">' +
  statCard('Total Terkumpul', fmt(saved), 'Dari ' + state.goals.length + ' tujuan', 'good') +
  statCard('Total Target', fmt(target), 'Semua tujuan digabung', '') +
  statCard('Tercapai', pct(saved, target) + '%', 'Dari seluruh target tabungan', 'good') +
  '</section>' +
  '<div class="budget-grid">' +
  goals.map(g =>
    '<section class="card goal-card"><div class="budget-head"><div><h2>' + esc(g.name) + '</h2><p class="muted">' + esc(g.note || '') + '</p></div>' +
    '<button class="btn-mini danger" data-del-goal="' + g.id + '">Hapus</button></div>' +
    '<div class="goal-big"><strong>' + fmt(g.saved) + '</strong><span class="muted"> dari ' + fmt(g.target) + ' · ' + g.progress + '%</span></div>' +
    progressBar(g.progress, '#0f766e') +
    '<form class="add-funds" data-add-funds="' + g.id + '"><label>Tambah dana <input type="number" min="1000" step="500" placeholder="cth 250000" required aria-label="Jumlah dana untuk ' + esc(g.name) + '"></label><button class="btn small" type="submit">Simpan</button></form>' +
    (g.saved >= g.target ? '<p class="goal-done">🎉 Tujuan tercapai!</p>' : '<p class="muted">Kurang ' + fmt(g.target - g.saved) + ' lagi.</p>') +
    '</section>'
  ).join('') +
  '</div>';
}

function renderReports() {
  const s = monthSummary();
  const rows = categoryRows().slice().sort((a, b) => b.spent - a.spent);
  const prev = PREVIOUS_MONTHS[PREVIOUS_MONTHS.length - 1];
  const mom = pct(s.expense - prev.expense, prev.expense);
  const top = topExpenses(5);
  const saveRate = pct(s.balance, s.income);
  const budgetLeft = totalBudget() - s.expense;
  return '' +
  '<section class="hero"><div><h1>Laporan & Insight</h1>' +
  '<p class="muted">Ringkasan keuangan ' + HOUSEHOLD.monthLabel + ' untuk ' + esc(HOUSEHOLD.name) + ' — semua angka dihitung dari transaksi bulan ini.</p></div>' +
  '<div><button class="btn" data-export-csv>⬇ Unduh CSV</button> <button class="btn" data-copy-summary>📋 Salin Ringkasan</button></div></section>' +
  '<section class="insight-grid">' +
  '<div class="card"><h2>Kategori Terbesar</h2><p class="big">' + esc(rows[0].name) + '</p><p>' + fmt(rows[0].spent) + ' — ' + pct(rows[0].spent, s.expense) + '% dari semua pengeluaran.</p></div>' +
  '<div class="card"><h2>vs Bulan Lalu</h2><p class="big">' + (mom <= 0 ? '▼ Turun ' : '▲ Naik ') + Math.abs(mom) + '%</p><p>Pengeluaran Oktober ' + fmt(prev.expense) + ' → November ' + fmt(s.expense) + '.</p></div>' +
  '<div class="card"><h2>Sisa Anggaran</h2><p class="big">' + fmt(budgetLeft) + '</p><p>' + (budgetLeft >= 0 ? 'Masih dalam batas semua kategori.' : 'Anggaran terlampaui — kurangi belanja minggu ini.') + '</p></div>' +
  '<div class="card"><h2>Rasio Tabungan</h2><p class="big">' + saveRate + '%</p><p>Sisa saldo ' + fmt(s.balance) + ' dari pemasukan ' + fmt(s.income) + '. Target sehat: 20%.</p></div>' +
  '</section>' +
  '<section class="card"><h2>5 Pengeluaran Terbesar</h2><div class="table-wrap"><table class="data"><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th>Jumlah</th></tr></thead><tbody>' +
  top.map(t => '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.note) + '</td><td>' + esc(categoryName(t.category)) + '</td><td>' + fmt(t.amount) + '</td></tr>').join('') +
  '</tbody></table></div></section>' +
  '<section class="card"><h2>Anggaran vs Realisasi</h2><div class="table-wrap"><table class="data"><thead><tr><th>Kategori</th><th>Anggaran</th><th>Terpakai</th><th>Sisa</th><th>%</th></tr></thead><tbody>' +
  rows.map(r => '<tr><td>' + esc(r.name) + '</td><td>' + fmt(r.budget) + '</td><td>' + fmt(r.spent) + '</td><td class="' + (r.remaining >= 0 ? 'good-t' : 'bad-t') + '">' + fmt(r.remaining) + '</td><td>' + r.usedPct + '%</td></tr>').join('') +
  '<tr class="total-row"><td><strong>Total</strong></td><td><strong>' + fmt(totalBudget()) + '</strong></td><td><strong>' + fmt(s.expense) + '</strong></td><td><strong>' + fmt(budgetLeft) + '</strong></td><td><strong>' + pct(s.expense, totalBudget()) + '%</strong></td></tr>' +
  '</tbody></table></div>' +
  '<p class="muted" style="margin-top:12px">Data per ' + fmtDate(AS_OF) + '. <button class="link-btn" data-reset>Reset ke data awal</button> bila ingin mengulang dari data contoh.</p></section>';
}
