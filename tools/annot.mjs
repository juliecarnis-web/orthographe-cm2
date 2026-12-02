// Lecture et contrôle des phrases annotées du corpus (voir corpus/GUIDE.md).
// Utilisé par tools/corpus.mjs (validation + index) et par les tests.
import { presentAccepted, presentForms, conjugate, auxOf, bare, isPronominal } from '../public/js/conj.js';

const PERS = ['1s', '2s', '3s', '1p', '2p', '3p'];
export const TENSES = { pr: 'présent', imp: 'imparfait', ps: 'passé simple', fut: 'futur', pc: 'passé composé', pqp: 'plus-que-parfait', imper: 'impératif', subj: 'subjonctif', cond: 'conditionnel' };
// Étiquettes de groupes : fonctions
export const LABELS = { S: 'sujet', GV: 'groupe verbal', COD: "complément d'objet direct", COI: "complément d'objet indirect", ATT: 'attribut du sujet', CCL: 'complément circonstanciel de lieu', CCT: 'complément circonstanciel de temps', CCM: 'complément circonstanciel de manière', CC: 'complément circonstanciel', CDN: 'complément du nom', EPI: 'épithète', APP: 'apposition' };
// Étiquettes de mots : classes grammaticales
export const TAGS = {
  N: 'nom commun', NOY: 'nom noyau du groupe sujet', NP: 'nom propre', PRES: 'présentatif (voilà, voici)', ADJ: 'adjectif', V: 'verbe', INF: 'verbe à l\'infinitif', PPA: 'participe passé',
  DA: 'article défini', DI: 'article indéfini', DPA: 'article partitif', DPO: 'déterminant possessif', DDE: 'déterminant démonstratif', DNU: 'déterminant numéral', DIN: 'déterminant interrogatif ou exclamatif', DIND: 'déterminant indéfini',
  PRO: 'pronom', PRP: 'pronom personnel', PRR: 'pronom relatif', ADV: 'adverbe', PREP: 'préposition', CCO: 'conjonction de coordination', CSU: 'conjonction de subordination', INT: 'interjection',
};
const PRONOUN_PERS = { je: '1s', "j'": '1s', tu: '2s', il: '3s', elle: '3s', on: '3s', nous: '1p', vous: '2p', ils: '3p', elles: '3p' };

// Un mot (avec trait d'union interne), un mot élidé (l', qu', s'…), ou « aujourd'hui » ; puis /ÉTIQUETTE et {verbe}.
const RX = /(\[)|(\]([A-Z]+)(f?))|(aujourd['’]hui|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*['’]|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)(\/[A-Z]+\??)?(\{[^}]*\})?|(\s+)|(.)/gsu;
const apos = (s) => s.replace(/’/g, "'");

/**
 * Analyse une phrase annotée.
 * Retourne { toks:[{w, sp, word, tag}], groups:[[début, fin, fém]] (sujets), marks:[[début, fin, étiquette]], verbs:[…] }
 * ou lève une Error dont le message explique le problème.
 */
