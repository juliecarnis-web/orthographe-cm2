// 07 — Je maîtrise les finales verbales : problèmes d'accents et cas particuliers (e, é, è ; -ll-, -tt-).
// Méthode (mémo) : 1. je trouve le verbe, je repère la personne et le temps → 2. je choisis la terminaison
// en e, é ou è → 3. je vérifie le sens et l'orthographe (accent du radical, consonne doublée)
// → 4. j'écris et je relis. Orthographe d'avant 1990 (il volette, il ruisselle).
// Mots demandés : le cahier (« cibles ») ; dans les textes, les verbes annotés de la liste ci-dessous.
import { makeGapGen, show } from './wordgap.js';
import { conjugate, participle } from '../conj.js';
import { esc } from '../lib.js';

export const id = '07';
export const CATS = { PR: 'un verbe conjugué au présent (-e)', INF: 'un infinitif (-er)', PP: 'un participe passé (-é)' };
// Verbes dont le radical change (e → è, é → è, l → ll, t → tt) + verbes du cahier.
export const V07 = ['acheter', 'achever', 'lever', 'soulever', 'enlever', 'élever', 'mener', 'emmener', 'amener', 'promener', 'peser', 'semer', 'geler', 'protéger', 'espérer', 'répéter', 'préférer', 'compléter', 'sécher', 'inquiéter', 'céder', 'posséder', 'régler', 'célébrer', 'accélérer', 'considérer', 'libérer', 'refléter', 'appeler', 'rappeler', 'épeler', 'renouveler', 'jeter', 'rejeter', 'projeter', 'feuilleter', 'ruisseler', 'voleter', 'étinceler', 'accompagner', 'préparer'];
const VSET = new Set(V07);

const strip = (w) => w.normalize('NFD').replace(/[̀-́]/g, '').normalize('NFC');
/** Fautes plausibles pour un verbe : autre fin (e / é / er), accent du radical oublié ou faux, consonne non doublée. */
function variants(w, cat, inf) {
  const low = w.toLowerCase(), stem = inf.slice(0, -2);
  const out = new Set();
  const pr = conjugate(inf, 'pr', '3s').form;
  if (cat !== 'INF') out.add(inf);
  if (cat !== 'PP') out.add(participle(inf));
  if (cat !== 'PR' && cat !== 'IMP') out.add(pr);
  // accent / consonne du radical
  if (/è/.test(low)) { out.add(low.replace('è', 'é')); out.add(low.replace('è', 'e')); }
  if (/é/.test(stem) && cat !== 'PR' && cat !== 'IMP') { out.add(low.replace(/é(?=[^é]*$)/, (m, i) => (i < stem.length ? 'è' : m))); }
  if (/(ll|tt)/.test(low) && !/(ll|tt)/.test(stem)) { out.add(low.replace(/(ll|tt)/, (m) => m[0])); }
  if (cat !== 'PR' && cat !== 'IMP' && /e[lt]$/.test(stem)) out.add(stem.replace(/e([lt])$/, 'è$1') + low.slice(stem.length));
  out.delete(low); out.delete(w);
  // jamais les formes rectifiées de 1990 (il volète, il ruissèle) : elles seraient justes après 1990
  for (const v of [...out]) if (/(èt|èl)e/.test(v) && /(ett|ell)e/.test(pr)) out.delete(v);
  return [...out].filter((v) => v && v !== low).slice(0, 3);
}

