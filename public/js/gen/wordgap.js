// Fabrique commune des notions « je complète un mot » (03, 05, 06, 07, 08, 09, 11).
// Chaque notion fournit une fonction targets(x, L) qui renvoie, pour une phrase, les mots à compléter :
//   { k, pre, gap, post, opts, cat, hint?, level }
//   le mot du texte = pre + gap + post ; opts = autres complétions possibles (toutes fausses ici) ;
//   cat = catégorie (sert aux explications et au QCM « pourquoi ? »).
// et une fonction explain(t, L) → { right: 'pourquoi c'est juste', wrong(opt): 'pourquoi c'est faux', steps: [4 étapes] }.
// Types d'exercices : choix (QCM), saisie, tableau (plusieurs mots), faute (mot mal écrit), classer (« pourquoi ? »).
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { shuffle, pick, q, esc, norm } from '../lib.js';

const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
export const show = (w) => esc(w).replace(/'/g, '’');
const nW = (L) => L.filter((t) => t.word).length;

export function makeGapGen(id, G) {
  const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
  const word = (t) => t.pre + t.gap + t.post;
  const gapHtml = (t, num = null) => `${show(t.pre)}<span class="trou${t.gap.length <= 3 ? ' short' : ''}" aria-label="lettres à écrire"></span>${show(t.post)}${num ? `<sup class="num">${num}</sup>` : ''}${t.hint ? ` <span class="inf">(${esc(t.hint)})</span>` : ''}`;
  const gapPlain = (t, num = '') => `${t.pre}${num}……${t.post}${t.hint ? ` (${t.hint})` : ''}`;
  const fixedHtml = (L, ts) => renderToks(L, { repl: Object.fromEntries(ts.map((t) => [t.k, `${show(t.pre)}<b class="hom">${show(t.gap)}</b>${show(t.post)}`])) });
  const trapsOf = (L, t) => t.opts.filter((o) => norm(o) !== norm(t.gap)).flatMap((o) => {
    const msg = G.explain(t, L).wrong(o);
    return [{ f: t.pre + o + t.post, msg }, ...((t.pre || t.post) && o ? [{ f: o, msg }] : [])];
  }).filter((tr, i, a) => tr.f && a.findIndex((y) => norm(y.f) === norm(tr.f)) === i);
  const acceptedOf = (t) => [...new Set([word(t), ...((t.pre || t.post) && t.gap ? [t.gap] : [])])];
  const viz = (L, t) => [{ t: 'phrase', html: fixedHtml(L, [t]), caption: G.caption || 'Le mot complété.' }, ...(G.viz ? G.viz(t) : [])];

  function buildOne(x, t, level, kind, rng = Math.random) {
    const L = toks(x.s), E = G.explain(t, L);
    const optsShown = [...new Set([t.gap, ...t.opts])];
    const ex = base(x, {
      level, kind: kind === 'choix' ? 'choice' : 'input', key: `${id}|${kind}|${x.s.id}|${t.k}`,
      instr: kind === 'choix' ? G.instrChoice(t) : G.instrInput(t),
      q: `<span class="phrase">${renderToks(L, { repl: { [t.k]: gapHtml(t) } })}</span>`,
      qPlain: renderToks(L, { repl: { [t.k]: gapPlain(t) } }).replace(/<[^>]+>/g, ''),
      answer: word(t), accepted: acceptedOf(t), okWords: [], fill: [t.gap], answerHtml: show(word(t)), inputHint: G.inputHint || 'le mot complet',
      traps: trapsOf(L, t), solution: E.steps, viz: viz(L, t), hint: G.hint(t), fallback: E.right,
    });
    if (kind === 'choix') {
      const opts = shuffle(rng, optsShown);
      ex.choices = opts.map((o) => show(G.choiceLabel ? G.choiceLabel(t, o) : t.pre + o + t.post));
      ex.correct = [opts.indexOf(t.gap)];
      ex.choiceMsgs = opts.map((o) => (o === t.gap ? null : E.wrong(o)));
      ex.accepted = [G.choiceLabel ? G.choiceLabel(t, t.gap) : word(t)];
    }
    return ex;
  }

  /** « Pourquoi ? » : choisir la catégorie (nom féminin, verbe conjugué…). */
  function buildClasser(x, t, level, rng = Math.random) {
    const L = toks(x.s), E = G.explain(t, L);
    const cats = G.cats;
    const opts = shuffle(rng, Object.keys(cats));
    return base(x, {
      level, kind: 'choice', stack: Object.keys(G.cats).length > 2, key: `${id}|classer|${x.s.id}|${t.k}`,
      instr: G.instrClasser(t),
      q: `<span class="phrase">${renderToks(L, { cls: { [t.k]: 'vb' } })}</span>`, qPlain: `${word(t)} : ${plain(L)}`,
      choices: opts.map((c) => cats[c]), correct: [opts.indexOf(t.cat)], accepted: [cats[t.cat]],
      choiceMsgs: opts.map((c) => (c === t.cat ? null : E.right)),
      answer: cats[t.cat], answerHtml: cats[t.cat], solution: E.steps, viz: viz(L, t), hint: G.hint(t),
    });
  }

  function buildTable(xs, tss, level, key) {
    let n = 0;
    const parts = [], fixed = [], pl = [], rows = [];
    xs.forEach((x, i) => {
      const L = toks(x.s), repl = {}, prepl = {};
      for (const t of tss[i]) {
        repl[t.k] = gapHtml(t, NUM[n]); prepl[t.k] = gapPlain(t, NUM[n]);
        rows.push({ label: t.hint && !t.pre ? `${NUM[n]} (${t.hint})` : `${NUM[n]} ${t.pre}…${t.post}`, answer: word(t), accepted: acceptedOf(t), traps: trapsOf(L, t), t, L });
        n++;
      }
      parts.push(renderToks(L, { repl })); pl.push(renderToks(L, { repl: prepl }).replace(/<[^>]+>/g, '')); fixed.push(fixedHtml(L, tss[i]));
    });
    const fx = fixed.join(' ');
    return base(xs[0], {
      level, kind: 'table', showQ: true, key,
      instr: `${G.instrTable} (${rows.length} mots).`,
      q: `<span class="phrase">${parts.join(' ')}</span>`, qPlain: pl.join(' '),
      cap: 'Mes réponses', rows: rows.map(({ label, answer, accepted, traps }) => ({ label, answer, accepted, traps })), fill: rows.map((r) => r.t.gap),
      answer: rows.map((r) => r.answer).join(' / '), answerLine: rows.map((r, i) => `${NUM[i]} ${r.answer.replace(/'/g, '’')}`).join(', '),
      answerHtml: `<span class="phrase">${fx}</span>`,
      solution: [
        `<b>${G.steps[0]}</b> Je lis tout le texte, puis je traite les mots un par un.`,
        `<b>${G.steps[1]}</b> ${rows.map((r, i) => `${NUM[i]} ${G.explain(r.t, r.L).short}`).join('<br>')}`,
        `<b>${G.steps[2]}</b> ${rows.map((r, i) => `${NUM[i]} ${show(r.answer)}`).join(' · ')}`,
        `<b>${G.steps[3]}</b> <span class="sentence-inline">${fx}</span>`,
      ],
      viz: G.viz ? G.viz(rows[0].t) : [], hint: G.hint(rows[0].t), fallback: null,
    });
  }

  function buildFaute(x, t, level, rng = Math.random) {
    const L = toks(x.s), E = G.explain(t, L);
    const wrongGap = t.faute ?? t.opts.find((o) => norm(o) !== norm(t.gap));
    const wrong = t.pre + wrongGap + t.post;
    const shown = L.map((tk, i) => (i === t.k ? { ...tk, w: wrong } : tk));
    return base(x, {
      level, kind: 'pick', key: `${id}|faute|${x.s.id}|${t.k}`,
      instr: 'Un mot est mal écrit dans cette phrase : clique dessus.',
      q: `<span class="phrase">${renderToks(shown)}</span>`, qPlain: `Mot mal écrit : ${plain(shown)}`,
      pick: { mode: 'faute', toks: shown.map((tk) => ({ w: tk.w, sp: tk.sp, word: tk.word })), bold: [], correct: [t.k], optional: [], verb: null, ecran: [] },
      answer: String(t.k), answerHtml: `« ${show(wrong)} » → il faut écrire « ${show(word(t))} »`,
      solution: [`<b>${G.steps[0]}</b> Je relis chaque mot : « ${show(wrong)} » est mal écrit.`, ...E.steps.slice(1, 3), `<b>${G.steps[3]}</b> Je corrige : <span class="sentence-inline">${fixedHtml(L, [t])}</span>`],
      viz: viz(L, t), hint: G.hint(t), fallback: E.right,
    });
  }

  // ───────────── Banque ─────────────
  let BANK = null;
  const targetsOf = (x) => G.targets(x, toks(x.s)).sort((a, b) => a.k - b.k);
  function bank() {
    if (BANK) return BANK;
    const B = { 1: {}, 2: {}, 3: {} };
    const push = (lvl, kind, fam, item) => { ((B[lvl][kind] ??= {})[fam] ??= []).push(item); };
    const groups = new Map();
    for (const x of SENTENCES) {
      const ts = targetsOf(x);
      if (x.t.kind === 'manuel' && x.t.id === `ortho-${id}` && x.s.ex !== undefined) { const g = `${x.t.id}|${x.s.ex}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ x, ts }); }
      if (!ts.length) continue;
      const L = toks(x.s);
      for (const t of ts) {
        const fam = t.fam || t.cat;
        const lv = t.level || 1;
        push(lv, 'choix', fam, { x, t, kind: 'choix' });
        push(Math.min(3, lv + 1), 'saisie', fam, { x, t, kind: 'saisie' });
        if (lv < 3) push(3, 'choix', fam, { x, t, kind: 'choix' });
        if (G.cats && t.cat in G.cats) push(Math.max(1, Math.min(3, lv)), 'classer', fam, { x, t, kind: 'classer' });
        if (nW(L) >= 4 && t.faute !== false) push(3, 'faute', fam, { x, t, kind: 'faute' });
      }
      if (ts.length >= 2 && ts.length <= 5) push(ts.length === 2 ? 2 : 3, 'tableau', 'mix', { xs: [x], tss: [ts], kind: 'tableau', key: `${id}|tableau|${x.s.id}` });
    }
    for (const [g, list] of groups) {
      const total = list.reduce((a, y) => a + y.ts.length, 0);
      if (list.length >= 2 && total >= 2 && total <= 8) push(3, 'tableau', 'mix', { xs: list.map((y) => y.x), tss: list.map((y) => y.ts), kind: 'tableau', key: `${id}|texte|${g}` });
    }
    BANK = B;
    return B;
  }
  function make(item, level, rng = Math.random) {
    if (item.kind === 'tableau') return buildTable(item.xs, item.tss, level, item.key);
    if (item.kind === 'faute') return buildFaute(item.x, item.t, level, rng);
    if (item.kind === 'classer') return buildClasser(item.x, item.t, level, rng);
    return buildOne(item.x, item.t, level, item.kind, rng);
  }
  function random(level, rng = Math.random) {
    const B = bank()[level];
    const kinds = Object.entries(G.weights[level]).filter(([k]) => B[k] && Object.keys(B[k]).length);
    const total = kinds.reduce((a, [, w]) => a + w, 0);
    let r = rng() * total, kind = kinds[0][0];
    for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
    return make(pick(rng, B[kind][pick(rng, Object.keys(B[kind]))]), level, rng);
  }
  function model() {
    const x = SENTENCES.find((y) => y.s.id === G.model[0]);
    const t = targetsOf(x).find((u) => word(u).toLowerCase() === G.model[1]);
    return buildOne(x, t, 1, 'choix', () => 0.42);
  }
  function all() {
    const out = [];
    for (const lvl of [1, 2, 3]) for (const fams of Object.values(bank()[lvl])) for (const items of Object.values(fams)) for (const it of items) out.push(make(it, lvl));
    return out;
  }
  return { bank, random, model, all, targetsOf, buildOne };
}
