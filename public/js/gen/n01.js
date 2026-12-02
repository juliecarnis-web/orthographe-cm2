// 01 — J'accorde le verbe avec le sujet.
// Méthode (slides) : 1. je repère les verbes conjugués → 2. je trouve le sujet de chacun (et son nom noyau)
// → 3. j'accorde avec le sujet (je le remplace par un pronom) → 4. je vérifie tous les accords.
// Le verbe reste au temps du texte (présent, imparfait, futur, passé simple) : on ne travaille que l'accord.
import { SENTENCES, toks, renderToks, plain, between, sourceHtml } from '../textes.js';
import { conjugate, bare, PERS, PRONOUN } from '../conj.js';
import { shuffle, pick, q, cap, esc, norm } from '../lib.js';

export const id = '01';
const SIMPLE = ['pr', 'imp', 'fut', 'ps'];
const TNAME = { pr: 'présent', imp: 'imparfait', fut: 'futur', ps: 'passé simple' };
const TART = { pr: 'au présent', imp: "à l'imparfait", fut: 'au futur', ps: 'au passé simple' };
const NUM = ['①', '②', '③', '④'];
const PRONOUN_SET = new Set(['je', "j'", 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles']);
const CLITIC = new Set(['ne', "n'", 'se', "s'", 'me', "m'", 'te', "t'", 'nous', 'vous', 'le', 'la', "l'", 'les', 'lui', 'leur', 'y', 'en']);
const LOWER_FIRST = /^(le|la|les|l'|un|une|des|du|ce|cet|cette|ces|son|sa|ses|mon|ma|mes|ton|ta|tes|notre|nos|votre|vos|leur|leurs|il|ils|elle|elles|on|je|j'|tu|nous|vous|deux|trois|quatre|dix|tous|toutes|chaque|tout|chacun|chacune)$/i;
const STRESSED = { je: 'moi', "j'": 'moi', tu: 'toi', il: 'lui', elle: 'elle', nous: 'nous', vous: 'vous', ils: 'eux', elles: 'elles' };
const show = (w) => esc(w).replace(/'/g, '’');
const formsOf = (inf, T, P) => conjugate(inf, T, P).accepted || [];
const formOf = (inf, T, P) => conjugate(inf, T, P).form;
const eligible = (v) => !v.x && !v.aux && !v.rel && v.g >= 0 && SIMPLE.includes(v.tense);

// ───────────── Analyse d'un couple (phrase, verbe) ─────────────
function analyse(x, v) {
  const s = x.s, L = toks(s);
  const [a, b, fem] = s.groups[v.g];
  const subj = L.slice(a, b + 1);
  const words = subj.filter((t) => t.word);
  let S = plain(subj).replace(/^[,\s]+|[,\s]+$/g, '');
  if (a === 0 || /^[–«"]/.test(L[a - 1]?.w || '')) { if (LOWER_FIRST.test(words[0].w)) S = S.charAt(0).toLowerCase() + S.slice(1); }
  const single = words.length === 1 ? words[0].w.toLowerCase() : null;
  const isPronoun = !!(single && PRONOUN_SET.has(single));
  const pro = isPronoun ? (single === "j'" ? 'je' : single) : v.pers === '3s' ? (fem ? 'elle' : 'il') : v.pers === '3p' ? (fem ? 'elles' : 'ils') : PRONOUN[v.pers];
  const bt = between(L, s, v);
  const noyIdx = L.findIndex((t, i) => i >= a && i <= b && t.tag === 'NOY');
  let lastW = b; while (lastW > a && !L[lastW].word) lastW--;
  const nearest = noyIdx >= 0 && lastW !== noyIdx && !bt.inverted ? lastW : -1;
  return {
    x, s, v, L, a, b, S, pro, isPronoun, fem: !!fem,
    multi: subj.some((t) => t.w === ',' || t.w.toLowerCase() === 'et') && words.length > 1 && ['1p', '2p', '3p'].includes(v.pers),
    inverted: bt.inverted, ecran: bt.ecran, gap: bt.gap.filter((k) => L[k].word),
    noy: noyIdx, nearest, nWords: words.length,
    chacun: /^chacun/i.test(words[0]?.w || ''),
  };
}
function levelOf(A) {
  if (A.inverted || A.ecran.length || A.v.tense === 'ps' || A.chacun || (A.multi && A.v.pers !== '3p')) return 3;
  if (A.nearest >= 0 || A.multi || !['3s', '3p'].includes(A.v.pers) || A.gap.length || A.nWords >= 4) return 2;
  return 1;
}

// ───────────── Pièges ─────────────
function trapsFor(A, P, T, ans) {
  const inf = A.v.inf, out = [], seen = new Set(formsOf(inf, T, P).map(norm));
  const add = (f, msg) => { if (!f) return; const k = norm(f); if (seen.has(k)) return; seen.add(k); out.push({ f, msg }); };
  const pro = P === A.v.pers ? A.pro : PRONOUN[P];
  const S = A.S;
  const ecranNote = A.ecran.length ? `${q(A.ecran.map((k) => A.L[k].w.replace(/'/g, '’')).join(' '))} n'est pas le sujet : c'est un pronom écran, placé devant le verbe. ` : '';
  const invNote = A.inverted ? 'Ici, le sujet est placé après le verbe. ' : '';
  const order = P === '3s' ? ['3p', '2s', '1s', '1p', '2p'] : P === '3p' ? ['3s', '1p', '2p', '2s', '1s'] : P === '1p' ? ['3p', '3s', '2p', '1s', '2s'] : P === '2p' ? ['3p', '1p', '3s', '2s', '1s'] : PERS.filter((p) => p !== P);
  for (const Q of order) {
    const f = formOf(inf, T, Q);
    let msg;
    if ((P === '3s' && Q === '3p') || (P === '3p' && Q === '3s')) {
      const nb = P === '3s' ? 'au singulier' : 'au pluriel';
      if (A.nearest >= 0 && P === A.v.pers) msg = `${q(A.L[A.nearest].w)} est le mot le plus proche du verbe, mais ce n'est pas le noyau du sujet. Le nom noyau est ${q(A.L[A.noy].w)} : il est ${nb} → ${q(pro)}.`;
      else if (A.multi && P === '3p' && P === A.v.pers) msg = `Il y a plusieurs sujets : ${q(S)}. Ensemble, ils valent un pluriel → ${q(pro)}.`;
      else if (A.chacun && P === A.v.pers) msg = `${q(S)} : « chacun » est au singulier (chacun = chaque personne) → ${q('il')}.`;
      else msg = `${invNote}${ecranNote}Le sujet ${q(P === A.v.pers ? S : pro)} est ${nb} : il se remplace par ${q(pro)}.`;
    } else msg = P === A.v.pers && !A.isPronoun ? `${invNote}${ecranNote}Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet ${q(S)} se remplace par ${q(pro)}.` : `Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet est ${q(pro)}.`;
    add(f, msg);
  }
  add(bare(inf), `Tu as écrit l'infinitif. Le verbe est conjugué : il s'accorde avec son sujet ${q(pro)}.`);
  return out;
}

// ───────────── Rendu ─────────────
const blankHtml = (inf, T, n = null) => `<span class="trou${n ? ' short' : ''}" aria-label="verbe à accorder"></span>${n ? `<sup class="num">${n}</sup>` : ''} <span class="inf">(${esc(inf)}${T ? ` · ${TNAME[T]}` : ''})</span>`;
function terminaison(form, inf) {
  const v = bare(inf);
  const m = form.match(/(issent|issons|issez|aient|ions|iez|ent|ons|ez|ais|ait|ai|as|a|es|e|is|it|s|t|x)$/);
  if (!m || m[1].length >= form.length) return `<span class="ter">${esc(form)}</span>`;
  return `<span class="rad">${esc(form.slice(0, form.length - m[1].length))}</span><span class="ter">${esc(m[1])}</span>`;
}
function okWordsFor(L, vi) {
  const out = [];
  let k = vi - 1;
  while (k >= 0 && L[k].word && CLITIC.has(L[k].w.toLowerCase())) out.push(norm(L[k].w)), k--;
  if (k >= 0 && L[k].word && PRONOUN_SET.has(L[k].w.toLowerCase())) out.push(norm(L[k].w));
  return out;
}

/** Correction en 4 étapes (slides). */
function solutionAccord(A, P, ans, { sentHtml, sub = false } = {}) {
  const vw = A.L[A.v.i].w.replace(/'/g, '’');
  const pro = sub ? PRONOUN[P] : A.pro;
  const notes = [];
  if (!sub) {
    if (A.inverted) notes.push('Le sujet est placé <b>après</b> le verbe.');
    if (A.ecran.length) notes.push(`${q(A.ecran.map((k) => A.L[k].w.replace(/'/g, '’')).join(' '))} est un pronom écran, pas le sujet.`);
    if (A.gap.length) notes.push('Des mots séparent le sujet du verbe.');
  }
  const s1 = `<b>Je repère le verbe conjugué.</b> ${sub ? 'Le verbe à accorder' : `Le verbe ${q(A.v.inf)}`} est ${TART[A.v.tense]}${A.s.verbs.filter(eligible).length > 1 ? ' ; dans une phrase complexe, je vérifie chaque verbe' : ''}.`;
  const s2 = sub
    ? `<b>Je trouve le sujet.</b> Le nouveau sujet est ${q(pro)}.`
    : `<b>Je trouve le sujet.</b> Qui est-ce qui ${esc(formOf(A.v.inf, A.v.tense, '3s') || vw)} ? → ${q(esc(A.S))}. ${A.noy >= 0 ? `Le nom noyau est ${q(A.L[A.noy].w)}${A.nearest >= 0 ? `, pas ${q(A.L[A.nearest].w)} (le mot le plus proche du verbe)` : ''}. ` : ''}${notes.join(' ')}`;
  const s3 = `<b>J'accorde avec le sujet.</b> ${A.isPronoun || sub ? `Le sujet est ${q(pro)}` : `${q(esc(A.S))} → ${q(pro)}`}${A.multi && !sub ? ' (plusieurs sujets = pluriel)' : ''} : ${pro === 'je' && /^[aeiouyéèêh]/.test(ans) ? 'j’' : pro + ' '}${terminaison(ans, A.v.inf)}.`;
  const s4 = `<b>Je vérifie tous les accords.</b> ${sentHtml} Pour chaque verbe : quel sujet ? quel pronom ? quelle terminaison ?`;
  return [s1, s2, s3, s4];
}
const sentWith = (A, list, vi, a, b, html) => `<span class="sentence-inline">${renderToks(list, { repl: { [vi]: html }, wrap: [[a, b, 'suj']] })}</span>`;

function base(A, extra) { return { notion: '01', sid: A.s.id, src: sourceHtml(A.x.t, A.s), long: true, viz: [], ...extra }; }
const vizFor = (A, html) => [{ t: 'phrase', html, caption: 'Le sujet est souligné, le verbe est encadré.' }, { t: 'tense', inf: A.v.inf, tense: A.v.tense, pers: A.v.pers }];

/** Accorder le verbe (saisie ou choix). */
export function buildAccord(A, { mode = 'input', level = null, rng = Math.random } = {}) {
  const v = A.v, T = v.tense, P = v.pers, low = A.L[v.i].w.toLowerCase().replace(/’/g, "'");
  const ans = A.L[v.i].w.replace(/’/g, "'"); // avec sa majuscule éventuelle (« Avait-il… »)
  const accepted = [...new Set([ans, low, ...formsOf(v.inf, T, P)])];
  const traps = trapsFor(A, P, T, ans);
  const capAns = A.L[v.i].w[0] !== A.L[v.i].w[0].toLowerCase() ? cap(ans) : ans;
  const sentHtml = sentWith(A, A.L, v.i, A.a, A.b, `<span class="vbox">${terminaison(capAns, v.inf)}</span>`);
  const lvl = level ?? levelOf(A);
  const ex = base(A, {
    level: lvl, kind: mode === 'choice' ? 'choice' : 'input', key: `01|${mode}|${A.s.id}|${v.i}`,
    instr: mode === 'choice' ? `Choisis la forme du verbe qui s'accorde avec son sujet (${TNAME[T]}).` : `Écris le verbe ${TART[T]} : accorde-le avec son sujet.`,
    q: `<span class="phrase">${renderToks(A.L, { repl: { [v.i]: blankHtml(v.inf, T) } })}</span>`,
    qPlain: renderToks(A.L, { repl: { [v.i]: `…… (${v.inf}, ${TNAME[T]})` } }).replace(/<[^>]+>/g, ''),
    answer: ans, accepted, okWords: okWordsFor(A.L, v.i), answerHtml: show(ans), inputHint: 'le verbe accordé',
    traps, solution: solutionAccord(A, P, ans, { sentHtml }), viz: vizFor(A, sentHtml),
    hint: A.ecran.length ? 'Attention au petit mot juste devant le verbe : ce n\'est pas toujours le sujet !'
      : A.inverted ? 'Le sujet n\'est pas toujours devant le verbe : pose la question « Qui est-ce qui… ? ».'
        : A.nearest >= 0 ? 'Cherche le nom noyau du groupe sujet : ce n\'est pas forcément le mot le plus proche du verbe.'
          : 'Qui est-ce qui fait l\'action ? Remplace le sujet par un pronom, puis choisis la terminaison.',
    fallback: 'Trouve le sujet (« Qui est-ce qui… ? »), remplace-le par un pronom, puis choisis la terminaison.',
  });
  if (mode === 'choice') {
    const first = traps.find((t) => !t.f.endsWith('er') && !t.f.endsWith('ir') && !t.f.endsWith('re') && !t.f.endsWith('oir')) || traps[0];
    const others = shuffle(rng, traps.filter((t) => t !== first && norm(t.f) !== norm(bare(v.inf)))).slice(0, 1);
    const capd = ans !== low;
    const opts = shuffle(rng, [{ f: ans, msg: null }, ...[first, ...others].filter(Boolean).map((o) => ({ ...o, f: capd ? cap(o.f) : o.f }))]);
    ex.choices = opts.map((o) => show(o.f));
    ex.correct = [opts.findIndex((o) => o.f === ans)];
    ex.choiceMsgs = opts.map((o) => o.msg);
  }
  return ex;
}

/** Nouveau sujet : la phrase du cahier transformée, ou le sujet remplacé par un pronom de l'autre nombre. */
export function buildSub(A, { B = null, level = null } = {}) {
  const v = A.v, T = v.tense;
  let list, vi, ans, P, a, b, label;
  if (B) { // cahier : phrase de départ → phrase avec le nouveau sujet
    list = B.L; vi = B.v.i; P = B.v.pers; ans = B.L[vi].w.toLowerCase(); a = B.a; b = B.b; label = B.S;
  } else {
    P = v.pers === '3s' ? '3p' : '3s';
    const pro = P === '3p' ? (A.fem ? 'elles' : 'ils') : (A.fem ? 'elle' : 'il');
    const start = A.a === 0 || /^[–«"]$/.test(A.L[A.a - 1].w);
    list = [...A.L.slice(0, A.a), { w: start ? cap(pro) : pro, sp: A.L[A.a].sp, word: true }, ...A.L.slice(A.b + 1)];
    vi = v.i - (A.b - A.a); a = A.a; b = A.a; label = pro;
    ans = formOf(v.inf, T, P);
  }
  const accepted = B ? [ans] : formsOf(v.inf, T, P);
  const orig = A.L[v.i].w.toLowerCase();
  const BA = B || { ...A, pro: label, isPronoun: true, S: label, nearest: -1, noy: -1, multi: false, ecran: [], inverted: false };
  const traps = trapsFor(BA, P, T, ans).filter((t) => norm(t.f) !== norm(orig));
  if (norm(orig) !== norm(ans)) traps.unshift({ f: orig, msg: `C'est le verbe de la phrase de départ. Le sujet a changé : ${q(esc(label))} → ${q(B ? B.pro : label)}. Il faut changer la terminaison.` });
  const sentHtml = sentWith(BA, list, vi, a, b, `<span class="vbox">${terminaison(ans, v.inf)}</span>`);
  const before = `<span class="from">${renderToks(A.L, { wrap: [[A.a, A.b, 'suj']], cls: { [v.i]: 'vb' } })}</span><br>→ `;
  return base(A, {
    level: level ?? (B ? 2 : 2), kind: 'input', key: `01|sub|${A.s.id}|${v.i}`,
    instr: B ? 'Le groupe sujet a changé : écris le verbe avec la bonne terminaison.' : `Remplace le sujet par ${q(label)} : écris le verbe avec la bonne terminaison.`,
    q: `<span class="phrase">${before}${renderToks(list, { repl: { [vi]: blankHtml(v.inf, T) }, wrap: [[a, b, 'suj']] })}</span>`,
    qPlain: `${plain(A.L)} → ${renderToks(list, { repl: { [vi]: '……' } }).replace(/<[^>]+>/g, '')}`,
    answer: ans, accepted, okWords: okWordsFor(list, vi), answerHtml: show(ans), inputHint: 'le verbe accordé',
    traps, solution: solutionAccord(BA, P, ans, { sentHtml, sub: !B }), viz: [{ t: 'phrase', html: sentHtml, caption: 'Nouveau sujet souligné, verbe encadré.' }, { t: 'tense', inf: v.inf, tense: T, pers: P }],
    hint: `Le nouveau sujet est ${q(esc(label))} : remplace-le par un pronom (il, elle, ils, elles…).`,
    fallback: 'Si je change le sujet, je change la terminaison du verbe qui dépend de lui.',
  });
}

/** Cliquer sur le sujet du verbe. */
export function buildSubject(A, level = null) {
  const v = A.v, L = A.L, vw = L[v.i].w.replace(/'/g, '’');
  const f3 = formOf(bare(v.inf), v.tense, '3s') || L[v.i].w.toLowerCase();
  const pron = /^(se |s')/.test(v.inf);
  const qv = `${pron ? (/^[aeiouyéèêh]/.test(f3) ? 's’' : 'se ') : ''}${f3}`;
  const correct = []; for (let k = A.a; k <= A.b; k++) if (L[k].word) correct.push(k);
  const subjWords = correct.map((k) => L[k].w.toLowerCase());
  const stressed = subjWords.length === 1 ? STRESSED[subjWords[0]] : null;
  const plural = ['1p', '2p', '3p'].includes(v.pers);
  const cest = `${plural && !stressed ? 'Ce sont' : 'C\'est'} ${stressed || A.S} qui ${L[v.i].w.toLowerCase().replace(/'/g, '’')}.`;
  const sentHtml = renderToks(L, { cls: { [v.i]: 'vbox' }, wrap: [[A.a, A.b, 'suj']] });
  return base(A, {
    level: level ?? (A.inverted || A.multi || A.gap.length ? 3 : A.ecran.length || A.nWords >= 4 ? 2 : 1), kind: 'pick', key: `01|sujet|${A.s.id}|${v.i}`,
    instr: `Clique sur le sujet du verbe ${q(vw)}.`,
    q: `<span class="phrase">${renderToks(L, { cls: { [v.i]: 'vb' } })}</span>`, qPlain: `Sujet de « ${vw} » : ${plain(L)}`,
    pick: { mode: 'sujet', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [v.i], correct, optional: [], verb: v.i, ecran: A.ecran },
    answer: correct.join(','), answerHtml: esc(A.S),
    solution: [
      `<b>Je repère le verbe conjugué :</b> ${q(vw)}.`,
      `<b>Je trouve le sujet :</b> « Qui est-ce qui ${qv} ? » → ${q(esc(A.S))}.${A.inverted ? ' Ici, le sujet est placé <b>après</b> le verbe.' : ''}${A.gap.length ? ' Des mots séparent le sujet du verbe.' : ''}`,
      `<b>Je vérifie avec « C'est… qui » :</b> <i>${esc(cest)}</i>${A.ecran.length ? ` ${q(A.ecran.map((k) => L[k].w.replace(/'/g, '’')).join(' '))} est un pronom écran, pas le sujet.` : ''}`,
      `<b>Je remplace le sujet par un pronom :</b> ${A.isPronoun ? `c'est déjà un pronom (${A.pro}).` : `${q(esc(A.S))} → <span class="pro">${A.pro}</span>.`} Le sujet, c'est tout le groupe.`,
    ],
    viz: [{ t: 'phrase', html: sentHtml, caption: 'Le sujet est souligné, le verbe est encadré.' }],
    hint: `Pose la question « Qui est-ce qui ${qv} ? ».`, fallback: `Pose la question « Qui est-ce qui ${qv} ? » : la réponse est le sujet.`,
  });
}

/** Cliquer sur le nom noyau du groupe sujet. */
export function buildNoyau(A, level = null) {
  const v = A.v, L = A.L, vw = L[v.i].w.replace(/'/g, '’');
  const what = {};
  for (let k = A.a; k <= A.b; k++) if (L[k].word && k !== A.noy) what[k] = 'un autre mot du groupe sujet';
  const sentHtml = renderToks(L, { cls: { [v.i]: 'vbox', [A.noy]: 'noy' }, wrap: [[A.a, A.b, 'suj']] });
  return base(A, {
    level: level ?? (A.nearest >= 0 ? 2 : 1), kind: 'pick', key: `01|noyau|${A.s.id}|${v.i}`,
    instr: `Le groupe sujet du verbe ${q(vw)} est souligné. Clique sur son nom noyau.`,
    q: `<span class="phrase">${renderToks(L, { cls: { [v.i]: 'vb' }, wrap: [[A.a, A.b, 'suj']] })}</span>`, qPlain: `Nom noyau du sujet de « ${vw} » : ${plain(L)}`,
    pick: { mode: 'classe', label: 'le nom noyau du groupe sujet', what, toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [v.i], correct: [A.noy], optional: [], verb: v.i, ecran: [] },
    answer: String(A.noy), answerHtml: q(esc(L[A.noy].w)),
    solution: [
      `<b>Je repère le verbe conjugué :</b> ${q(vw)}.`,
      `<b>Je trouve le sujet :</b> ${q(esc(A.S))}.`,
      `<b>Je cherche le nom noyau :</b> c'est le nom principal du groupe, celui qu'on ne peut pas supprimer : ${q(L[A.noy].w)}. Les autres mots du groupe le complètent${A.nearest >= 0 ? ` (même ${q(L[A.nearest].w)}, le mot le plus proche du verbe)` : ''}.`,
      `<b>Je vérifie :</b> le verbe s'accorde avec le noyau → ${q(L[A.noy].w)} = ${q(A.pro)} → ${q(L[v.i].w)}.`,
    ],
    viz: [{ t: 'phrase', html: sentHtml, caption: 'Le nom noyau commande l\'accord du verbe.' }],
    hint: 'Le nom noyau, c\'est le nom principal du sujet : essaie de supprimer les autres mots.',
    fallback: 'Le nom noyau est le nom qu\'on ne peut pas supprimer dans le groupe sujet.',
  });
}

/** Cliquer sur tous les verbes conjugués (étape 1 de la méthode). */
export function buildVerbs(x, level = null) {
  const s = x.s, L = toks(s), vs = s.verbs.filter((v) => !v.x);
  const correct = vs.map((v) => v.i).sort((a, b) => a - b);
  const optional = L.map((t, j) => (t.tag === 'PPA' ? j : -1)).filter((j) => j >= 0 && !correct.includes(j));
  const names = vs.map((v) => q(L[v.i].w.replace(/'/g, '’')));
  const n = vs.length;
  return {
    notion: '01', sid: s.id, src: sourceHtml(x.t, s), long: true,
    level: level ?? (n === 1 ? 1 : n === 2 ? 2 : 3), kind: 'pick', key: `01|verbes|${s.id}`,
    instr: n === 1 ? 'Clique sur le verbe conjugué.' : `Clique sur les ${n} verbes conjugués.`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Verbes conjugués : ${plain(L)}`,
    pick: { mode: 'verbe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional, verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: names.join(', '),
    solution: [
      `<b>Je repère les verbes.</b> Je change le temps de la phrase : les mots qui changent sont les verbes conjugués.`,
      `<b>Les verbes conjugués sont :</b> ${names.join(', ')}.`,
      `<b>Je trouve le sujet de chacun :</b> ${vs.filter((v) => v.g >= 0).map((v) => { const [a, b] = s.groups[v.g]; return `${esc(L[v.i].w.replace(/'/g, '’'))} ← ${esc(plain(L.slice(a, b + 1)).replace(/^[,\s]+|[,\s]+$/g, ''))}`; }).join(' ; ') || '—'}.`,
      `<b>Je vérifie :</b> chaque verbe conjugué a un sujet et s'accorde avec lui.`,
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(correct.map((k) => [k, 'vbox'])), wrap: s.groups.map(([a, b]) => [a, b, 'suj']) }), caption: 'Verbes conjugués encadrés, sujets soulignés.' }],
    hint: 'Change le temps de la phrase (hier… demain…) : les mots qui changent sont les verbes conjugués.',
    fallback: 'Change le temps de la phrase : seuls les verbes conjugués changent.',
  };
}

/** Un verbe est mal accordé : l'élève le trouve. */
export function buildFaute(A, level = 3) {
  const v = A.v, T = v.tense, P = v.pers === '3s' ? '3p' : v.pers === '3p' ? '3s' : '3p';
  const wrong0 = formOf(v.inf, T, P);
  const L = A.L, orig = L[v.i].w;
  const wrong = /^\p{Lu}/u.test(orig) ? cap(wrong0) : wrong0;
  const shown = L.map((t, i) => (i === v.i ? { ...t, w: wrong } : t));
  const sentHtml = sentWith(A, L, v.i, A.a, A.b, `<span class="vbox">${terminaison(orig.toLowerCase(), v.inf)}</span>`);
  return base(A, {
    level, kind: 'pick', key: `01|faute|${A.s.id}|${v.i}`,
    instr: 'Un verbe est mal accordé dans cette phrase : clique dessus.',
    q: `<span class="phrase">${renderToks(shown)}</span>`, qPlain: `Verbe mal accordé : ${plain(shown)}`,
    pick: { mode: 'faute', toks: shown.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct: [v.i], optional: [], verb: null, ecran: [] },
    answer: String(v.i), answerHtml: `« ${show(wrong)} » → il faut écrire « ${show(orig)} »`,
    solution: [
      `<b>Je repère les verbes conjugués</b> et je les vérifie un par un.`,
      ...solutionAccord(A, v.pers, orig.toLowerCase(), { sentHtml }).slice(1, 3),
      `<b>Je corrige :</b> « ${show(wrong)} » → ${sentHtml}`,
    ],
    viz: vizFor(A, sentHtml),
    hint: 'Pour chaque verbe : quel sujet ? quel pronom ? quelle terminaison ?',
    fallback: 'Vérifie chaque verbe avec son sujet.',
  });
}

/** Tableau : tous les verbes d'une phrase complexe (2 à 4 verbes). */
export function buildTable(x, level = 3) {
  const s = x.s, L = toks(s), vs = s.verbs.filter(eligible);
  const repl = {}, prepl = {}, fixed = {};
  const rows = vs.map((v, i) => {
    const A = analyse(x, v), ans = L[v.i].w.toLowerCase();
    repl[v.i] = blankHtml(v.inf, v.tense, NUM[i]); prepl[v.i] = `${NUM[i]}……`; fixed[v.i] = `<span class="vbox">${terminaison(L[v.i].w, v.inf)}</span>`;
    return { label: `${NUM[i]} ${v.inf}`, answer: ans, accepted: [...new Set([ans, ...formsOf(v.inf, v.tense, v.pers)])], okWords: okWordsFor(L, v.i), traps: trapsFor(A, v.pers, v.tense, ans), A };
  });
  const fixedHtml = renderToks(L, { repl: fixed, wrap: vs.map((v) => s.groups[v.g]).map(([a, b]) => [a, b, 'suj']) });
  return {
    notion: '01', sid: s.id, src: sourceHtml(x.t, s), long: true, level, kind: 'table', showQ: true, key: `01|tableau|${s.id}`,
    instr: `Écris les ${rows.length} verbes : accorde chacun avec son sujet.`,
    q: `<span class="phrase">${renderToks(L, { repl })}</span>`, qPlain: renderToks(L, { repl: prepl }).replace(/<[^>]+>/g, ''),
    cap: 'Les verbes accordés', rows: rows.map(({ label, answer, accepted, okWords, traps }) => ({ label, answer, accepted, okWords, traps })),
    answer: rows.map((r) => r.answer).join(' / '), answerLine: rows.map((r, i) => `${NUM[i]} ${r.answer}`).join(', '),
    answerHtml: `<span class="phrase">${fixedHtml}</span>`,
    solution: [
      `<b>Je repère les verbes.</b> Il y a ${rows.length} verbes conjugués : ${rows.map((r) => r.label).join(', ')}.`,
      `<b>Je trouve le sujet de chacun.</b> ${rows.map((r, i) => `${NUM[i]} ${q(esc(r.A.S))}${r.A.inverted ? ' (après le verbe)' : ''}`).join(' ; ')}.`,
      `<b>J'accorde avec le sujet.</b> ${rows.map((r, i) => `${NUM[i]} ${r.A.pro} ${terminaison(r.answer, vs[i].inf)}`).join(' ; ')}.`,
      `<b>Je vérifie tous les accords.</b> <span class="sentence-inline">${fixedHtml}</span> Un sujet peut commander plusieurs verbes ; deux sujets différents commandent chacun leur verbe.`,
    ],
    viz: [{ t: 'phrase', html: fixedHtml, caption: 'Sujets soulignés, verbes encadrés.' }],
    hint: 'Traite les verbes un par un : quel sujet ? quel pronom ? quelle terminaison ?',
    fallback: null,
  };
}

// ───────────── Banque ─────────────
let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = { 1: {}, 2: {}, 3: {} };
  const push = (lvl, kind, item) => { (B[lvl][kind] ??= []).push(item); };
  for (const x of SENTENCES) {
    const vs = x.s.verbs.filter((v) => !v.x);
    if (vs.length) push(vs.length === 1 ? 1 : vs.length === 2 ? 2 : 3, 'verbes', { x, kind: 'verbes' });
    const el = x.s.verbs.filter(eligible);
    if (el.length >= 2 && el.length <= 4) push(3, 'tableau', { x, kind: 'tableau' });
    for (const v of el) {
      const A = analyse(x, v);
      if (!formOf(v.inf, v.tense, v.pers)) continue;
      const lc = levelOf(A);
      push(lc, 'accord', { A, kind: 'accord' });
      push(Math.max(1, lc - 1), 'choix', { A, kind: 'choix' });
      push(buildSubject(A).level, 'sujet', { A, kind: 'sujet' });
      if (A.noy >= 0) push(A.nearest >= 0 ? 2 : 1, 'noyau', { A, kind: 'noyau' });
      if (A.nearest >= 0 && lc < 3) push(3, 'accord', { A, kind: 'accord' });
      if (['3s', '3p'].includes(v.pers)) push(3, 'faute', { A, kind: 'faute' });
      if (v.sub && ['3s', '3p'].includes(v.pers)) push(2, 'sub', { A, kind: 'sub' });
      if (x.s.vers?.type === 'sujet') {
        const vx = { t: x.t, s: { ...x.s, ...x.s.vers, id: x.s.id } };
        const w = vx.s.verbs.find((u) => eligible(u) && u.inf === v.inf);
        if (w) { const BB = analyse(vx, w); push(1, 'sub', { A, B: BB, kind: 'sub' }); push(2, 'sub', { A, B: BB, kind: 'sub' }); }
      }
    }
  }
  BANK = B;
  return B;
}
const WEIGHTS = {
  1: { accord: 4, choix: 3, sujet: 2, noyau: 2, verbes: 1, sub: 2 },
  2: { accord: 4, choix: 1, sub: 3, sujet: 1, noyau: 2, verbes: 1 },
  3: { accord: 4, tableau: 3, faute: 3, sujet: 1 },
};
function make(item, level, rng = Math.random) {
  if (item.kind === 'verbes') return buildVerbs(item.x, level);
  if (item.kind === 'tableau') return buildTable(item.x, level);
  if (item.kind === 'sujet') return buildSubject(item.A, level);
  if (item.kind === 'noyau') return buildNoyau(item.A, level);
  if (item.kind === 'faute') return buildFaute(item.A, level);
  if (item.kind === 'sub') return buildSub(item.A, { B: item.B, level });
  return buildAccord(item.A, { mode: item.kind === 'choix' ? 'choice' : 'input', level, rng });
}
export function random(level, rng = Math.random) {
  const B = bank()[level];
  const kinds = Object.entries(WEIGHTS[level]).filter(([k]) => B[k]?.length);
  const total = kinds.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total, kind = kinds[0][0];
  for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
  return make(pick(rng, B[kind]), level, rng);
}

/** Exemple guidé : « Le bouquet de fleurs (embellir) la salle de classe. » */
export function model() {
  const x = SENTENCES.find((y) => y.s.id === 'ortho-01#1');
  return buildAccord(analyse(x, x.s.verbs[0]), { mode: 'input', level: 2 });
}
export function all() {
  const out = [];
  for (const lvl of [1, 2, 3]) for (const items of Object.values(bank()[lvl])) for (const it of items) out.push(make(it, lvl));
  return out;
}
export { analyse, levelOf };