export function parseSentence(src) {
  const toks = [], groups = [], marks = [], verbs = [], stack = [];
  let sp = false, m;
  RX.lastIndex = 0;
  while ((m = RX.exec(src))) {
    const [, ob, cl, label, fem, word, tag, ann, space, other] = m;
    if (ob) { stack.push(toks.length); continue; }
    if (cl) {
      if (!stack.length) throw new Error(`« ]${label} » sans crochet ouvrant`);
      const open = stack.pop();
      if (toks.length === open) throw new Error(`groupe ${label} vide`);
      if (label === 'S') groups.push(fem ? [open, toks.length - 1, 1] : [open, toks.length - 1]);
      else if (LABELS[label]) marks.push([open, toks.length - 1, label]);
      else throw new Error(`étiquette de groupe « ${label} » inconnue (${Object.keys(LABELS).join(', ')})`);
      continue;
    }
    if (space) { sp = true; continue; }
    if (word) {
      const opt = !!tag && tag.endsWith('?');
      const t = tag ? tag.slice(1).replace('?', '') : null;
      if (t && !TAGS[t]) throw new Error(`classe « /${t} » inconnue près de « ${word} »`);
      const prev = toks[toks.length - 1];
      if (prev?.word && prev.w.endsWith("'")) sp = false; // après un mot élidé (j', l', qu'…), pas d'espace
      toks.push({ w: apos(word), sp, word: true, ...(t ? { tag: t } : {}), ...(opt ? { opt: true } : {}) });
      sp = false;
      if (ann) { toks[toks.length - 1].tag ??= 'V'; verbs.push(parseVerb(ann.slice(1, -1), toks.length - 1, word)); }
      continue;
    }
    if (other === '{' || other === '}') throw new Error(`accolade isolée près de « ${src.slice(Math.max(0, m.index - 12), m.index + 12)} »`);
    if (other === ']') throw new Error('« ] » doit être suivi d\'une étiquette : [groupe sujet]S, [groupe]COD…');
    toks.push({ w: other, sp, word: false });
    sp = false;
  }
  if (stack.length) throw new Error('crochet [ non refermé');
  groups.sort((a, b) => a[0] - b[0]);
  // Lien verbe → sujet (pas de sujet à l'impératif)
  for (const v of verbs) {
    if (v.at) {
      if (!groups[v.at - 1]) throw new Error(`« @${v.at} » : il n'y a pas de ${v.at}e groupe sujet dans la phrase`);
      v.g = v.at - 1;
    } else if (v.tense === 'imper') v.g = -1;
    else {
      let g = -1;
      groups.forEach(([, e], k) => { if (e < v.i) g = k; });
      if (g < 0) g = groups.findIndex(([s]) => s > v.i);
      if (g < 0) throw new Error(`le verbe « ${toks[v.i].w} » n'a pas de sujet annoté`);
      v.g = g;
    }
    delete v.at;
    if (v.g >= 0) { const [s, e] = groups[v.g]; if (v.i >= s && v.i <= e) throw new Error(`le verbe « ${toks[v.i].w} » est à l'intérieur de son groupe sujet`); }
  }
  return { toks, groups, marks, verbs };
}

function parseVerb(body, i, form) {
  const parts = body.split('|').map((x) => x.trim());
  const [inf, pers, ...opts] = parts;
  if (!inf) throw new Error(`verbe « ${form} » : infinitif manquant`);
  if (!PERS.includes(pers)) throw new Error(`verbe « ${form} » : personne « ${pers} » inconnue (1s, 2s, 3s, 1p, 2p, 3p)`);
  const v = { i, inf: apos(inf), pers, tense: 'pr', pres: null, sub: false, rel: false, aux: false, x: false, at: 0 };
  for (const o of opts) {
    if (TENSES[o]) v.tense = o;
    else if (o.startsWith('=')) v.pres = apos(o.slice(1));
    else if (o === 'aux=avoir' || o === 'aux=être') v.auxv = o.slice(4);
    else if (o === 'sub' || o === 'rel' || o === 'aux' || o === 'x') v[o] = true;
    else if (/^@\d+$/.test(o)) v.at = Number(o.slice(1));
    else throw new Error(`verbe « ${form} » : option « ${o} » inconnue`);
  }
  if (v.tense === 'imper' && !['2s', '1p', '2p'].includes(v.pers)) throw new Error(`verbe « ${form} » : l'impératif n'existe qu'avec 2s, 1p, 2p`);
  return v;
}

