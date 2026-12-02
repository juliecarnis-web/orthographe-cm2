// 10 — Je maîtrise l'accord du participe passé.
// Méthode (mémo) : 1. je repère l'auxiliaire (être ou avoir ?) → 2. avec avoir, je cherche le COD : est-il
// placé avant le verbe ? → 3. j'accorde (être : avec le sujet ; avoir : avec le COD placé avant ; sinon pas
// d'accord) → 4. je vérifie avec une flèche.
// Rigueur : dans les textes, avec avoir, un participe n'est demandé que s'il n'y a ni « que » ni pronom
// complément (l', le, la, les, me, te, nous, vous) avant l'auxiliaire : on est sûr qu'aucun COD n'est placé avant.
import { makeGapGen, show } from './wordgap.js';
import { participleAgreed, conjugate, bare } from '../conj.js';
import { toks, plain } from '../textes.js';

export const id = '10';
export const CATS = { ETRE: 'avec être : il s\'accorde avec le sujet', AVANT: 'avec avoir, COD placé avant : il s\'accorde avec le COD', APRES: 'avec avoir, pas de COD avant le verbe : pas d\'accord' };
const GN = { ms: 'masculin singulier', fs: 'féminin singulier', mp: 'masculin pluriel', fp: 'féminin pluriel' };
const CLIT = /^(que|qu'|l'|le|la|les|me|m'|te|t'|nous|vous)$/i;

