/* AnggaranKu — entrypoint: menyerahkan situs ke penilai.
 *
 * Menyalin app/ dan screenshots/ dari repositori ini ke direktori
 * output, lalu menulis dossier.json dari hasil buildDossier. Dua kali
 * jalan harus menghasilkan byte yang sama persis.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16 * 1024 * 1024,
  app_path_max_bytes: 1000
};

function sortedEntries(dir: string): string[] {
  return readdirSync(dir).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function main(): void {
  const appDir = join(REPO_ROOT, 'app');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(appDir)) throw new Error('app/ tidak ditemukan di ' + REPO_ROOT);
  if (!existsSync(shotsDir)) throw new Error('screenshots/ tidak ditemukan di ' + REPO_ROOT);

  // Validasi guardrail sebelum menyalin: index harus ada dan di bawah
  // 1 MiB, dan screenshot harus 3-4 berkas — kalau tidak, lebih baik
  // gagal di sini daripada menyerahkan entri yang pasti ditolak.
  const indexPath = join(appDir, 'index.html');
  if (!existsSync(indexPath)) throw new Error('app/index.html tidak ditemukan');
  if (statSync(indexPath).size > 1024 * 1024) throw new Error('app/index.html melebihi 1 MiB');
  const shotNames = sortedEntries(shotsDir).filter(n => !n.startsWith('.'));
  if (shotNames.length < 3 || shotNames.length > 4) {
    throw new Error(`screenshots/ harus berisi 3-4 gambar, ditemukan ${shotNames.length}`);
  }

  // Mulai dari output kosong supaya tidak ada sisa jalan sebelumnya.
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  for (const name of sortedEntries(appDir)) {
    cpSync(join(appDir, name), join(OUT_DIR, 'app', name), { recursive: true });
  }
  for (const name of shotNames) {
    cpSync(join(shotsDir, name), join(OUT_DIR, 'screenshots', name), { recursive: true });
  }

  // Verifikasi salinan: setiap berkas di output harus sama besar dengan
  // sumbernya, supaya salinan yang terpotong ketahuan sebelum dossier dibuat.
  for (const name of sortedEntries(appDir)) {
    const src = statSync(join(appDir, name));
    const dst = statSync(join(OUT_DIR, 'app', name));
    if (src.size !== dst.size) throw new Error(`salinan app/${name} tidak lengkap (${dst.size} dari ${src.size} byte)`);
  }
  for (const name of shotNames) {
    const src = statSync(join(shotsDir, name));
    const dst = statSync(join(OUT_DIR, 'screenshots', name));
    if (src.size !== dst.size) throw new Error(`salinan screenshots/${name} tidak lengkap`);
  }

  const dossier = buildDossier(OUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);

  const appFiles = sortedEntries(join(OUT_DIR, 'app')).length;
  const shotFiles = sortedEntries(join(OUT_DIR, 'screenshots')).length;
  console.log(`AnggaranKu: ${appFiles} berkas app, ${shotFiles} screenshot, dossier ${dossier.length} byte -> ${OUT_DIR}`);
}

main();
