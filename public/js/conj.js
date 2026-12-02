// Conjugaison du PRÉSENT de l'indicatif (et de l'imparfait, utile pour les pièges).
// Personnes : '1s' je, '2s' tu, '3s' il/elle/on, '1p' nous, '2p' vous, '3p' ils/elles.
// Tout verbe du 3e groupe doit figurer dans la table ci-dessous : un verbe inconnu renvoie null,
// et le test du corpus le signale (on ne devine jamais une forme).

export const PERS = ['1s', '2s', '3s', '1p', '2p', '3p'];
export const PRONOUN = { '1s': 'je', '2s': 'tu', '3s': 'il', '1p': 'nous', '2p': 'vous', '3p': 'ils' };
export const PRONOUN_LONG = { '1s': 'je', '2s': 'tu', '3s': 'il, elle, on', '1p': 'nous', '2p': 'vous', '3p': 'ils, elles' };
const idx = (p) => PERS.indexOf(p);

// ── 3e groupe : formes complètes (je, tu, il, nous, vous, ils) ──
const T = {};
const add = (inf, forms) => { T[inf] = forms.split(' '); };
add('être', 'suis es est sommes êtes sont');
add('avoir', 'ai as a avons avez ont');
add('aller', 'vais vas va allons allez vont');
add('faire', 'fais fais fait faisons faites font');
add('dire', 'dis dis dit disons dites disent');
add('pouvoir', 'peux peux peut pouvons pouvez peuvent');
add('vouloir', 'veux veux veut voulons voulez veulent');
add('savoir', 'sais sais sait savons savez savent');
add('voir', 'vois vois voit voyons voyez voient');
add('revoir', 'revois revois revoit revoyons revoyez revoient');
add('prévoir', 'prévois prévois prévoit prévoyons prévoyez prévoient');
add('devoir', 'dois dois doit devons devez doivent');
add('boire', 'bois bois boit buvons buvez boivent');
add('croire', 'crois crois croit croyons croyez croient');
add('mourir', 'meurs meurs meurt mourons mourez meurent');
add('rire', 'ris ris rit rions riez rient');
add('sourire', 'souris souris sourit sourions souriez sourient');
add('fuir', 'fuis fuis fuit fuyons fuyez fuient');
add('enfuir', 'enfuis enfuis enfuit enfuyons enfuyez enfuient');
add('asseoir', 'assieds assieds assied asseyons asseyez asseyent');
add('valoir', 'vaux vaux vaut valons valez valent');
add('taire', 'tais tais tait taisons taisez taisent');
add('plaire', 'plais plais plaît plaisons plaisez plaisent');
add('vaincre', 'vaincs vaincs vainc vainquons vainquez vainquent');
add('convaincre', 'convaincs convaincs convainc convainquons convainquez convainquent');
add('résoudre', 'résous résous résout résolvons résolvez résolvent');
add('acquérir', 'acquiers acquiers acquiert acquérons acquérez acquièrent');
add('conquérir', 'conquiers conquiers conquiert conquérons conquérez conquièrent');
add('bouillir', 'bous bous bout bouillons bouillez bouillent');
add('vêtir', 'vêts vêts vêt vêtons vêtez vêtent');
add('haïr', 'hais hais hait haïssons haïssez haïssent');
add('maudire', 'maudis maudis maudit maudissons maudissez maudissent');
add('interdire', 'interdis interdis interdit interdisons interdisez interdisent');
add('prédire', 'prédis prédis prédit prédisons prédisez prédisent');
add('contredire', 'contredis contredis contredit contredisons contredisez contredisent');
add('falloir', '- - faut - - -');
add('pleuvoir', '- - pleut - - -');

