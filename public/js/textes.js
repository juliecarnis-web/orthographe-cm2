// Accès au corpus (phrases annotées) et affichage des phrases.
// Les données viennent de content/corpus.js, généré par « npm run corpus ».
import { TEXTS } from './content/corpus.js';
import { esc } from './lib.js';

/** Phrases « à plat » : { t: texte, s: phrase, k: rang dans le texte } */
export const SENTENCES = TEXTS.flatMap((t) => t.phrases.map((s, k) => ({ t, s, k })));
export const byId = Object.fromEntries(SENTENCES.map((x) => [x.s.id, x]));

/** Mots d'une phrase : [{ w, sp, word }] */
export const toks = (s) => s.toks.map(([w, f, tag]) => ({ w, sp: !!(f & 1), word: !!(f & 2), ...(tag ? { tag } : {}), ...(f & 4 ? { opt: true } : {}) }));

const OBJ_PRONOUNS = new Set(["le", "la", "l'", "les", "lui", "leur", "me", "m'", "te", "t'", "nous", "vous", "en", "y"]);
const REFLEXIVE = new Set(["se", "s'", "me", "m'", "te", "t'", "nous", "vous"]);
export const NEG = new Set(["ne", "n'"]);
export const isPronoun = (w) => OBJ_PRONOUNS.has(w.toLowerCase());

/**
 * Affiche des mots en HTML.
 * opts.repl  : { index: texte de remplacement (HTML) }
 * opts.cls   : { index: classe CSS }
 * opts.wrap  : [[début, fin, classe]] — encadre une suite de mots (ex. sujet souligné)
 */
export function renderToks(list, { repl = {}, cls = {}, wrap = [] } = {}) {
  let out = '';
  list.forEach((t, k) => {
    if (t.hidden || repl[k] === '') return;
    const opening = wrap.filter(([a]) => a === k);
    const space = k && t.sp ? ' ' : '';
    let w = repl[k] ?? esc(t.w).replace(/'/g, '’');
    if (cls[k]) w = `<span class="${cls[k]}">${w}</span>`;
    out += space + opening.map(([, , c]) => `<span class="${c}">`).join('') + w + wrap.filter(([, b]) => b === k).map(() => '</span>').join('');
  });
  return out;
}

/** Texte brut d'une liste de mots. */
export const plain = (list) => list.map((t, k) => (k && t.sp ? ' ' : '') + t.w).join('').replace(/'/g, '’');

/** Mots qui séparent le sujet du verbe : pronoms écrans (compléments) et autres mots. */
export function between(list, s, v) {
  const [a, b] = s.groups[v.g];
  if (a > v.i) return { inverted: true, ecran: [], gap: [] };
  const pronominal = /^(s'|se )/.test(v.inf);
  const ecran = [], gap = [];
  // Juste devant le verbe : ne / pronoms compléments (écrans) / pronom réfléchi du verbe pronominal.
  let k = v.i - 1, reflDone = !pronominal;
  while (k > b && list[k].word) {
    const w = list[k].w.toLowerCase();
    if (NEG.has(w)) { k--; continue; }
    if (!reflDone && REFLEXIVE.has(w)) { reflDone = true; k--; continue; }
    if (!reflDone && (w === 'y' || w === 'en')) { k--; continue; }
    if (OBJ_PRONOUNS.has(w)) { ecran.unshift(k); k--; continue; }
    break;
  }
  for (let j = b + 1; j <= k; j++) gap.push(j);
  return { inverted: false, ecran, gap };
}

/** Crédit de la source, affiché sous chaque exercice. */
export function sourceHtml(t, s = null) {
  if (t.kind === 'manuel' && s?.aj) return 'Phrase ajoutée pour l\'entraînement';
  if (t.kind === 'manuel') return `D'après le cahier de la classe, <i>${esc(t.oeuvre)}</i>${s?.ex !== undefined ? ` (exercice ${String(s.ex).padStart(2, '0')})` : ''}`;
  return `D'après ${esc(t.auteur)}, <i>${esc(t.oeuvre)}</i>${t.editeur ? ` (${esc(t.editeur)}${t.annee ? `, ${t.annee}` : ''})` : ''}`;
}

/** Phrases voisines dans le même texte (option « Avec le texte »). */
export function context(sentId, size = 2) {
  const x = byId[sentId];
  if (!x || x.t.kind === 'manuel') return null;
  const ph = x.t.phrases;
  if (size > 2) { // extrait de « size » phrases autour de la phrase de l'exercice
    const a = Math.max(0, Math.min(x.k - Math.ceil((size - 1) / 2), ph.length - size));
    return { title: x.t.titre, prev: ph.slice(a, x.k).map((p) => p.text).join(' '), next: ph.slice(x.k + 1, a + size).map((p) => p.text).join(' ') };
  }
  return { title: x.t.titre, prev: ph[x.k - 1]?.text || '', next: ph[x.k + 1]?.text || '' };
}

/**
 * Inversion du sujet (« fit-elle », « a-t-il ») quand on change la forme du verbe :
 * ajoute ou retire le -t- euphonique. Retourne des remplacements à fusionner dans repl.
 */
export function invRepl(L, i, form) {
  const n1 = L[i + 1], n2 = L[i + 2], n3 = L[i + 3], out = {};
  if (n1?.w !== '-' || !n2) return out;
  const vowelEnd = /[aeé]$/i.test(form);
  if (/^(il|elle|on)$/i.test(n2.w) && vowelEnd) out[i + 1] = '-t-';
  else if (n2.w === 't' && n3?.w === '-' && !vowelEnd) { out[i + 1] = '-'; out[i + 2] = ''; out[i + 3] = ''; }
  return out;
}

// Repères de temps qui empêchent de transposer une phrase à une autre époque (« Hier » + futur, « Demain » + passé).
const FUT_MARK = /\b(demain|prochain|prochaine|prochains|prochaines)\b|\bdans (quelques|un|une|deux|trois|dix) (jours?|semaines?|mois|ans|années?|heures?|minutes?)\b/i;
const PAST_MARK = /\b(hier|autrefois|jadis|naguère)\b|\bil y a (longtemps|quelques|un|une|deux|trois|dix)\b|\bil était une fois\b|\b(dernier|dernière) (semaine|été|hiver|mois|an|année|printemps|automne|soir|nuit)\b|\b(la semaine|l'an|l'année|le mois|l'été|l'hiver) derni(er|ère)\b/i;
/** Vrai si la phrase contient un repère de temps incompatible avec le temps visé (pr, fut, ou un temps du passé). */
export function timeClash(s, tense) {
  const t = s.text.replace(/’/g, "'");
  if (tense === 'fut' || tense === 'pr') return PAST_MARK.test(t);
  if (['imp', 'ps', 'pc', 'pqp'].includes(tense)) return FUT_MARK.test(t);
  return false;
}
