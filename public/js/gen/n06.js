// 06 — Je choisis le participe passé ou l'infinitif (verbes du 1er groupe : -é ou -er).
// Méthode (mémo) : 1. je lis la phrase, je repère le verbe → 2. je le remplace par un verbe du 3e groupe
// (mordre / mordu) → 3. je choisis la forme qui convient → 4. je vérifie l'accord avec être (décision : exigé dès 06).
// Mots demandés : le cahier (« cibles ») ; dans les textes, les infinitifs et participes passés annotés,
// et les infinitifs en -er placés juste après une préposition ou un verbe conjugué annoté.
import { makeGapGen, show } from './wordgap.js';
import { SENTENCES, renderToks } from '../textes.js';
import { conjugate } from '../conj.js';

export const id = '06';
export const CATS = { INF: 'un infinitif (-er)', PP: 'un participe passé (-é)' };
const PREP = /^(à|de|d'|pour|sans)$/i;
const AUX_AFTER = new Set(['aller', 'vouloir', 'pouvoir', 'devoir', 'falloir', 'laisser', 'savoir', 'aimer', 'adorer', 'détester', 'préférer', 'venir', 'faire', 'oser', 'sembler', 'espérer', 'entendre', 'voir', 'regarder', 'écouter', 'sentir', 'souhaiter', 'désirer', 'compter']);
// Verbes du 1er groupe connus : tous ceux annotés dans le corpus (infinitifs sûrs) + ceux du cahier.
const KNOWN = new Set();
for (const x of SENTENCES) for (const v of x.s.verbs) { const b = v.inf.replace(/^(se |s')/, ''); if (/er$/.test(b) && b !== 'aller') KNOWN.add(b); }
for (const w of 'grimper dessiner chanter retrouver fermer bricoler traverser préparer penser arroser chercher quitter visiter respecter continuer économiser observer essayer installer vérifier comparer sauvegarder gagner hésiter jouer promener ranger écouter manger'.split(' ')) KNOWN.add(w);

const MORDRE = { INF: 'mordre', é: 'mordu', ée: 'mordue', és: 'mordus', ées: 'mordues' };
function make(k, w, cat, extra = {}) {
  const m = w.match(/(er|ées|ée|és|é)$/);
  if (!m) return null;
  const end = m[1], pre = w.slice(0, -end.length);
  let opts;
  if (cat === 'INF') opts = ['é', 'ez'];
  else if (end === 'é') opts = ['er', 'ez'];
  else opts = ['er', end === 'ée' ? 'é' : end === 'és' ? 'é' : 'ée'];
  return { k, pre, gap: end, post: '', opts, cat, level: cat === 'INF' ? 1 : end === 'é' ? 1 : 2, fam: cat === 'INF' ? 'INF' : end === 'é' ? 'PP' : 'PPE', ...extra };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-06') {
    for (const c of x.s.cibles || []) {
      const [w, cat, cue] = c.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      const r = k >= 0 && make(k, w, cat === 'INF' ? 'INF' : 'PP', { cue: cue || null, etre: cat === 'PPE' });
      if (r) out.push(r);
    }
    return out;
  }
  L.forEach((t, k) => {
    if (!t.word || (/^\p{Lu}/u.test(t.w) && k > 0)) return;
    const low = t.w.toLowerCase();
    if (t.tag === 'PPA') {
      const v = x.s.verbs.find((u) => u.aux && u.pp === k);
      if (!v || !KNOWN.has(v.inf.replace(/^(se |s')/, ''))) return;
      const auxv = conjugate(v.inf, v.tense, v.pers, { aux: v.auxv }).aux;
      if (auxv === 'avoir' && !/é$/.test(low)) return; // accord avec un COD placé avant : c'est la notion 10
      const r = make(k, t.w, 'PP', { etre: auxv === 'être', cue: L[v.i].w });
      if (r) out.push(r);
      return;
    }
    if (!/er$/.test(low) || !KNOWN.has(low)) return;
    let j = k - 1;
    while (j >= 0 && L[j].word && /^(se|s'|me|m'|te|t'|nous|vous|lui|y|en|ne|n'|pas|plus|jamais|rien)$/i.test(L[j].w)) j--;
    const prev = L[j];
    if (!prev?.word) return;
    const pv = x.s.verbs.find((u) => u.i === j);
    if (t.tag === 'INF' || PREP.test(prev.w) || (pv && AUX_AFTER.has(pv.inf.replace(/^(se |s')/, '')))) {
      const r = make(k, t.w, 'INF', { cue: prev.w });
      if (r) out.push(r);
    }
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t, L) {
  const w = show(word(t)), inf = t.pre + 'er';
  const test = t.cat === 'INF' ? MORDRE.INF : MORDRE[t.gap];
  const sent = renderToks(L, { repl: { [t.k]: `<b class="tst-ok">${test}</b>` } });
  const cue = t.cue ? show(t.cue) : null;
  const what = t.cat === 'INF'
    ? `C'est un <b>infinitif</b>${cue ? ` : il vient après « ${cue} »${PREP.test(t.cue) ? ' (une préposition)' : ' (un verbe conjugué)'}` : ''}.`
    : t.etre ? `C'est un <b>participe passé</b> employé avec <b>être</b>${cue ? ` (« ${cue} »)` : ''} : il s'accorde avec le sujet.` : `C'est un <b>participe passé</b> employé avec <b>avoir</b>${cue ? ` (« ${cue} »)` : ''} : l'action est terminée.`;
  const form = t.cat === 'INF' ? 'J\'écris <b>-er</b>' : t.etre ? `J'écris <b>-${t.gap}</b> (${t.gap === 'é' ? 'masculin singulier' : t.gap === 'ée' ? 'féminin singulier' : t.gap === 'és' ? 'masculin pluriel' : 'féminin pluriel'})` : 'J\'écris <b>-é</b>';
  return {
    short: `${w} : ${t.cat === 'INF' ? 'infinitif (mordre)' : `participe passé (${test})`}`,
    right: `Je remplace par « ${test} » : ça marche. ${what} ${form}.`,
    wrong: (o) => `« ${show(t.pre + o)} » ne convient pas. Je remplace par « ${test} » : <i>${sent}</i> ✓ ${what} ${form}.`,
    steps: [
      `<b>Je lis la phrase, je repère le verbe.</b> Le verbe ${show(inf)}${cue ? `, après « ${cue} »` : ''}.`,
      `<b>Je le remplace par un verbe du 3e groupe.</b> mordre / mordu : <i>${sent}</i> ✓`,
      `<b>Je choisis la forme qui convient.</b> ${what}`,
      `<b>Je vérifie.</b> ${form} : <b class="hom">${w}</b>.`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Je remplace par mordre / mordu</figcaption><table class="ctab homtab"><tbody>
<tr><td>mordre ✓</td><td>→ infinitif <b>-er</b> (laisser, vouloir, aller + infinitif ; après à, de, pour…)</td></tr>
<tr><td>mordu ✓</td><td>→ participe passé <b>-é</b> (avec avoir ; avec être : -é, -ée, -és, -ées)</td></tr></tbody></table></figure>`;

const G = makeGapGen('06', {
  targets, explain, cats: CATS,
  steps: ['Je lis la phrase, je repère le verbe.', 'Je le remplace par un verbe du 3e groupe.', 'Je choisis la forme qui convient.', 'Je vérifie.'],
  instrChoice: () => 'Choisis la bonne terminaison : infinitif (-er) ou participe passé (-é) ?',
  instrInput: () => 'Complète le verbe : infinitif (-er) ou participe passé (-é…) ?',
  instrClasser: (t) => `Dans cette phrase, « ${word(t)} » est…`,
  instrTable: 'Complète les verbes',
  hint: () => 'Remplace le verbe par « mordre » ou « mordu » : lequel convient ?',
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, classer: 2 }, 2: { choix: 3, saisie: 3, classer: 1, tableau: 1 }, 3: { choix: 2, saisie: 3, tableau: 2, faute: 2 } },
  model: ['ortho-06#2', 'cassé'],
});
export const { bank, random, model, all } = G;
