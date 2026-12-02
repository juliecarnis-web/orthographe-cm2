// Registre des générateurs + vérification des réponses.
// Ajouter une notion : créer gen/nXX.js (bank, random(niveau, rng), model(), all()) et l'inscrire ici.
import { norm, plain } from '../lib.js';
import * as n00 from './n00.js';
import * as n01 from './n01.js';
import * as n02 from './n02.js';
import * as n03 from './n03.js';
import * as n04 from './n04.js';
import * as n05 from './n05.js';
import * as n06 from './n06.js';
import * as n07 from './n07.js';
import * as n08 from './n08.js';
import * as n09 from './n09.js';
import * as n10 from './n10.js';
import * as n11 from './n11.js';
import * as brut from './brut.js';
import { byId as SBY } from '../textes.js';
import { ROLES } from '../homo.js';

export const GENS = { '00': n00, '01': n01, '02': n02, '03': n03, '04': n04, '05': n05, '06': n06, '07': n07, '08': n08, '09': n09, '10': n10, '11': n11 };

// Exercices « bruts » (hors phrase) dans certaines notions :
// 'mix' = environ un exercice sur trois, 'brut' = uniquement, 'textes' = jamais.
export const BRUT_IDS = brut.BRUT_IDS;
let conjMode = 'mix';
export const setConjMode = (m) => { conjMode = ['mix', 'brut', 'textes'].includes(m) ? m : 'mix'; };
export const getConjMode = () => conjMode;
/** Pour une notion qui a des exercices bruts, tire au sort « brut » ou « phrase du texte » selon le réglage. */
export const drawBrut = (id, rng = Math.random) => BRUT_IDS.includes(id) && (conjMode === 'brut' || (conjMode === 'mix' && rng() < 1 / 3));

// ───── Support des exercices : longueur de la phrase ou extrait de plusieurs phrases ─────
// 'toutes' | 'courte' (≤ 8 mots) | 'moyenne' (9 à 14 mots) | 'longue' (15 mots et plus) | 'extrait' (2 à 4 phrases d'un texte)
export const SUPPORTS = ['toutes', 'courte', 'moyenne', 'longue', 'extrait'];
let support = 'toutes';
export const setSupport = (m) => { support = SUPPORTS.includes(m) ? m : 'toutes'; };
export const getSupport = () => support;
export const nWords = (sid) => SBY[sid]?.s.toks.filter((t) => t[1] & 2).length ?? 0;
export const bandOf = (n) => (n <= 8 ? 0 : n <= 14 ? 1 : 2);
const WANT = { courte: 0, moyenne: 1, longue: 2 };
const hasSentence = (ex) => !!(ex?.sid && SBY[ex.sid]);
/** Nombre de phrases différentes de chaque longueur [courtes, moyennes, longues] pour une notion. */
const BANDS = {};
export const bandsOf = (id) => (BANDS[id] ??= (() => { const b = [0, 0, 0]; for (const sid of new Set(GENS[id].all().map((e) => e.sid).filter((x) => x && SBY[x]))) b[bandOf(nWords(sid))]++; return b; })());
const inText = (sid) => SBY[sid] && SBY[sid].t.kind !== 'manuel' && SBY[sid].t.phrases.length > 1;
/** 0 = l'exercice correspond au support demandé ; plus c'est grand, plus il s'en éloigne. */
function supportGap(ex) {
  if (!ex?.sid || !SBY[ex.sid]) return 0; // exercice sans phrase (lexique) : toujours accepté
  if (support in WANT) return Math.abs(bandOf(nWords(ex.sid)) - WANT[support]);
  if (support === 'extrait') return inText(ex.sid) ? 0 : 1;
  return 0;
}