/** Contrôles de cohérence d'une phrase analysée. Retourne la liste des problèmes (chaînes). */
export function checkSentence(p) {
  const errs = [];
  const { toks, groups, verbs } = p;
  for (const v of verbs) {
    const form = toks[v.i].w.toLowerCase();
    const label = `« ${toks[v.i].w} » (${v.inf}, ${v.pers})`;
    if (v.x) continue; // verbe signalé mais non exercé
    if (!presentForms(v.inf)) { errs.push(`${label} : verbe inconnu du conjugueur (à ajouter dans public/js/conj.js)`); continue; }
    const ok = presentAccepted(v.inf, v.pers);
    // 1. La forme du texte doit être celle que calcule le conjugueur pour ce temps (contrôle par le texte de l'auteur).
    if (v.aux) {
      const tense = v.tense === 'pr' ? 'pc' : v.tense;
      if (!['pc', 'pqp'].includes(tense)) errs.push(`${label} : « aux » demande le temps pc ou pqp`);
      else {
        const c = conjugate(v.inf, tense, v.pers, { aux: v.auxv });
        if (c.af !== form) errs.push(`${label} : l'auxiliaire attendu est « ${c.af} » (${c.aux}) ; s'il faut l'autre auxiliaire, ajoute « aux=${c.aux === 'être' ? 'avoir' : 'être'} »`);
        const ppk = toks.findIndex((t, k) => k > v.i && t.tag === 'PPA');
        if (ppk < 0) errs.push(`${label} : marque le participe passé qui suit avec /PPA (ex. « a{…|aux} mangé/PPA »)`);
        else {
          const fem = v.g >= 0 && !!groups[v.g]?.[2];
          const cc = conjugate(v.inf, tense, v.pers, { aux: v.auxv, fem });
          const okPP = cc.accepted.map((f) => f.split(' ').slice(1).join(' '));
          if (!okPP.includes(toks[ppk].w.toLowerCase())) errs.push(`${label} : participe « ${toks[ppk].w} » inattendu (${okPP.join(' / ')})`);
          v.pp = ppk;
        }
        v.tense = tense;
      }
    } else if (['pr', 'imp', 'ps', 'fut', 'imper'].includes(v.tense)) {
      const c = conjugate(v.inf, v.tense, v.pers);
      if (!c.accepted.includes(form)) errs.push(`${label} : la forme du texte n'est pas ${TENSES[v.tense]} attendu (${c.accepted.join(' / ') || 'inconnu'}). Vérifie l'infinitif, la personne et le temps.`);
    }
    // 2. Forme du présent (exercices de la notion 01) : donnée par « = » ou calculée.
    if (v.tense === 'pr') { if (v.pres && v.pres !== form) errs.push(`${label} : la phrase est au présent, « =${v.pres} » est faux`); v.pres = form; }
    else if (v.tense !== 'imper') {
      if (v.pres && !ok.includes(v.pres)) errs.push(`${label} : « =${v.pres} » ne correspond pas au présent calculé (${ok.join(' / ')})`);
      v.pres ??= ok[0];
    }
    if (v.g < 0) continue;
    const [s, e] = groups[v.g];
    const subjWords = toks.slice(s, e + 1).filter((t) => t.word).map((t) => t.w.toLowerCase());
    if (subjWords.length === 1 && PRONOUN_PERS[subjWords[0]] && PRONOUN_PERS[subjWords[0]] !== v.pers) errs.push(`${label} : le sujet « ${subjWords[0]} » ne correspond pas à la personne ${v.pers}`);
    if (v.sub) {
      if (verbs.filter((w) => w.g === v.g).length > 1) errs.push(`${label} : « sub » impossible, ce sujet commande plusieurs verbes`);
      if (isPronominal(v.inf)) errs.push(`${label} : « sub » impossible avec un verbe pronominal`);
      if (s > v.i) errs.push(`${label} : « sub » impossible quand le sujet est inversé`);
    }
  }
  return errs;
}

/** Texte brut (sans annotation), apostrophes typographiques. */
export const plainText = (toks) => toks.map((t, k) => (k && t.sp ? ' ' : '') + t.w).join('').replace(/'/g, '’');
export { bare, auxOf };
