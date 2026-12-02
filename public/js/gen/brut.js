import { PLUR_LIST } from '../content/pluriels.js';
// Exercices « bruts » (hors phrase) — notion 01 : un groupe sujet + un verbe + un temps → la forme accordée.
// Les groupes sujets sont construits pour le piège du « mot le plus proche » (le bouquet de fleurs…),
// les sujets coordonnés (Léa et Tom, ma sœur et moi…). Verbes : ceux du livret de conjugaison de la classe.
import { conjugate, group, participle, PERS, PRONOUN } from '../conj.js';
import { pick, q, esc, norm } from '../lib.js';
import { N03, NF05, NM05, NMEE05, NFTE05, adjForms } from '../content/lexique.js';
import { shuffle } from '../lib.js';


// [groupe sujet, personne, nom noyau, mot le plus proche (piège), féminin]
export const SUJETS = [
  ['Le bouquet de fleurs', '3s', 'bouquet', 'fleurs'], ['Le groupe d’élèves', '3s', 'groupe', 'élèves'], ['La meute de loups', '3s', 'meute', 'loups', 1],
  ['Le troupeau de moutons', '3s', 'troupeau', 'moutons'], ['La boîte de crayons', '3s', 'boîte', 'crayons', 1], ['Le chant des oiseaux', '3s', 'chant', 'oiseaux'],
  ['Le chien de mes voisins', '3s', 'chien', 'voisins'], ['La collection de timbres', '3s', 'collection', 'timbres', 1], ['Le panier de pommes', '3s', 'panier', 'pommes'],
  ['L’équipe de joueurs', '3s', 'équipe', 'joueurs', 1], ['Le bruit des vagues', '3s', 'bruit', 'vagues'], ['La voiture de mes parents', '3s', 'voiture', 'parents', 1],
  ['Le cri des mouettes', '3s', 'cri', 'mouettes'], ['Le jardin de mes grands-parents', '3s', 'jardin', 'grands-parents'],
  ['Les fleurs du jardin', '3p', 'fleurs', 'jardin', 1], ['Les élèves de la classe', '3p', 'élèves', 'classe'], ['Les branches de l’arbre', '3p', 'branches', 'arbre', 1],
  ['Les joueurs de l’équipe', '3p', 'joueurs', 'équipe'], ['Les rues de la ville', '3p', 'rues', 'ville', 1], ['Les habitants du village', '3p', 'habitants', 'village'],
  ['Les pages du livre', '3p', 'pages', 'livre', 1], ['Les feuilles du chêne', '3p', 'feuilles', 'chêne', 1], ['Les enfants du quartier', '3p', 'enfants', 'quartier'],
  ['Les fenêtres de la maison', '3p', 'fenêtres', 'maison', 1], ['Les amis de Léa', '3p', 'amis', 'Léa'], ['Les roues du vélo', '3p', 'roues', 'vélo', 1],
  ['Léa et Tom', '3p', null, null], ['Le chat et le chien', '3p', null, null], ['Ma sœur et moi', '1p', null, null], ['Toi et ton frère', '2p', null, null],
  ['Mon cousin et moi', '1p', null, null], ['Toi et tes amis', '2p', null, null],
];
// Verbes du livret (échelle Dubois-Buyse) + quelques verbes d'action courants.
export const POOLS = {
  1: ['chanter', 'jouer', 'arriver', 'passer', 'rester', 'regarder', 'parler', 'trouver', 'donner', 'demander', 'penser', 'aimer', 'avancer', 'tomber'],
  2: ['être', 'avoir', 'aller', 'faire', 'venir', 'prendre', 'voir', 'finir', 'grandir', 'choisir', 'réussir', 'partir', 'sortir', 'attendre', 'entendre', 'répondre'],
  3: ['être', 'avoir', 'aller', 'faire', 'dire', 'pouvoir', 'vouloir', 'devoir', 'venir', 'prendre', 'voir', 'mettre', 'savoir', 'croire', 'tenir', 'comprendre', 'finir', 'choisir', 'chanter', 'jouer', 'avancer', 'manger'],
};
const TENSES_BY_LEVEL = { 1: ['pr'], 2: ['pr', 'imp', 'fut'], 3: ['pr', 'imp', 'fut', 'ps'] };
const TNAME = { pr: 'présent', imp: 'imparfait', fut: 'futur', ps: 'passé simple' };
const TART = { pr: 'au présent', imp: "à l'imparfait", fut: 'au futur', ps: 'au passé simple' };
export const BRUT_TENSES = { '01': ['pr', 'imp', 'fut', 'ps'] };
/** Notions qui ont des exercices bruts. */
export const BRUT_IDS = ['01', '03', '04', '05', '07', '08', '11'];
const PRO = (P, fem) => (P === '3s' ? (fem ? 'elle' : 'il') : P === '3p' ? (fem ? 'elles' : 'ils') : PRONOUN[P]);

