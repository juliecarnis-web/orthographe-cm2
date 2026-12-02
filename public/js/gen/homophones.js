// Fabrique commune des notions 00 (à, là, où, voilà) et 02 (mots qui se ressemblent).
// Le bon mot est celui du texte ; le rôle (homo.js) donne le test de remplacement et la correction.
// Types : choix (QCM), saisie, test (« par quel mot puis-je remplacer… ? »), clic (« clique sur les mots
// que je peux remplacer par… »), tableau (plusieurs trous dans la même phrase ou le même texte du cahier),
// faute (« clique sur le mot mal écrit »).
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { scan, ROLES, NOTION_ROLES, FAMILY } from '../homo.js';
import { shuffle, pick, q, cap, esc, norm } from '../lib.js';

const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];
const SENT_END = /^[.!?…:«»"—–]$/;
const nW = (L) => L.filter((t) => t.word).length;

/** Le mot commence-t-il une phrase ? (majuscule à garder dans les propositions) */
function startsSentence(L, k) {
  for (let j = k - 1; j >= 0; j--) { if (L[j].word) return false; if (/[.!?…]/.test(L[j].w)) return true; }
  return true;
}
const capIf = (c, w) => (c ? cap(w) : w);
/** Majuscule du mot dans le texte : les propositions la gardent (« Où », « Mais »…). */
const isCap = (L, t) => /^\p{Lu}/u.test(L[t.k].w);
const show = (w) => esc(w).replace(/'/g, '’');

/** Phrase avec un remplacement (HTML) ; « win » limite l'affichage à quelques mots autour du trou. */
function sentence(L, k, n, html, { win = 0 } = {}) {
  const repl = { [k]: html };
  for (let j = 1; j < n; j++) repl[k + j] = '';
  if (!win || nW(L) <= win * 2 + 4) return renderToks(L, { repl });
  // fenêtre de « win » mots de chaque côté
  const words = L.map((t, i) => (t.word ? i : -1)).filter((i) => i >= 0);
  const pos = words.indexOf(k), a = words[Math.max(0, pos - win)], b = words[Math.min(words.length - 1, pos + n - 1 + win)];
  const sub = L.slice(a, b + 1).map((t, i) => (i === 0 ? { ...t, sp: false } : t));
  const r2 = Object.fromEntries(Object.entries(repl).map(([i, h]) => [Number(i) - a, h]));
  return `${a > 0 ? '… ' : ''}${renderToks(sub, { repl: r2 })}${b < L.length - 2 ? ' …' : ''}`;
}

/** Mot du texte (avec sa majuscule), y compris « l'a » sur deux mots. */
const textForm = (L, t) => (t.n === 2 ? L[t.k].w + L[t.k + 1].w : L[t.k].w).replace(/’/g, "'");

// ───────────── Explications ─────────────
const testHtml = (L, t, word, ok) => `<i>${sentence(L, t.k, t.n, `<b class="${ok ? 'tst-ok' : 'tst-ko'}">${show(capIf(isCap(L, t), word))}</b>`, { win: 7 })}</i> ${ok ? '✓' : '✗'}`;
const accordNote = (role) => (role.startsWith('quel') ? `il s'accorde avec le nom qu'il accompagne` : '');

/** Pourquoi le mot proposé (faux) ne convient pas. */
function whyWrong(L, t, wrong) {
  return `« ${show(wrong)} » ne convient pas. ${whyWrong0(L, t, wrong)}`;
}
function whyWrong0(L, t, wrong) {
  const R = ROLES[t.role], right = R.w;
  const W = Object.values(ROLES).find((r) => r.w === wrong && r.fam.includes(right)) || null;
  if (t.role.startsWith('quel')) return `Il n'a pas le bon accord. ${cap(R.lab.replace(/^un /, 'C\'est un '))}.`;
  if (t.role === 'leurs' || t.role === 'leur-D') return t.role === 'leurs' ? 'Le nom qui suit est au pluriel : le déterminant possessif prend un s → « leurs ».' : 'Le nom qui suit est au singulier : « leur », sans s.';
  if (t.role === 'leur-P') return '« leur » est ici un pronom devant le verbe (je peux dire « lui ») : il ne prend jamais de s.';
  if (R.test) return `Je peux remplacer par « ${R.test} » : ${testHtml(L, t, R.test, true)}<br>C'est ${R.lab} → « ${show(right)} ».`;
  if (W?.test) return `Si je remplace par « ${W.test} », la phrase ne veut plus rien dire : ${testHtml(L, t, W.test, false)}<br>Ici, c'est ${R.lab} → « ${show(right)} ».`;
  return `Ici, c'est ${R.lab} → « ${show(right)} ».`;
}

/** Correction en 4 étapes (titres propres à chaque notion). */
function solution(G, L, t, { multi = null } = {}) {
  const R = ROLES[t.role], right = textForm(L, t);
  const fixed = sentence(L, t.k, t.n, `<b class="hom">${show(right)}</b>`);
  const others = R.fam.filter((w) => norm(w) !== norm(right));
  const s1 = `<b>${G.steps[0]}</b> Je lis toute la phrase : le son seul ne suffit pas. Je cherche le rôle du mot.`;
  let s2;
  if (R.test) s2 = `<b>${G.steps[1]}</b> Je remplace par « ${R.test} » : ${testHtml(L, t, R.test, true)} Ça marche : c'est ${R.lab}.`;
  else if (t.role === 'à') s2 = `<b>${G.steps[1]}</b> Je remplace par « avait » : ${testHtml(L, t, 'avait', false)} Ça ne marche pas : ce n'est pas le verbe avoir, c'est ${R.lab}.`;
  else if (t.role === 'où') s2 = `<b>${G.steps[1]}</b> Je remplace par « ou bien » : ${testHtml(L, t, 'ou bien', false)} Ce n'est pas un choix : c'est ${R.lab}.`;
  else if (t.role === 'voilà') s2 = `<b>${G.steps[1]}</b> Est-ce que je montre ou je présente quelque chose ? Oui : c'est ${R.lab}.`;
  else s2 = `<b>${G.steps[1]}</b> Je cherche le nom qui va avec le mot et son accord : c'est ${R.lab}.`;
  const s3 = `<b>${G.steps[2]}</b> ${others.map((w) => { const W = Object.values(ROLES).find((r) => r.w === w); return `« ${show(w)} »${W ? ` serait ${W.lab}` : ' n\'existe pas'}${W?.test ? ` (on pourrait dire « ${W.test} »)` : ''}`; }).join(' ; ')} : ${others.length > 1 ? 'ces mots ne conviennent' : 'ce mot ne convient'} pas ici.`;
  const s4 = `<b>${G.steps[3]}</b> <span class="sentence-inline">${multi || fixed}</span>`;
  return [s1, s2, s3, s4];
}

/** Petit tableau-mémo de la famille (comme le tableau du mémo 02). */
function famTable(roles) {
  const fam = [...new Set([].concat(roles).flatMap((r) => ROLES[r].fam))];
  const rows = fam.map((w) => { const W = Object.values(ROLES).find((r) => r.w === w); return W ? `<tr><td><b>${show(w)}</b></td><td>${W.test ? `→ « ${show(W.test)} »` : '—'}</td><td>${W.lab}</td></tr>` : ''; }).join('');
  return `<figure class="ctab-wrap"><figcaption>Je peux remplacer par…</figcaption><table class="ctab homtab"><tbody>${rows}</tbody></table></figure>`;
}

// ───────────── Fabrique ─────────────
export function makeHomGen(id, G) {
  const ROLESET = new Set(NOTION_ROLES[id]);
  const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
  const blank = (L, t, hint) => sentence(L, t.k, t.n, `<span class="trou" aria-label="mot à écrire"></span>${hint ? ` <span class="inf">(${hint})</span>` : ''}`);
  const famShown = (L, t) => ROLES[t.role].fam.map((w) => capIf(isCap(L, t), w));

  function viz(L, t) { return [{ t: 'phrase', html: sentence(L, t.k, t.n, `<b class="hom">${show(textForm(L, t))}</b>`), caption: 'Le mot juste est en gras.' }, { t: 'html', html: famTable(t.role) }]; }

  /** QCM ou saisie sur un trou. */
  function buildOne(x, t, level, kind, rng = Math.random) {
    const L = toks(x.s), right = textForm(L, t), fam = famShown(L, t);
    const R = ROLES[t.role];
    const ex = base(x, {
      level, kind: kind === 'choix' ? 'choice' : 'input', key: `${id}|${kind}|${x.s.id}|${t.k}`,
      instr: kind === 'choix' ? 'Choisis le mot qui convient.' : 'Écris le mot qui convient.',
      q: `<span class="phrase">${blank(L, t, kind === 'choix' ? '' : fam.map(show).join(' / '))}</span>`,
      qPlain: renderToks(L, { repl: { [t.k]: `…… (${fam.join(' / ')})`, ...(t.n === 2 ? { [t.k + 1]: '' } : {}) } }).replace(/<[^>]+>/g, ''),
      answer: right, accepted: [right], okWords: [], answerHtml: show(right), inputHint: 'le mot',
      traps: fam.filter((w) => norm(w) !== norm(right)).map((w) => ({ f: w, msg: whyWrong(L, t, w) })),
      solution: solution(G, L, t), viz: viz(L, t),
      hint: R.test ? `Essaie de remplacer le mot par « ${R.test} » : est-ce que la phrase garde son sens ?` : t.role.startsWith('quel') || t.role.startsWith('leur') ? 'Regarde le nom qui suit : masculin ou féminin ? singulier ou pluriel ?' : 'Quel est le rôle du mot dans la phrase ? Essaie les mots de remplacement de ta leçon.',
      fallback: `Il faut choisir parmi ${fam.map((w) => `« ${show(w)} »`).join(', ')}.`,
    });
    if (kind === 'choix') {
      const opts = shuffle(rng, fam);
      ex.choices = opts.map(show);
      ex.correct = [opts.findIndex((w) => norm(w) === norm(right))];
      ex.choiceMsgs = opts.map((w) => (norm(w) === norm(right) ? null : whyWrong(L, t, w)));
    }
    return ex;
  }

  /** « Par quel mot puis-je remplacer… ? » (rôles qui ont un test). */
  // Mots de remplacement qui garderaient une phrase correcte (le sens change, mais l'élève pourrait hésiter) : jamais proposés.
  const NEAR = { 'et': ['ou bien', 'pourtant'], 'ou': ['et puis', 'pourtant'], 'mais': ['et puis', 'ou bien'], 'la-D': ['le'], 'la-P': ['une'], 'leur-P': ['le'] };
  const TESTS = [...new Set(Object.values(ROLES).map((r) => r.test).filter(Boolean))];
  function buildTest(x, t, level, rng = Math.random) {
    const L = toks(x.s), R = ROLES[t.role], right = textForm(L, t);
    const sibl = R.fam.map((w) => Object.values(ROLES).find((r) => r.w === w)?.test).filter((w) => w && w !== R.test);
    const near = NEAR[t.role] || [];
    const pool = [...new Set([...sibl, ...shuffle(rng, TESTS)])].filter((w) => w !== R.test && !near.includes(w));
    const opts = shuffle(rng, [R.test, ...pool.slice(0, 3)]);
    return base(x, {
      level, kind: 'choice', key: `${id}|test|${x.s.id}|${t.k}`,
      instr: `Par quel mot peux-tu remplacer « ${show(right)} » sans changer le sens de la phrase ?`,
      q: `<span class="phrase">${sentence(L, t.k, t.n, `<span class="vb">${show(right)}</span>`)}</span>`,
      qPlain: `Remplacer « ${right} » : ${plain(L)}`,
      choices: opts.map((w) => show(w)), correct: [opts.indexOf(R.test)],
      choiceMsgs: opts.map((w) => (w === R.test ? null : `Avec « ${show(w)} », la phrase ne veut plus rien dire : ${testHtml(L, t, w, false)}`)),
      answer: R.test, answerHtml: `« ${show(R.test)} » : ${testHtml(L, t, R.test, true)}`,
      solution: solution(G, L, t), viz: viz(L, t),
      hint: `Essaie chaque mot à la place de « ${show(right)} », et relis toute la phrase.`,
    });
  }

  /** Clic : « Clique sur les mots que tu peux remplacer par « avait ». » */
  function buildPickTest(x, role, level) {
    const L = toks(x.s), { found } = scan(L, x.s.verbs);
    const R = ROLES[role];
    const correct = found.filter((t) => t.role === role && t.n === 1).map((t) => t.k);
    const sib = found.filter((t) => t.role !== role && R.fam.includes(ROLES[t.role].w) && t.n === 1);
    const what = Object.fromEntries(sib.map((t) => [t.k, ROLES[t.role].lab.replace(/<[^>]+>/g, '')]));
    return base(x, {
      level, kind: 'pick', key: `${id}|clic|${role}|${x.s.id}`,
      instr: `Clique sur ${correct.length > 1 ? `les ${correct.length} mots` : 'le mot'} que tu peux remplacer par « ${R.test} ».`,
      q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Remplacer par « ${R.test} » : ${plain(L)}`,
      pick: { mode: 'classe', label: `un mot que l'on peut remplacer par « ${R.test} »`, what, toks: L.map((tk) => ({ w: tk.w, sp: tk.sp, word: tk.word })), bold: [], correct, optional: [], verb: null, ecran: [] },
      answer: correct.join(','), answerHtml: correct.map((k) => `« ${show(L[k].w)} »`).join(', '),
      solution: [
        `<b>${G.steps[0]}</b> Je repère les mots qui se prononcent pareil : ${[...correct, ...sib.map((t) => t.k)].sort((a, b) => a - b).map((k) => `« ${show(L[k].w)} »`).join(', ')}.`,
        `<b>${G.steps[1]}</b> J'essaie « ${R.test} » à la place de chacun.`,
        `<b>${G.steps[2]}</b> ${correct.map((k) => `« ${show(L[k].w)} » → ${testHtml(L, { k, n: 1 }, R.test, true)}`).join('<br>')}${sib.length ? '<br>' + sib.map((t) => `« ${show(L[t.k].w)} » → ${testHtml(L, t, R.test, false)}`).join('<br>') : ''}`,
        `<b>${G.steps[3]}</b> Les mots que je peux remplacer par « ${R.test} » s'écrivent « ${R.w} » : c'est ${R.lab}.`,
      ],
      viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(correct.map((k) => [k, 'vbox'])) }), caption: `Je peux dire « ${R.test} » à la place des mots encadrés.` }, { t: 'html', html: famTable(role) }],
      hint: `Essaie de dire « ${R.test} » à la place de chaque petit mot qui sonne pareil.`,
      fallback: `Remplace chaque mot par « ${R.test} » : seuls ceux qui gardent le sens de la phrase sont à cliquer.`,
    });
  }

  /** Tableau : plusieurs trous (une phrase, ou un texte du cahier). xs = suite de phrases, ts = [[ti…]…]. */
  function buildTable(xs, ts, level, key) {
    let n = 0;
    const parts = xs.map((x, i) => {
      const L = toks(x.s), repl = {};
      for (const t of ts[i]) {
        const fam = famShown(L, t).map(show).join(' / ');
        repl[t.k] = `<span class="trou short" aria-label="trou ${n + 1}"></span><sup class="num">${NUM[n]}</sup> <span class="inf">(${fam})</span>`;
        if (t.n === 2) repl[t.k + 1] = '';
        n++;
      }
      return renderToks(L, { repl });
    });
    let m = 0;
    const rows = [], fixedParts = [], plainParts = [];
    xs.forEach((x, i) => {
      const L = toks(x.s), repl = {}, prepl = {};
      for (const t of ts[i]) {
        const right = textForm(L, t);
        rows.push({ label: `${NUM[m]} (${famShown(L, t).join(' / ')})`, answer: right, accepted: [right], traps: ROLES[t.role].fam.filter((w) => norm(w) !== norm(right)).map((w) => ({ f: w, msg: whyWrong(L, t, w) })), t, L });
        repl[t.k] = `<b class="hom">${show(right)}</b>`; prepl[t.k] = `${NUM[m]}……`;
        if (t.n === 2) { repl[t.k + 1] = ''; prepl[t.k + 1] = ''; }
        m++;
      }
      fixedParts.push(renderToks(L, { repl }));
      plainParts.push(renderToks(L, { repl: prepl }).replace(/<[^>]+>/g, ''));
    });
    const fixed = fixedParts.join(' ');
    const first = rows[0];
    const x0 = xs[0];
    return base(x0, {
      level, kind: 'table', showQ: true, key,
      instr: `Écris le mot qui convient dans chaque case (${rows.length} trous).`,
      q: `<span class="phrase">${parts.join(' ')}</span>`, qPlain: plainParts.join(' '),
      cap: 'Mes réponses', rows: rows.map(({ label, answer, accepted, traps }) => ({ label, answer, accepted, traps })),
      answer: rows.map((r) => r.answer).join(' / '), answerLine: rows.map((r, i) => `${NUM[i]} ${r.answer.replace(/'/g, '’')}`).join(', '),
      answerHtml: `<span class="phrase">${fixed}</span>`,
      solution: [
        `<b>${G.steps[0]}</b> Je lis tout le texte, puis je traite les trous un par un.`,
        `<b>${G.steps[1]}</b> ${rows.map((r, i) => { const R = ROLES[r.t.role]; return `${NUM[i]} ${R.test ? `je peux dire « ${R.test} »` : 'pas de remplacement possible'} → c'est ${R.lab}`; }).join('<br>')}`,
        `<b>${G.steps[2]}</b> Pour chaque trou, j'élimine les mots dont le rôle ne convient pas.`,
        `<b>${G.steps[3]}</b> <span class="sentence-inline">${fixed}</span>`,
      ],
      viz: [{ t: 'html', html: famTable(rows.map((r) => r.t.role)) }],
      hint: 'Pour chaque trou : quel est le rôle du mot ? Essaie le mot de remplacement de ta leçon.',
      fallback: null,
    });
  }

  /** Faute : un mot a été remplacé par son homophone ; l'élève le trouve. */
  const SWAP = { 'a': 'à', 'à': 'a', 'et': 'est', 'est': 'et', 'es': 'et', 'on': 'ont', 'ont': 'on', 'son': 'sont', 'sont': 'son', 'mais': 'mes', 'mes': 'mais', 'où': 'ou', 'là': 'la', 'la-D': 'là', 'la-P': 'là', 'voilà': 'voila', 'quel': 'quelle', 'quels': 'quel', 'quelle': 'quel', 'quelles': 'quels', 'leur-P': 'leurs', 'leur-D': 'leurs', 'leurs': 'leur' };
  function buildFaute(x, t, level) {
    const L = toks(x.s), right = textForm(L, t);
    const wrong = capIf(/^\p{Lu}/u.test(right), SWAP[t.role]);
    const shown = L.map((tk, i) => (i === t.k ? { ...tk, w: wrong } : tk));
    return base(x, {
      level, kind: 'pick', key: `${id}|faute|${x.s.id}|${t.k}`,
      instr: 'Un mot est mal écrit dans cette phrase : clique dessus.',
      q: `<span class="phrase">${renderToks(shown)}</span>`, qPlain: `Mot mal écrit : ${plain(shown)}`,
      pick: { mode: 'faute', toks: shown.map((tk) => ({ w: tk.w, sp: tk.sp, word: tk.word })), bold: [], correct: [t.k], optional: [], verb: null, ecran: [] },
      answer: String(t.k), answerHtml: `« ${show(wrong)} » → il faut écrire « ${show(right)} »`,
      solution: [
        `<b>${G.steps[0]}</b> Je relis chaque petit mot qui se prononce comme un autre : « ${show(wrong)} » est suspect.`,
        ...solution(G, L, t).slice(1, 3),
        `<b>${G.steps[3]}</b> Je corrige : <span class="sentence-inline">${sentence(L, t.k, t.n, `<b class="hom">${show(right)}</b>`)}</span>`,
      ],
      viz: viz(L, t),
      hint: 'Relis les petits mots qui se prononcent comme d\'autres (a / à, et / est, son / sont…) et teste-les.',
      fallback: 'Teste chaque petit mot avec un mot de remplacement.',
    });
  }

  // ───────────── Banque ─────────────
  let BANK = null;
  const L1 = new Set(G.easy);
  function bank() {
    if (BANK) return BANK;
    const B = { 1: {}, 2: {}, 3: {} };
    const push = (lvl, kind, fam, item) => { ((B[lvl][kind] ??= {})[fam] ??= []).push(item); };
    // cahier : regrouper les phrases d'un même exercice (texte à trous)
    const groups = new Map();
    for (const x of SENTENCES) {
      const L = toks(x.s), { found } = scan(L, x.s.verbs);
      const ts = found.filter((t) => ROLESET.has(t.role));
      if (!ts.length) continue;
      const short = nW(L) <= 14;
      for (const t of ts) {
        const fam = FAMILY[t.role];
        const easy = L1.has(t.role);
        push(easy && short ? 1 : 2, 'choix', fam, { x, t, kind: 'choix' });
        if (!easy || !short) push(3, 'choix', fam, { x, t, kind: 'choix' });
        push(easy ? 2 : 3, 'saisie', fam, { x, t, kind: 'saisie' });
        if (ROLES[t.role].test && t.n === 1 || t.role === "l'a") push(easy ? 1 : 2, 'test', fam, { x, t, kind: 'test' });
        // (pas en début de phrase : « A » majuscule s'écrit parfois sans accent)
        if (SWAP[t.role] && t.n === 1 && nW(L) >= 5 && !isCap(L, t)) push(3, 'faute', fam, { x, t, kind: 'faute' });
      }
      // clic « remplace par… » : au moins un mot à cliquer et un mot concurrent dans la phrase
      for (const role of new Set(ts.map((t) => t.role))) {
        const R = ROLES[role];
        if (!R.test || role === "l'a") continue;
        const sib = found.some((t) => t.role !== role && R.fam.includes(ROLES[t.role].w) && t.n === 1);
        if (sib) push(2, 'clic', FAMILY[role], { x, role, kind: 'clic' });
      }
      if (ts.length >= 2 && ts.length <= 5) push(ts.length === 2 && short ? 2 : 3, 'tableau', 'mix', { xs: [x], ts: [ts], kind: 'tableau', key: `${id}|tableau|${x.s.id}` });
    }
    // cahier d'orthographe : un exercice = un petit texte (toutes ses phrases, dans l'ordre)
    for (const x of SENTENCES) {
      if (x.t.kind !== 'manuel' || !x.t.id.startsWith('ortho-') || x.s.ex === undefined) continue;
      const L = toks(x.s), ts = scan(L, x.s.verbs).found.filter((t) => ROLESET.has(t.role));
      const g = `${x.t.id}|${x.s.ex}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push({ x, ts });
    }
    for (const [g, list] of groups) {
      const total = list.reduce((a, y) => a + y.ts.length, 0);
      if (list.length >= 2 && total >= 3 && total <= 8) push(3, 'tableau', 'mix', { xs: list.map((y) => y.x), ts: list.map((y) => y.ts), kind: 'tableau', key: `${id}|texte|${g}` });
    }
    BANK = B;
    return B;
  }

  function make(item, level, rng = Math.random) {
    if (item.kind === 'test') return buildTest(item.x, item.t, level, rng);
    if (item.kind === 'clic') return buildPickTest(item.x, item.role, level);
    if (item.kind === 'tableau') return buildTable(item.xs, item.ts, level, item.key);
    if (item.kind === 'faute') return buildFaute(item.x, item.t, level);
    return buildOne(item.x, item.t, level, item.kind, rng);
  }

  function random(level, rng = Math.random) {
    const B = bank()[level];
    const kinds = Object.entries(G.weights[level]).filter(([k]) => B[k] && Object.keys(B[k]).length);
    const total = kinds.reduce((a, [, w]) => a + w, 0);
    let r = rng() * total, kind = kinds[0][0];
    for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
    const fams = Object.keys(B[kind]);
    const fam = pick(rng, fams);
    return make(pick(rng, B[kind][fam]), level, rng);
  }

  function model() {
    const x = SENTENCES.find((y) => y.s.id === G.model[0]);
    const L = toks(x.s), t = scan(L, x.s.verbs).found.find((f) => f.role === G.model[1]);
    return buildOne(x, t, 1, 'choix', () => 0.42);
  }

  function all() {
    const out = [];
    for (const lvl of [1, 2, 3]) for (const fams of Object.values(bank()[lvl])) for (const items of Object.values(fams)) for (const it of items) out.push(make(it, lvl));
    return out;
  }

  return { bank, random, model, all, buildOne, buildTable, buildFaute };
}
