// 05 — Je comprends la présence d'un -e muet à la fin de certains mots.
// Méthode (mémo) : 1. je complète le mot → 2. j'identifie le mot (sa classe) → 3. j'explique la présence
// du -e muet : nom féminin, verbe conjugué, participe passé accordé → 4. je vérifie (pièges : nom masculin
// sans e, nom féminin en -té / -tié, infinitif en -er, participe passé non accordé).
// Mots demandés : ceux du cahier (« cibles ») ; dans les textes, seulement les mots sûrs (banques
// de noms validées après un déterminant, verbes et participes annotés).
import { makeGapGen, show } from './wordgap.js';
import { NF05, NM05, NMEE05, NFTE05 } from '../content/lexique.js';
import { conjugate } from '../conj.js';

export const id = '05';
const SETS = { NF: new Set(NF05), NM: new Set(NM05), NMEE: new Set(NMEE05), NFTE: new Set(NFTE05) };
const DET = /^(la|une|l'|cette|sa|ma|ta|notre|votre|leur|chaque|quelle|de|d'|des|les|ces|ses|mes|tes|nos|vos|leurs|aux|le|un|du|au|ce|cet|son|mon|ton|quel)$/i;
export const CATS = { NF: 'un nom féminin', V: 'un verbe conjugué', PP: 'un participe passé accordé' };