export function build(id, level, si, v, T) {
  const [S, P, noy, near, fem] = SUJETS[si];
  if (T === 'ps' && !['3s', '3p'].includes(P)) return null; // passé simple : 3e personne seulement (CM2)
  const c = conjugate(v, T, P);
  if (!c.form) return null;
  const pro = PRO(P, fem);
  const seen = new Set(c.accepted.map(norm)), traps = [];
  const add = (f, msg) => { if (f && !seen.has(norm(f))) { seen.add(norm(f)); traps.push({ f, msg }); } };
  const other = P === '3s' ? '3p' : '3s';
  add(conjugate(v, T, other).form, noy ? `${q(near)} est le mot le plus proche du verbe, mais le nom noyau est ${q(noy)} → ${q(pro)}.` : `Il y a plusieurs sujets : ensemble, ils valent ${q(pro)}.`);
  for (const Q of PERS.filter((p) => p !== P && p !== other)) add(conjugate(v, T, Q).form, `Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet ${q(S)} se remplace par ${q(pro)}.`);
  add(v, `Tu as écrit l'infinitif. Le verbe s'accorde avec son sujet ${q(pro)}.`);
  const ans = c.form;
  return {
    notion: id, brut: true, level, kind: 'input', key: `${id}|brut|${si}|${v}|${T}`,
    instr: `Accorde le verbe avec le groupe sujet (${TNAME[T]}).`,
    q: `<span class="phrase">${esc(S)} <span class="trou" aria-label="verbe à accorder"></span> <span class="inf">(${esc(v)} · ${TNAME[T]})</span></span>`,
    qPlain: `${S} …… (${v}, ${TNAME[T]})`,
    answer: ans, accepted: c.accepted, answerHtml: esc(ans), inputHint: 'le verbe accordé', traps,
    solution: [
      `<b>Je repère le verbe :</b> ${q(v)}, ${TART[T]}.`,
      `<b>Je trouve le sujet :</b> ${q(S)}.${noy ? ` Son nom noyau est ${q(noy)}, pas ${q(near)}.` : ' Il y a plusieurs sujets : ensemble, ils valent un pluriel.'}`,
      `<b>J'accorde avec le sujet :</b> ${q(S)} → ${q(pro)} → ${pro} ${esc(ans)}.`,
      `<b>Je vérifie :</b> ${esc(S)} <span class="vbox">${esc(ans)}</span>.`,
    ],
    viz: [{ t: 'tense', inf: v, tense: T, pers: P }],
    hint: noy ? 'Cherche le nom noyau du groupe sujet, puis remplace-le par un pronom.' : 'Plusieurs sujets ensemble : quel pronom les remplace ?',
    fallback: 'Remplace le groupe sujet par un pronom, puis choisis la terminaison.',
  };
}

