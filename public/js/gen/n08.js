// 08 — Choisir entre n et m (son nasal : on, an, en, in, un…).
// Méthode (mémo) : 1. j'entends le son nasal → 2. la lettre qui suit est-elle m, b ou p ?
// → 3. oui : j'écris m ; non : j'écris n → 4. je relis (exceptions : bonbon, bonbonne, embonpoint, néanmoins).
// Rigueur : un mot n'est demandé que si on y entend un son nasal devant une consonne. Sont écartés : les fins
// en -ent des verbes (ils chantent), mm / nn (comme, donne), les mots où l'autre lettre donnerait un autre vrai
// mot (conte / comte), les noms propres. Les pièges du cahier sans son nasal (ramasser, comment…) sont signalés.
import { makeGapGen, show } from './wordgap.js';

export const id = '08';
const EXC = new Set(['bonbon', 'bonbons', 'bonbonne', 'bonbonnes', 'bonbonnière', 'embonpoint', 'néanmoins']);
const SKIP = new Set(['monsieur', 'conte', 'contes', 'comte', 'comtes', 'conter', 'comté', 'comtesse']);
const CONS = /[bcdfgjklqrstvwxzç]/;
const DET = /^(le|la|les|l'|un|une|des|du|au|aux|ce|cet|cette|ces|son|sa|ses|mon|ma|mes|ton|ta|tes|notre|nos|votre|vos|leur|leurs|chaque|quel|quelle|de|d')$/i;

/** Position de la lettre m / n à demander dans un mot (ou null). */
export function nasalPos(w, prevWord = '', isVerb = false) {
  const low = w.toLowerCase();
  if (SKIP.has(low) || low.length < 3) return null;
  if (EXC.has(low)) { const i = low.indexOf('nb') >= 0 ? low.indexOf('nb') : low.indexOf('np') >= 0 ? low.indexOf('np') : low.indexOf('nm'); return i >= 0 ? { i, cat: 'EXC' } : null; }
  let best = null;
  for (let i = 1; i < low.length - 1; i++) {
    const c = low[i], before = low[i - 1], next = low[i + 1];
    if (!/[aeiouy]/.test(before)) continue;
    if (c === 'm' && /[bp]/.test(next)) return { i, cat: 'M' };
    if (c === 'm' && next === 'm' && i === 1 && low.startsWith('emm')) return { i, cat: 'M' };
    if (c === 'n' && CONS.test(next) && next !== 'h') {
      // -ent final : verbe (ils chantent) → muet ; nom après un déterminant (le vent) → nasal
      if (low.endsWith('ent') && i === low.length - 2 && (isVerb || !DET.test(prevWord))) continue;
      best ??= { i, cat: 'N' };
    }
  }
  return best;
}
const LEVEL = { M: 1, N: 1, EXC: 3, NONNASAL: 3, FIN: 2 };
function make(k, w, i, cat) {
  const gap = w[i], other = gap === 'm' ? 'n' : 'm';
  return { k, pre: w.slice(0, i), gap, post: w.slice(i + 1), opts: [other], cat, level: LEVEL[cat] + (w.length > 9 && cat !== 'EXC' ? 1 : 0), fam: cat, next: w[i + 1] || '' };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-08') {
    for (const c of x.s.cibles || []) {
      const [w, pos, cat] = c.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      if (k < 0) continue;
      if (pos !== undefined) { out.push(make(k, w, Number(pos), cat)); continue; }
      const p = nasalPos(w, L[k - 1]?.w || '');
      if (p) out.push(make(k, w, p.i, p.cat));
    }
    return out;
  }
  L.forEach((t, k) => {
    if (!t.word || t.tag === 'NP' || /^\p{Lu}/u.test(t.w) || /-/.test(t.w)) return; // majuscule : peut-être un nom propre (Emma)
    const isVerb = x.s.verbs.some((u) => u.i === k);
    const p = nasalPos(t.w, L[k - 1]?.w || '', isVerb);
    if (p) out.push(make(k, t.w, p.i, p.cat));
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const w = show(word(t)), nx = t.next;
  let hear, rule;
  switch (t.cat) {
    case 'M': hear = `J'entends un son nasal dans « ${w} ».`; rule = `La lettre qui suit est « ${nx} » : devant <b>m, b, p</b>, j'écris <b>m</b>.`; break;
    case 'N': hear = `J'entends un son nasal dans « ${w} ».`; rule = `La lettre qui suit est « ${nx} » (ce n'est ni m, ni b, ni p) : j'écris <b>n</b>.`; break;
    case 'EXC': hear = `J'entends un son nasal dans « ${w} »…`; rule = `… mais c'est une <b>exception</b> : on écrit <b>n</b> devant b ou p dans bonbon, bonbonne, embonpoint, néanmoins.`; break;
    case 'FIN': hear = `J'entends un son nasal à la fin de « ${w} ».`; rule = 'En fin de mot, j\'écris le plus souvent <b>n</b> : matin, demain, chemin (quelques mots en m : le nom, un parfum, la faim).'; break;
    default: hear = `Ici, je n'entends <b>pas</b> de son nasal : « ${w} » (la voyelle et la consonne se prononcent séparément).`; rule = `La règle m / n ne s'applique pas : je dois connaître l'orthographe du mot → <b>${t.gap}</b>.`;
  }
  return {
    short: `${w} : ${t.cat === 'M' ? `m devant ${nx}` : t.cat === 'N' ? `n devant ${nx}` : t.cat === 'EXC' ? 'exception (n)' : t.cat === 'FIN' ? 'n en fin de mot' : 'pas de son nasal'}`,
    right: `${hear} ${rule}`,
    wrong: (o) => `« ${show(t.pre + o + t.post)} » ne convient pas. ${hear} ${rule}`,
    steps: [
      `<b>J'entends le son.</b> ${hear}`,
      `<b>Je regarde la lettre qui suit.</b> ${t.cat === 'FIN' ? 'Aucune : c\'est la fin du mot.' : `C'est « ${nx} ».`}`,
      `<b>Je choisis m ou n.</b> ${rule}`,
      `<b>J'écris et je relis.</b> ${show(t.pre)}<b class="hom">${t.gap}</b>${show(t.post)}`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Choisir entre n et m</figcaption><table class="ctab homtab"><tbody>
<tr><td>m devant m, b, p</td><td>tomber, compter, emporter, impossible, chambre</td></tr><tr><td>n dans les autres cas</td><td>conte, long, ponton, enlever, menton</td></tr>
<tr><td>exceptions</td><td>bonbon, bonbonne, embonpoint, néanmoins</td></tr></tbody></table></figure>`;

const G = makeGapGen('08', {
  targets, explain: (t) => explain(t),
  steps: ['J\'entends le son.', 'Je regarde la lettre qui suit.', 'Je choisis m ou n.', 'J\'écris et je relis.'],
  instrChoice: () => 'Choisis la bonne écriture : n ou m ?',
  instrInput: () => 'Complète le mot avec n ou m (tu peux écrire la lettre ou le mot entier).',
  instrTable: 'Complète les mots avec n ou m',
  inputHint: 'n, m ou le mot',
  hint: () => 'Regarde la lettre qui suit le trou : est-ce m, b ou p ?',
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, saisie: 2 }, 2: { choix: 2, saisie: 3, tableau: 2 }, 3: { choix: 2, saisie: 2, tableau: 2, faute: 3 } },
  model: ['ortho-08#3', 'chambre'],
});
export const { bank, random, model, all } = G;
