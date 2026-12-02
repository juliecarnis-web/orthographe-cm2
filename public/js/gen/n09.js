// 09 — Je maîtrise les pronoms et les déterminants qui commencent par s ou c (ce / se, ces / ses, ça / sa,
// c'est / s'est, cet, cette, celui…).
// Méthode (mémo) : 1. je lis attentivement, je repère le mot manquant → 2. je cherche son rôle (déterminant
// devant un nom, pronom devant un verbe…) → 3. je choisis entre s, c ou ç → 4. je relis pour vérifier.
// Rigueur : « ses / ces » ne sont demandés que dans le cahier (dans les textes, l'autre mot donne souvent une
// phrase correcte : « ses amis » / « ces amis ») ; jamais de « mot mal écrit » sur ses / ces.
import { makeGapGen, show } from './wordgap.js';
import { isPronominal } from '../conj.js';
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { shuffle, pick as pickOne, esc } from '../lib.js';

export const id = '09';
const ROLE = {
  DDE: { lab: 'un <b>déterminant démonstratif</b> : il est devant un nom, je montre (ce, cet, cette, ces)', short: 'déterminant démonstratif' },
  DPO: { lab: 'un <b>déterminant possessif</b> : il est devant un nom, l\'objet est à lui ou à elle (son, sa, ses)', short: 'déterminant possessif' },
  PRP: { lab: 'un <b>pronom personnel</b> devant un verbe pronominal (je me lève, tu te lèves, il <b>se</b> lève)', short: 'pronom (se, s\')' },
  PRO: { lab: 'un <b>pronom démonstratif</b> (c\'est = cela est ; ça = cela ; ce qui ; celui)', short: 'pronom démonstratif' },
};
const TEST = { ce: 'le (je montre : ce…-là)', cet: 'ce…-là (devant une voyelle)', cette: 'la (je montre : cette…-là)', ces: 'les (je montre : ces…-là)', ses: 'les siens, les siennes (à lui, à elle)', sa: 'la sienne (à lui, à elle)', se: 'je me…, tu te…', "s'": 'je me suis…, tu t\'es…', "c'": 'cela', ça: 'cela', celui: 'celui-là', celle: 'celle-là', ceux: 'ceux-là', celles: 'celles-là' };

function make(k, w, role, extra = {}) {
  const low = w.toLowerCase().replace(/’/g, "'");
  const up = /^\p{Lu}/u.test(w);
  const gap0 = low[0];
  let opts;
  if (low === 'ça') opts = ['s', 'c'];
  else if (low === 'sa') opts = ['ç'];
  else opts = [gap0 === 's' ? 'c' : 's'];
  const U = (c) => (up ? c.toUpperCase() : c);
  const fam = /^(ces|ses)$/.test(low) ? 'ces/ses' : /^(ce|se)$/.test(low) ? 'ce/se' : /^(c'|s')$/.test(low) ? "c'est/s'est" : /^(ça|sa)$/.test(low) ? 'ça/sa' : 'cet, cette, celui…';
  const level = fam === 'ce/se' || fam === 'cet, cette, celui…' ? 1 : fam === 'ça/sa' ? 2 : 3;
  return { k, pre: '', gap: U(gap0), post: w.slice(1), opts: opts.map(U), cat: role, low, fam, level, ...(fam === 'ces/ses' ? { faute: false } : {}), ...extra };
}

