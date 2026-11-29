/* AnggaranKu — charts: grafik SVG yang digambar dari data asli.
   Tanpa library: setiap batang dan irisan dihitung dari angka di store. */

const ICONS = {
  cart: '<path d="M3 4h2l2.4 12.2A2 2 0 0 0 9.36 18h7.9a2 2 0 0 0 1.95-1.55L21 8H6"/><circle cx="10" cy="21" r="1.6"/><circle cx="18" cy="21" r="1.6"/>',
  food: '<path d="M4 3v7a2 2 0 0 0 2 2h1v8h2v-8h1a2 2 0 0 0 2-2V3h-2v6h-2V3H6v6H4V3z"/><path d="M19 3c-2 0-3 2-3 5v4h2v9h2v-9h2v-4c0-3-1-5-3-5z"/>',
  bus: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 10h18M7 21v-4M17 21v-4"/><circle cx="7.5" cy="13.5" r="1"/><circle cx="16.5" cy="13.5" r="1"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  health: '<path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5c0 4-4 7.5-9 11.5z"/><path d="M12 8v6M9 11h6"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>'
};

function icon(name, size) {
  const s = size || 18;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.box) + '</svg>';
}

function progressBar(usedPct, color) {
  const capped = Math.min(100, usedPct);
  const over = usedPct > 100;
  return '<div class="bar" role="progressbar" aria-valuenow="' + usedPct + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div class="bar-fill" style="width:' + capped + '%;background:' + (over ? '#dc2626' : color) + '"></div></div>';
}

/* Grafik batang: pemasukan vs pengeluaran per bulan. */
function barChart(months) {
  const W = 720, H = 260, PAD_L = 8, PAD_B = 30, PAD_T = 14;
  const max = Math.max(...months.map(m => Math.max(m.income, m.expense))) * 1.08;
  const plotH = H - PAD_T - PAD_B;
  const slot = (W - PAD_L * 2) / months.length;
  const barW = Math.min(34, (slot - 14) / 2);
  let bars = '';
  months.forEach((m, i) => {
    const x0 = PAD_L + i * slot + (slot - barW * 2 - 6) / 2;
    const hI = (m.income / max) * plotH;
    const hE = (m.expense / max) * plotH;
    const yI = PAD_T + plotH - hI;
    const yE = PAD_T + plotH - hE;
    bars += '<rect x="' + x0.toFixed(1) + '" y="' + yI.toFixed(1) + '" width="' + barW + '" height="' + hI.toFixed(1) + '" rx="4" fill="#0f766e"><title>Pemasukan ' + m.month + ': ' + fmt(m.income) + '</title></rect>';
    bars += '<rect x="' + (x0 + barW + 6).toFixed(1) + '" y="' + yE.toFixed(1) + '" width="' + barW + '" height="' + hE.toFixed(1) + '" rx="4" fill="#f59e0b"><title>Pengeluaran ' + m.month + ': ' + fmt(m.expense) + '</title></rect>';
    bars += '<text x="' + (PAD_L + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" class="chart-label">' + m.month + '</text>';
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran Juni sampai November 2026">' +
    '<line x1="' + PAD_L + '" y1="' + (PAD_T + plotH) + '" x2="' + (W - PAD_L) + '" y2="' + (PAD_T + plotH) + '" class="chart-axis"/>' + bars + '</svg>';
}

/* Grafik donat: pembagian pengeluaran per kategori. */
function donutChart(rows) {
  const total = rows.reduce((a, r) => a + r.spent, 0);
  const R = 84, C = 2 * Math.PI * R;
  const CX = 110, CY = 110;
  let offset = 0;
  let slices = '';
  rows.filter(r => r.spent > 0).forEach(r => {
    const frac = r.spent / total;
    const len = frac * C;
    slices += '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="' + r.color + '" stroke-width="30" ' +
      'stroke-dasharray="' + Math.max(0, len - 2).toFixed(1) + ' ' + (C - len + 2).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '">' +
      '<title>' + esc(r.name) + ': ' + fmt(r.spent) + ' (' + pct(r.spent, total) + '%)</title></circle>';
    offset += len;
  });
  const center = '<text x="' + CX + '" y="' + (CY - 6) + '" text-anchor="middle" class="donut-total">' + fmtShort(total) + '</text>' +
    '<text x="' + CX + '" y="' + (CY + 16) + '" text-anchor="middle" class="chart-label">pengeluaran</text>';
  return '<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="Grafik donat pengeluaran per kategori, total ' + fmt(total) + '">' + slices + center + '</svg>';
}

/* Garis tren sederhana: sisa saldo kumulatif tidak dipakai; ini untuk
   mini-sparkline pengeluaran harian tidak ada — diganti kartu ringkas. */
function miniBars(values, color) {
  const W = 220, H = 56;
  const max = Math.max(...values, 1);
  const w = W / values.length;
  let rects = '';
  values.forEach((v, i) => {
    const h = Math.max(3, (v / max) * (H - 8));
    rects += '<rect x="' + (i * w + 2).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + (w - 4).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + color + '"/>';
  });
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="spark" aria-hidden="true">' + rects + '</svg>';
}
