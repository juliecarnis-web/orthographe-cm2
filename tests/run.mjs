// Tests : node tests/run.mjs  (ou npm test)
// 1. Le corpus est valide (chaque phrase annotée se lit, chaque verbe a un sujet et une forme du présent cohérente).
// 2. Le conjugueur est comparé à une table de formes écrite à la main (contrôle INDÉPENDANT).
// 3. Chaque phrase annotée produit des consignes valides avec une correction unique (tous les exercices possibles),
//    et chaque réponse est revérifiée de façon INDÉPENDANTE : remise dans le trou, elle doit redonner exactement
//    la phrase du fichier source (texte de l'auteur ou du cahier), relue ici sans passer par l'analyseur.
// 4. Génération massive aléatoire (3 niveaux × 3 000), séances, QCM, exercices bruts, support.
import assert from 'node:assert/strict';
import { loadCorpus } from '../tools/corpus.mjs';
import { createRng, norm } from '../public/js/lib.js';
import { present, presentAccepted, conjugate } from '../public/js/conj.js';
import * as brut from '../public/js/gen/brut.js';
import { GENS, makeExercise, makeModel, check, BRUT_IDS, setConjMode, setSupport, nWords, bandOf } from '../public/js/gen/index.js';
import { renderViz } from '../public/js/viz.js';
import { QCM, buildConcept, buildConceptSet } from '../public/js/content/qcm.js';
import { NOTIONS } from '../public/js/content/notions.js';
import { buildGroups, buildSession } from '../public/js/session.js';
import { TEXTS } from '../public/js/content/corpus.js';
import * as n01 from '../public/js/gen/n01.js';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parseSelection, typo, chapOf } from '../public/js/prof.js';
import { SENTENCES } from '../public/js/textes.js';