/** Un exercice brut au hasard. */
export function random(id, level, rng = Math.random) {
  if (LISTS[id]) return randomList(id, level, rng);
  for (let t = 0; t < 30; t++) {
    const ex = build(id, level, Math.floor(rng() * SUJETS.length), pick(rng, POOLS[level]), pick(rng, TENSES_BY_LEVEL[level]));
    if (ex) return ex;
  }
  return build(id, level, 0, 'chanter', 'pr');
}
/** Tous les exercices bruts possibles (tests). */
export function all(id) {
  if (LISTS[id]) return allList(id);
  const out = [];
  for (const level of [1, 2, 3]) for (let si = 0; si < SUJETS.length; si++) for (const v of POOLS[level]) for (const T of TENSES_BY_LEVEL[level]) { const ex = build(id, level, si, v, T); if (ex) out.push({ ...ex, key: `${ex.key}|${level}` }); }
  return out;
}
export { group };

// ═════════════════ Exercices bruts des notions 03, 04, 05 (listes de mots, sans phrase) ═════════════════

const VOW = /^[aeiouyéèêâîôûh]/i;
const det = (g, w) => (VOW.test(w) ? (g === 'f' ? 'une' : 'un') : g === 'f' ? 'une' : 'un');
function item(id, level, key, { instr, before, pre, post = '', after = '', ans, gap, opts, why, steps, hint, choice }) {
  const qh = `<span class="phrase">${before ? esc(before) + ' ' : ''}${esc(pre)}<span class="trou short" aria-label="à compléter"></span>${esc(post)}${after ? ' ' + esc(after) : ''}</span>`;
  const traps = opts.filter((o) => norm(o) !== norm(gap)).flatMap((o) => [{ f: pre + o + post, msg: why(o) }, ...(o && (pre || post) ? [{ f: o, msg: why(o) }] : [])]).filter((t, i, a) => a.findIndex((u) => norm(u.f) === norm(t.f)) === i && norm(t.f) !== norm(ans));
  const ex = {
    notion: id, brut: true, level, kind: choice ? 'choice' : 'input', key,
    instr, q: qh, qPlain: `${before ? before + ' ' : ''}${pre}……${post}${after ? ' ' + after : ''}`,
    answer: ans, accepted: [...new Set([ans, ...(gap && (pre || post) ? [gap] : [])])], okWords: [], answerHtml: esc(ans), inputHint: 'le mot complet', traps,
    solution: steps, viz: [], hint, fallback: why(null),
  };
  if (choice) {
    const o = shuffle(Math.random, [...new Set([gap, ...opts])]);
    ex.choices = o.map((x) => esc(pre + x + post)); ex.correct = [o.indexOf(gap)]; ex.choiceMsgs = o.map((x) => (x === gap ? null : why(x)));
    ex.accepted = [ans];
  }
  return ex;
}