// Extrait : pour « clique sur tous les… », l'élève cherche dans 2 à 4 phrases qui se suivent.
const MERGE = {
  '01|verbes': () => 'tous les verbes conjugués',
  '00|clic': (role) => `tous les mots que tu peux remplacer par « ${ROLES[role].test} »`,
  '02|clic': (role) => `tous les mots que tu peux remplacer par « ${ROLES[role].test} »`,
};
const PICKS = {};
const pickIndex = (id) => (PICKS[id] ??= new Map(GENS[id].all().filter((e) => e.kind === 'pick').map((e) => [e.key, e])));
export function mergePick(id, ex, rng = Math.random) {
  const parts = ex.key.split('|'), pre = parts.slice(0, 2).join('|');
  if (!MERGE[pre] || !inText(ex.sid) || parts.at(-1) !== ex.sid) return null;
  const x = SBY[ex.sid], ph = x.t.phrases, idx = pickIndex(id);
  const keyFor = (sid) => [...parts.slice(0, -1), sid].join('|');
  const get = (j) => (j === x.k ? ex : idx.get(keyFor(ph[j]?.id)));
  for (const size of [4, 3, 2]) {
    const starts = [];
    for (let a = x.k - size + 1; a <= x.k; a++) if (a >= 0 && a + size <= ph.length && Array.from({ length: size }, (_, j) => get(a + j)).every(Boolean)) starts.push(a);
    if (!starts.length) continue;
    const ok = starts.filter((a0) => Array.from({ length: size }, (_, j) => get(a0 + j).pick.correct.length).reduce((u, v) => u + v, 0) <= 12);
    if (!ok.length) continue; // pas plus de 12 mots à trouver
    const a = ok[Math.floor(rng() * ok.length)];
    const exs = Array.from({ length: size }, (_, j) => get(a + j));
    const toks = [], P = { correct: [], optional: [], bold: [], ecran: [], what: {} };
    for (const e of exs) {
      const off = toks.length;
      e.pick.toks.forEach((t, j) => toks.push(j === 0 && off ? { ...t, sp: true } : t));
      for (const f of ['correct', 'optional', 'bold', 'ecran']) P[f].push(...(e.pick[f] || []).map((k) => k + off));
      for (const [k, v] of Object.entries(e.pick.what || {})) P.what[Number(k) + off] = v;
    }
    const label = MERGE[pre](parts.length > 3 ? parts[2] : null);
    const ans = exs.map((e) => e.answerHtml).filter(Boolean).join(', ');
    const text = toks.map((t, k) => (k && t.sp ? ' ' : '') + t.w).join('').replace(/'/g, '’');
    return {
      ...ex, key: `${ex.key}|extrait|${ph[a].id}|${size}`, extract: 'merged', long: true,
      instr: `Clique sur ${label} de l'extrait (il y en a ${P.correct.length}).`,
      q: `<span class="phrase">${text}</span>`, qPlain: `Extrait : ${text}`,
      pick: { ...ex.pick, toks, ...P, verb: null },
      answer: P.correct.join(','), answerHtml: ans,
      solution: ex.solution.map((st) => (ex.answerHtml && st.includes(ex.answerHtml) ? st.replace(ex.answerHtml, ans) : st).replace(/de la phrase/g, 'de l\'extrait').replace(/dans la phrase/g, 'dans l\'extrait')),
    };
  }
  return null;
}

/** Fabrique un exercice (niveau 1 à 3) pour une notion. opts.brut force (true) ou interdit (false) la conjugaison brute. */
export function makeExercise(id, level, rng = Math.random, opts = {}) {
  const b = opts.brut ?? drawBrut(id, rng);
  if (b && BRUT_IDS.includes(id)) return brut.random(id, level, rng);
  if (support === 'toutes') return GENS[id].random(level, rng);
  // Tirages successifs jusqu'à trouver une phrase de la longueur demandée (sinon la plus proche).
  let best = null, gap = 9;
  // Extrait : une fois sur deux, on cherche d'abord un « clique sur tous les… » à faire sur plusieurs phrases.
  if (support === 'extrait' && Object.keys(MERGE).some((k) => k.startsWith(id + '|')) && rng() < 0.5) {
    for (let t = 0; t < 40; t++) {
      const ex = GENS[id].random(level, rng);
      if (ex.kind === 'pick' && inText(ex.sid)) { const m = mergePick(id, ex, rng); if (m) return m; }
    }
  }
  // Le premier tirage décide « exercice sur phrase » ou non (les exercices de lexique gardent leur part habituelle).
  const first = GENS[id].random(level, rng);
  if (!hasSentence(first)) return first;
  let score = 1e9;
  for (let t = 0; t < 80 && gap > 0; t++) {
    const ex = t ? GENS[id].random(level, rng) : first;
    if (!hasSentence(ex)) continue;
    const g = supportGap(ex), sc = g;
    if (sc < score) { best = ex; gap = g; score = sc; }
  }
  if (gap > 0) best = { ...best, offSupport: true };
  if (support === 'extrait' && best.sid && inText(best.sid)) {
    if (best.kind === 'pick') { const m = mergePick(id, best, rng); if (m) return m; }
    return { ...best, extract: 'context' };
  }
  return best;
}

/** Exemple modelé (fixe) d'une notion. */
export function makeModel(id) {
  return GENS[id].model();
}

/** Génère n exercices tous différents. */
export function makeSet(id, levels, rng = Math.random) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < levels.length && guard++ < 400) {
    const ex = makeExercise(id, levels[out.length], rng);
    if (seen.has(ex.key)) continue;
    seen.add(ex.key);
    out.push(ex);
  }
  return out;
}