// Familles : préfixe + modèle
const fam = (model, prefixes, make) => { for (const p of prefixes) T[p + model] = make(p); };
const six = (a) => a.split(' ');
fam('venir', ['', 'de', 're', 'par', 'sou', 'sur', 'pré', 'con', 'inter', 'pro', 'ad'], (p) => six(`${p}viens ${p}viens ${p}vient ${p}venons ${p}venez ${p}viennent`));
fam('tenir', ['', 're', 'ob', 'appar', 'main', 'con', 'sou', 'entre', 'dé', 'abs'], (p) => six(`${p}tiens ${p}tiens ${p}tient ${p}tenons ${p}tenez ${p}tiennent`));
fam('prendre', ['', 'ap', 'com', 're', 'sur', 'entre', 'dé', 'é'], (p) => six(`${p}prends ${p}prends ${p}prend ${p}prenons ${p}prenez ${p}prennent`));
fam('mettre', ['', 'per', 'pro', 're', 'ad', 'sou', 'com', 'trans'], (p) => six(`${p}mets ${p}mets ${p}met ${p}mettons ${p}mettez ${p}mettent`));
fam('battre', ['', 'com', 'a', 'dé'], (p) => six(`${p}bats ${p}bats ${p}bat ${p}battons ${p}battez ${p}battent`));
fam('lire', ['', 're', 'é'], (p) => six(`${p}lis ${p}lis ${p}lit ${p}lisons ${p}lisez ${p}lisent`));
fam('écrire', [''], (p) => six(`${p}écris ${p}écris ${p}écrit ${p}écrivons ${p}écrivez ${p}écrivent`));
for (const v of ['décrire', 'inscrire', 'prescrire', 'transcrire']) { const r = v.slice(0, -2); T[v] = six(`${r}s ${r}s ${r}t ${r}vons ${r}vez ${r}vent`); }
fam('vivre', ['', 're', 'sur'], (p) => six(`${p}vis ${p}vis ${p}vit ${p}vivons ${p}vivez ${p}vivent`));
fam('suivre', ['', 'pour'], (p) => six(`${p}suis ${p}suis ${p}suit ${p}suivons ${p}suivez ${p}suivent`));
fam('naître', ['', 're'], (p) => six(`${p}nais ${p}nais ${p}naît ${p}naissons ${p}naissez ${p}naissent`));
for (const v of ['connaître', 'reconnaître', 'paraître', 'apparaître', 'disparaître', 'reparaître']) { const r = v.slice(0, -5); T[v] = six(`${r}ais ${r}ais ${r}aît ${r}aissons ${r}aissez ${r}aissent`); }
for (const v of ['conduire', 'construire', 'détruire', 'produire', 'traduire', 'réduire', 'introduire', 'instruire', 'cuire', 'luire', 'nuire', 'séduire', 'reconduire', 'reconstruire']) { const r = v.slice(0, -2); T[v] = six(`${r}s ${r}s ${r}t ${r}sons ${r}sez ${r}sent`); }
for (const v of ['rendre', 'attendre', 'entendre', 'descendre', 'répondre', 'perdre', 'vendre', 'mordre', 'tendre', 'fondre', 'pondre', 'tondre', 'défendre', 'étendre', 'prétendre', 'correspondre', 'confondre', 'répandre', 'suspendre', 'dépendre', 'tordre', 'redescendre', 'détendre', 'pendre', 'fendre', 'vendre', 'revendre', 'entendre', 'sous-entendre']) { const r = v.slice(0, -2); T[v] = six(`${r}s ${r}s ${r} ${r}ons ${r}ez ${r}ent`); }
for (const v of ['craindre', 'plaindre', 'contraindre']) { const r = v.slice(0, -5); T[v] = six(`${r}ins ${r}ins ${r}int ${r}ignons ${r}ignez ${r}ignent`); }
for (const v of ['peindre', 'éteindre', 'atteindre', 'teindre', 'feindre', 'étreindre', 'joindre', 'rejoindre', 'repeindre']) { const r = v.slice(0, -4); T[v] = six(`${r}ns ${r}ns ${r}nt ${r}gnons ${r}gnez ${r}gnent`); }
for (const v of ['recevoir', 'apercevoir', 'décevoir', 'percevoir', 'concevoir']) { const r = v.slice(0, -6); T[v] = six(`${r}çois ${r}çois ${r}çoit ${r}cevons ${r}cevez ${r}çoivent`); }
// partir, sortir, dormir… : radical court au singulier
for (const [v, short] of [['partir', 'par'], ['repartir', 'repar'], ['sortir', 'sor'], ['ressortir', 'ressor'], ['dormir', 'dor'], ['endormir', 'endor'], ['rendormir', 'rendor'], ['sentir', 'sen'], ['ressentir', 'ressen'], ['consentir', 'consen'], ['pressentir', 'pressen'], ['mentir', 'men'], ['démentir', 'démen'], ['servir', 'ser'], ['desservir', 'desser']]) {
  const long = v.slice(0, -2);
  T[v] = [`${short}s`, `${short}s`, `${short}t`, `${long}ons`, `${long}ez`, `${long}ent`];
}
// ouvrir, offrir, cueillir… : terminaisons du 1er groupe
for (const v of ['ouvrir', 'rouvrir', 'entrouvrir', 'couvrir', 'découvrir', 'recouvrir', 'offrir', 'souffrir', 'cueillir', 'accueillir', 'recueillir', 'assaillir', 'tressaillir']) { const r = v.slice(0, -2); T[v] = six(`${r}e ${r}es ${r}e ${r}ons ${r}ez ${r}ent`); }
for (const v of ['courir', 'accourir', 'parcourir', 'secourir', 'recourir', 'concourir']) { const r = v.slice(0, -2); T[v] = six(`${r}s ${r}s ${r}t ${r}ons ${r}ez ${r}ent`); }
T['falloir'] = T['falloir'].map((f) => (f === '-' ? null : f));
T['pleuvoir'] = T['pleuvoir'].map((f) => (f === '-' ? null : f));

