// Outils communs : aléatoire reproductible, mise en forme, comparaison de réponses écrites.

// ---------- Aléatoire ----------
export function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export function shuffle(r, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Mise en forme ----------
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** « le vieux sage » → guillemets français avec espaces insécables. */
export const q = (s) => `« ${s} »`;

// ---------- Réponses écrites ----------
/** Forme normalisée d'une réponse : minuscules, apostrophe droite, espaces simples. Les accents comptent. */
export const norm = (s) => String(s ?? '').normalize('NFC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').replace(/^[\s.!?,;:]+|[\s.!?,;:]+$/g, '').trim();
/** Sans accents ni cédille : sert à repérer une erreur d'accent. */
export const plain = (s) => norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