/** Découpe le mot : pre + gap (fin à compléter) + autres fins possibles. */
function cut(w, cat) {
  const low = w.toLowerCase();
  let m;
  if (cat === 'NONE' && /éteint$|rit$/.test(low)) return { pre: w.slice(0, -1), gap: 't', opts: ['te', 'ts'] };
  if ((m = low.match(/(ées|ée)$/))) return { pre: w.slice(0, -m[1].length), gap: m[1], opts: m[1] === 'ées' ? ['és', 'ée'] : ['é', 'er'] };
  if ((m = low.match(/([iu]|oi|ai|ou)(es|e)$/))) {
    const v = m[1], pl = m[2] === 'es';
    const opts = pl ? [v + 's', v + 'e'] : cat === 'V' ? [v, v + 't'] : [v, v + 's'];
    return { pre: w.slice(0, -(v.length + m[2].length)), gap: v + m[2], opts };
  }
  if ((m = low.match(/(é|er)$/))) return { pre: w.slice(0, -m[1].length), gap: m[1], opts: m[1] === 'é' ? ['ée', 'er'] : ['é', 'ée'] };
  if ((m = low.match(/([iu]|oi)$/))) return { pre: w.slice(0, -m[1].length), gap: m[1], opts: [m[1] + 'e', m[1] + 's'] };
  if (/[^aeiouyéèê]e$/.test(low)) return { pre: w.slice(0, -1), gap: 'e', opts: ['', 'es'] };
  return null;
}
const LEVEL = { NF: 1, V: 2, PP: 2, NONE: 2, NM: 3, NMEE: 3, NFTE: 3 };
function make(k, w, cat, extra = {}) {
  const c = cut(w, cat);
  if (!c) return null;
  return { k, ...c, post: '', cat, level: LEVEL[cat], fam: cat, ...extra };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-05') {
    for (const cible of x.s.cibles || []) {
      const [w, cat, inf] = cible.split(':');
      const k = L.findIndex((t) => t.word && t.w === w);
      const t = k >= 0 && make(k, w, cat, { inf });
      if (t) out.push(t);
    }
    return out;
  }
  L.forEach((t, k) => {
    if (!t.word || (/^\p{Lu}/u.test(t.w) && k > 0)) return;
    const low = t.w.toLowerCase(), prev = L[k - 1];
    const v = x.s.verbs.find((u) => u.i === k);
    if (v) { // verbe conjugué au présent terminé par voyelle + e (il trie, il cloue, il aboie)
      if (!v.x && v.tense === 'pr' && ['1s', '3s'].includes(v.pers) && /[iuoaé]e$/.test(low) && !/[qg]ue$/.test(low)) { const r = make(k, t.w, 'V', { inf: v.inf.replace(/^(se |s')/, ''), pers: v.pers }); if (r) out.push(r); }
      return;
    }
    if (t.tag === 'PPA') { // participe passé : accordé au féminin avec être (-e muet), ou -é sans accord avec avoir
      const aux = x.s.verbs.find((u) => u.aux && u.pp === k);
      if (!aux) return;
      const auxv = conjugate(aux.inf, aux.tense, aux.pers, { aux: aux.auxv }).aux;
      if (auxv === 'être' && /[iué]es?$/.test(low) && /e$|es$/.test(low)) { const r = make(k, t.w, 'PP', { inf: aux.inf }); if (r) out.push(r); }
      else if (auxv === 'avoir' && /é$/.test(low) && !/^(l'|le|la|les|que|qu')$/i.test(L[aux.i - 1]?.w || '')) { const r = make(k, t.w, 'NONE', { inf: aux.inf }); if (r) out.push(r); }
      return;
    }
    if (!prev || !DET.test(prev.w)) return;
    const sing = low.replace(/s$/, '');
    for (const [cat, set] of Object.entries(SETS)) {
      // au pluriel, le déterminant (les, des, ses…) ne montre pas le genre : on ne demande que le singulier
      if (set.has(low)) { const r = make(k, t.w, cat); if (r) out.push(r); break; }
    }
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const w = show(word(t));
  let what, why;
  switch (t.cat) {
    case 'NF': what = `« ${w} » est un <b>nom féminin</b> (la, une).`; why = 'Beaucoup de noms féminins terminés par un son voyelle s\'écrivent avec un <b>-e muet</b> : la fumée, la vie, la rue, la joie.'; break;
    case 'V': what = `« ${w} » est le <b>verbe ${t.inf || ''}</b> conjugué au présent${t.pers === '1s' ? ' avec « je »' : t.pers === '3s' ? ' (3ᵉ personne du singulier : il, elle, on)' : ''}.`; why = `Les verbes en -ier, -uer, -ouer, -oyer… gardent le <b>-e</b> du présent : il crie, il joue, il salue → il ${w}.`; break;
    case 'PP': what = `« ${w} » est un <b>participe passé</b>${t.inf ? ` (${t.inf})` : ''} accordé au <b>féminin</b>${/s$/.test(word(t)) ? ' pluriel' : ''}.`; why = 'Employé avec être, le participe passé s\'accorde avec le sujet : au féminin, il prend un <b>-e</b> (+ s au pluriel).'; break;
    case 'NM': what = `« ${w} » est un <b>nom masculin</b> (le, un).`; why = 'Ce nom masculin se termine par un son voyelle <b>sans -e muet</b> : le pré, un ami, le menu.'; break;
    case 'NMEE': what = `« ${w} » est un <b>nom masculin</b>…`; why = '… mais il s\'écrit avec <b>-ée</b> : c\'est une exception à connaître (un musée, un lycée, un trophée).'; break;
    case 'NFTE': what = `« ${w} » est un <b>nom féminin</b> en -té ou -tié…`; why = '… et pourtant il s\'écrit <b>sans -e</b> : la beauté, la liberté, l\'amitié, la moitié (exception).'; break;
    default:
      if (/t$/.test(word(t))) { what = `« ${w} » est un participe passé en <b>-t</b> employé avec avoir.`; why = 'Sans accord, il n\'a pas de -e : ils ont éteint, il a fait.'; }
      else if (/er$/.test(word(t))) { what = `« ${w} » est un <b>verbe à l'infinitif</b> : je peux dire « mordre ».`; why = 'L\'infinitif des verbes du 1er groupe s\'écrit <b>-er</b> : pas de -e muet.'; }
      else { what = `« ${w} » est un <b>participe passé</b> employé avec <b>avoir</b> : je peux dire « mordu ».`; why = 'Avec avoir, le participe passé ne s\'accorde pas avec le sujet : <b>-é</b>, sans -e muet.'; }
  }
  const muet = ['NF', 'V', 'PP', 'NMEE'].includes(t.cat);
  return {
    short: `${w} : ${t.cat in CATS ? CATS[t.cat] : t.cat === 'NONE' ? 'pas de -e muet' : t.cat === 'NM' ? 'nom masculin, pas de -e' : t.cat === 'NFTE' ? 'nom féminin en -té, pas de -e' : 'nom masculin en -ée (exception)'}`,
    right: `${what} ${why}`,
    wrong: (o) => `« ${show(t.pre + o)} » ne convient pas. ${what} ${why}`,
    steps: [
      `<b>Je complète le mot.</b> Je lis la phrase et je cherche le mot : « ${w} ».`,
      `<b>J'identifie le mot.</b> ${what}`,
      `<b>J'explique la présence${muet ? '' : ' ou l\'absence'} du -e muet.</b> ${why}`,
      `<b>Je vérifie.</b> J'écris <b class="hom">${w}</b> et je relis la phrase.`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Pourquoi un -e muet ?</figcaption><table class="ctab homtab"><tbody>
<tr><td>nom féminin</td><td>la fumée, la vie, la rue</td></tr><tr><td>verbe conjugué</td><td>il trie, il cloue</td></tr>
<tr><td>participe passé accordé</td><td>la porte est restée</td></tr><tr><td>pas de -e muet</td><td>le pré · la beauté · préparer · il a fermé</td></tr></tbody></table></figure>`;

const G = makeGapGen('05', {
  targets, explain: (t) => explain(t), cats: CATS,
  steps: ['Je complète le mot.', 'J\'identifie le mot.', 'J\'explique la présence du -e muet.', 'Je vérifie.'],
  instrChoice: () => 'Choisis la bonne fin du mot.',
  instrInput: () => 'Complète le mot (tu peux écrire la fin du mot ou le mot entier).',
  instrClasser: (t) => `Pourquoi « ${word(t)} » se termine-t-il par un -e muet ? C'est…`,
  instrTable: 'Complète les mots',
  hint: (t) => (t.cat === 'V' ? 'Est-ce un nom ou un verbe conjugué ?' : t.cat === 'PP' || t.cat === 'NONE' ? 'Regarde le mot juste avant : avoir, être, une préposition ?' : 'Mets « le » ou « la » devant le mot : masculin ou féminin ?'),
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, classer: 2 }, 2: { choix: 3, saisie: 3, classer: 2, tableau: 1 }, 3: { choix: 2, saisie: 3, classer: 1, tableau: 2, faute: 2 } },
  model: ['ortho-05#1', 'gelée'],
});
export const { bank, random, model, all } = G;