// Phrases SOURCES relues directement dans les fichiers JSON (sans l'analyseur du corpus).
const SRC = {};
for (const d of ['textes', 'manuel', 'cahier-edl']) {
  const dir = new URL(`../corpus/${d}/`, import.meta.url);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const raw = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    raw.phrases.forEach((p, k) => { SRC[`${raw.id}#${k + 1}`] = { text: strip(p.phrase), vers: p.vers?.type === 'sujet' ? strip(p.vers.phrase) : null }; });
  }
}
function strip(a) { return a.replace(/\{[^}]*\}/g, '').replace(/\/[A-Z]+\??/g, '').replace(/\][A-Z]+f?/g, '').replace(/\[/g, '').replace(/'/g, '’').replace(/(\p{L}’)\s+/gu, '$1').replace(/\s+/g, ' ').trim(); }
const flat = (s) => String(s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
/** Remet les réponses dans les trous du texte brut de l'énoncé (qPlain) et compare à la source. */
function refill(qPlain, answers) {
  let i = 0, t = qPlain;
  // trou numéroté (tableau) : « ①…… (a / à) » ou « ①…… » ; trou simple : « …… (a / à) » ou « …… (verbe, temps) »
  t = t.replace(/[①②③④⑤⑥⑦⑧]?……(?: \([^)]*\))?/g, () => answers[i++] ?? '¤');
  return { text: flat(t), used: i };
}

let failures = 0, total = 0;
const fail = (where, msg) => { failures++; if (failures < (process.env.FULL ? 1e9 : 25)) console.error(`✗ ${where} — ${msg}`); };
const ok = (cond, where, msg) => { total++; if (!cond) fail(where, msg); };

// ───── 1. Corpus ─────
{
  const { texts, errors } = loadCorpus();
  ok(errors.length === 0, 'corpus', errors.join(' | '));
  ok(texts.length >= 3, 'corpus', 'au moins 3 textes');
  const gen = JSON.stringify(TEXTS), fresh = JSON.stringify(texts);
  ok(gen === fresh, 'corpus', 'public/js/content/corpus.js n\'est pas à jour : lancer « npm run corpus »');
}

// ───── 2. Conjugueur (table indépendante : je, il, nous, ils) ─────
const REF = `garder garde garde gardons gardent|lever lève lève levons lèvent|appeler appelle appelle appelons appellent|acheter achète achète achetons achètent
espérer espère espère espérons espèrent|commencer commence commence commençons commencent|manger mange mange mangeons mangent|nettoyer nettoie nettoie nettoyons nettoient
finir finis finit finissons finissent|obéir obéis obéit obéissons obéissent|envahir envahis envahit envahissons envahissent|être suis est sommes sont|avoir ai a avons ont
aller vais va allons vont|faire fais fait faisons font|dire dis dit disons disent|prendre prends prend prenons prennent|venir viens vient venons viennent
appartenir appartiens appartient appartenons appartiennent|mettre mets met mettons mettent|partir pars part partons partent|sentir sens sent sentons sentent|ouvrir ouvre ouvre ouvrons ouvrent
voir vois voit voyons voient|vouloir veux veut voulons veulent|pouvoir peux peut pouvons peuvent|savoir sais sait savons savent|vivre vis vit vivons vivent
répondre réponds répond répondons répondent|perdre perds perd perdons perdent|descendre descends descend descendons descendent|entendre entends entend entendons entendent
conduire conduis conduit conduisons conduisent|battre bats bat battons battent|accourir accours accourt accourons accourent|sourire souris sourit sourions sourient
maintenir maintiens maintient maintenons maintiennent|tenir tiens tient tenons tiennent|emmener emmène emmène emmenons emmènent|proférer profère profère proférons profèrent
avancer avance avance avançons avancent|dégager dégage dégage dégageons dégagent|enfoncer enfonce enfonce enfonçons enfoncent|lancer lance lance lançons lancent|croupir croupis croupit croupissons croupissent`;
for (const line of REF.split(/\s*[|\n]\s*/)) {
  const [inf, je, il, nous, ils] = line.split(' ');
  for (const [p, f] of [['1s', je], ['3s', il], ['1p', nous], ['3p', ils]]) ok(present(inf, p) === f, `conj ${inf} ${p}`, `${present(inf, p)} ≠ ${f}`);
}
ok(presentAccepted('payer', '3s').includes('paie') && presentAccepted('payer', '3s').includes('paye'), 'conj payer', 'paie / paye');

// ───── 3. Tous les exercices possibles du corpus ─────
const keys = new Set();
const all = Object.values(GENS).flatMap((g) => g.all());
for (const [id, g] of Object.entries(GENS)) { const n = g.all().length; ok(n >= 60, `notion ${id}`, `seulement ${n} exercices possibles`); console.log(`  notion ${id} : ${n} exercices possibles`); }
for (const ex of all) {
  const where = `[${ex.notion} N${ex.level}] ${ex.key}`;
  total++;
  try {
    for (const f of ['instr', 'answerHtml', 'hint', 'sid']) if (!ex[f]) fail(where, `champ manquant ${f}`);
    if (!ex.q && !ex.stack) fail(where, 'énoncé vide');
    if (![1, 2, 3].includes(ex.level)) fail(where, 'niveau invalide');
    const txt = JSON.stringify(ex);
    if (/undefined|NaN|\[object Object\]/.test(txt)) fail(where, 'valeur invalide ' + txt.slice(0, 160));
    if (!ex.solution || ex.solution.length !== 4) fail(where, 'la correction doit avoir 4 étapes');
    for (const v of ex.viz || []) if (!renderViz(v)) fail(where, 'visuel vide');
    if (ex.kind === 'input') {
      if (!check(ex, ex.answer).ok) fail(where, `la bonne réponse « ${ex.answer} » est refusée`);
      if (!check(ex, `  ${ex.answer.toUpperCase()} `).ok) fail(where, 'majuscules / espaces refusés');
      const pre = [...ex.okWords].reverse().join(' ').replace(/' /g, "'");
      if (pre && !check(ex, `${pre}${pre.endsWith("'") ? '' : ' '}${ex.answer}`).ok) fail(where, `« ${pre} ${ex.answer} » (mots déjà écrits recopiés) refusé`);
      for (const a of ex.accepted) if (!check(ex, a).ok) fail(where, `variante « ${a} » refusée`);
      for (const t of ex.traps) {
        if (!t.msg) fail(where, `piège « ${t.f} » sans message`);
        if (check(ex, t.f).ok) fail(where, `le piège « ${t.f} » est accepté comme juste`);
      }
      if (new Set(ex.traps.map((t) => norm(t.f))).size !== ex.traps.length) fail(where, 'pièges en double');
      if (/<span class="trou/.test(ex.q) === (ex.key.split('|')[1] === 'trans')) fail(where, 'trou / verbe en gras incohérent');
    } else if (ex.kind === 'choice') {
      if (ex.correct.length !== 1) fail(where, 'il faut exactement une bonne réponse');
      if (ex.choices.length < (ex.stack ? 3 : 2)) fail(where, `seulement ${ex.choices.length} propositions`);
      const N = ex.stack || ex.raw ? (t) => String(t).trim() : norm; // pour les phrases, la ponctuation compte
      if (new Set(ex.choices.map(N)).size !== ex.choices.length) fail(where, 'propositions en double');
      const unesc = (t) => String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      const acc = (ex.accepted || [ex.answer]).flatMap((a) => [N(unesc(a)), N(unesc(a)).replace(/^-/, '')]);
      if (!acc.includes(N(unesc(ex.choices[ex.correct[0]])).replace(/^-/, ''))) fail(where, `la bonne proposition « ${ex.choices[ex.correct[0]]} » n'est pas la réponse « ${ex.answer} »`);
      ex.choices.forEach((c, i) => { if (i !== ex.correct[0] && acc.includes(N(unesc(c)).replace(/^-/, ''))) fail(where, `« ${c} » est aussi juste`); });
      if (!check(ex, ex.correct[0]).ok) fail(where, 'bonne proposition refusée');
    } else if (ex.kind === 'pick') {
      const P = ex.pick;
      if (!P.correct.length) fail(where, 'aucun mot à cliquer');
      if (P.correct.some((k) => !P.toks[k]?.word)) fail(where, 'un mot attendu n\'est pas cliquable');
      if (!check(ex, P.correct).ok) fail(where, 'la bonne sélection est refusée');
      const extra = P.toks.map((t, k) => k).filter((k) => P.toks[k].word && !P.correct.includes(k) && !(P.optional || []).includes(k));
      if (extra.length && check(ex, [...P.correct, extra[0]]).ok) fail(where, 'une sélection avec un mot en trop est acceptée');
      if (extra.length && P.mode !== 'verbe' && /temps de la phrase|verbe conjugué/.test(check(ex, [...P.correct, extra[0]]).msg || '') && P.mode !== 'classe') fail(where, 'message d\'erreur hors sujet');
      if (P.mode === 'classe' && extra.length && !check(ex, [...P.correct, extra[0]]).msg) fail(where, 'pas de message pour un mot en trop');
      if (P.optional?.length && !check(ex, [...P.correct, ...P.optional]).ok) fail(where, 'les mots facultatifs sont refusés');
      if (P.verb !== null && P.correct.includes(P.verb)) fail(where, 'le verbe est dans son propre sujet');
    } else if (ex.kind === 'table') {
      if (!ex.rows?.length) fail(where, 'tableau vide');
      if (!check(ex, ex.rows.map((r) => r.answer)).ok) fail(where, 'tableau juste refusé');
      if (check(ex, ex.rows.map((r, k) => (k ? r.answer : ''))).valid) fail(where, 'case vide acceptée');
      ex.rows.forEach((r, k) => {
        for (const t of r.traps || []) {
          if (!t.msg) fail(where, `case ${k + 1} : piège « ${t.f} » sans message`);
          const res = check(ex, ex.rows.map((x, j) => (j === k ? t.f : x.answer)));
          if (res.ok || res.cells[k] !== false) fail(where, `case ${k + 1} : le piège « ${t.f} » est accepté`);
        }
      });
    } else fail(where, `type inconnu ${ex.kind}`);
    // ── Revérification indépendante : la réponse redonne la phrase source ──
    const src = SRC[ex.sid];
    if (!src) fail(where, 'phrase source introuvable');
    else if (ex.key.includes('|deplacer|')) {
      if (flat(ex.answerLine) !== flat(src.text)) fail(where, 'la phrase rétablie ne redonne pas la phrase source');
    } else if (ex.kind === 'input' || ex.kind === 'choice' && !ex.key.includes('|test|') && !ex.key.includes('|classer|') && !ex.key.includes('|nom|') || ex.kind === 'table') {
      const answers = ex.fill ?? (ex.kind === 'table' ? ex.rows.map((r) => r.answer) : [ex.kind === 'choice' ? String(ex.choices[ex.correct[0]]).replace(/&#39;/g, "'").replace(/&amp;/g, '&') : ex.answer]);
      const isSub = ex.key.split('|')[1] === 'sub';
      const qp = isSub ? ex.qPlain.split(' → ').slice(1).join(' → ') : ex.qPlain;
      const { text, used } = refill(qp, answers);
      if (used !== answers.length) fail(where, `trous trouvés : ${used}, réponses : ${answers.length}`);
      const target = isSub ? src.vers : src.text;
      const head = flat(text).replace(/^(Remplacer|Sujet|Verbes|Mot|Nom)[^:]*: /, '');
      // phrase du cahier sur plusieurs phrases (tableau) : comparer à la suite des sources
      const want = ex.key.includes('|texte|') ? SENTENCES.filter((x) => x.t.kind === 'manuel' && `${x.t.id}|${x.s.ex}` === ex.key.split('|texte|')[1]).map((x) => SRC[x.s.id].text).join(' ') : target;
      if (isSub && !target) {
        // sujet remplacé par un pronom : le verbe doit être au nombre du pronom (contrôle par la terminaison)
        const pro = (ex.qPlain.split(' → ')[1] || '').match(/\b(il|elle|ils|elles)\b/i)?.[1].toLowerCase();
        if (!pro) fail(where, 'pronom du nouveau sujet introuvable');
        else if (/s$/.test(pro) !== /nt$/.test(ex.answer)) fail(where, `« ${pro} ${ex.answer} » : nombre incohérent`);
      } else if (head !== flat(want)) fail(where, `la réponse ne redonne pas la phrase source :\n      ${head}\n      ${flat(want)}`);
    } else if (ex.kind === 'pick' && ex.pick.mode === 'faute') {
      const shown = flat(ex.qPlain.replace(/^[^:]*: /, ''));
      const a = shown.split(' '), b = flat(src.text).split(' ');
      const diff = a.map((w, i) => (w !== b[i] ? i : -1)).filter((i) => i >= 0);
      if (a.length !== b.length || diff.length !== 1) fail(where, 'la phrase « avec une faute » doit différer de la source d\'un seul mot');
    }
    const lk = `${ex.level}|${ex.key}`;
    if (keys.has(lk) && ex.kind !== 'choice') fail(where, 'deux exercices identiques'); keys.add(lk);
  } catch (e) { fail(where, e.stack); }
}

// ───── 4. Génération massive aléatoire ─────
const N = 3000;
for (const id of Object.keys(GENS)) {
  ok(NOTIONS.find((n) => n.id === id)?.ready, `notion ${id}`, 'générateur sans contenu de leçon');
  for (const level of [1, 2, 3]) {
    const rng = createRng(100 * Number(id) + level), seen = new Set(), kinds = new Set();
    for (let i = 0; i < N; i++) {
      total++;
      try {
        const ex = makeExercise(id, level, rng);
        if (ex.level !== level || ex.notion !== id) fail(`${id} N${level}`, `niveau/notion ${ex.level}/${ex.notion}`);
        seen.add(ex.key); kinds.add(ex.kind + (ex.pick?.mode || ''));
      } catch (e) { fail(`${id} N${level}`, e.stack); break; }
    }
    ok(seen.size >= 20, `${id} N${level}`, `seulement ${seen.size} exercices différents`);
    console.log(`  notion ${id} · niveau ${level} : ${seen.size} exercices différents (${[...kinds].join(', ')})`);
  }
  const m = makeModel(id);
  ok(m && m.solution.length === 4 && check(m, m.kind === 'input' ? m.answer : m.kind === 'choice' ? m.correct[0] : m.pick.correct).ok, `modèle ${id}`, 'exemple guidé invalide');
}

// ───── 5. Réponses écrites (notions 00, 01, 02) ─────
{
  const x = SENTENCES.find((y) => y.s.id === 'ortho-01#1');
  const ex = n01.buildAccord(n01.analyse(x, x.s.verbs[0]), { mode: 'input' });
  ok(check(ex, 'embellit').ok, 'saisie 01', 'embellit');
  ok(/noyau/.test(check(ex, 'embellissent').msg || ''), 'saisie 01', 'piège du mot le plus proche signalé');
  ok(/infinitif/.test(check(ex, 'embellir').msg || ''), 'saisie 01', 'infinitif signalé');
  ok(!check(ex, '').valid, 'saisie 01', 'réponse vide');
  const y = SENTENCES.find((z) => z.s.id === 'ortho-00#1');
  const all00 = GENS['00'].all().filter((e) => e.sid === y.s.id && e.kind === 'input');
  const ea = all00.find((e) => e.answer === 'a'), eà = all00.find((e) => e.answer === 'à');
  ok(ea && check(ea, 'a').ok && !check(ea, 'à').ok && /avait/.test(check(ea, 'à').msg), 'saisie 00', 'a / à');
  ok(eà && check(eà, 'à').ok && !check(eà, 'a').ok && /avait/.test(check(eà, 'a').msg), 'saisie 00', 'à / a');
  const z = SENTENCES.find((w) => w.t.id === 'ortho-00' && /Tom l’a mangé/.test(w.s.text));
  const el = GENS['00'].all().find((e) => e.sid === z.s.id && e.kind === 'input' && e.answer === "l'a");
  ok(el && check(el, "l'a").ok && check(el, 'l’a').ok && !check(el, 'la').ok, 'saisie 00', "l'a (deux mots)");
}

// ───── 6. QCM de concepts ─────
for (const [id, qs] of Object.entries(QCM)) {
  qs.forEach((row, i) => {
    const [q, good, bad, why] = row;
    total++;
    if (!q || !good || !why || bad.length !== 3) fail(`qcm ${id}.${i}`, 'question incomplète');
    if (new Set([good, ...bad]).size !== 4) fail(`qcm ${id}.${i}`, 'réponses en double');
    const ex = buildConcept(id, i, createRng(i));
    if (!check(ex, ex.correct[0]).ok) fail(`qcm ${id}.${i}`, 'bonne réponse refusée');
  });
  ok(buildConceptSet({ ids: [id], count: 10 }).length === Math.min(10, qs.length), `qcm ${id}`, 'série');
}

// ───── 6 bis. Banque de QCM : 40 questions par chapitre, propositions distinctes, typographie, doublons ─────
{
  const { createHash } = await import('node:crypto');
  // Empreintes des questions d'origine de chaque chapitre (version en ligne avant l'ajout) : elles ne doivent pas changer.
  // Chapitre 00 : 10 questions d'origine (la question « Comment s'écrit le mot qui sert à montrer… » a été retirée à la demande de l'enseignante).
  const ORIG = { '00': 'caa3ff63b036ef45', '01': 'edfbcba094a22b7e', '02': '1befd84b215849f6', '03': 'c3d11c7659701893', '04': '2551993e96bea8a8', '05': '47e5eec2dcf6346d', '06': 'dd28656be9964b1a', '07': 'a2b1dcb1b640740d', '08': 'a81fc53598c316ef', '09': '94d0e109757b0903', '10': '8dae4d888d477918', '11': '28f71ad79bc93377' };
  const MIN = 40;
  const NO = (id) => (id === '00' ? 10 : 11); // nombre de questions d'origine
  // Normalisation : casse, espaces, ponctuation et apostrophes droites ou courbes comptées comme identiques.
  const norm = (t) => String(t).normalize('NFC').replace(/<[^>]+>/g, '').replace(/[’']/g, "'").toLowerCase().replace(/[\s  .,;:!?«»…()\-–—"]+/g, '');
  const strip = (t) => String(t).replace(/<[^>]+>/g, '');
  const seen = new Map();
  for (const id of Object.keys(ORIG)) {
    const qs = QCM[id] || [];
    ok(qs.length >= MIN, `qcm ${id}`, `au moins ${MIN} questions (${qs.length})`);
    const h = createHash('sha256').update(JSON.stringify(qs.slice(0, NO(id)))).digest('hex').slice(0, 16);
    ok(h === ORIG[id], `qcm ${id}`, 'les questions existantes doivent rester présentes et inchangées (même ordre, même texte)');
    qs.forEach(([q, good, bad, why], i) => {
      const w = `qcm ${id}-${i + 1}`;
      const opts = [good, ...bad];
      ok(opts.length === 4 && new Set(opts.map(norm)).size === 4 && opts.every((o) => norm(o)), w, `4 propositions distinctes : ${opts.join(' / ')}`);
      ok(strip(why).trim().length > 5, w, 'explication non vide');
      const key = norm(q) + '|' + norm(good);
      ok(!seen.has(key), w, `question en double avec ${seen.get(key)}`);
      seen.set(key, w);
      if (i < NO(id)) return;
      // Typographie française des nouvelles questions.
      for (const t of [q, good, ...bad, why]) {
        ok(!t.includes("'"), w, `apostrophe droite : ${t}`);
        ok(!/(^|[^  ])[?!;:]/.test(strip(t)), w, `espace insécable manquante avant ? ! : ; → ${t}`);
        ok(!/«(?! )/.test(t) && !/(?<! )»/.test(t), w, `espace insécable manquante dans les guillemets → ${t}`);
      }
      // Une proposition qui est une phrase (majuscule, au moins 3 mots) finit par . ! ? — sauf un extrait recopié de l'énoncé ou une étiquette « x : … ».
      for (const o of opts) if (/^\p{Lu}/u.test(o) && o.split(/\s+/).length >= 3 && !norm(q).includes(norm(o)) && !o.includes('\u00a0: ')) ok(/[.!?]$/.test(o), w, `phrase proposée sans point final : ${o}`);
      for (const m of q.matchAll(/« ([^»]*?___[^»]*?) »/g)) ok(/[.!?]$/.test(m[1]) && /^(\p{Lu}|_)/u.test(m[1]), w, `phrase à compléter : majuscule et point final → ${m[1]}`);
    });
  }
  // Questions trop proches dans toute la banque (énoncé et propositions), dès qu'une nouvelle question est en jeu.
  const tok = (t) => new Set(String(t).normalize('NFC').toLowerCase().replace(/<[^>]+>/g, '').replace(/[’']/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, ' ').split(/\s+/).filter((x) => x.length > 2));
  const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
  const all = Object.entries(QCM).flatMap(([id, qs]) => qs.map(([q, g, b], i) => ({ w: `${id}-${i + 1}`, fresh: i >= NO(id), st: tok(q), op: tok([g, ...b].join(' ')) })));
  let close = 0;
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    const x = all[a], y = all[b];
    if (!x.fresh && !y.fresh) continue;
    const s1 = jac(x.st, y.st), s2 = jac(x.op, y.op);
    const sc = (s1 + s2) / 2;
    total++;
    if (sc >= 0.7 || (s1 >= 0.85 && s2 >= 0.6)) { close++; fail(`qcm ${x.w} / ${y.w}`, `questions trop proches (énoncé ${s1.toFixed(2)}, propositions ${s2.toFixed(2)})`); }
  }
  console.log(`  QCM : ${Object.values(QCM).reduce((n, q) => n + q.length, 0)} questions, ${close} paire(s) trop proche(s).`);
}

// ───── 7. Séances ─────
{
  const ids = Object.keys(GENS);
  const s = buildSession({ ids, count: 20, level: 'mix', rng: createRng(5) });
  ok(s.length === 20 && new Set(s.map((e) => e.key)).size === 20, 'séance', 'série de 20 exercices tous différents');
  const g = buildGroups({ ids, count: 8, levels: [1, 2, 3], side: true, rng: createRng(6) });
  ok(g.length === 8 && g.every((x) => x.cards.length === 3 && x.cards.map((c) => c.level).join() === '1,2,3'), 'TNI', 'écrans multi-niveaux');
}

// ───── 8. Conjugueur (verbes du livret) et exercices bruts ─────
{
  // Table INDÉPENDANTE : il / nous au présent, à l'imparfait, au passé simple, au futur ; il au passé composé.
  const REF_LIVRET = `chanter chante chantons chantait chantions chanta chantâmes chantera chanterons a_chanté
être est sommes était étions fut fûmes sera serons a_été
avoir a avons avait avions eut eûmes aura aurons a_eu
faire fait faisons faisait faisions fit fîmes fera ferons a_fait
dire dit disons disait disions dit dîmes dira dirons a_dit
pouvoir peut pouvons pouvait pouvions put pûmes pourra pourrons a_pu
aller va allons allait allions alla allâmes ira irons est_allé
voir voit voyons voyait voyions vit vîmes verra verrons a_vu
vouloir veut voulons voulait voulions voulut voulûmes voudra voudrons a_voulu
venir vient venons venait venions vint vînmes viendra viendrons est_venu
devoir doit devons devait devions dut dûmes devra devrons a_dû
prendre prend prenons prenait prenions prit prîmes prendra prendrons a_pris
trouver trouve trouvons trouvait trouvions trouva trouvâmes trouvera trouverons a_trouvé
donner donne donnons donnait donnions donna donnâmes donnera donnerons a_donné
parler parle parlons parlait parlions parla parlâmes parlera parlerons a_parlé
mettre met mettons mettait mettions mit mîmes mettra mettrons a_mis
savoir sait savons savait savions sut sûmes saura saurons a_su
passer passe passons passait passions passa passâmes passera passerons a_passé
regarder regarde regardons regardait regardions regarda regardâmes regardera regarderons a_regardé
aimer aime aimons aimait aimions aima aimâmes aimera aimerons a_aimé
croire croit croyons croyait croyions crut crûmes croira croirons a_cru
demander demande demandons demandait demandions demanda demandâmes demandera demanderons a_demandé
rester reste restons restait restions resta restâmes restera resterons est_resté
répondre répond répondons répondait répondions répondit répondîmes répondra répondrons a_répondu
entendre entend entendons entendait entendions entendit entendîmes entendra entendrons a_entendu
penser pense pensons pensait pensions pensa pensâmes pensera penserons a_pensé
arriver arrive arrivons arrivait arrivions arriva arrivâmes arrivera arriverons est_arrivé
connaître connaît connaissons connaissait connaissions connut connûmes connaîtra connaîtrons a_connu
devenir devient devenons devenait devenions devint devînmes deviendra deviendrons est_devenu
sentir sent sentons sentait sentions sentit sentîmes sentira sentirons a_senti
sembler semble semblons semblait semblions sembla semblâmes semblera semblerons a_semblé
tenir tient tenons tenait tenions tint tînmes tiendra tiendrons a_tenu
comprendre comprend comprenons comprenait comprenions comprit comprîmes comprendra comprendrons a_compris
rendre rend rendons rendait rendions rendit rendîmes rendra rendrons a_rendu
attendre attend attendons attendait attendions attendit attendîmes attendra attendrons a_attendu
sortir sort sortons sortait sortions sortit sortîmes sortira sortirons est_sorti`;
  for (const line of REF_LIVRET.split('\n')) {
    const [inf, ...f] = line.trim().split(' ');
    const want = [['pr', '3s'], ['pr', '1p'], ['imp', '3s'], ['imp', '1p'], ['ps', '3s'], ['ps', '1p'], ['fut', '3s'], ['fut', '1p'], ['pc', '3s']];
    want.forEach(([t, p], k) => ok(conjugate(inf, t, p).form === f[k].replace('_', ' '), `livret ${inf} ${t} ${p}`, `${conjugate(inf, t, p).form} ≠ ${f[k]}`));
  }
  ok(conjugate('falloir', 'imp', '3s').form === 'fallait' && conjugate('falloir', 'pr', '1s').form === null, 'livret falloir', 'impersonnel');
  // Contrôle indépendant des formes au pluriel (ils) déduites de la forme « nous » de la table : imparfait, futur.
  for (const line of REF_LIVRET.split('\n')) {
    const f = line.trim().split(' '), inf = f[0];
    ok(conjugate(inf, 'imp', '3p').form === f[4].replace(/ions$/, 'aient'), `livret ${inf} imp 3p`, conjugate(inf, 'imp', '3p').form);
    ok(conjugate(inf, 'fut', '3p').form === f[8].replace(/ons$/, 'ont'), `livret ${inf} fut 3p`, conjugate(inf, 'fut', '3p').form);
  }
  let nb = 0;
  for (const id of BRUT_IDS) {
    const items = brut.all(id); nb += items.length;
    ok(items.length >= 150, `brut ${id}`, `seulement ${items.length} exercices`);
    ok(new Set(items.map((e) => e.key)).size === items.length, `brut ${id}`, 'clés en double');
    for (const ex of items) {
      const where = `[brut ${ex.key}]`;
      total++;
      if (!ex.solution || ex.solution.length !== 4) fail(where, '4 étapes');
      if (/undefined|NaN|null|\[object Object\]/.test(JSON.stringify({ ...ex, choiceMsgs: undefined, rows: ex.rows?.map((r) => ({ ...r })) }).replace(/"fallback":null/g, ''))) fail(where, 'valeur invalide');
      for (const v of ex.viz) if (!renderViz(v)) fail(where, 'visuel vide');
      const rows = ex.kind === 'table' ? ex.rows : [ex];
      for (const r of rows) {
        for (const a of r.accepted) if (!check({ ...r, kind: 'input' }, a).ok) fail(where, `« ${a} » refusé`);
        for (const t of r.traps) { if (!t.msg) fail(where, `piège sans message ${t.f}`); if (check({ ...r, kind: 'input' }, t.f).ok) fail(where, `piège « ${t.f} » accepté`); }
      }
      if (ex.kind === 'table') {
        ok(check(ex, ex.rows.map((r) => r.answer)).ok, where, 'tableau juste refusé');
        ok(!check(ex, ex.rows.map((r, k) => (k ? r.answer : ''))).valid, where, 'case vide acceptée');
        const wrong = ex.rows.map((r, k) => (k === 1 ? ex.rows[0].answer : r.answer));
        ok(ex.rows[0].answer === ex.rows[1].answer || check(ex, wrong).cells[1] === false, where, 'case fausse non signalée');
      } else {
        ok(check(ex, ex.kind === 'choice' ? ex.correct[0] : ex.answer).ok, where, 'bonne réponse refusée');
        if (ex.kind === 'choice') ok(new Set(ex.choices).size === ex.choices.length && ex.choices.length >= 2, where, 'propositions en double ou trop peu');
        // indépendant : la terminaison suit le nombre du sujet (pluriel → -nt pour ils / elles)
        const P = id === '01' ? brut.SUJETS[Number(ex.key.split('|')[2])][1] : null;
        ok(P !== '3p' || /nt$/.test(ex.answer), where, `pluriel sans -nt : ${ex.answer}`);
        ok(P !== '1p' || /ons$|mes$/.test(ex.answer), where, `nous : ${ex.answer}`);
        ok(P !== '2p' || /ez$|tes$/.test(ex.answer), where, `vous : ${ex.answer}`);
      }
    }
  }
  console.log(`  exercices bruts : ${nb} exercices possibles`);
  // Réglage : textes / brut / les deux
  const r = createRng(9);
  setConjMode('textes'); ok(Array.from({ length: 200 }, () => makeExercise('01', 2, r)).every((e) => !e.brut), 'réglage', 'textes seulement');
  setConjMode('brut'); ok(Array.from({ length: 200 }, () => makeExercise('01', 2, r)).every((e) => e.brut), 'réglage', 'brut seulement');
  setConjMode('mix'); const share = Array.from({ length: 3000 }, () => makeExercise('01', 1, r)).filter((e) => e.brut).length / 3000;
  ok(share > 0.28 && share < 0.39, 'réglage', `les deux : ${share}`);
  ok(Array.from({ length: 100 }, () => makeExercise('00', 1, r)).every((e) => !e.brut), 'réglage', 'pas de brut dans les notions qui n\'en ont pas');
  const g = buildGroups({ ids: ['01'], count: 30, levels: [1, 2, 3], side: true, rng: createRng(3) });
  ok(g.every((x) => new Set(x.cards.map((c) => !!c.brut)).size === 1), 'TNI', 'un même écran ne mélange pas brut et phrases');
}

// ───── 9. Support : longueur des phrases et extraits ─────
{
  const r = createRng(21);
  setConjMode('textes');
  for (const sp of ['courte', 'moyenne', 'longue']) {
    setSupport(sp); const want = { courte: 0, moyenne: 1, longue: 2 }[sp];
    let n = 0, inBand = 0;
    for (const id of Object.keys(GENS)) for (const l of [1, 2, 3]) for (let i = 0; i < 8; i++) {
      const ex = makeExercise(id, l, r); n++;
      if (!ex.sid || !nWords(ex.sid)) { inBand++; continue; }
      if (bandOf(nWords(ex.sid)) === want) inBand++;
      else ok(ex.offSupport, `support ${sp} ${ex.key}`, 'phrase hors longueur non signalée');
    }
    ok(inBand / n > (sp === 'longue' ? 0.6 : 0.9), `support ${sp}`, `seulement ${Math.round((inBand / n) * 100)} % dans la bonne longueur`);
  }
  setSupport('extrait'); let merged = 0;
  for (const id of Object.keys(GENS)) for (const l of [1, 2, 3]) for (let i = 0; i < 12; i++) {
    const ex = makeExercise(id, l, r); total++;
    const where = `[extrait ${ex.key}]`;
    if (ex.extract === 'merged') {
      merged++;
      const P = ex.pick;
      ok(check(ex, P.correct).ok, where, 'extrait juste refusé');
      ok(P.correct.length >= 1 && P.correct.length <= 12 && P.correct.every((k) => P.toks[k]?.word), where, 'cibles invalides');
      ok(new RegExp(`il y en a ${P.correct.length}\\)`).test(ex.instr), where, 'consigne : mauvais nombre');
      ok(!check(ex, P.correct.slice(1)).ok || P.correct.length === 1, where, 'oubli accepté');
    }
  }
  ok(merged > 5, 'extrait', `seulement ${merged} extraits « clique sur tous les… »`);
  setSupport('toutes'); setConjMode('mix');
  console.log(`  support : ${merged} extraits multi-phrases tirés`);
}

// ───── 10. Adjectifs (notion 04) : table de formes écrite à la main (contrôle indépendant) ─────
{
  const { adjForms } = await import('../public/js/content/lexique.js');
  const REF_ADJ = `rayé rayée rayés rayées|gris grise gris grises|heureux heureuse heureux heureuses|sportif sportive sportifs sportives|léger légère légers légères|ancien ancienne anciens anciennes
bon bonne bons bonnes|cruel cruelle cruels cruelles|beau belle beaux belles|vieux vieille vieux vieilles|nouveau nouvelle nouveaux nouvelles|blanc blanche blancs blanches|doux douce doux douces
long longue longs longues|gentil gentille gentils gentilles|frais fraîche frais fraîches|sec sèche secs sèches|gros grosse gros grosses|inquiet inquiète inquiets inquiètes|muet muette muets muettes
rouge rouge rouges rouges|médiéval médiévale médiévaux médiévales|neuf neuve neufs neuves|épais épaisse épais épaisses|roux rousse roux rousses|curieux curieuse curieux curieuses|dernier dernière derniers dernières`;
  for (const line of REF_ADJ.split(/\s*[|\n]\s*/)) {
    const [m, ...f] = line.split(' ');
    ok(adjForms(m).slice(0, 4).join(' ') === [m, ...f].join(' '), `adjectif ${m}`, `${adjForms(m).slice(0, 4).join(' ')} ≠ ${[m, ...f].join(' ')}`);
  }
}

// ───── Espace enseignant : données privées (prive/, absentes du dépôt public) et fichiers chiffrés (public/prof/)
{
  ok(/^prive\/$/m.test(readFileSync(new URL('../.gitignore', import.meta.url), 'utf8')), '.gitignore', 'le dossier prive/ doit être ignoré par git');
  ok(existsSync(new URL('../prive/manuel.pdf', import.meta.url)) || !existsSync(new URL('../prive', import.meta.url)), 'prive/manuel.pdf', 'manuel PDF absent');
  if (existsSync(new URL('../prive/exercices.mjs', import.meta.url))) {
    const { EXERCICES: EX, CHAPITRES: CH } = await import('../prive/exercices.mjs');
    const strip = (h) => h.replace(/<[^>]+>/g, '');
    // Nombre d'exercices attendus par chapitre (10 dans le manuel) : chapitres déjà saisis.
    const ATTENDU = { 0: 10, 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10, 7: 10, 8: 10, 9: 10, 10: 10, 11: 10 };
    const PRETS = [...new Set(EX.map((e) => chapOf(e.n)))];
    ok(new Set(EX.map((e) => e.n)).size === EX.length, 'exercices du manuel', 'numéros en double');
    ok(Object.keys(CH).length === 12 && Object.keys(CH).every((c, k) => c === String(k) && CH[c].titre && CH[c].consigne && CH[c].notion === String(k).padStart(2, '0')), 'chapitres du manuel', '12 chapitres (0 à 11) avec titre, consigne et notion');
    for (const c of PRETS) ok(EX.filter((e) => chapOf(e.n) === c).length === ATTENDU[c], `chapitre ${c}`, `${ATTENDU[c]} exercices attendus (${EX.filter((e) => chapOf(e.n) === c).length})`);
    for (const e of EX) {
      const w = `manuel ${e.n}`, c = chapOf(e.n);
      ok(/^(\d\d|1[01]\d)$/.test(e.n) && CH[c], w, 'numéro ou chapitre');
      ok(Number(e.n) >= 0 && Number(e.n) <= 119, w, 'numéro hors du manuel');
      ok(e.items.length > 0 && e.items.every((it) => strip(it.q).trim().length > 3 && strip(it.c).trim().length > 3), w, 'chaque question doit avoir sa correction');
      for (const f of [e.banner, e.img].filter(Boolean)) ok(existsSync(new URL(`../prive/img/${f}`, import.meta.url)), w, `image ${f} absente de prive/img/`);
      for (const it of e.items) {
        const trous = (it.q.match(/class="trou"/g) || []).length, choix = (it.q.match(/class="choix"/g) || []).length;
        const rep = (it.c.match(/<b>/g) || []).length;
        // Chaque trou ou chaque choix a sa réponse en gras dans la correction.
        if (['0', '3', '5', '6', '7', '8', '9', '10'].includes(c)) ok(trous > 0 && rep === trous, w, `trous (${trous}) et réponses (${rep}) : ${strip(it.q)}`);
        if (c === '2') ok(choix > 0 && rep === choix, w, `choix (${choix}) et réponses (${rep})`);
        if (c === '4') ok((it.q.match(/<b>/g) || []).length === (it.c.match(/<b>/g) || []).length && (it.q.match(/<b>/g) || []).length >= 2, w, 'adjectifs en gras : autant dans la correction que dans la phrase du manuel');
        if (c === '11') ok(/^<b>.+<\/b>/.test(it.q) && /^(Les|Des|Ces) /.test(strip(it.c)) && /<b>/.test(it.c), w, 'groupe sujet en gras et phrase au pluriel');
        if (c === '5' || c === '6' || c === '7' || c === '10') ok(/ <i>\(.+\)<\/i>$/.test(it.c), w, 'la correction explique le choix (classe du mot, auxiliaire…)');
        if (c === '1') ok(/class="su"/.test(it.c) && /class="ve"/.test(it.c) && /pnew/.test(it.q), w, 'sujet (bleu) et verbe (rouge) dans la correction');
        // La correction reprend la phrase du manuel : mêmes mots hors des trous (chapitres à trous).
        if (['0', '3', '5', '6', '7', '8', '9', '10'].includes(c)) {
          const sq = strip(it.q.replace(/<span class="trou"><\/span>/g, '\u0001')).split('\u0001');
          const sc = strip(it.c.replace(/ <i>\(.*\)<\/i>$/, ''));
          let pos = 0, fine = true;
          for (const part of sq) { const k = sc.indexOf(part, pos); if (k < 0) { fine = false; break; } pos = k + part.length; }
          ok(fine, w, `la correction doit reprendre la phrase du manuel : ${strip(it.q)}`);
        }
      }
    }
    const sel = parseSelection('00, 13 25 ; 20-21 ch1 x 205', EX);
    ok(JSON.stringify(sel.list) === JSON.stringify(['00', '13', '25', '20', '21', '10', '11', '12', '14', '15', '16', '17', '18', '19']) && sel.unknown.join() === 'x,205', 'sélection', `lecture de « 00, 13 25 ; 20-21 ch1 x 205 » : ${JSON.stringify(sel)}`);
    const s2 = parseSelection('00, 13, 25', EX);
    ok(s2.list.join() === '00,13,25' && !s2.unknown.length, 'sélection', 'lecture de « 00, 13, 25 »');
    const s3 = parseSelection('5', EX);
    ok(s3.list.join() === '05', 'sélection', '« 5 » = exercice 05');
    if (EX.some((e) => e.n === '105')) {
      const s4 = parseSelection('105, 98-101, ch11', EX);
      ok(s4.list.slice(0, 5).join() === '105,98,99,100,101' && s4.list.includes('110') && s4.list.length === 15, 'sélection', `numéros à 3 chiffres : ${JSON.stringify(s4)}`);
    } else {
      const s4 = parseSelection('105, ch10', EX);
      ok(s4.later.length === 2 && !s4.unknown.length, 'sélection', `chapitres pas encore saisis signalés : ${JSON.stringify(s4)}`);
    }
  }
  ok(typo('Viens-tu ? Oui ! Note : ceci ; « bien »') === 'Viens-tu ? Oui ! Note : ceci ; « bien »', 'typographie', 'espace insécable avant ? ! : ; et dans les guillemets');
  ok(typo('<span class="choix">(a / à)</span> ?') === '<span class="choix">(a / à)</span> ?', 'typographie', 'balises intactes');
  for (const f of ['exos.bin', 'manuel.bin', 'cle.json']) {
    const u = new URL(`../public/prof/${f}`, import.meta.url);
    if (!existsSync(u)) continue;
    const head = readFileSync(u).subarray(0, 6000).toString('latin1');
    ok(!/%PDF|Consigne|consigne|ORTHO|trou|choix|maîtresse|Recopie/.test(head), `public/prof/${f}`, 'fichier publié en clair : il doit être chiffré');
  }
  const idx = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  ok(idx.includes('href="#prof"'), 'index.html', 'lien « Espace enseignant » en bas de page');
}

console.log(`\n${failures ? '✗' : '✓'} ${total} contrôles, ${failures} échec(s). ${all.length} exercices possibles à partir de ${TEXTS.reduce((a, t) => a + t.phrases.length, 0)} phrases annotées.`);
process.exit(failures ? 1 : 0);
