/* AnggaranKu — store: state, penyimpanan lokal, dan semua hitungan.
   Satu-satunya sumber angka di situs ini adalah daftar transaksi di
   bawah; setiap total, persen, dan insight dihitung dari sana. */

const STORE_KEY = 'anggunanku-v1';

function cloneSeed() {
  return {
    transactions: TRANSACTIONS_SEED.map(t => ({ ...t })),
    categories: CATEGORIES.map(c => ({ ...c })),
    goals: GOALS_SEED.map(g => ({ ...g }))
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) return cloneSeed();
    return parsed;
  } catch (err) {
    return cloneSeed();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    /* Penyimpanan penuh atau diblokir: situs tetap jalan di memori. */
  }
}

function resetState() {
  const fresh = cloneSeed();
  saveState(fresh);
  return fresh;
}

let state = loadState();

/* ---------- format ---------- */

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0
});

function fmt(n) {
  return rupiah.format(Math.round(n));
}

function fmtShort(n) {
  if (Math.abs(n) >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',').replace(',0', '') + ' jt';
  if (Math.abs(n) >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return fmt(n);
}

function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

/* ---------- hitungan ---------- */

function sumBy(list, pred) {
  return list.reduce((acc, t) => acc + (pred(t) ? t.amount : 0), 0);
}

function totalIncome(list) {
  return sumBy(list, t => t.type === 'income');
}

function totalExpense(list) {
  return sumBy(list, t => t.type === 'expense');
}

function categorySpent(list, categoryId) {
  return sumBy(list, t => t.type === 'expense' && t.category === categoryId);
}

function monthSummary() {
  const income = totalIncome(state.transactions);
  const expense = totalExpense(state.transactions);
  return { income, expense, balance: income - expense };
}

function categoryRows() {
  return state.categories.map(c => {
    const spent = categorySpent(state.transactions, c.id);
    return { ...c, spent, remaining: c.budget - spent, usedPct: pct(spent, c.budget) };
  });
}

function totalBudget() {
  return state.categories.reduce((acc, c) => acc + c.budget, 0);
}

function monthlyTrend() {
  const now = monthSummary();
  return [...PREVIOUS_MONTHS, { month: 'Nov 2026', income: now.income, expense: now.expense }];
}

function goalsWithProgress() {
  return state.goals.map(g => ({ ...g, progress: pct(g.saved, g.target) }));
}

function totalSaved() {
  return state.goals.reduce((acc, g) => acc + g.saved, 0);
}

function biggestCategory() {
  const rows = categoryRows();
  return rows.reduce((max, r) => (r.spent > max.spent ? r : max), rows[0]);
}

function topExpenses(n) {
  return state.transactions
    .filter(t => t.type === 'expense')
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, n);
}

function recentTransactions(n) {
  return state.transactions
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)))
    .slice(0, n);
}

function daysLeft() {
  const asOf = new Date(AS_OF + 'T00:00:00');
  return HOUSEHOLD.monthDays - asOf.getDate();
}

function categoryName(id) {
  const c = state.categories.find(x => x.id === id);
  if (c) return c.name;
  const inc = INCOME_CATEGORIES.find(x => x.id === id);
  return inc ? inc.name : id;
}

function categoryColor(id) {
  const c = state.categories.find(x => x.id === id);
  return c ? c.color : '#0f766e';
}

/* ---------- ubah data ---------- */

function nextId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

function addTransaction(tx) {
  const item = { id: nextId('t'), ...tx, amount: Number(tx.amount) };
  state.transactions.push(item);
  saveState(state);
  return item;
}

function updateTransaction(id, tx) {
  const item = state.transactions.find(t => t.id === id);
  if (!item) return null;
  Object.assign(item, tx, { amount: Number(tx.amount) });
  saveState(state);
  return item;
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveState(state);
}

function updateBudget(categoryId, budget) {
  const c = state.categories.find(x => x.id === categoryId);
  if (!c) return;
  c.budget = Math.max(0, Math.round(Number(budget) || 0));
  saveState(state);
}

function addToGoal(goalId, amount) {
  const g = state.goals.find(x => x.id === goalId);
  if (!g) return;
  g.saved = Math.min(g.target, g.saved + Math.max(0, Math.round(Number(amount) || 0)));
  saveState(state);
}

function addGoal(goal) {
  const item = { id: nextId('g'), ...goal, target: Number(goal.target), saved: Number(goal.saved) || 0 };
  state.goals.push(item);
  saveState(state);
  return item;
}

function deleteGoal(goalId) {
  state.goals = state.goals.filter(g => g.id !== goalId);
  saveState(state);
}