function targets(x, L) {
  const out = [];
  if (x.t.id === 'ortho-09') {
    const seen = {};
    for (const c of x.s.cibles || []) {
      const [ww, role] = c.split(':');
      const [w, nth] = ww.split('#');
      let k = -1, n = 0;
      for (let i = 0; i < L.length; i++) if (L[i].word && L[i].w === w && ++n === Number(nth || 1)) { k = i; break; }
      if (k >= 0) out.push(make(k, L[k].w, role));
      seen[w] = 1;
    }
    return out;
  }
  const verbAt = (i) => x.s.verbs.find((u) => u.i === i);
  const nextWord = (i) => { let j = i + 1; while (L[j] && L[j].word && /^(ne|n')$/i.test(L[j].w)) j++; return j; };
  L.forEach((t, k) => {
    if (!t.word) return;
    const low = t.w.toLowerCase().replace(/’/g, "'");
    if (/^(ce|cet|cette)$/.test(low) && t.tag === 'DDE') return out.push(make(k, t.w, 'DDE'));
    if (low === 'sa' && t.tag === 'DPO') return out.push(make(k, t.w, 'DPO'));
    if (low === 'ça') return out.push(make(k, t.w, 'PRO'));
    if (/^(celui|celle|ceux|celles)$/.test(low)) return out.push(make(k, t.w, 'PRO'));
    if (low === 'se' || low === "s'") {
      const j = nextWord(k), v = verbAt(j) || x.s.verbs.find((u) => u.aux && u.i === j);
      if (v && isPronominal(v.inf)) out.push(make(k, t.w, 'PRP'));
      return;
    }
    if (low === "c'") {
      const v = verbAt(k + 1);
      if (v && v.inf === 'être') out.push(make(k, t.w, 'PRO'));
      return;
    }
    if (low === 'ce' && !t.tag && /^(qui|que|qu'|dont|sont|n'|ne)$/i.test(L[k + 1]?.w || '')) out.push(make(k, t.w, 'PRO'));
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const w = show(word(t)), R = ROLE[t.cat];
  const test = TEST[t.low] ? ` Je peux penser : « ${show(TEST[t.low])} ».` : '';
  const letter = t.gap.toLowerCase() === 'ç' ? 'J\'écris <b>ç</b> : « ça » = cela (la cédille garde le son [s] devant a).' : `J'écris <b>${t.gap.toLowerCase()}</b>.`;
  const contrast = { ce: 'Devant un verbe, j\'écrirais « se » (il se lève).', se: 'Devant un nom, j\'écrirais « ce » (ce chien).', ces: '« ses » voudrait dire : à lui, à elle.', ses: '« ces » voudrait dire : je montre.', sa: '« ça » (= cela) ne se met pas devant un nom.', ça: '« sa » est un déterminant : il est toujours devant un nom.', "c'": '« s\'est » est le pronom se + le verbe être d\'un verbe pronominal (il s\'est levé).', "s'": '« c\'est » veut dire « cela est ».' }[t.low] || 'Ce mot commence toujours par un c.';
  return {
    short: `${w} : ${R.short}`,
    right: `« ${w} » est ${R.lab}.${test} ${letter}`,
    wrong: (o) => `« ${show(o + t.post)} » ne convient pas. « ${w} » est ${R.lab}.${test} ${contrast}`,
    steps: [
      `<b>Je lis attentivement.</b> Je repère le mot manquant et le mot qui le suit.`,
      `<b>Je cherche son rôle.</b> « ${w} » est ${R.lab}.${test}`,
      `<b>Je choisis entre s, c ou ç.</b> ${letter} ${contrast}`,
      `<b>Je relis pour vérifier.</b> <b class="hom">${w}</b> : la phrase a du sens.`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Je retiens</figcaption><table class="ctab homtab"><tbody>
<tr><td>c'</td><td>devant voyelle : c'est (= cela est)</td></tr><tr><td>ce, cet, cette, ces</td><td>déterminant démonstratif (le, la, les : je montre)</td></tr>
<tr><td>son, sa, ses</td><td>déterminant possessif (à lui, à elle)</td></tr><tr><td>se, s'</td><td>pronom personnel (il se lève, il s'est levé)</td></tr><tr><td>ça</td><td>cela</td></tr></tbody></table></figure>`;

const G = makeGapGen('09', {
  targets, explain: (t) => explain(t),
  steps: ['Je lis attentivement.', 'Je cherche son rôle.', 'Je choisis entre s, c ou ç.', 'Je relis pour vérifier.'],
  instrChoice: () => 'Choisis le mot qui convient.',
  instrInput: () => 'Complète avec s, c ou ç (tu peux écrire la lettre ou le mot entier).',
  instrTable: 'Complète avec s, c ou ç',
  inputHint: 's, c, ç ou le mot',
  hint: () => 'Le mot est-il devant un nom (déterminant) ou devant un verbe (pronom) ?',
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, saisie: 2 }, 2: { choix: 3, saisie: 3, tableau: 2 }, 3: { choix: 2, saisie: 3, tableau: 3, faute: 2 } },
  model: ['ortho-09#1', 'ce'],
});
// ───── « Je collecte et je classe » : ses / ces dans les textes ─────
// Dans un texte, on ne demande pas de choisir entre ses et ces (les deux donnent souvent une phrase juste) :
// le mot est déjà écrit, l'élève le collecte et le classe (déterminant possessif ou démonstratif).
const POSS = /^(mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs)$/i;
const DEM = /^(cet|cette|ces)$/i;
const DETS = /^(le|la|l'|l’|un|une|du|de|des|ce|mon|ton|son)$/i;
const CL = {
  POSS: { lab: 'un déterminant possessif', pl: 'les déterminants possessifs', ex: 'mon, ton, son, sa, ses, nos, leurs…', why: 'l\'objet appartient à quelqu\'un : ses = les siens, les siennes' },
  DEM: { lab: 'un déterminant démonstratif', pl: 'les déterminants démonstratifs', ex: 'ce, cet, cette, ces', why: 'je montre : ces …-là' },
};
function classify(L) {
  const req = { POSS: [], DEM: [] }, opt = { POSS: [], DEM: [] };
  L.forEach((t, k) => {
    if (!t.word) return;
    const w = t.w, low = w.toLowerCase(), prev = L.slice(0, k).filter((u) => u.word).at(-1)?.w || '';
    if (POSS.test(w)) {
      if (low === 'son' && DETS.test(prev)) return;            // « le son » : nom
      if (low === 'leurs' && /^les$/i.test(prev)) return;     // « les leurs » : pronom
      if (low === 'sa' && t.tag && t.tag !== 'DPO') return;
      req.POSS.push(k);
    } else if (low === 'leur') (t.tag === 'DPO' ? req.POSS : t.tag ? [] : opt.POSS).push(k);
    else if (DEM.test(w)) req.DEM.push(k);
    else if (low === 'ce') (t.tag === 'DDE' ? req.DEM : opt.DEM).push(k);
  });
  return { req, opt };
}
const SES = SENTENCES.filter((x) => !x.t.id.startsWith('ortho-') && toks(x.s).some((t) => t.word && /^(ses|ces)$/i.test(t.w)));

function buildCollect(x, cl, level) {
  const L = toks(x.s), { req, opt } = classify(L), C = CL[cl], other = cl === 'POSS' ? 'DEM' : 'POSS';
  const what = {};
  req[other].forEach((k) => { what[k] = CL[other].lab; });
  return {
    notion: '09', sid: x.s.id, src: sourceHtml(x.t, x.s), long: true,
    level, kind: 'pick', key: `09|collecte|${cl}|${x.s.id}`,
    instr: `Collecte : clique sur tous ${C.pl} de la phrase (${C.ex}).`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `${C.pl} : ${plain(L)}`,
    pick: { mode: 'classe', label: C.lab, what, toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct: req[cl], optional: opt[cl], verb: null, ecran: [] },
    answer: req[cl].join(','), answerHtml: req[cl].map((k) => `« ${show(L[k].w)} »`).join(', '),
    solution: [
      `<b>Je lis attentivement.</b> Je repère les petits mots placés devant un nom.`,
      `<b>Je cherche leur rôle.</b> ${C.pl[0].toUpperCase() + C.pl.slice(1)} : ${C.why}.`,
      `<b>Je collecte.</b> ${req[cl].map((k) => `« ${show(L[k].w)} »`).join(', ')}${req[other].length ? ` (mais pas ${req[other].map((k) => `« ${show(L[k].w)} »`).join(', ')} : ${CL[other].lab})` : ''}.`,
      `<b>Je relis pour vérifier.</b> Chaque mot collecté est bien devant un nom.`,
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(req[cl].map((k) => [k, 'vbox'])) }), caption: `${C.pl[0].toUpperCase() + C.pl.slice(1)} sont encadrés.` }, { t: 'html', html: MEMO }],
    hint: `Cherche les mots ${C.ex}, placés devant un nom.`, fallback: null,
  };
}
function buildClasse(x, k, level, rng = Math.random) {
  const L = toks(x.s), w = L[k].w, cl = /^ses$/i.test(w) ? 'POSS' : 'DEM', C = CL[cl];
  const opts = shuffle(rng, ['POSS', 'DEM']);
  return {
    notion: '09', sid: x.s.id, src: sourceHtml(x.t, x.s), long: true,
    level, kind: 'choice', key: `09|classer|ses-ces|${x.s.id}|${k}`,
    instr: `Classe le mot en gras : « ${show(w)} » est…`,
    q: `<span class="phrase">${renderToks(L, { cls: { [k]: 'vb' } })}</span>`, qPlain: `${w} : ${plain(L)}`,
    choices: opts.map((c) => CL[c].lab), correct: [opts.indexOf(cl)], accepted: [C.lab],
    choiceMsgs: opts.map((c) => (c === cl ? null : `« ${show(w)} » est ${C.lab} : ${C.why}.`)),
    answer: C.lab, answerHtml: C.lab,
    solution: [
      `<b>Je lis attentivement.</b> « ${show(w)} » est placé devant un nom : c'est un déterminant.`,
      `<b>Je cherche son rôle.</b> ${cl === 'POSS' ? 's' : 'c'} → ${C.lab} : ${C.why}.`,
      `<b>Je classe.</b> « ${show(w)} » : ${C.lab}.`,
      `<b>Je relis pour vérifier.</b> ${cl === 'POSS' ? 'ses = les siens, les siennes (à lui, à elle)' : 'ces …-là (je montre)'}.`,
    ],
    viz: [{ t: 'html', html: MEMO }], hint: 'Le mot commence par s (à lui, à elle) ou par c (je montre) ?', fallback: null,
  };
}
let EXTRA = null;
function extra() {
  if (EXTRA) return EXTRA;
  const E = { 1: [], 2: [], 3: [] };
  for (const x of SES) {
    const L = toks(x.s);
    L.forEach((t, k) => { if (t.word && /^(ses|ces)$/i.test(t.w)) { E[1].push(() => buildClasse(x, k, 1)); E[2].push(() => buildClasse(x, k, 2)); } });
    const { req } = classify(L);
    for (const cl of ['POSS', 'DEM']) if (req[cl].length) { E[2].push(() => buildCollect(x, cl, 2)); E[3].push(() => buildCollect(x, cl, 3)); }
  }
  return (EXTRA = E);
}
export const bank = G.bank, model = G.model;
export function random(level, rng = Math.random) {
  const E = extra()[level];
  if (E.length && rng() < 0.2) return pickOne(rng, E)();
  return G.random(level, rng);
}
export function all() {
  const E = extra();
  return [...G.all(), ...[1, 2, 3].flatMap((l) => E[l].map((f) => f()))];
}
