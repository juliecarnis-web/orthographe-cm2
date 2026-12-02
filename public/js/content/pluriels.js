// Pluriels particuliers (notion 11). Orthographe d'avant 1990 conservée.
// Chaque entrée : singulier → { pl : pluriel correct, cat, bad : pluriels fautifs proposés comme pièges }.
export const PCATS = {
  AL: 'en -al : -aux',
  ALS: 'exception en -al : -s',
  X: 'en -eau, -au, -eu : -x',
  XS: 'exception en -au, -eu : -s',
  OUX: 'un des 7 mots en -ou : -x',
  OUS: 'en -ou : -s',
  AIL: 'un des mots en -ail en -aux',
  AILS: 'en -ail : -s',
  IRR: 'pluriel irrégulier',
};
const W = (s) => s.trim().split(/\s+/);
const AL = W('cheval journal animal hôpital canal métal signal tribunal général local mal bocal cristal végétal minéral arsenal amiral rival cardinal original principal normal égal amical spécial national brutal royal loyal génial matinal vertical horizontal oriental central social médical médiéval idéal');
const ALS = W('bal carnaval festival chacal récital régal');
const EAU = W('bateau château oiseau gâteau couteau chapeau manteau cadeau morceau rideau tableau troupeau seau drapeau agneau chameau carreau panneau cerveau bureau ruisseau tonneau anneau berceau pinceau corbeau veau eau roseau marteau niveau plateau beau nouveau jumeau');
const AU = W('tuyau noyau joyau boyau');
const EU = W('jeu feu neveu cheveu vœu aveu enjeu adieu milieu');
const XS = W('landau sarrau pneu bleu émeu');
const OUX = W('bijou caillou chou genou hibou joujou pou');
const OUS = W('trou clou fou cou verrou kangourou voyou bisou matou coucou bambou filou tatou caribou');
const AIL = W('travail vitrail corail soupirail vantail');
const AILS = W('détail éventail gouvernail rail portail chandail épouvantail attirail poitrail');
// idéal : idéaux (le pluriel idéals existe aussi) → retiré des cibles par prudence.
const SKIP = new Set(['idéal']);

export const PLUR = {};
const add = (list, cat, f) => list.forEach((s) => { if (!SKIP.has(s)) PLUR[s] = { sg: s, cat, ...f(s) }; });
add(AL, 'AL', (s) => ({ pl: s.slice(0, -1) + 'ux', bad: [s + 's', s.slice(0, -1) + 'us'] }));
add(ALS, 'ALS', (s) => ({ pl: s + 's', bad: [s.slice(0, -1) + 'ux'] }));
add(EAU, 'X', (s) => ({ pl: s + 'x', bad: [s + 's'] }));
add(AU, 'X', (s) => ({ pl: s + 'x', bad: [s + 's'] }));
add(EU, 'X', (s) => ({ pl: s + 'x', bad: [s + 's'] }));
add(XS, 'XS', (s) => ({ pl: s + 's', bad: [s + 'x'] }));
add(OUX, 'OUX', (s) => ({ pl: s + 'x', bad: [s + 's'] }));
add(OUS, 'OUS', (s) => ({ pl: s + 's', bad: [s + 'x'] }));
add(AIL, 'AIL', (s) => ({ pl: s.slice(0, -3) + 'aux', bad: [s + 's'] }));
add(AILS, 'AILS', (s) => ({ pl: s + 's', bad: [s.slice(0, -3) + 'aux'] }));
PLUR['œil'] = { sg: 'œil', cat: 'IRR', pl: 'yeux', bad: ['œils', 'yeus'] };
PLUR['ciel'] = { sg: 'ciel', cat: 'IRR', pl: 'cieux', bad: ['cieus'] };
// Adjectifs dont le féminin pluriel est régulier : leurs formes -ales ne sont jamais des cibles (seul le masculin pluriel l'est).
export const ADJ_AL = new Set(['général', 'local', 'végétal', 'minéral', 'original', 'principal', 'normal', 'égal', 'amical', 'spécial', 'national', 'brutal', 'royal', 'loyal', 'génial', 'matinal', 'vertical', 'horizontal', 'oriental', 'central', 'social', 'médical', 'médiéval', 'beau', 'nouveau', 'jumeau', 'bleu', 'fou', 'cardinal', 'rival']);
export const BY_PL = Object.fromEntries(Object.values(PLUR).map((e) => [e.pl, e]));
export const PLUR_LIST = Object.values(PLUR);