// ───── 03
const SND03 = /(ueil|euille|euil|ouille|ouil|aille|ail|eille|eil)$/;
const MASC03 = { aille: 'ail', eille: 'eil', euille: 'euil', ouille: 'ouil' }, FEM03 = { ail: 'aille', eil: 'eille', euil: 'euille', ouil: 'ouille', ueil: 'ueille' };
const EXC03 = new Set(['portefeuille', 'millefeuille', 'chèvrefeuille']);
const W03 = [...N03.m.map((w) => [w, 'm']), ...N03.f.filter((w) => !/s$/.test(w)).map((w) => [w, 'f'])];
function b03(level, i, choice) {
  const [w, g] = W03[i];
  const m = w.match(SND03); if (!m) return null;
  const snd = m[1], pre = w.slice(0, -snd.length);
  const opts = g === 'f' ? [MASC03[snd]] : EXC03.has(w) ? ['euil'] : [FEM03[snd], ...(snd === 'ueil' ? ['euil'] : [])];
  const lv = snd === 'ueil' || EXC03.has(w) ? 3 : ['euil', 'euille', 'ouil', 'ouille'].includes(snd) ? 2 : 1;
  if (lv > level) return null;
  const why = () => `« ${w} » est un nom ${g === 'm' ? 'masculin' : 'féminin'} (${det(g, w)} ${w}) : ${EXC03.has(w) ? 'les noms formés avec « feuille » gardent -euille' : snd === 'ueil' ? 'après c ou g, on écrit -ueil' : g === 'm' ? `masculin → -${snd}` : `féminin → -${snd}`}.`;
  return item('03', level, `03|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis la bonne écriture du mot.' : 'Complète le mot.', before: det(g, w), pre, ans: w, gap: snd, opts, why, choice,
    steps: [`<b>Je repère le mot et je cherche son genre.</b> ${det(g, w)} ${w} : ${g === 'm' ? 'masculin' : 'féminin'}.`, `<b>Je choisis la terminaison.</b> Masculin → -ail, -eil, -euil, -ouil ; féminin → -aille, -eille, -euille, -ouille.`, `<b>Je vérifie les cas particuliers.</b> ${EXC03.has(w) ? 'Les noms formés avec « feuille » gardent -euille.' : snd === 'ueil' ? 'Après c ou g : -ueil (accueil, orgueil).' : 'Pas de cas particulier.'}`, `<b>Je complète et je relis.</b> ${det(g, w)} <b>${w}</b>.`],
    hint: 'Le déterminant te dit si le nom est masculin ou féminin.',
  });
}
// ───── 05
const W05 = [...NF05.map((w) => [w, 'NF']), ...NM05.map((w) => [w, 'NM']), ...NMEE05.map((w) => [w, 'NMEE']), ...NFTE05.map((w) => [w, 'NFTE'])];
function cut05(w) {
  let m;
  if ((m = w.match(/(ée|é)$/))) return [w.slice(0, -m[1].length), m[1], m[1] === 'ée' ? ['é', 'er'] : ['ée', 'er']];
  if ((m = w.match(/([iu]|oi|ai)(e?)$/))) return [w.slice(0, -m[0].length), m[0], m[2] ? [m[1], m[1] + 's'] : [m[1] + 'e', m[1] + 's']];
  return null;
}
function b05(level, i, choice) {
  const [w, cat] = W05[i];
  const c = cut05(w); if (!c) return null;
  const lv = cat === 'NF' ? 1 : cat === 'NM' ? 2 : 3;
  if (lv > level) return null;
  const [pre, gap, opts] = c;
  const d = cat === 'NF' || cat === 'NFTE' ? (VOW.test(w) ? 'l’' : 'la') : VOW.test(w) ? 'l’' : 'le';
  const g = cat === 'NF' || cat === 'NFTE' ? 'une' : 'un';
  const why = () => (cat === 'NF' ? `« ${w} » est un nom féminin (${g} ${w}) : -e muet.` : cat === 'NM' ? `« ${w} » est un nom masculin (${g} ${w}) : pas de -e muet.` : cat === 'NMEE' ? `« ${w} » est un nom masculin en -ée : exception à connaître (${g} ${w}).` : `« ${w} » est un nom féminin en -té ou -tié : pas de -e (exception).`);
  return item('05', level, `05|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis la bonne écriture du nom.' : 'Complète le nom.', before: d === 'l’' ? '' : d, pre: d === 'l’' ? 'l’' + pre : pre, ans: (d === 'l’' ? 'l’' : '') + w, gap, opts, why, choice,
    steps: [`<b>Je complète le mot.</b> ${g} ${w}.`, `<b>J'identifie le mot.</b> ${cat === 'NF' || cat === 'NFTE' ? 'nom féminin' : 'nom masculin'}.`, `<b>J'explique.</b> ${why()}`, `<b>Je vérifie.</b> ${g} <b>${w}</b>.`],
    hint: 'Mets « un » ou « une » devant le nom.',
  });
}
// ───── 04 : couples nom + adjectif qui ont du sens
const PRE04 = new Set(['grand', 'petit', 'beau', 'vieux', 'nouveau', 'joli', 'gros', 'long', 'bon']);
const P04 = [
  ['chat', 'm', 'gris noir petit gros gentil curieux blanc roux vieux'], ['souris', 'f', 'gris petit blanc curieux peureux'], ['maison', 'f', 'grand petit beau vieux ancien blanc neuf'],
  ['voiture', 'f', 'neuf rapide vieux nouveau petit rouge'], ['robe', 'f', 'long léger blanc bleu joli nouveau'], ['manteau', 'm', 'chaud long neuf gris vieux beau'],
  ['fleur', 'f', 'parfumé coloré joli blanc beau'], ['arbre', 'm', 'grand vieux beau fleuri immense'], ['histoire', 'f', 'mystérieux long vrai triste merveilleux'],
  ['chemin', 'm', 'long étroit dangereux escarpé'], ['montagne', 'f', 'haut escarpé enneigé beau'], ['garçon', 'm', 'courageux sportif gentil curieux attentif joyeux'],
  ['fille', 'f', 'courageux sportif gentil curieux attentif joyeux'], ['chien', 'm', 'fidèle joyeux gros gentil blanc peureux'], ['pomme', 'f', 'rouge sucré mûr doux'],
  ['nuit', 'f', 'froid long étoilé calme noir'], ['lettre', 'f', 'long mystérieux secret'], ['feuille', 'f', 'sec vert léger'], ['rivière', 'f', 'profond calme long froid dangereux'],
  ['livre', 'm', 'ancien nouveau épais passionnant gros'], ['soupe', 'f', 'chaud épais délicieux'], ['idée', 'f', 'bon nouveau génial'], ['jardin', 'm', 'fleuri grand beau petit'],
];
const PAIRS04 = P04.flatMap(([n, g, adjs]) => adjs.split(' ').flatMap((a) => [[n, g, a, 's'], [n, g, a, 'p']]));
function b04(level, i, choice) {
  const [n, g, a, nb] = PAIRS04[i];
  const F = adjForms(a), pre = PRE04.has(a);
  const irr = !!F[4] || F[1] !== a + 'e' && F[1] !== a || !(F[2] === a + 's' || F[2] === a);
  const lv = irr ? 3 : nb === 'p' || pre ? 2 : 1;
  if (lv > level) return null;
  const idx = (g === 'f' ? 1 : 0) + (nb === 'p' ? 2 : 0);
  let ans = F[idx];
  if (pre && nb === 's' && g === 'm' && VOW.test(n) && F[4]) ans = F[4];
  const nn = nb === 'p' ? (/[sxz]$/.test(n) ? n : n + 's') : n, d = nb === 'p' ? 'des' : g === 'f' ? 'une' : 'un';
  const feat = `${g === 'f' ? 'féminin' : 'masculin'} ${nb === 'p' ? 'pluriel' : 'singulier'}`;
  const why = () => `« ${nn} » est ${feat} : l'adjectif s'accorde → « ${ans} ».`;
  const opts = [...new Set(F.slice(0, 4))].filter((f) => f !== ans);
  const ex = item('04', level, `04|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis l\'adjectif bien accordé.' : 'Écris l\'adjectif entre parenthèses en l\'accordant.', before: pre ? d : `${d} ${nn}`, pre: '', post: '', after: pre ? `${nn}` : '', ans, gap: ans, opts, why, choice,
    steps: [`<b>Je repère le nom que l'adjectif précise :</b> ${nn}.`, `<b>Je trouve le genre et le nombre :</b> ${d} ${nn} → ${feat}.`, `<b>J'accorde l'adjectif :</b> ${a} → <b>${ans}</b>.`, `<b>Je contrôle :</b> ${pre ? `${d} ${ans} ${nn}` : `${d} ${nn} ${ans}`}.`],
    hint: 'Le nom est-il masculin ou féminin ? singulier ou pluriel ?',
  });
  ex.q = `<span class="phrase">${esc(pre ? d : `${d} ${nn}`)} <span class="trou" aria-label="adjectif à accorder"></span> <span class="inf">(${esc(a)})</span>${pre ? ' ' + esc(nn) : ''}</span>`;
  ex.qPlain = `${pre ? d : `${d} ${nn}`} …… (${a})${pre ? ' ' + nn : ''}`;
  return ex;
}