function make(k, w, cat, inf, extra = {}) {
  const opts = variants(w, cat, inf);
  if (opts.length < 2) return null;
  const alt = /(è|ll|tt)/.test(w.toLowerCase()) || (cat !== 'PR' && /é/.test(inf.slice(0, -2)));
  return { k, pre: '', gap: w, post: '', hint: inf, opts, cat, inf, level: (cat === 'PR' || cat === 'IMP') && !alt ? 1 : alt ? (cat === 'PR' ? 2 : 3) : 2, fam: cat, ...extra };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-07') {
    for (const c of x.s.cibles || []) {
      const [w, cat, inf] = c.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      const r = k >= 0 && make(k, w, cat, inf);
      if (r) out.push(r);
    }
    return out;
  }
  L.forEach((t, k) => {
    if (!t.word || (/^\p{Lu}/u.test(t.w) && k > 0)) return;
    const v = x.s.verbs.find((u) => u.i === k);
    if (v) {
      const inf = v.inf.replace(/^(se |s')/, '');
      if (!v.x && VSET.has(inf) && v.tense === 'pr' && /e$/.test(t.w)) { const r = make(k, t.w, 'PR', inf, { pers: v.pers }); if (r) out.push(r); }
      return;
    }
    if (t.tag === 'PPA') {
      const a = x.s.verbs.find((u) => u.aux && u.pp === k);
      const inf = a?.inf.replace(/^(se |s')/, '');
      if (a && VSET.has(inf) && t.w.toLowerCase() === participle(inf)) { const r = make(k, t.w, 'PP', inf); if (r) out.push(r); }
      return;
    }
    if (t.tag === 'INF' && VSET.has(t.w.toLowerCase())) { const r = make(k, t.w, 'INF', t.w.toLowerCase()); if (r) out.push(r); }
  });
  return out;
}

const word = (t) => t.gap;
function explain(t) {
  const w = show(t.gap), inf = t.inf;
  const pr = conjugate(inf, 'pr', '3s').form, pp = participle(inf);
  const role = t.cat === 'IMP' ? `« ${w} » est le verbe <b>${inf}</b> à l'<b>impératif</b> (je donne un ordre ou un conseil) : la terminaison est un <b>-e muet</b>.` : t.cat === 'PR' ? `« ${w} » est le verbe <b>${inf}</b> conjugué au présent : la terminaison est un <b>-e muet</b>.`
    : t.cat === 'INF' ? `« ${w} » est à l'<b>infinitif</b> (après un verbe conjugué ou une préposition) : <b>-er</b>.`
      : `« ${w} » est un <b>participe passé</b> (avec avoir ou être) : <b>-é</b>.`;
  const radical = t.cat === 'PR' || t.cat === 'IMP'
    ? (/(ll|tt)/.test(t.gap) ? `Devant un e muet, la consonne double : ${inf} → il ${pr}.` : /è/.test(t.gap) ? `Devant un e muet, le e (ou le é) du radical devient <b>è</b> : ${inf} → il ${pr}.` : 'Le radical ne change pas.')
    : /é/.test(inf.slice(0, -2)) ? `Devant une syllabe qui se prononce, le radical garde <b>é</b> : ${pp}, ${inf} (mais il ${pr}).` : /e[lt]$/.test(inf.slice(0, -2)) || /e[^aeiouyéè]+$/.test(inf.slice(0, -2)) ? `Devant une syllabe qui se prononce, le radical garde <b>e</b> sans accent : ${inf}, ${pp} (mais il ${pr}).` : 'Le radical ne change pas.';
  return {
    short: `${w} : ${CATS[t.cat] || 'un verbe à l\'impératif (-e)'}`,
    right: `${role} ${radical}`,
    wrong: (o) => `« ${show(o)} » ne convient pas. ${role} ${radical}`,
    steps: [
      `<b>Je trouve le verbe.</b> Le verbe ${esc(inf)}${t.cat === 'PR' ? ', au présent' : t.cat === 'INF' ? ', à l\'infinitif' : ', au participe passé'}.`,
      `<b>Je choisis la terminaison en e, é ou è.</b> ${role}`,
      `<b>Je vérifie le sens et l'orthographe.</b> ${radical}`,
      `<b>J'écris et je relis.</b> <b class="hom">${w}</b> · -e : présent (il ${esc(pr)}) · -er : infinitif (${esc(inf)}) · -é : participe passé (il a ${esc(pp)}).`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Je choisis e, é ou è</figcaption><table class="ctab homtab"><tbody>
<tr><td>-e</td><td>présent : il achète, il protège, il appelle</td></tr><tr><td>-er</td><td>infinitif : acheter, protéger, appeler</td></tr><tr><td>-é</td><td>participe passé : il a acheté, protégé, appelé</td></tr></tbody></table></figure>`;

const G = makeGapGen('07', {
  targets, explain: (t) => explain(t), cats: CATS,
  steps: ['Je trouve le verbe.', 'Je choisis la terminaison en e, é ou è.', 'Je vérifie le sens et l\'orthographe.', 'J\'écris et je relis.'],
  instrChoice: () => 'Choisis la forme du verbe bien écrite.',
  instrInput: () => 'Écris le verbe entre parenthèses à la bonne forme (attention aux accents).',
  instrClasser: (t) => `Dans cette phrase, « ${t.gap} » est…`,
  instrTable: 'Écris les verbes à la bonne forme',
  inputHint: 'le verbe',
  hint: (t) => `Est-ce un présent (il ${conjugate(t.inf, 'pr', '3s').form}), un infinitif (${t.inf}) ou un participe passé (${participle(t.inf)}) ?`,
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, classer: 2 }, 2: { choix: 3, saisie: 3, classer: 1, tableau: 1 }, 3: { choix: 2, saisie: 3, tableau: 2, faute: 2 } },
  model: ['ortho-07#1', 'achète'],
});
export const { bank, random, model, all } = G;