function forms(inf) { return { ms: participleAgreed(inf, false, false), fs: participleAgreed(inf, true, false), mp: participleAgreed(inf, false, true), fp: participleAgreed(inf, true, true) }; }
function cut(w, inf, gn) {
  const F = forms(inf);
  if (!F.ms) return null;
  const low = w.toLowerCase();
  if (F[gn] !== low) return null;
  const list = [...new Set(Object.values(F))];
  let pre = list.reduce((p, f) => { let i = 0; while (i < p.length && p[i] === f[i]) i++; return p.slice(0, i); });
  if (list.some((f) => f === pre)) pre = pre.slice(0, -1);
  return { pre: w.slice(0, pre.length), gap: low.slice(pre.length), opts: list.filter((f) => f !== low).map((f) => f.slice(pre.length)) };
}
function make(k, w, inf, cat, gn, extra = {}) {
  const c = cut(w, inf, gn);
  if (!c) return null;
  return { k, ...c, post: '', cat, inf, gn, level: cat === 'ETRE' ? 1 : cat === 'APRES' ? 2 : 3, fam: cat, ...extra };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-10') {
    for (const c of x.s.cibles || []) {
      const [w, inf, aux, cod, avec, gn0] = c.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      if (k < 0) continue;
      const cat = aux === 'être' ? 'ETRE' : cod === 'avant' ? 'AVANT' : 'APRES';
      const F = forms(inf);
      const gn = gn0 || (cat === 'APRES' ? 'ms' : Object.keys(F).find((g) => F[g] === w.toLowerCase()));
      const r = make(k, w, inf, cat, gn, { avec: avec || null, auxw: null });
      if (r) out.push(r);
    }
    return out;
  }
  L.forEach((t, k) => {
    if (t.tag !== 'PPA' || /^\p{Lu}/u.test(t.w)) return;
    const v = x.s.verbs.find((u) => u.aux && u.pp === k);
    if (!v || v.x || v.g < 0) return;
    const auxv = conjugate(v.inf, v.tense, v.pers, { aux: v.auxv }).aux;
    const inf = bare(v.inf);
    const [a, b, fem] = x.s.groups[v.g];
    const subj = plain(L.slice(a, b + 1)).replace(/^[,\s]+|[,\s]+$/g, '');
    if (k > 0 && L.slice(0, v.i).filter((u) => u.word).slice(-1).some((u) => /^(se|s'|s’|me|m'|m’|te|t'|t’|nous|vous)$/i.test(u.w))) return; // verbes pronominaux : hors programme de la notion
    if (auxv === 'être') {
      const gn = `${fem ? 'f' : 'm'}${v.pers.endsWith('p') ? 'p' : 's'}`;
      if (/^(1|2)/.test(v.pers) && !fem) return; // je / tu / nous / vous : le genre n'est pas connu
      const r = make(k, t.w, inf, 'ETRE', gn, { avec: subj, auxw: L[v.i].w });
      if (r) out.push(r);
    } else {
      if (L.slice(0, v.i).some((u) => u.word && CLIT.test(u.w))) return;
      const r = make(k, t.w, inf, 'APRES', 'ms', { auxw: L[v.i].w });
      if (r) out.push(r);
    }
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const w = show(word(t));
  const aux = t.cat === 'ETRE' ? 'être' : 'avoir';
  const s1 = `L'auxiliaire est <b>${aux}</b>${t.auxw ? ` (« ${show(t.auxw)} »)` : ''}.`;
  const s2 = t.cat === 'ETRE' ? 'Avec être, je n\'ai pas besoin de chercher le COD : j\'accorde avec le sujet.'
    : t.cat === 'AVANT' ? `Le COD${t.avec ? ` (« ${show(t.avec)} »)` : ''} est placé <b>avant</b> le verbe.`
      : 'Aucun COD n\'est placé avant le verbe (le COD est après, ou il n\'y en a pas).';
  const s3 = t.cat === 'APRES' ? `Pas d'accord : <b>${w}</b> (masculin singulier).`
    : `J'accorde avec ${t.cat === 'ETRE' ? 'le sujet' : 'le COD'}${t.avec ? ` « ${show(t.avec)} »` : ''}, ${GN[t.gn]} : <b>${w}</b>.`;
  const s4 = t.cat === 'APRES' ? `${w} : pas de flèche, pas d'accord.` : `${w} ← ${t.avec ? show(t.avec) : t.cat === 'ETRE' ? 'le sujet' : 'le COD'} (${GN[t.gn]}).`;
  return {
    short: `${w} : ${CATS[t.cat]}`,
    right: `${s1} ${s2} ${s3}`,
    wrong: (o) => `« ${show(t.pre + o)} » ne convient pas. ${s1} ${s2} ${s3}`,
    steps: [`<b>Je repère l'auxiliaire.</b> ${s1}`, `<b>Je cherche le COD.</b> ${s2}`, `<b>J'accorde.</b> ${s3}`, `<b>Je vérifie (la flèche).</b> ${s4}`],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>L'accord du participe passé</figcaption><table class="ctab homtab"><tbody>
<tr><td>avec être</td><td>accord avec le sujet : la porte est restée ouverte</td></tr>
<tr><td>avec avoir, COD avant</td><td>accord avec le COD : la question qu'il a posée</td></tr>
<tr><td>avec avoir, COD après</td><td>pas d'accord : il a posé une question</td></tr></tbody></table></figure>`;

const G = makeGapGen('10', {
  targets, explain: (t) => explain(t), cats: CATS,
  steps: ['Je repère l\'auxiliaire.', 'Je cherche le COD.', 'J\'accorde.', 'Je vérifie (la flèche).'],
  instrChoice: () => 'Choisis le participe passé bien accordé.',
  instrInput: () => 'Complète le participe passé (tu peux écrire la fin ou le mot entier).',
  instrClasser: (t) => `Pourquoi écrit-on « ${word(t)} » ? Parce qu'il est employé…`,
  instrTable: 'Complète les participes passés',
  inputHint: 'la fin ou le mot',
  hint: (t) => (t.cat === 'ETRE' ? 'Avec être : avec qui le participe s\'accorde-t-il ?' : 'Avec avoir : le COD est-il placé avant le verbe ?'),
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, classer: 2 }, 2: { choix: 3, saisie: 3, classer: 2, tableau: 1 }, 3: { choix: 2, saisie: 3, classer: 1, tableau: 2, faute: 2 } },
  model: ['ortho-10#2', 'posée'],
});
export const { bank, random, model, all } = G;
