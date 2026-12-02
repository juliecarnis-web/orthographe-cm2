// 11 — Je maîtrise les pluriels particuliers (-al, -eau, -au, -eu, -ou, -ail, œil).
// Méthode (mémo) : 1. je repère le nom (ou l'adjectif) au pluriel et je retrouve son singulier → 2. je regarde la
// fin du singulier → 3. j'applique la règle (et je pense aux exceptions) → 4. je relis.
// Rigueur : seules les formes du lexique (content/pluriels.js) sont demandées ; ce sont des formes qui ne peuvent
// être que plurielles (chevaux, bijoux, jeux…). Les mots à majuscule ne sont pas demandés.
import { makeGapGen, show } from './wordgap.js';
import { BY_PL, PCATS } from '../content/pluriels.js';

export const id = '11';
export const CATS = { S: 'on ajoute -s', X: 'on ajoute -x', AUX: '-al ou -ail devient -aux', IRR: 'pluriel irrégulier' };
const GROUP = { AL: 'AUX', AIL: 'AUX', ALS: 'S', XS: 'S', OUS: 'S', AILS: 'S', X: 'X', OUX: 'X', IRR: 'IRR' };
const LEVEL = { AL: 1, X: 1, OUS: 1, ALS: 2, XS: 2, OUX: 2, AILS: 2, AIL: 3, IRR: 3 };
const RULE = {
  AL: (e) => `Les mots en <b>-al</b> font leur pluriel en <b>-aux</b> : ${e.sg} → ${e.pl}.`,
  ALS: (e) => `<b>${e.sg}</b> fait partie des exceptions en -al (bal, carnaval, chacal, festival, récital, régal) : il prend un <b>s</b> → ${e.pl}.`,
  X: (e) => `Les mots en <b>-eau, -au, -eu</b> prennent un <b>x</b> au pluriel : ${e.sg} → ${e.pl}.`,
  XS: (e) => `<b>${e.sg}</b> est une exception (landau, sarrau, pneu, bleu, émeu) : il prend un <b>s</b> → ${e.pl}.`,
  OUX: (e) => `<b>${e.sg}</b> fait partie des 7 mots en -ou qui prennent un <b>x</b> (bijou, caillou, chou, genou, hibou, joujou, pou) → ${e.pl}.`,
  OUS: (e) => `Les mots en <b>-ou</b> prennent un <b>s</b> au pluriel (sauf bijou, caillou, chou, genou, hibou, joujou, pou) : ${e.sg} → ${e.pl}.`,
  AIL: (e) => `<b>${e.sg}</b> fait partie des quelques mots en -ail qui font leur pluriel en <b>-aux</b> (travail, vitrail, corail, émail, bail, soupirail, vantail) → ${e.pl}.`,
  AILS: (e) => `Les mots en <b>-ail</b> prennent le plus souvent un <b>s</b> au pluriel : ${e.sg} → ${e.pl}.`,
  IRR: (e) => `<b>${e.sg}</b> a un pluriel irrégulier, il faut le connaître : ${e.sg} → ${e.pl}.`,
};

function make(k, w, e) {
  const low = w.toLowerCase();
  const all = [low, ...e.bad];
  let n = 0; while (all.every((f) => f[n] && f[n] === low[n])) n++;
  const opts = e.bad.map((b) => b.slice(n)).filter((o) => o && o !== low.slice(n));
  return { k, pre: w.slice(0, n), gap: low.slice(n), post: '', opts, cat: GROUP[e.cat], sub: e.cat, e, hint: e.sg, level: LEVEL[e.cat], fam: e.cat };
}

function targets(x, L) {
  const out = [];
  L.forEach((t, k) => {
    if (!t.word || /^\p{Lu}/u.test(t.w)) return;
    const e = BY_PL[t.w.toLowerCase()];
    if (e) out.push(make(k, t.w, e));
  });
  return out;
}

const word = (t) => t.pre + t.gap + t.post;
function explain(t) {
  const e = t.e, w = show(word(t));
  const end = e.sg.match(/(eau|al|ail|au|eu|ou|œil|ciel)$/)?.[1] || e.sg;
  const r = RULE[t.sub](e);
  return {
    short: `${e.sg} → ${w} (${PCATS[t.sub]})`,
    right: r,
    wrong: (o) => `« ${show(t.pre + o)} » ne convient pas. ${r}`,
    steps: [
      `<b>Je retrouve le singulier.</b> Le mot est au pluriel ; au singulier, on dit : <b>${e.sg}</b>.`,
      `<b>Je regarde la fin du singulier.</b> « ${e.sg} » se termine par <b>${end}</b>.`,
      `<b>J'applique la règle.</b> ${r}`,
      `<b>Je relis.</b> singulier : ${e.sg} → pluriel : <b>${w}</b>.`,
    ],
  };
}

const MEMO = `<figure class="ctab-wrap"><figcaption>Les pluriels particuliers</figcaption><table class="ctab homtab"><tbody>
<tr><td>-al → -aux</td><td>un cheval, des chevaux · sauf bal, carnaval, chacal, festival, récital, régal (+s)</td></tr>
<tr><td>-eau, -au, -eu → +x</td><td>un bateau, des bateaux · un jeu, des jeux · sauf landau, sarrau, pneu, bleu, émeu (+s)</td></tr>
<tr><td>-ou → +s</td><td>un trou, des trous · sauf bijou, caillou, chou, genou, hibou, joujou, pou (+x)</td></tr>
<tr><td>-ail → +s</td><td>un détail, des détails · sauf travail, vitrail, corail, émail, bail, soupirail, vantail (-aux)</td></tr>
<tr><td>irréguliers</td><td>un œil, des yeux · le ciel, les cieux</td></tr></tbody></table></figure>`;

const G = makeGapGen('11', {
  targets, explain, cats: CATS,
  steps: ['Je retrouve le singulier.', 'Je regarde la fin du singulier.', 'J\'applique la règle.', 'Je relis.'],
  instrChoice: () => 'Choisis le pluriel correct (le singulier est rappelé).',
  instrInput: () => 'Écris la fin du mot au pluriel (tu peux aussi écrire le mot entier).',
  instrClasser: (t) => `Pour écrire « ${word(t)} » (singulier : ${t.e.sg}), …`,
  instrTable: 'Complète les mots au pluriel',
  inputHint: 'la fin ou le mot',
  hint: (t) => `Au singulier : « ${t.e.sg} ». Comment se termine-t-il ?`,
  viz: () => [{ t: 'html', html: MEMO }],
  weights: { 1: { choix: 4, saisie: 2, classer: 2 }, 2: { choix: 3, saisie: 3, classer: 2, tableau: 1 }, 3: { choix: 2, saisie: 3, classer: 1, tableau: 2, faute: 2 } },
  model: ['ortho-11#1', 'chevaux'],
});
export const { bank, random, model, all } = G;
