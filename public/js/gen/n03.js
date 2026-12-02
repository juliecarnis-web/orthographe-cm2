// 03 — J'écris les mots en -ail, -eil, -euil (et -ouil, -ueil).
// Méthode (slides) : 1. je repère le mot et je cherche son genre → 2. je choisis la terminaison
// (masculin -il, féminin -ille) → 3. je vérifie les cas particuliers (-ueil après c ou g, portefeuille…,
// verbe conjugué → -ill-) → 4. je complète et je relis (sens, genre, terminaison, pluriel).
// Seuls les mots des banques de content/lexique.js sont demandés.
import { makeGapGen, show } from './wordgap.js';
import { N03, A03, V03 } from '../content/lexique.js';
import { q } from '../lib.js';

export const id = '03';
const GENRE = {};
for (const g of ['m', 'f']) for (const w of N03[g]) GENRE[w] = g;
const EXC_FEUILLE = new Set(['portefeuille', 'millefeuille', 'chèvrefeuille']);
const SOUND = /(ueill|ueil|euill|euil|ouill|ouil|aill|ail|eill|eil)/;
const MASC = { aill: 'ail', eill: 'eil', euill: 'euil', ouill: 'ouil', ueill: 'ueil', ail: 'ail', eil: 'eil', euil: 'euil', ouil: 'ouil', ueil: 'ueil' };
const FEM = { ail: 'aille', eil: 'eille', euil: 'euille', ouil: 'ouille', ueil: 'ueille' };
const un = (g) => (g === 'f' ? 'une' : 'un');
const VSET = new Set(V03);

function split(w) {
  const m = w.toLowerCase().match(SOUND);
  if (!m) return null;
  const i = w.toLowerCase().indexOf(m[1]);
  return { pre: w.slice(0, i), gap: w.slice(i), post: '', snd: m[1] };
}