// ── 1er groupe : verbes en -eler / -eter qui prennent un accent grave (les autres doublent la consonne) ──
const E_GRAVE = new Set(['acheter', 'racheter', 'geler', 'congeler', 'dégeler', 'modeler', 'peler', 'harceler', 'celer', 'ciseler', 'démanteler', 'écarteler', 'marteler', 'fureter', 'haleter', 'crocheter']);

/** Infinitif sans pronom réfléchi : « s'allonger » → « allonger », « se lever » → « lever ». */
export const bare = (inf) => inf.replace(/^(s'|s’|se )/, '');
export const isPronominal = (inf) => /^(s'|s’|se )/.test(inf);

/** Groupe du verbe : 1, 2 ou 3. */
export function group(inf) {
  const v = bare(inf);
  if (v === 'aller') return 3;
  if (v.endsWith('er')) return 1;
  if (T[v]) return 3;
  if (v.endsWith('ir')) return 2;
  return 3;
}
export const groupLabel = (inf) => ['', '1er groupe', '2e groupe', '3e groupe'][group(inf)];

function first(inf) {
  const R = inf.slice(0, -2);
  const endings = ['e', 'es', 'e', 'ons', 'ez', 'ent'];
  return endings.map((e, i) => {
    let r = R;
    const mute = e === 'e' || e === 'es' || e === 'ent'; // terminaison muette
    if (i === 3 && r.endsWith('c')) r = r.slice(0, -1) + 'ç';
    if (i === 3 && r.endsWith('g')) r += 'e';
    if (mute) {
      if (/[oua]y$/.test(r)) r = r.slice(0, -1) + 'i';
      else if (/(el|et)$/.test(r) && !E_GRAVE.has(inf)) r += r.slice(-1);
      else if (/(^|[^aeiouyéèêëîïôûù])e([bcdfghjklmnpqrstvwxz]|vr|br)$/.test(r)) r = r.replace(/e([bcdfghjklmnpqrstvwxz]|vr|br)$/, 'è$1');
      else if (/é([bcdfghjklmnpqrstvwxz]+)$/.test(r)) r = r.replace(/é([bcdfghjklmnpqrstvwxz]+)$/, 'è$1');
    }
    return r + e;
  });
}
function second(inf) {
  const R = inf.slice(0, -2);
  return ['is', 'is', 'it', 'issons', 'issez', 'issent'].map((e) => R + e);
}

/** Les six formes du présent (tableau), ou null si le verbe est inconnu. */
export function presentForms(inf) {
  const v = bare(inf);
  if (T[v]) return T[v];
  const g = group(v);
  if (g === 1) return first(v);
  if (g === 2) return second(v);
  return null;
}
/** Forme du présent pour une personne. Les verbes en -ayer acceptent deux formes (paie / paye) : la 1re est affichée. */
export function present(inf, pers) {
  const f = presentForms(inf);
  return f ? f[idx(pers)] : null;
}
/** Formes acceptées (variantes orthographiques admises). */
export function presentAccepted(inf, pers) {
  const v = bare(inf), main = present(inf, pers);
  if (!main) return [];
  const out = [main];
  if (group(v) === 1 && /ayer$/.test(v) && ['1s', '2s', '3s', '3p'].includes(pers)) out.push(v.slice(0, -2) + ['e', 'es', 'e', '', '', 'ent'][idx(pers)]);
  return [...new Set(out)];
}

/** Imparfait (pour les pièges « -ait / -aient ») : radical de « nous » au présent. */
export function imparfait(inf, pers) {
  const v = bare(inf);
  let r;
  if (v === 'être') r = 'ét';
  else { const nous = present(v, '1p'); if (!nous) return null; r = nous.replace(/ons$/, ''); }
  const e = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][idx(pers)];
  if (/[cç]$/.test(r) && /^a/.test(e)) r = r.replace(/c$/, 'ç');
  if (/ge$/.test(r) && /^i/.test(e)) r = r.slice(0, -1);
  if (/ç$/.test(r) && /^i/.test(e)) r = r.slice(0, -1) + 'c';
  return r + e;
}
/** Participe passé des verbes du 1er groupe (piège -é / -er). */
export const participle1 = (inf) => (group(inf) === 1 ? bare(inf).slice(0, -2) + 'é' : null);

/** Découpe radical / terminaison pour l'affichage (radical en bleu, terminaison en rouge). */
export function split(form, inf, pers) {
  const g = group(inf), v = bare(inf);
  const ends = g === 1 ? ['e', 'es', 'e', 'ons', 'ez', 'ent']
    : g === 2 ? ['is', 'is', 'it', 'issons', 'issez', 'issent']
      : null;
  if (ends) {
    const e = ends[idx(pers)];
    if (form.endsWith(e)) return [form.slice(0, -e.length), e];
  }
  if (['être', 'avoir', 'aller', 'faire'].includes(v) && !['1p', '2p'].includes(pers)) return ['', form];
  const m = form.match(/^(.+?)(ent|ons|ez|es|s|t|x|e|d)$/);
  return m ? [m[1], m[2]] : ['', form];
}

// ═════════════════════════ Autres temps ═════════════════════════
// Codes : pr présent · imp imparfait · ps passé simple · fut futur · pc passé composé · pqp plus-que-parfait · imper impératif
export const TENSES = { pr: 'présent', imp: 'imparfait', ps: 'passé simple', fut: 'futur', pc: 'passé composé', pqp: 'plus-que-parfait', imper: 'impératif' };
export const TENSE_ART = { pr: 'au présent', imp: "à l'imparfait", ps: 'au passé simple', fut: 'au futur', pc: 'au passé composé', pqp: 'au plus-que-parfait', imper: "à l'impératif" };

// ── Participe passé (3e groupe : table ; -dre → -du) ──
const PP = {
  être: 'été', avoir: 'eu', maudire: 'maudit', interdire: 'interdit', prédire: 'prédit', contredire: 'contredit', aller: 'allé', faire: 'fait', dire: 'dit', pouvoir: 'pu', vouloir: 'voulu', savoir: 'su', voir: 'vu', revoir: 'revu', prévoir: 'prévu',
  devoir: 'dû', boire: 'bu', croire: 'cru', mourir: 'mort', rire: 'ri', sourire: 'souri', fuir: 'fui', enfuir: 'enfui', asseoir: 'assis', valoir: 'valu', taire: 'tu',
  plaire: 'plu', vaincre: 'vaincu', convaincre: 'convaincu', résoudre: 'résolu', acquérir: 'acquis', conquérir: 'conquis', bouillir: 'bouilli', vêtir: 'vêtu', haïr: 'haï',
  falloir: 'fallu', pleuvoir: 'plu', vivre: 'vécu', revivre: 'revécu', survivre: 'survécu', suivre: 'suivi', poursuivre: 'poursuivi', naître: 'né', renaître: 'rené', lire: 'lu', relire: 'relu', élire: 'élu',
};
const ppFam = (suffixPP, list) => { for (const v of list) PP[v] = v.slice(0, v.length - suffixPP[0]) + suffixPP[1]; };
ppFam([5, 'venu'], Object.keys(T).filter((v) => v.endsWith('venir')));
ppFam([5, 'tenu'], Object.keys(T).filter((v) => v.endsWith('tenir')));
ppFam([7, 'pris'], Object.keys(T).filter((v) => v.endsWith('prendre')));
ppFam([6, 'mis'], Object.keys(T).filter((v) => v.endsWith('mettre')));
ppFam([6, 'battu'], Object.keys(T).filter((v) => v.endsWith('battre')));
for (const v of Object.keys(T).filter((v) => /crire$/.test(v))) PP[v] = v.slice(0, -2) + 't';
for (const v of Object.keys(T).filter((v) => /aître$/.test(v) && v !== 'naître' && v !== 'renaître')) PP[v] = v.slice(0, -5) + 'u';
for (const v of Object.keys(T).filter((v) => /uire$/.test(v))) PP[v] = v.slice(0, -2) + 't';
for (const v of Object.keys(T).filter((v) => /[^i]dre$/.test(v) && !/prendre$/.test(v))) PP[v] = v.slice(0, -2) + 'u';
for (const v of Object.keys(T).filter((v) => /[ae]indre$|oindre$/.test(v))) PP[v] = v.slice(0, -3) + 't';
for (const v of Object.keys(T).filter((v) => /cevoir$/.test(v))) PP[v] = v.slice(0, -6) + 'çu';
for (const v of ['partir', 'repartir', 'sortir', 'ressortir', 'dormir', 'endormir', 'rendormir', 'sentir', 'ressentir', 'consentir', 'pressentir', 'mentir', 'démentir', 'servir', 'desservir', 'cueillir', 'accueillir', 'recueillir', 'assaillir', 'tressaillir']) PP[v] = v.slice(0, -1);
for (const v of ['ouvrir', 'rouvrir', 'entrouvrir', 'couvrir', 'découvrir', 'recouvrir', 'offrir', 'souffrir']) PP[v] = v.slice(0, -3) + 'ert';
for (const v of ['courir', 'accourir', 'parcourir', 'secourir', 'recourir', 'concourir']) PP[v] = v.slice(0, -2) + 'u';

/** Participe passé masculin singulier. */
export function participle(inf) {
  const v = bare(inf), g = group(v);
  if (PP[v]) return PP[v];
  if (g === 1) return v.slice(0, -2) + 'é';
  if (g === 2) return v.slice(0, -1);
  return null;
}
/** Participe accordé : fem (bool), plur (bool). « assis » ne prend pas de s au pluriel. */
export function participleAgreed(inf, fem, plur) {
  let p = participle(inf);
  if (!p) return null;
  if (fem) p += 'e';
  if (plur && !/[sx]$/.test(p)) p += 's';
  return p;
}

// ── Auxiliaire : être pour les verbes de mouvement / changement d'état et les pronominaux ──
const ETRE = new Set(['aller', 'venir', 'devenir', 'revenir', 'parvenir', 'survenir', 'intervenir', 'arriver', 'partir', 'repartir', 'tomber', 'retomber', 'naître', 'mourir', 'entrer', 'rentrer', 'sortir', 'ressortir', 'rester', 'monter', 'remonter', 'descendre', 'redescendre', 'retourner', 'décéder', 'apparaître', 'enfuir']);
/** 'être' ou 'avoir' ; force : valeur imposée par l'annotation (« aux=avoir » pour « il a sorti son carnet »). */
export const auxOf = (inf, force = null) => force || (isPronominal(inf) || ETRE.has(bare(inf)) ? 'être' : 'avoir');

// ── Futur : radical + ai, as, a, ons, ez, ont ──
const FUT = { être: 'ser', avoir: 'aur', aller: 'ir', faire: 'fer', pouvoir: 'pourr', vouloir: 'voudr', savoir: 'saur', voir: 'verr', revoir: 'reverr', devoir: 'devr', courir: 'courr', mourir: 'mourr', envoyer: 'enverr', renvoyer: 'renverr', falloir: 'faudr', valoir: 'vaudr', pleuvoir: 'pleuvr', asseoir: 'assiér', cueillir: 'cueiller', accueillir: 'accueiller', recueillir: 'recueiller', acquérir: 'acquerr', conquérir: 'conquerr', prévoir: 'prévoir' };
for (const v of Object.keys(T)) { if (/venir$/.test(v)) FUT[v] = v.slice(0, -5) + 'viendr'; if (/tenir$/.test(v)) FUT[v] = v.slice(0, -5) + 'tiendr'; if (/cevoir$/.test(v)) FUT[v] = v.slice(0, -3) + 'r'; if (/courir$/.test(v)) FUT[v] = v.slice(0, -2) + 'r'; }
function futStems(inf) {
  const v = bare(inf), g = group(v);
  if (FUT[v]) return [FUT[v]];
  if (g === 1) {
    if (/é[bcdfghjklmnpqrstvz]+er$/.test(v)) return [v, present(v, '3s') + 'r']; // espérera (ou espèrera, orthographe rectifiée)
    if (/ayer$/.test(v)) return [v.slice(0, -3) + 'ier', v];                      // paiera / payera
    return [present(v, '3s') + 'r'];                                                // lèvera, appellera, nettoiera, jouera
  }
  if (g === 2) return [v];
  return [v.replace(/e$/, '')];                                                      // prendr-, dir-, partir-
}
const FUT_END = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
export function futurAccepted(inf, pers) { return futStems(inf).map((s) => s + FUT_END[idx(pers)]); }
export const futur = (inf, pers) => futurAccepted(inf, pers)[0];

// ── Passé simple ──
const PS_I = { maudire: 'maudiss', interdire: 'interd', prédire: 'préd', contredire: 'contred', faire: 'f', dire: 'd', voir: 'v', revoir: 'rev', prévoir: 'prév', rire: 'r', sourire: 'sour', asseoir: 'ass', naître: 'naqu', vaincre: 'vainqu', convaincre: 'convainqu', acquérir: 'acqu', conquérir: 'conqu', fuir: 'fu', enfuir: 'enfu', suivre: 'suiv', poursuivre: 'poursuiv', vêtir: 'vêt', bouillir: 'bouill', haïr: 'haï' };
const PS_U = { être: 'f', avoir: 'e', pouvoir: 'p', vouloir: 'voul', savoir: 's', devoir: 'd', lire: 'l', relire: 'rel', élire: 'él', vivre: 'véc', revivre: 'revéc', survivre: 'survéc', boire: 'b', croire: 'cr', mourir: 'mour', valoir: 'val', taire: 't', plaire: 'pl', résoudre: 'résol', falloir: 'fall', pleuvoir: 'pl' };
for (const v of Object.keys(T)) {
  if (/prendre$/.test(v)) PS_I[v] = v.slice(0, -7) + 'pr';
  else if (/mettre$/.test(v)) PS_I[v] = v.slice(0, -6) + 'm';
  else if (/battre$/.test(v)) PS_I[v] = v.slice(0, -2);
  else if (/crire$/.test(v)) PS_I[v] = v.slice(0, -2) + 'v';
  else if (/uire$/.test(v)) PS_I[v] = v.slice(0, -2) + 's';
  else if (/[ae]indre$|oindre$/.test(v)) PS_I[v] = v.slice(0, -4) + 'gn';
  else if (/[^i]dre$/.test(v) && !/prendre$/.test(v)) PS_I[v] = v.slice(0, -2);
  else if (/cevoir$/.test(v)) PS_U[v] = v.slice(0, -6) + 'ç';
  else if (/aître$/.test(v) && v !== 'naître' && v !== 'renaître') PS_U[v] = v.slice(0, -5);
  else if (/courir$/.test(v)) PS_U[v] = v.slice(0, -2);
  else if (/(venir|tenir)$/.test(v)) PS_I[v] = 'IN:' + v.slice(0, -5) + (v.endsWith('venir') ? 'v' : 't');
  else if (/(ouvrir|couvrir|offrir|souffrir|cueillir|partir|sortir|dormir|sentir|mentir|servir|assaillir)$/.test(v)) PS_I[v] = v.slice(0, -2);
}
export function passeSimple(inf, pers) {
  const v = bare(inf), g = group(v), i = idx(pers);
  if (v === 'aller' || g === 1) {
    let r = v === 'aller' ? 'all' : v.slice(0, -2);
    const e = ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'][i];
    if (/c$/.test(r) && i < 5) r = r.slice(0, -1) + 'ç';
    if (/g$/.test(r) && i < 5) r += 'e';
    return r + e;
  }
  if (g === 2) return v.slice(0, -2) + ['is', 'is', 'it', 'îmes', 'îtes', 'irent'][i];
  if (PS_U[v] !== undefined) return PS_U[v] + ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'][i];
  const s = PS_I[v];
  if (s === undefined) return null;
  if (s.startsWith('IN:')) return s.slice(3) + ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'][i];
  return s + ['is', 'is', 'it', 'îmes', 'îtes', 'irent'][i];
}

// ── Impératif (2s, 1p, 2p) : formes du présent, sans -s pour les verbes en -er et aller (va) ──
const IMPER = { être: ['sois', 'soyons', 'soyez'], avoir: ['aie', 'ayons', 'ayez'], savoir: ['sache', 'sachons', 'sachez'], vouloir: ['veuille', 'veuillons', 'veuillez'], aller: ['va', 'allons', 'allez'] };
export function imperatif(inf, pers) {
  const v = bare(inf), k = { '2s': 0, '1p': 1, '2p': 2 }[pers];
  if (k === undefined) return null;
  if (IMPER[v]) return IMPER[v][k];
  const f = present(v, pers);
  if (!f) return null;
  if (k === 0 && /es$/.test(f) && (group(v) === 1 || /(ouvrir|couvrir|offrir|souffrir|cueillir|assaillir)$/.test(v))) return f.slice(0, -1);
  return f;
}

/** Forme conjuguée (sans pronom sujet) et variantes admises.
 *  opts : { fem, aux } — fem pour l'accord du participe avec être ; aux pour imposer l'auxiliaire. */
export function conjugate(inf, tense, pers, opts = {}) {
  const v = bare(inf);
  // « falloir » est impersonnel : seulement « il ».
  if (v === 'falloir') {
    if (pers !== '3s') return { form: null, accepted: [] };
    const F = { pr: 'faut', imp: 'fallait', ps: 'fallut', fut: 'faudra', pc: 'a fallu', pqp: 'avait fallu' }[tense];
    return F ? { form: F, accepted: [F], ...(/ /.test(F) ? { aux: 'avoir', af: F.split(' ')[0], pp: 'fallu' } : {}) } : { form: null, accepted: [] };
  }
  if (tense === 'pr') { const a = presentAccepted(v, pers); return { form: a[0] ?? null, accepted: a }; }
  if (tense === 'imp') { const f = imparfait(v, pers); return { form: f, accepted: f ? [f] : [] }; }
  if (tense === 'fut') { const a = futurAccepted(v, pers); return { form: a[0], accepted: a }; }
  if (tense === 'ps') { const f = passeSimple(v, pers); return { form: f, accepted: f ? [f] : [] }; }
  if (tense === 'imper') { const f = imperatif(v, pers); return { form: f, accepted: f ? [f] : [] }; }
  if (tense === 'pc' || tense === 'pqp') {
    const aux = auxOf(inf, opts.aux);
    const af = tense === 'pc' ? present(aux, pers) : imparfait(aux, pers);
    const plur = pers.endsWith('p');
    if (aux === 'avoir') { const p = participle(v); return { form: `${af} ${p}`, accepted: [`${af} ${p}`], aux, af, pp: p }; }
    const p = participleAgreed(v, !!opts.fem, plur);
    const acc = new Set([`${af} ${p}`]);
    // je, tu, nous, vous : le genre n'est pas connu → les deux accords sont admis ; vous peut être un singulier de politesse
    if (['1s', '2s', '1p', '2p'].includes(pers)) { acc.add(`${af} ${participleAgreed(v, !opts.fem, plur)}`); }
    return { form: `${af} ${p}`, accepted: [...acc], aux, af, pp: p };
  }
  return { form: null, accepted: [] };
}