// ───── 07 : flash de formes verbales (présent / infinitif / participe passé)
const V07B = ['acheter', 'lever', 'soulever', 'emmener', 'promener', 'peser', 'geler', 'protéger', 'espérer', 'répéter', 'préférer', 'compléter', 'sécher', 'inquiéter', 'appeler', 'jeter', 'feuilleter', 'ruisseler', 'voleter', 'étinceler', 'épeler'];
const FR07 = [['je', '1s'], ['tu', '2s'], ['il', '3s'], ['elle', '3s'], ['ils', '3p'], ['elles', '3p']];
const ITEMS07 = V07B.flatMap((v) => [...FR07.map(([p, P]) => [v, 'PR', p, P]), [v, 'INF', 'je vais', null], [v, 'PP', 'j’ai', null]]);
function b07(level, i, choice) {
  const [v, cat, pro, P] = ITEMS07[i];
  const ans = cat === 'PR' ? conjugate(v, 'pr', P).form : cat === 'INF' ? v : participle(v);
  const lv = cat === 'PR' ? (P === '3s' ? 1 : 2) : 3;
  if (lv > level) return null;
  const pr = conjugate(v, 'pr', '3s').form, pp = participle(v);
  const opts = [...new Set([v, pp, conjugate(v, 'pr', P || '3s').form, ans.replace('è', 'é'), ans.replace(/(ll|tt)/, (m) => m[0])])].filter((o) => o !== ans && !/(èt|èl)e/.test(o));
  const before = pro === 'je' && /^[aeiouyéèh]/.test(ans) ? '' : pro;
  const pre = pro === 'je' && /^[aeiouyéèh]/.test(ans) ? 'j’' : '';
  const why = () => (cat === 'PR' ? `Au présent, avec « ${pro} » : ${v} → ${pro === 'je' && pre ? 'j’' : pro + ' '}${ans} (devant un e muet : è ou consonne doublée).` : cat === 'INF' ? `Après « je vais », le verbe est à l'infinitif : ${v}.` : `Après « j'ai », c'est le participe passé : ${pp}.`);
  const ex = item('07', level, `07|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis la forme du verbe bien écrite.' : 'Écris le verbe à la bonne forme.', before, pre, ans: pre + ans, gap: ans, opts, why, choice,
    steps: [`<b>Je trouve le verbe :</b> ${v}.`, `<b>Je repère la personne et le temps :</b> ${cat === 'PR' ? `présent, ${pro}` : cat === 'INF' ? 'infinitif' : 'participe passé'}.`, `<b>Je choisis e, é ou è :</b> ${why()}`, `<b>J'écris :</b> ${before ? before + ' ' : pre}<b>${ans}</b> (il ${pr} · ${v} · il a ${pp}).`],
    hint: 'Présent → e muet (è ou ll / tt) ; infinitif → -er ; participe passé → -é.',
  });
  ex.q = ex.q.replace('</span>', ` <span class="inf">(${esc(v)})</span></span>`);
  ex.qPlain += ` (${v})`;
  return ex;
}
// ───── 08 : mots en n / m (liste relue)
const W08 = `tomber chambre compter emporter impossible ombre jambe lampe pompier trompette temps camp champ simple ensemble embrasser emmener emballer timbre nombre sombre tambour jambon rempli humble impatient importer imprimer
conte long ponton enlever menton monter danse enfant pente lancer encore ensuite banque tante gant dent vendredi printemps lundi jungle peinture ceinture mince pinceau prince tranche blanc branche planche oncle oncle content
bonbon bonbonne embonpoint néanmoins`.split(/\s+/).filter((w, i, a) => a.indexOf(w) === i);
function b08(level, i, choice) {
  const w = W08[i];
  const EXC = ['bonbon', 'bonbonne', 'embonpoint', 'néanmoins'];
  let pos = -1, cat = 'N';
  if (EXC.includes(w)) { pos = w.search(/n[bpm]/); cat = 'EXC'; }
  else for (let j = 1; j < w.length - 1; j++) { if (/[aeiouy]/.test(w[j - 1]) && w[j] === 'm' && /[bpm]/.test(w[j + 1])) { pos = j; cat = 'M'; break; } if (pos < 0 && /[aeiouy]/.test(w[j - 1]) && w[j] === 'n' && /[bcdfgjklqrstvz]/.test(w[j + 1])) pos = j; }
  if (pos < 0) return null;
  const lv = cat === 'EXC' ? 3 : w.length > 7 ? 2 : 1;
  if (lv > level) return null;
  const gap = w[pos], nx = w[pos + 1];
  const why = () => (cat === 'EXC' ? `« ${w} » est une exception : n devant ${nx}.` : cat === 'M' ? `Devant « ${nx} » (m, b, p), j'écris m : ${w}.` : `Devant « ${nx} », j'écris n : ${w}.`);
  return item('08', level, `08|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis la bonne écriture : n ou m ?' : 'Complète le mot avec n ou m.', before: '', pre: w.slice(0, pos), post: w.slice(pos + 1), ans: w, gap, opts: [gap === 'm' ? 'n' : 'm'], why, choice,
    steps: [`<b>J'entends le son nasal</b> dans « ${w} ».`, `<b>Je regarde la lettre qui suit :</b> « ${nx} ».`, `<b>Je choisis :</b> ${why()}`, `<b>Je relis :</b> <b>${w}</b>.`],
    hint: 'Regarde la lettre qui suit le trou : m, b ou p ?',
  });
}

