/* AnggaranKu — main: router hash, event delegation, dan form.
   Semua tombol di situs ini terhubung ke aksi nyata di bawah. */

const ROUTES = {
  '': renderDashboard,
  'dashboard': renderDashboard,
  'transaksi': renderTransactions,
  'anggaran': renderBudgets,
  'grafik': renderCharts,
  'tabungan': renderGoals,
  'laporan': renderReports
};

const TITLES = {
  'dashboard': 'Dashboard',
  'transaksi': 'Transaksi',
  'anggaran': 'Anggaran',
  'grafik': 'Grafik',
  'tabungan': 'Tabungan',
  'laporan': 'Laporan'
};

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  const key = route === '' ? 'dashboard' : route;
  document.querySelectorAll('.nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.route === key);
  });
  document.title = 'AnggaranKu — ' + TITLES[key];
  app.innerHTML = ROUTES[route]();
  window.scrollTo(0, 0);
}

function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2600);
}

function closeModal() {
  modalRoot.innerHTML = '';
  modalRoot.hidden = true;
}

function txFormHTML(tx) {
  const editing = Boolean(tx);
  const catOptions = (type) => {
    const list = type === 'income' ? INCOME_CATEGORIES : state.categories;
    return list.map(c => '<option value="' + c.id + '"' + (tx && tx.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('');
  };
  const type = tx ? tx.type : 'expense';
  return '<div class="modal-backdrop" data-close-modal><div class="modal" role="dialog" aria-modal="true" aria-label="' + (editing ? 'Ubah transaksi' : 'Tambah transaksi') + '">' +
    '<h2>' + (editing ? 'Ubah Transaksi' : 'Tambah Transaksi') + '</h2>' +
    '<form id="tx-form" data-edit-id="' + (tx ? tx.id : '') + '">' +
    '<label>Jenis<select name="type" id="tx-type">' +
    '<option value="expense"' + (type === 'expense' ? ' selected' : '') + '>Pengeluaran</option>' +
    '<option value="income"' + (type === 'income' ? ' selected' : '') + '>Pemasukan</option></select></label>' +
    '<label>Kategori<select name="category" id="tx-cat">' + catOptions(type) + '</select></label>' +
    '<label>Jumlah (Rp)<input type="number" name="amount" min="100" step="100" required value="' + (tx ? tx.amount : '') + '" placeholder="cth 150000"></label>' +
    '<label>Tanggal<input type="date" name="date" required value="' + (tx ? tx.date : AS_OF) + '" min="2026-11-01" max="2026-11-30"></label>' +
    '<label>Catatan<input type="text" name="note" maxlength="80" required value="' + (tx ? esc(tx.note) : '') + '" placeholder="cth Belanja pasar pagi"></label>' +
    '<div class="modal-actions"><button type="button" class="btn" data-close-modal>Batal</button>' +
    '<button type="submit" class="btn primary">' + (editing ? 'Simpan Perubahan' : 'Tambah') + '</button></div>' +
    '</form></div></div>';
}

function goalFormHTML() {
  return '<div class="modal-backdrop" data-close-modal><div class="modal" role="dialog" aria-modal="true" aria-label="Tujuan tabungan baru">' +
    '<h2>Tujuan Tabungan Baru</h2>' +
    '<form id="goal-form">' +
    '<label>Nama tujuan<input type="text" name="name" maxlength="40" required placeholder="cth Dana Pendidikan"></label>' +
    '<label>Target (Rp)<input type="number" name="target" min="100000" step="50000" required placeholder="cth 5000000"></label>' +
    '<label>Sudah terkumpul (Rp)<input type="number" name="saved" min="0" step="50000" value="0"></label>' +
    '<label>Catatan<input type="text" name="note" maxlength="80" placeholder="cth Untuk tahun ajaran baru"></label>' +
    '<div class="modal-actions"><button type="button" class="btn" data-close-modal>Batal</button>' +
    '<button type="submit" class="btn primary">Buat Tujuan</button></div>' +
    '</form></div></div>';
}

function openModal(html) {
  modalRoot.innerHTML = html;
  modalRoot.hidden = false;
  const first = modalRoot.querySelector('input, select');
  if (first) first.focus();
}

function exportCSV() {
  const head = 'Tanggal,Jenis,Kategori,Catatan,Jumlah (Rp)\n';
  const lines = state.transactions
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map(t => [t.date, t.type === 'income' ? 'Pemasukan' : 'Pengeluaran', categoryName(t.category), '"' + t.note.replace(/"/g, '""') + '"', t.amount].join(','));
  const blob = new Blob([head + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'transaksi-november-2026.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('CSV ' + state.transactions.length + ' transaksi diunduh.');
}

function summaryText() {
  const s = monthSummary();
  const top = biggestCategory();
  const lines = [
    'Ringkasan Keuangan ' + HOUSEHOLD.name + ' — ' + HOUSEHOLD.monthLabel,
    'Pemasukan: ' + fmt(s.income),
    'Pengeluaran: ' + fmt(s.expense),
    'Sisa saldo: ' + fmt(s.balance) + ' (' + pct(s.balance, s.income) + '% dari pemasukan)',
    'Kategori terbesar: ' + top.name + ' (' + fmt(top.spent) + ')',
    'Total tabungan terkumpul: ' + fmt(totalSaved()),
    'Data per ' + fmtDate(AS_OF) + '.'
  ];
  return lines.join('\n');
}

async function copySummary() {
  const text = summaryText();
  try {
    await navigator.clipboard.writeText(text);
    toast('Ringkasan disalin ke clipboard.');
  } catch (err) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Ringkasan disalin ke clipboard.');
  }
}

/* ---------- events (delegation, satu listener untuk semua klik) ---------- */

document.addEventListener('click', (e) => {
  const closeBtn = e.target.closest('[data-close-modal]');
  if (closeBtn && (closeBtn.classList.contains('modal-backdrop') || closeBtn.tagName === 'BUTTON')) {
    if (e.target === closeBtn || closeBtn.tagName === 'BUTTON') closeModal();
    return;
  }
  const addBtn = e.target.closest('[data-open-add]');
  if (addBtn) { openModal(txFormHTML(null)); return; }
  const goalBtn = e.target.closest('[data-open-goal]');
  if (goalBtn) { openModal(goalFormHTML()); return; }
  const editBtn = e.target.closest('[data-edit-tx]');
  if (editBtn) {
    const tx = state.transactions.find(t => t.id === editBtn.dataset.editTx);
    if (tx) openModal(txFormHTML(tx));
    return;
  }
  const delBtn = e.target.closest('[data-del-tx]');
  if (delBtn) {
    const tx = state.transactions.find(t => t.id === delBtn.dataset.delTx);
    if (tx && confirm('Hapus transaksi "' + tx.note + '" (' + fmt(tx.amount) + ')?')) {
      deleteTransaction(tx.id);
      toast('Transaksi dihapus.');
      render();
    }
    return;
  }
  const typeBtn = e.target.closest('[data-filter-type]');
  if (typeBtn) {
    UI.txType = typeBtn.dataset.filterType;
    render();
    return;
  }
  const editBudget = e.target.closest('[data-edit-budget]');
  if (editBudget) {
    const id = editBudget.dataset.editBudget;
    const holder = document.getElementById('edit-' + id);
    const cat = state.categories.find(c => c.id === id);
    if (holder && cat) {
      holder.hidden = false;
      holder.innerHTML = '<form class="budget-form" data-budget-form="' + id + '">' +
        '<label>Anggaran baru (Rp) <input type="number" name="budget" min="0" step="50000" value="' + cat.budget + '" required></label>' +
        '<button class="btn small primary" type="submit">Simpan</button>' +
        '<button class="btn small" type="button" data-cancel-budget="' + id + '">Batal</button></form>';
      holder.querySelector('input').focus();
    }
    return;
  }
  const cancelBudget = e.target.closest('[data-cancel-budget]');
  if (cancelBudget) {
    const holder = document.getElementById('edit-' + cancelBudget.dataset.cancelBudget);
    if (holder) { holder.hidden = true; holder.innerHTML = ''; }
    return;
  }
  const delGoal = e.target.closest('[data-del-goal]');
  if (delGoal) {
    const g = state.goals.find(x => x.id === delGoal.dataset.delGoal);
    if (g && confirm('Hapus tujuan tabungan "' + g.name + '"?')) {
      deleteGoal(g.id);
      toast('Tujuan tabungan dihapus.');
      render();
    }
    return;
  }
  const csvBtn = e.target.closest('[data-export-csv]');
  if (csvBtn) { exportCSV(); return; }
  const copyBtn = e.target.closest('[data-copy-summary]');
  if (copyBtn) { copySummary(); return; }
  const resetBtn = e.target.closest('[data-reset]');
  if (resetBtn) {
    if (confirm('Kembalikan semua data ke contoh awal November 2026? Perubahan Anda akan hilang.')) {
      state = resetState();
      toast('Data dikembalikan ke contoh awal.');
      render();
    }
    return;
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === 'tx-form') {
    const data = new FormData(form);
    const tx = {
      type: data.get('type'),
      category: data.get('category'),
      amount: Number(data.get('amount')),
      date: data.get('date'),
      note: String(data.get('note')).trim()
    };
    if (!tx.amount || tx.amount <= 0 || !tx.note) return;
    const editId = form.dataset.editId;
    if (editId) {
      updateTransaction(editId, tx);
      toast('Transaksi diperbarui.');
    } else {
      addTransaction(tx);
      toast('Transaksi ditambahkan.');
    }
    closeModal();
    render();
    return;
  }
  if (form.id === 'goal-form') {
    const data = new FormData(form);
    const goal = {
      name: String(data.get('name')).trim(),
      target: Number(data.get('target')),
      saved: Number(data.get('saved')) || 0,
      note: String(data.get('note')).trim()
    };
    if (!goal.name || !goal.target || goal.target <= 0) return;
    addGoal(goal);
    closeModal();
    toast('Tujuan tabungan baru dibuat.');
    render();
    return;
  }
  if (form.dataset.budgetForm) {
    const data = new FormData(form);
    updateBudget(form.dataset.budgetForm, data.get('budget'));
    toast('Anggaran diperbarui.');
    render();
    return;
  }
  if (form.dataset.addFunds) {
    const input = form.querySelector('input');
    const amount = Number(input.value);
    if (!amount || amount <= 0) return;
    addToGoal(form.dataset.addFunds, amount);
    toast('Dana tabungan ditambahkan: ' + fmt(amount) + '.');
    render();
    return;
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'tx-cat') return;
  if (e.target.id === 'f-cat') {
    UI.txCategory = e.target.value;
    render();
    const el = document.getElementById('f-cat');
    if (el) el.focus();
    return;
  }
  if (e.target.id === 'tx-type') {
    const cat = document.getElementById('tx-cat');
    if (cat) {
      const list = e.target.value === 'income' ? INCOME_CATEGORIES : state.categories;
      cat.innerHTML = list.map(c => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');
    }
    return;
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'f-q') {
    UI.txQuery = e.target.value;
    const list = document.querySelector('.tx-list');
    if (list) {
      const items = filteredTransactions();
      list.innerHTML = items.length ? items.map(txRow).join('') :
        '<li class="empty">Tidak ada transaksi yang cocok. Ubah filter di atas, atau <button class="link-btn" data-open-add>tambah transaksi baru</button>.</li>';
      const chips = document.querySelectorAll('.stats .stat-value');
      if (chips.length >= 3) {
        chips[0].textContent = fmt(totalIncome(items));
        chips[1].textContent = fmt(totalExpense(items));
        chips[2].textContent = fmt(totalIncome(items) - totalExpense(items));
      }
    }
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalRoot.hidden) closeModal();
});

window.addEventListener('hashchange', render);

render();