/** Analyse d'un mot : null s'il n'est pas dans les banques. */
function analyse(w, verbInf = null) {
  const low = w.toLowerCase();
  const sp = split(w);
  if (!sp) return null;
  const plural = /s$/.test(low);
  if (verbInf) {
    if (!VSET.has(verbInf) || !/ill/.test(sp.gap)) return null;
    const opts = [sp.gap.replace('ill', 'il'), MASC[sp.snd]];
    if (sp.snd === 'ueill') opts.push(sp.gap.replace('ueill', 'euill'));
    return { ...sp, cat: 'V', inf: verbInf, opts, level: 3, fam: 'verbes' };
  }
  if (A03[low]) {
    const [m, f] = A03[low];
    const isF = low === f || low === f + 's';
    return { ...sp, cat: 'A', masc: m, fem: f, opts: [isF ? MASC[sp.snd] + (plural ? 's' : '') : FEM[MASC[sp.snd]]], level: 3, fam: 'adjectifs' };
  }
  const lemma = GENRE[low] ? low : plural && GENRE[low.slice(0, -1)] ? low.slice(0, -1) : null;
  if (!lemma) return null;
  const g = GENRE[lemma], s = plural && lemma !== low ? 's' : '';
  const snd = MASC[sp.snd];
  let opts;
  if (EXC_FEUILLE.has(lemma)) opts = ['euil' + s];
  else if (g === 'm') opts = [FEM[snd] + s, ...(snd === 'ueil' ? ['euil' + s] : [])];
  else opts = [snd + s];
  const level = snd === 'ueil' || EXC_FEUILLE.has(lemma) ? 3 : s || snd === 'euil' || snd === 'ouil' ? 2 : 1;
  return { ...sp, cat: 'N', lemma, genre: g, plural: !!s, snd, opts, level, fam: `-${snd}`, exc: EXC_FEUILLE.has(lemma) ? 'feuille' : snd === 'ueil' ? 'ueil' : null };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-03') { // cahier : mots désignés dans la phrase (« cibles »)
    for (const c of x.s.cibles || []) {
      const [w, kind, inf] = c.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      const a = k >= 0 && analyse(w, kind === 'V' ? inf : null);
      if (a) out.push({ k, ...a });
    }
    return out;
  }
  L.forEach((t, k) => {
    if (!t.word || /^\p{Lu}/u.test(t.w) && k > 0) return;
    const v = x.s.verbs.find((u) => u.i === k);
    const a = v ? analyse(t.w, v.inf.replace(/^(se |s')/, '')) : t.tag === 'NP' ? null : analyse(t.w);
    if (a) out.push({ k, ...a });
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const w = word(t);
  let genre, choix, cas;
  if (t.cat === 'V') {
    genre = `« ${show(w)} » n'est pas un nom : c'est le verbe <b>${t.inf}</b> conjugué.`;
    choix = `Un verbe conjugué s'écrit toujours avec <b>-ill-</b> : il ${show(t.inf.replace(/(er|ir)$/, 'e'))}… → <b>${show(w)}</b>.`;
    cas = t.snd === 'ueill' ? 'Après c ou g, on écrit <b>-ueill-</b> (le u avant le e) : il accueille, il cueille.' : 'Pas de -il seul : « -il » est la fin des noms masculins (le travail, le réveil).';
  } else if (t.cat === 'A') {
    genre = `« ${show(w)} » est un adjectif : il s'accorde avec le nom.`;
    choix = `Au masculin : <b>${t.masc}</b> ; au féminin : <b>${t.fem}</b>.`;
    cas = t.masc === 'vieil' ? '« vieil » s\'emploie devant un nom masculin qui commence par une voyelle (un vieil homme).' : 'Je regarde le genre du nom que l\'adjectif accompagne.';
  } else {
    genre = `« ${show(w)} » est un nom ${t.genre === 'm' ? '<b>masculin</b>' : '<b>féminin</b>'} : ${un(t.genre)} ${show(t.lemma)}.`;
    choix = t.genre === 'm' ? `Masculin → <b>-${t.snd}</b>.` : `Féminin → <b>-${FEM[t.snd]}</b>.`;
    cas = t.exc === 'feuille' ? 'Cas particulier : les noms formés avec « feuille » gardent <b>-euille</b>, même au masculin (un portefeuille).'
      : t.exc === 'ueil' ? 'Cas particulier : après c ou g, le son « euil » s\'écrit <b>-ueil</b> (accueil, orgueil) pour garder le son [k] ou [g].'
        : t.plural ? 'Le nom est au pluriel : je n\'oublie pas le <b>s</b>.' : 'Pas de cas particulier ici.';
  }
  const fixed = `<b class="hom">${show(w)}</b>`;
  return {
    short: `${show(w)} : ${t.cat === 'V' ? 'verbe conjugué → -ill-' : t.cat === 'A' ? 'adjectif accordé' : `nom ${t.genre === 'm' ? 'masculin' : 'féminin'}${t.plural ? ' pluriel' : ''}`}`,
    right: `${genre} ${choix}`,
    wrong: (o) => `« ${show(t.pre + o + t.post)} » ne convient pas. ${genre} ${choix}${t.exc || t.cat === 'V' ? ' ' + cas : ''}`,
    steps: [
      `<b>Je repère le mot et je cherche son genre.</b> ${genre}`,
      `<b>Je choisis la terminaison.</b> ${choix}`,
      `<b>Je vérifie les cas particuliers.</b> ${cas}`,
      `<b>Je complète et je relis.</b> ${fixed} · sens ✓ genre ✓ terminaison ✓ pluriel ✓`,
    ],
  };
}

const TABLE = `<figure class="ctab-wrap"><figcaption>Masculin / féminin</figcaption><table class="ctab homtab"><tbody>
<tr><td>-ail : un portail</td><td>-aille : une paille</td></tr><tr><td>-eil : le sommeil</td><td>-eille : une oreille</td></tr>
<tr><td>-euil : un fauteuil</td><td>-euille : une feuille</td></tr><tr><td>-ouil : du fenouil</td><td>-ouille : une nouille</td></tr></tbody></table></figure>`;

const G = makeGapGen('03', {
  targets, explain: (t) => explain(t),
  steps: ['Je repère le mot et je cherche son genre.', 'Je choisis la terminaison.', 'Je vérifie les cas particuliers.', 'Je complète et je relis.'],
  instrChoice: () => 'Choisis la bonne écriture du mot.',
  instrInput: () => 'Complète le mot (tu peux écrire la fin du mot ou le mot entier).',
  instrTable: 'Complète les mots',
  hint: (t) => (t.cat === 'V' ? 'Est-ce un nom ou un verbe conjugué ?' : 'Mets « un » ou « une » devant le nom : masculin ou féminin ?'),
  viz: () => [{ t: 'html', html: TABLE }],
  weights: { 1: { choix: 5, saisie: 1 }, 2: { choix: 3, saisie: 3, tableau: 2 }, 3: { choix: 2, saisie: 3, tableau: 2, faute: 3 } },
  model: ['ortho-03#3', 'sommeil'],
});
export const { bank, random, model, all } = G;
export { analyse };
