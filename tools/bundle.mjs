#!/usr/bin/env node
// Fabrique une version « une seule page » de l'application (dist/apercu.html) :
// tout le JavaScript, le CSS et les images sont inclus dans le fichier HTML.
// Sert à l'aperçu publié (claude.ai) ; le site Vercel, lui, utilise public/ tel quel.
//   node tools/bundle.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public');
const order = [], seen = new Set(), mods = {};

function load(rel) {
  if (seen.has(rel)) return;
  seen.add(rel);
  let src = readFileSync(join(PUB, rel), 'utf8');
  const exportsList = [];
  // imports
  src = src.replace(/^import\s+([\s\S]*?)\s+from\s+'([^']+)';?/gm, (m, what, from) => {
    const dep = normalize(join(dirname(rel), from));
    load(dep);
    what = what.trim();
    if (what.startsWith('* as ')) return `const ${what.slice(5).trim()} = __m[${JSON.stringify(dep)}];`;
    const inner = what.replace(/^\{|\}$/g, '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => s.replace(/\s+as\s+/, ': ')).join(', ');
    return `const { ${inner} } = __m[${JSON.stringify(dep)}];`;
  });
  // export { a, b as c } [from '...']
  src = src.replace(/^export\s*\{([^}]*)\}\s*(?:from\s+'([^']+)')?;?/gm, (m, list, from) => {
    const items = list.split(',').map((s) => s.trim()).filter(Boolean);
    if (from) {
      const dep = normalize(join(dirname(rel), from)); load(dep);
      return items.map((s) => { const [a, b = a] = s.split(/\s+as\s+/); exportsList.push(b); return `const ${b} = __m[${JSON.stringify(dep)}].${a};`; }).join('\n');
    }
    for (const s of items) { const [a, b = a] = s.split(/\s+as\s+/); exportsList.push(b === a ? a : `${b}: ${a}`); }
    return '';
  });
  // export const { a, b } = X;
  src = src.replace(/^export\s+(const|let)\s+\{([^}]*)\}\s*=/gm, (m, kw, list) => {
    for (const s of list.split(',').map((x) => x.trim()).filter(Boolean)) exportsList.push(s.split(':').pop().trim());
    return `${kw} {${list}} =`;
  });
  // export function / const / let / class
  src = src.replace(/^export\s+(async\s+function\*?|function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm, (m, kw, name) => { exportsList.push(name); return `${kw} ${name}`; });
  if (/^\s*export\s/m.test(src)) throw new Error(`${rel} : export non pris en charge`);
  mods[rel] = { src, exportsList };
  order.push(rel);
}

load('js/app.js');
// Espace enseignant : l'aperçu embarque la version chiffrée (cle.json + exos.bin), et le manuel chiffré si le fichier
// reste sous 15 Mo (limite de l'aperçu : 16 Mo).
const PROF_DIR = join(PUB, 'prof');
let PROF_JS = 'globalThis.__PROF = {};';
try {
  const P = { 'cle.json': readFileSync(join(PROF_DIR, 'cle.json'), 'utf8'), 'exos.bin': readFileSync(join(PROF_DIR, 'exos.bin')).toString('base64') };
  try { P['manuel.bin'] = readFileSync(join(PROF_DIR, 'manuel.bin')).toString('base64'); } catch { /* pas de manuel */ }
  PROF_JS = `globalThis.__PROF = ${JSON.stringify(P)};`;
} catch { /* pas encore chiffré */ }
const js = order.map((rel) => `// ───── ${rel}\n__m[${JSON.stringify(rel)}] = (() => {\n${mods[rel].src}\nreturn { ${mods[rel].exportsList.join(', ')} };\n})();`).join('\n\n');

const dataUri = (rel) => `data:image/png;base64,${readFileSync(join(PUB, rel)).toString('base64')}`;
let css = readFileSync(join(PUB, 'css/style.css'), 'utf8') + '\n' + readFileSync(join(PUB, 'css/theme.css'), 'utf8');
css = css.replace(/url\(['"]?\.\.\/assets\/logo\.png['"]?\)/g, `url('${dataUri('assets/logo.png')}')`);
let html = readFileSync(join(PUB, 'index.html'), 'utf8');
html = html.replace(/^<!doctype html>/i, '<!DOCTYPE html>')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${dataUri('assets/favicon.png')}">`)
  .replace(/<link rel="stylesheet" href="css\/style.css">\s*<link rel="stylesheet" href="css\/theme.css">/, () => `<style>\n${css}\n</style>`)
  .replace(/<script type="module" src="js\/app.js"><\/script>/, () => `<script type="module">\nconst __m = {};\n${PROF_JS}\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);
mkdirSync(join(ROOT, 'dist'), { recursive: true });
if (html.length > 15e6 && PROF_JS.includes('manuel.bin')) {
  // Trop lourd : on retire le manuel de l'aperçu (il reste disponible sur le site).
  const P = JSON.parse(PROF_JS.slice('globalThis.__PROF = '.length, -1)); delete P['manuel.bin'];
  html = html.replace(PROF_JS, () => `globalThis.__PROF = ${JSON.stringify(P)};`);
}
writeFileSync(join(ROOT, 'dist/apercu.html'), html);
console.log(`✓ dist/apercu.html (${order.length} modules, ${Math.round(html.length / 1024)} Ko)`);