/**
 * Vérifie une réponse.
 *  - input  : response = texte saisi
 *  - choice : response = indice choisi
 *  - multi  : response = tableau d'indices
 *  - pick   : response = tableau des indices des mots cliqués
 * Retourne { valid, ok, msg }.
 */
export function check(ex, response) {
  if (ex.kind === 'table') {
    const res = (response || []);
    if (ex.rows.some((_, k) => !norm(res[k] || ''))) return { valid: false, ok: false, msg: `Remplis toutes les cases (${ex.rows.length}).` };
    const cells = ex.rows.map((row, k) => checkInput(row, res[k]));
    const ok = cells.every((c) => c.ok);
    const msg = ok ? null : ex.rows.map((row, k) => (cells[k].ok ? '' : `<b>${row.label}</b> : ${cells[k].msg || `il fallait « ${row.answer} ».`}`)).filter(Boolean).join('<br>');
    return { valid: true, ok, msg, cells: cells.map((c) => c.ok) };
  }
  if (ex.kind === 'input') return checkInput(ex, response);
  return checkOther(ex, response);
}

/** Une réponse écrite (exercice « input » ou case d'un tableau). */
function checkInput(ex, response) {
  {
    let r = norm(response);
    if (!r) return { valid: false, ok: false, msg: 'Écris ta réponse dans la case.' };
    // L'élève peut recopier les petits mots déjà écrits devant le trou (s'éveille, n'a, il garde…).
    const parts = r.replace(/'/g, "' ").split(' ').filter(Boolean);
    const okW = new Set(ex.okWords || []);
    while (parts.length > 1 && okW.has(parts[0])) parts.shift();
    r = parts.join(' ').replace(/' /g, "'");
    if ((ex.accepted || [ex.answer]).some((a) => norm(a) === r)) return { valid: true, ok: true };
    const t = ex.traps?.find((x) => norm(x.f) === r);
    if (t) return { valid: true, ok: false, msg: t.msg };
    if ((ex.accepted || [ex.answer]).some((a) => plain(a) === plain(r))) return { valid: true, ok: false, msg: 'Presque ! Regarde bien les accents et la cédille.' };
    return { valid: true, ok: false, msg: ex.fallback || null };
  }
}

function checkOther(ex, response) {
  if (ex.kind === 'choice') {
    if (response === null || response === undefined) return { valid: false, ok: false, msg: 'Choisis une réponse.' };
    const ok = ex.correct.includes(response);
    return { valid: true, ok, msg: ok ? null : ex.choiceMsgs?.[response] ?? null };
  }
  if (ex.kind === 'pick') return checkPick(ex, response);
  // multi
  const sel = [...(response || [])].sort((a, b) => a - b);
  const good = [...ex.correct].sort((a, b) => a - b);
  const ok = sel.length === good.length && sel.every((v, i) => v === good[i]);
  if (ok) return { valid: true, ok: true };
  const wrong = [...new Set([...sel.filter((i) => !good.includes(i)), ...good.filter((i) => !sel.includes(i))])].sort((a, b) => a - b);
  const msg = wrong.map((i) => ex.itemWhy[i]).join('<br>');
  return { valid: true, ok: false, msg };
}

const w = (ex, k) => `« ${ex.pick.toks[k].w.replace(/'/g, '’')} »`;
function checkPick(ex, response) {
  const P = ex.pick;
  const all = [...new Set(response || [])].sort((a, b) => a - b);
  if (!all.length) return { valid: false, ok: false, msg: 'Clique sur un ou plusieurs mots de la phrase.' };
  const sel = all.filter((k) => !(P.optional || []).includes(k));
  const good = new Set(P.correct);
  const extra = sel.filter((k) => !good.has(k)), missing = P.correct.filter((k) => !sel.includes(k));
  if (!extra.length && !missing.length) return { valid: true, ok: true };
  let msg;
  if (P.mode === 'sujet') {
    if (P.verb !== null && extra.includes(P.verb)) msg = `${w(ex, P.verb)} est le verbe. Le sujet, c'est le groupe qui fait l'action.`;
    else if (extra.some((k) => P.ecran.includes(k))) msg = `${w(ex, extra.find((k) => P.ecran.includes(k)))} est un pronom écran (un complément) : ce n'est pas le sujet.`;
    else if (!extra.length) msg = 'Presque ! Le sujet, c\'est tout le groupe : il manque des mots.';
    else if (!missing.length) msg = 'Tu as pris trop de mots : le sujet est plus court. Utilise « C\'est… qui » pour vérifier.';
    else msg = null;
  } else if (P.mode === 'groupe') {
    if (!missing.length) msg = `Tu as pris trop de mots : ${extra.map((k) => w(ex, k)).join(', ')} ne ${extra.length > 1 ? 'font' : 'fait'} pas partie du groupe.`;
    else if (!extra.length) msg = 'Presque ! Il manque des mots : prends tout le groupe, du premier au dernier mot.';
    else msg = null;
  } else if (P.mode === 'tete') {
    msg = extra.length ? `${w(ex, extra[0])} n'est pas le mot complété.` : null;
  } else if (P.mode === 'faute') {
    if (extra.length) msg = `${w(ex, extra[0])} est bien écrit. Cherche encore : un seul mot est faux.`;
    else msg = 'Il reste un mot mal écrit : relis chaque petit mot.';
  } else if (P.mode === 'classe') {
    const k = extra[0];
    if (k !== undefined) msg = `${w(ex, k)} n'est pas ${P.label}${P.what?.[k] ? ` : c'est ${P.what[k]}` : ''}.`;
    else msg = `Il manque ${missing.length > 1 ? `${missing.length} mots` : 'un mot'} : cherche encore (il y en a ${P.correct.length} en tout).`;
  } else {
    if (!extra.length) msg = `Il y a d'autres verbes conjugués dans la phrase : cherche encore (il y en a ${P.correct.length}).`;
    else msg = `${extra.map((k) => w(ex, k)).join(', ')} ne ${extra.length > 1 ? 'changent' : 'change'} pas quand on change le temps de la phrase : ce n'est pas un verbe conjugué.${missing.length ? ' Et il manque un verbe.' : ''}`;
  }
  return { valid: true, ok: false, msg: msg ?? ex.fallback ?? null };
}