// ───── 11
const W11 = PLUR_LIST;
const LV11 = { AL: 1, X: 1, OUS: 1, ALS: 2, XS: 2, OUX: 2, AILS: 2, AIL: 3, IRR: 3 };
const R11 = { AL: '-al → -aux', ALS: 'exception en -al : +s', X: '-eau, -au, -eu → +x', XS: 'exception : +s', OUX: 'un des 7 mots en -ou : +x', OUS: '-ou → +s', AIL: 'un des mots en -ail en -aux', AILS: '-ail → +s', IRR: 'pluriel irrégulier' };
function b11(level, i, choice) {
  const e = W11[i];
  if (LV11[e.cat] > level) return null;
  const all = [e.pl, ...e.bad];
  let n = 0; while (all.every((f) => f[n] && f[n] === e.pl[n])) n++;
  const pre = e.pl.slice(0, n), gap = e.pl.slice(n);
  const why = (o) => `${o ? `« ${pre + o} » ne convient pas. ` : ''}${e.sg} : ${R11[e.cat]} → ${e.pl}.`;
  return item('11', level, `11|brut|${i}|${choice ? 'c' : 's'}`, {
    instr: choice ? 'Choisis le pluriel correct.' : 'Écris ce mot au pluriel.', before: `${e.sg} →`, pre, post: '', ans: e.pl, gap, opts: e.bad.map((b) => b.slice(n)), why, choice,
    steps: [`<b>Je retrouve le singulier :</b> ${e.sg}.`, `<b>Je regarde la fin du mot.</b>`, `<b>J'applique la règle :</b> ${R11[e.cat]}.`, `<b>Je relis :</b> ${e.sg} → <b>${e.pl}</b>.`],
    hint: 'Regarde la fin du mot au singulier.',
  });
}

const LISTS = { '03': [W03, b03], '04': [PAIRS04, b04], '05': [W05, b05], '07': [ITEMS07, b07], '08': [W08, b08], '11': [W11, b11] };
function randomList(id, level, rng) {
  const [L, b] = LISTS[id];
  for (let t = 0; t < 200; t++) { const ex = b(level, Math.floor(rng() * L.length), rng() < (level === 1 ? 0.6 : 0.3)); if (ex) return ex; }
  return b(3, 0, false);
}
function allList(id) {
  const [L, b] = LISTS[id], out = [];
  for (const level of [1, 2, 3]) for (let i = 0; i < L.length; i++) for (const c of [true, false]) { const ex = b(level, i, c); if (ex) out.push({ ...ex, level, key: `${ex.key}|${level}` }); }
  return out;
}
