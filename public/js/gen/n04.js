// 04 — Je maîtrise les accords dans le groupe nominal.
// Méthode (slides) : 1. je comprends et je repère le nom que l'adjectif précise → 2. je trouve le genre et
// le nombre du nom noyau (je m'appuie sur le déterminant) → 3. je déplace (exercice du cahier) puis j'accorde
// → 4. je réécris et je contrôle (déterminant → nom noyau → adjectif).
// Rigueur : dans les textes, un adjectif n'est demandé que s'il est collé à son nom, avec un déterminant juste
// avant le groupe (« une souris rayée », « le vieux chêne ») et un accord sans ambiguïté.
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { ADJ, adjForms } from '../content/lexique.js';
import { shuffle, pick, q, esc, norm, cap } from '../lib.js';

export const id = '04';
const NUM = ['①', '②', '③', '④', '⑤', '⑥'];
const show = (w) => esc(w).replace(/'/g, '’');
const TR = ['ms', 'fs', 'mp', 'fp'];
const TNAME = { ms: 'masculin singulier', fs: 'féminin singulier', mp: 'masculin pluriel', fp: 'féminin pluriel' };
const DETF = {
  le: 'ms', un: 'ms', ce: 'ms', cet: 'ms', mon: '?s', ton: '?s', son: '?s', au: 'ms', du: 'ms', quel: 'ms', notre: '?s', votre: '?s', leur: '?s', chaque: '?s', "l'": '?s',
  la: 'fs', une: 'fs', cette: 'fs', ma: 'fs', ta: 'fs', sa: 'fs', quelle: 'fs',
  les: '?p', des: '?p', ces: '?p', mes: '?p', tes: '?p', ses: '?p', nos: '?p', vos: '?p', leurs: '?p', aux: '?p', quelques: '?p', plusieurs: '?p', deux: '?p', trois: '?p', de: '?p',
};
const detOk = (dw, tr) => { const f = DETF[dw.toLowerCase()]; if (!f) return false; return (f[0] === '?' || f[0] === tr[0]) && (f[1] === '?' || f[1] === tr[1]); };

/** Traits possibles d'une forme pour un lemme : ['fs'], ['ms','fs'] (épicène)… */
function lemmaOf(form) {
  const e = ADJ[form.toLowerCase()];
  if (!e) return null;
  const lemmas = Object.keys(e);
  return lemmas.length === 1 ? { lemma: lemmas[0], traits: e[lemmas[0]] } : null;
}

/** Une cible : adjectif k qui précise le nom n, déterminant d (ou -1). */
function analyse(L, k, n, d) {
  const lx = lemmaOf(L[k].w);
  if (!lx) return null;
  let traits = lx.traits;
  if (d >= 0) traits = traits.filter((tr) => detOk(L[d].w, tr));
  if (!traits.length) return null;
  const nb = new Set(traits.map((tr) => tr[1]));
  if (nb.size !== 1) return null;
  const F = adjForms(lx.lemma), form = L[k].w.toLowerCase();
  const g = new Set(traits.map((tr) => tr[0]));
  // genre : connu si une seule possibilité, sinon l'adjectif a la même forme au masculin et au féminin (épicène)
  const tr = traits[0];
  const epicene = g.size > 1;
  return { k, n, d, lemma: lx.lemma, form, F, tr, epicene, nb: tr[1], g: epicene ? null : tr[0], irr: !!F[4] || !['', 'e', 's', 'es'].includes(form.slice(lx.lemma.length)) || !form.startsWith(lx.lemma) };
}

const isNounish = (t) => t && t.word && !/^\p{Lu}/u.test(t.w) && !ADJ[t.w.toLowerCase()] && !['ADJ', 'ADV', 'PREP', 'V', 'PPA', 'INF', 'CCO', 'CSU', 'PRP', 'PRO', 'PRR', 'DA', 'DI', 'DPA', 'DPO', 'DDE', 'DNU', 'DIND', 'DIN'].includes(t.tag) && t.w.length > 2;
const isDet = (t) => t && t.word && DETF[t.w.toLowerCase()] !== undefined && (!t.tag || /^D/.test(t.tag));

function targets(x) {
  const s = x.s, L = toks(s), out = [];
  if (x.t.id === 'ortho-04') {
    for (const [a, nn] of s.accords || []) {
      const k = L.findIndex((t) => t.word && t.w === a), n = L.findIndex((t) => t.word && t.w === nn);
      let d = -1;
      for (let j = Math.min(k, n) - 1; j >= Math.max(0, Math.min(k, n) - 3); j--) if (isDet(L[j])) { d = j; break; }
      const r = analyse(L, k, n, d);
      if (r) out.push(r);
    }
    return out;
  }
  const cand = new Set();
  for (const [a, b, lab] of s.marks || []) if (lab === 'EPI' && a === b) cand.add(a);
  L.forEach((t, k) => { if (t.tag === 'ADJ') cand.add(k); });
  for (const k of cand) {
    let r = null;
    if (isDet(L[k - 1]) && isNounish(L[k + 1])) r = analyse(L, k, k + 1, k - 1); // le vieux chêne
    else if (isNounish(L[k - 1]) && isDet(L[k - 2])) r = analyse(L, k, k - 1, k - 2); // une souris rayée
    if (r) out.push(r);
  }
  return out;
}

// ───────────── Explications ─────────────
function rule(t) {
  const [ms, fs, mp, fp] = t.F;
  const parts = [];
  if (t.tr[0] === 'f' && !t.epicene) parts.push(fs === ms + 'e' ? `au féminin, j'ajoute <b>-e</b> : ${show(ms)} → ${show(fs)}` : fs === ms ? `${show(ms)} ne change pas au féminin` : `au féminin, ${show(ms)} devient <b>${show(fs)}</b> (forme particulière)`);
  if (t.nb === 'p') {
    const sg = t.tr[0] === 'f' && !t.epicene ? fs : ms, pl = t.form;
    parts.push(pl === sg + 's' ? `au pluriel, j'ajoute <b>-s</b> : ${show(pl)}` : pl === sg ? `${show(sg)} se termine déjà par s ou x : il ne change pas au pluriel` : `au pluriel, ${show(sg)} devient <b>${show(pl)}</b>`);
  }
  if (!parts.length) parts.push(t.form === 'bel' || t.form === 'vieil' || t.form === 'nouvel' || t.form === 'fol' ? `devant un nom masculin qui commence par une voyelle, ${show(ms)} devient <b>${show(t.form)}</b>` : `masculin singulier : ${show(ms)} ne prend pas de marque`);
  return parts.join(' ; ');
}
function featText(t) {
  if (t.epicene) return t.nb === 's' ? 'singulier' : 'pluriel';
  return TNAME[t.tr];
}
function explain(L, t) {
  const A = show(L[t.k].w), N = show(L[t.n].w), D = t.d >= 0 ? show(L[t.d].w) : null;
  const gn = renderToks(L.slice(Math.min(t.d >= 0 ? t.d : t.k, t.k, t.n), Math.max(t.k, t.n) + 1).map((tk, i) => (i === 0 ? { ...tk, sp: false } : tk)));
  const s1 = `<b>Je repère le nom que l'adjectif précise.</b> Qui (ou qu'est-ce qui) est ${show(t.F[0])} ? → « ${N} ». L'adjectif précise le nom noyau « ${N} ».`;
  const ex = t.nb === 'p' ? `des ${N}` : t.g === 'f' ? `${/^[aeiouyéèêh]/i.test(N) ? 'une' : 'une'} ${N}` : t.g === 'm' ? `un ${N}` : `${D ? D.toLowerCase() + (D.endsWith('’') ? '' : ' ') : ''}${N}`;
  const s2 = `<b>Je trouve le genre et le nombre.</b> « ${N} » est ${featText(t)} : <i>${ex}</i>${D && t.d >= 0 && DETF[L[t.d].w.toLowerCase()] && !DETF[L[t.d].w.toLowerCase()].includes('?') ? ` (le déterminant « ${D} » me le dit)` : ''}.`;
  const s3 = `<b>J'accorde l'adjectif.</b> L'adjectif s'accorde avec le nom noyau : ${rule(t)}.`;
  const s4 = `<b>Je réécris et je contrôle.</b> <span class="sentence-inline">${renderToks(L, { cls: { [t.k]: 'hom', [t.n]: 'noy' } })}</span> · déterminant → nom noyau → adjectif : sens ✓ genre ✓ nombre ✓ terminaisons ✓`;
  return {
    steps: [s1, s2, s3, s4], gn,
    right: `« ${N} » est ${featText(t)} : ${rule(t)}.`,
    wrong: (f) => {
      const tr = TR.filter((x, i) => t.F[i] === f);
      return `« ${show(f)} » ne convient pas${tr.length && !tr.includes(t.tr) ? ` : c'est la forme du ${TNAME[tr[0]]}` : ''}. Le nom « ${N} » est ${featText(t)} → « ${show(t.form)} ».`;
    },
  };
}
const formsOf = (t) => [...new Set(t.F.slice(0, 4))];

// ───────────── Exercices ─────────────
const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
const lvlOf = (t) => (t.irr ? 3 : t.nb === 'p' || t.k < t.n ? 2 : 1);
const blank = (t) => `<span class="trou" aria-label="adjectif à accorder"></span> <span class="inf">(${esc(t.F[0])})</span>`;
const vizFor = (L, t) => [{ t: 'phrase', html: renderToks(L, { cls: { [t.k]: 'hom', [t.n]: 'noy' } }), caption: 'Le nom noyau commande l\'accord de l\'adjectif.' }];

function buildAccord(x, t, level, mode = 'input', rng = Math.random) {
  const L = toks(x.s), E = explain(L, t), ans = L[t.k].w;
  const others = formsOf(t).filter((f) => norm(f) !== norm(ans));
  const ex = base(x, {
    level, kind: mode === 'choice' ? 'choice' : 'input', key: `${id}|${mode === 'choice' ? 'choix' : 'accord'}|${x.s.id}|${t.k}`,
    instr: mode === 'choice' ? 'Choisis l\'adjectif bien accordé.' : 'Écris l\'adjectif entre parenthèses en l\'accordant avec le nom.',
    q: `<span class="phrase">${renderToks(L, { repl: { [t.k]: blank(t) } })}</span>`,
    qPlain: renderToks(L, { repl: { [t.k]: `…… (${t.F[0]})` } }).replace(/<[^>]+>/g, ''),
    answer: ans, accepted: [ans], okWords: [], answerHtml: show(ans), inputHint: 'l\'adjectif accordé', fill: [ans],
    traps: others.map((f) => ({ f, msg: E.wrong(f) })),
    solution: E.steps, viz: vizFor(L, t),
    hint: `Quel nom l'adjectif précise-t-il ? Ce nom est-il masculin ou féminin, singulier ou pluriel ?`, fallback: E.right,
  });
  if (mode === 'choice') {
    const opts = shuffle(rng, [ans, ...others.slice(0, 3)]);
    ex.choices = opts.map(show); ex.correct = [opts.indexOf(ans)]; ex.choiceMsgs = opts.map((f) => (f === ans ? null : E.wrong(f)));
  }
  return ex;
}

function buildNom(x, t, level) {
  const L = toks(x.s), E = explain(L, t);
  const what = {};
  L.forEach((tk, k) => { if (tk.word && k !== t.n) what[k] = k === t.k ? 'l\'adjectif lui-même' : 'un autre mot de la phrase'; });
  return base(x, {
    level, kind: 'pick', key: `${id}|nom|${x.s.id}|${t.k}`,
    instr: `Clique sur le nom que l'adjectif « ${show(L[t.k].w)} » précise.`,
    q: `<span class="phrase">${renderToks(L, { cls: { [t.k]: 'vb' } })}</span>`, qPlain: `Nom précisé par « ${L[t.k].w} » : ${plain(L)}`,
    pick: { mode: 'classe', label: 'le nom que l\'adjectif précise', what, toks: L.map((tk) => ({ w: tk.w, sp: tk.sp, word: tk.word })), bold: [t.k], correct: [t.n], optional: [], verb: null, ecran: [] },
    answer: String(t.n), answerHtml: `« ${show(L[t.n].w)} »`, solution: E.steps, viz: vizFor(L, t),
    hint: `Pose la question : qui (ou qu'est-ce qui) est ${show(L[t.k].w)} ?`, fallback: E.right,
  });
}

function buildFaute(x, t, level) {
  const L = toks(x.s), E = explain(L, t), ans = L[t.k].w;
  const wrong = formsOf(t).find((f) => norm(f) !== norm(ans));
  if (!wrong) return null;
  const shown = L.map((tk, i) => (i === t.k ? { ...tk, w: /^\p{Lu}/u.test(ans) ? cap(wrong) : wrong } : tk));
  return base(x, {
    level, kind: 'pick', key: `${id}|faute|${x.s.id}|${t.k}`,
    instr: 'Un adjectif est mal accordé dans cette phrase : clique dessus.',
    q: `<span class="phrase">${renderToks(shown)}</span>`, qPlain: `Adjectif mal accordé : ${plain(shown)}`,
    pick: { mode: 'faute', toks: shown.map((tk) => ({ w: tk.w, sp: tk.sp, word: tk.word })), bold: [], correct: [t.k], optional: [], verb: null, ecran: [] },
    answer: String(t.k), answerHtml: `« ${show(wrong)} » → il faut écrire « ${show(ans)} »`,
    solution: E.steps, viz: vizFor(L, t), hint: 'Pour chaque adjectif : quel nom précise-t-il ? Ont-ils le même genre et le même nombre ?', fallback: E.right,
  });
}

/** Cahier : la phrase aux adjectifs mélangés ; l'élève remet chaque adjectif, accordé, près du bon nom. */
function buildDeplacer(x, ts, level) {
  const L = toks(x.s);
  const sorted = [...ts].sort((a, b) => a.n - b.n);
  const rows = sorted.map((t, i) => {
    const E = explain(L, t), ans = L[t.k].w;
    const det = t.d >= 0 ? L[t.d].w.replace(/'/g, '’') + (L[t.d].w.endsWith("'") ? '' : ' ') : '';
    return { label: `${NUM[i]} ${t.k < t.n ? `${det}… ${L[t.n].w}` : `${det}${L[t.n].w} …`}`, answer: ans, accepted: [ans], traps: formsOf(t).filter((f) => norm(f) !== norm(ans)).map((f) => ({ f, msg: E.wrong(f) })), t };
  });
  const fixed = renderToks(L, { cls: Object.fromEntries(sorted.flatMap((t) => [[t.k, 'hom'], [t.n, 'noy']])) });
  return base(x, {
    level, kind: 'table', showQ: true, key: `${id}|deplacer|${x.s.id}`,
    instr: 'Les adjectifs en gras sont mal placés : écris chaque adjectif près du bon nom, en l\'accordant.',
    q: `<span class="phrase">${x.s.melange.split(/(\s+)/).map((w) => { const bare = w.replace(/[.,!?;:]+$/, ''); const lx = lemmaOf(bare); return lx && ts.some((t) => t.lemma === lx.lemma) ? `<b>${esc(bare)}</b>${esc(w.slice(bare.length))}` : esc(w); }).join('').replace(/'/g, '’')}</span>`, qPlain: x.s.melange,
    cap: 'La phrase rétablie', rows: rows.map(({ label, answer, accepted, traps }) => ({ label, answer, accepted, traps })),
    answer: rows.map((r) => r.answer).join(' / '), answerLine: plain(L), answerHtml: `<span class="phrase">${fixed}</span>`,
    solution: [
      `<b>Je comprends et je repère.</b> Je lis toute la phrase : les adjectifs ne précisent pas le bon nom. Je cherche le nom que chaque adjectif doit préciser.`,
      `<b>Je trouve le genre et le nombre.</b> ${rows.map((r, i) => `${NUM[i]} « ${show(L[r.t.n].w)} » : ${featText(r.t)}`).join(' · ')}`,
      `<b>Je déplace puis j'accorde.</b> ${rows.map((r, i) => `${NUM[i]} ${show(r.t.F[0])} → <b>${show(r.answer)}</b>`).join(' · ')}`,
      `<b>Je réécris et je contrôle.</b> <span class="sentence-inline">${fixed}</span>`,
    ],
    viz: [], hint: 'Qui est… ? Pose la question pour chaque adjectif, puis accorde-le avec son nouveau nom.', fallback: null,
  });
}

// ───────────── Banque ─────────────
let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = { 1: {}, 2: {}, 3: {} };
  const push = (l, kind, item) => { (B[l][kind] ??= []).push(item); };
  for (const x of SENTENCES) {
    const ts = targets(x);
    for (const t of ts) {
      const l = lvlOf(t);
      push(l, 'accord', { x, t, kind: 'accord' });
      push(Math.max(1, l - 1), 'choix', { x, t, kind: 'choix' });
      push(l === 1 ? 1 : 2, 'nom', { x, t, kind: 'nom' });
      if (formsOf(t).length > 1 && toks(x.s).filter((tk) => tk.word).length >= 4) push(3, 'faute', { x, t, kind: 'faute' });
      if (l < 3) push(3, 'accord', { x, t, kind: 'accord' });
    }
    if (x.s.melange && ts.length >= 2) push(3, 'deplacer', { x, ts, kind: 'deplacer' }), push(2, 'deplacer', { x, ts, kind: 'deplacer' });
  }
  BANK = B;
  return B;
}
const WEIGHTS = { 1: { accord: 3, choix: 4, nom: 2 }, 2: { accord: 4, choix: 2, nom: 1, deplacer: 2 }, 3: { accord: 3, deplacer: 3, faute: 3 } };
function make(it, level, rng = Math.random) {
  if (it.kind === 'deplacer') return buildDeplacer(it.x, it.ts, level);
  if (it.kind === 'nom') return buildNom(it.x, it.t, level);
  if (it.kind === 'faute') return buildFaute(it.x, it.t, level);
  return buildAccord(it.x, it.t, level, it.kind === 'choix' ? 'choice' : 'input', rng);
}
export function random(level, rng = Math.random) {
  const B = bank()[level];
  const kinds = Object.entries(WEIGHTS[level]).filter(([k]) => B[k]?.length);
  const total = kinds.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total, kind = kinds[0][0];
  for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
  return make(pick(rng, B[kind]), level, rng);
}
export function model() {
  const x = SENTENCES.find((y) => y.s.id === 'ortho-04#1');
  const t = targets(x).find((u) => toks(x.s)[u.k].w === 'rayé');
  return buildAccord(x, t, 1, 'input');
}
export function all() {
  const out = [];
  for (const l of [1, 2, 3]) for (const items of Object.values(bank()[l])) for (const it of items) { const e = make(it, l); if (e) out.push(e); }
  return out;
}
export { targets, adjForms };
