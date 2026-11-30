// 30-nov-2026 (seguridad/deploy): Cloudflare Pages admite como mucho 20.000 archivos por deploy.
// Este script corre en el build de "web-lovable" (build_command) y quita de /assets los archivos que
// ninguna web, ni el worker, ni otro asset usado nombra. No toca el repo: solo la copia del build.
// Si algo falla, no borra nada.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TEXT = /\.(html?|m?js|css|json|webmanifest|txt|xml|svg|map)$|(^|\/)_(redirects|headers)$/i;
const NAME = /[A-Za-z0-9_\-.~@]+\.(?:m?js|css|woff2?|ttf|otf|eot|png|jpe?g|webp|avif|gif|svg|ico|json|wasm|mp4|webm|mp3|glb|gltf|bin|txt|html|map)/g;

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

try {
  const assetsDir = path.join(ROOT, 'assets');
  if (!fs.existsSync(assetsDir)) process.exit(0);
  const assets = walk(assetsDir, []);
  const byName = new Map(assets.map((a) => [path.basename(a), a]));
  const seeds = walk(ROOT, []).filter((p) => !p.startsWith(assetsDir + path.sep) && TEXT.test(p));
  const reached = new Set();
  const queue = [...seeds];
  const seen = new Set();
  while (queue.length) {
    const p = queue.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    let s;
    try { s = fs.readFileSync(p, 'utf8'); } catch { continue; }
    for (const m of new Set(s.match(NAME) || [])) {
      const a = byName.get(m);
      if (a && !reached.has(a)) { reached.add(a); if (TEXT.test(a)) queue.push(a); }
    }
  }
  // Seguro: si casi nada parece usado, algo va mal; no se borra nada.
  if (reached.size < 200) { console.log(`prune: only ${reached.size} reached, skipping`); process.exit(0); }
  let n = 0;
  for (const a of assets) if (!reached.has(a)) { fs.unlinkSync(a); n++; }
  console.log(`prune: assets total ${assets.length}, kept ${reached.size}, removed ${n}, files now ${walk(ROOT, []).length}`);
} catch (e) {
  console.log('prune: error, nothing removed after error point:', e && e.message);
}
