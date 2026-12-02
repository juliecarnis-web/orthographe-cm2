// Banques de mots validées (à relire par l'enseignante) : elles décident quels mots du corpus servent
// d'exercice. Un mot absent d'une banque n'est jamais demandé.

// ───────────────────────── 03 · -ail, -eil, -euil, -ouil (+ -ueil) ─────────────────────────
// Noms : [nom, genre]. Le pluriel régulier (+ s) est reconnu automatiquement.
export const N03 = {
  m: ['ail', 'détail', 'éventail', 'gouvernail', 'portail', 'rail', 'travail', 'vitrail', 'épouvantail', 'corail', 'bétail', 'chandail', 'poitrail', 'bercail', 'émail', 'attirail', 'soupirail',
    'soleil', 'sommeil', 'réveil', 'orteil', 'appareil', 'conseil', 'éveil',
    'fauteuil', 'écureuil', 'chevreuil', 'deuil', 'seuil', 'bouvreuil', 'treuil', 'cerfeuil',
    'fenouil',
    'accueil', 'recueil', 'orgueil', 'cercueil', 'écueil',
    'portefeuille', 'millefeuille', 'chèvrefeuille'],
  f: ['paille', 'bataille', 'muraille', 'médaille', 'volaille', 'taille', 'caille', 'faille', 'entaille', 'ferraille', 'mitraille', 'canaille', 'trouvaille', 'grisaille', 'maille', 'tenaille', 'broussaille', 'marmaille', 'pierraille', 'ripaille', 'écaille', 'cisaille', 'rocaille', 'entrailles', 'retrouvailles', 'fiançailles', 'funérailles', 'victuailles', 'semailles',
    'abeille', 'oreille', 'bouteille', 'corbeille', 'groseille', 'merveille', 'oseille', 'corneille', 'veille', 'treille',
    'feuille',
    'nouille', 'grenouille', 'citrouille', 'patrouille', 'rouille', 'andouille', 'ratatouille', 'quenouille', 'vadrouille', 'dépouille', 'fripouille', 'gargouille', 'fouille'],
};
// Adjectifs : forme → [masculin, féminin]
export const A03 = { pareil: ['pareil', 'pareille'], pareille: ['pareil', 'pareille'], vermeil: ['vermeil', 'vermeille'], vermeille: ['vermeil', 'vermeille'], vieil: ['vieil', 'vieille'], vieille: ['vieil', 'vieille'], vieilles: ['vieux', 'vieilles'] };
// Verbes : leurs formes conjuguées s'écrivent toujours avec -ill-.
export const V03 = ['travailler', 'réveiller', 'éveiller', 'surveiller', 'conseiller', 'veiller', 'émerveiller', 'sommeiller', 'fouiller', 'mouiller', 'gazouiller', 'bredouiller', 'chatouiller', 'agenouiller', 'gribouiller', 'mâchouiller',
  'tailler', 'piailler', 'ferrailler', 'tenailler', 'grouiller', 'brailler', 'bâiller', 'débrouiller', 'embrouiller', 'rouiller', 'émailler', 'cueillir', 'accueillir', 'recueillir', 'effeuiller', 'tressaillir', 'défaillir', 'assaillir', 'jaillir'];

// ───────────────────────── 05 · -e muet final ─────────────────────────
// Noms féminins terminés par une voyelle + e (une fumée, la vie, la rue, la joie…).
export const NF05 = ['fumée', 'journée', 'année', 'arrivée', 'entrée', 'idée', 'poupée', 'purée', 'montée', 'pensée', 'dictée', 'gelée', 'jetée', 'marée', 'armée', 'vallée', 'allée', 'cheminée', 'soirée', 'matinée', 'rangée', 'fée', 'épée', 'orchidée', 'fondue', 'rentrée', 'traversée', 'plongée', 'randonnée', 'veillée', 'tombée', 'chaussée', 'contrée', 'durée', 'mosquée', 'bouchée', 'gorgée', 'poignée', 'pelletée', 'onglée', 'nuée', 'risée', 'épopée',
  'vie', 'pluie', 'scie', 'bougie', 'sortie', 'prairie', 'pharmacie', 'boulangerie', 'mairie', 'magie', 'énergie', 'colonie', 'cérémonie', 'mélodie', 'harmonie', 'patrie', 'poésie', 'furie', 'envie', 'folie', 'galerie', 'compagnie', 'écurie', 'librairie', 'ortie', 'toupie', 'tragédie', 'comédie', 'économie', 'zizanie', 'fantaisie', 'jalousie', 'maladie', 'moquerie', 'symphonie', 'calorie', 'catégorie', 'géographie',
  'rue', 'vue', 'avenue', 'statue', 'tortue', 'laitue', 'étendue', 'venue', 'cohue', 'revue', 'charrue', 'massue', 'verrue', 'grue', 'sangsue', 'bévue', 'crue', 'issue', 'tenue', 'battue', 'queue',
  'joie', 'soie', 'proie', 'voie', 'oie', 'baie', 'haie', 'plaie', 'craie', 'monnaie', 'raie'];
// Noms masculins terminés par une voyelle SANS e (pièges), et masculins en -ée (exceptions).
export const NM05 = ['pré', 'marché', 'café', 'blé', 'thé', 'côté', 'degré', 'été', 'pâté', 'canapé', 'nez', 'ami', 'abri', 'cri', 'souci', 'oubli', 'midi', 'menu', 'tissu', 'roi', 'emploi', 'tournoi', 'convoi', 'envoi', 'désarroi', 'émoi'];
export const NMEE05 = ['musée', 'lycée', 'trophée', 'mausolée', 'apogée', 'scarabée', 'pygmée', 'athée'];
// Noms féminins en -té ou -tié : pas de -e (exceptions).
export const NFTE05 = ['beauté', 'liberté', 'amitié', 'moitié', 'pitié', 'santé', 'société', 'qualité', 'curiosité', 'vérité', 'bonté', 'fierté', 'clarté', 'propreté', 'sécurité', 'activité', 'électricité', 'humidité', 'obscurité', 'cité', 'gaieté', 'timidité', 'générosité', 'difficulté', 'volonté', 'méchanceté', 'honnêteté', 'rapidité', 'majesté', 'fraternité', 'égalité', 'nouveauté', 'saleté', 'fermeté', 'charité', 'unité', 'quantité', 'nationalité', 'tranquillité'];

// ───────────────────────── 04 · adjectifs (formes) ─────────────────────────
// Formes irrégulières : [masc. sing., fém. sing., masc. plur., fém. plur.] (+ forme devant voyelle).
const IRR = {
  beau: ['beau', 'belle', 'beaux', 'belles', 'bel'], nouveau: ['nouveau', 'nouvelle', 'nouveaux', 'nouvelles', 'nouvel'], vieux: ['vieux', 'vieille', 'vieux', 'vieilles', 'vieil'], fou: ['fou', 'folle', 'fous', 'folles', 'fol'], mou: ['mou', 'molle', 'mous', 'molles'],
  blanc: ['blanc', 'blanche', 'blancs', 'blanches'], franc: ['franc', 'franche', 'francs', 'franches'], sec: ['sec', 'sèche', 'secs', 'sèches'], frais: ['frais', 'fraîche', 'frais', 'fraîches'], doux: ['doux', 'douce', 'doux', 'douces'], faux: ['faux', 'fausse', 'faux', 'fausses'], roux: ['roux', 'rousse', 'roux', 'rousses'],
  gentil: ['gentil', 'gentille', 'gentils', 'gentilles'], long: ['long', 'longue', 'longs', 'longues'], gros: ['gros', 'grosse', 'gros', 'grosses'], bas: ['bas', 'basse', 'bas', 'basses'], épais: ['épais', 'épaisse', 'épais', 'épaisses'], gras: ['gras', 'grasse', 'gras', 'grasses'], las: ['las', 'lasse', 'las', 'lasses'],
  grec: ['grec', 'grecque', 'grecs', 'grecques'], public: ['public', 'publique', 'publics', 'publiques'], favori: ['favori', 'favorite', 'favoris', 'favorites'], malin: ['malin', 'maligne', 'malins', 'malignes'], bénin: ['bénin', 'bénigne', 'bénins', 'bénignes'],
  inquiet: ['inquiet', 'inquiète', 'inquiets', 'inquiètes'], complet: ['complet', 'complète', 'complets', 'complètes'], discret: ['discret', 'discrète', 'discrets', 'discrètes'], secret: ['secret', 'secrète', 'secrets', 'secrètes'], concret: ['concret', 'concrète', 'concrets', 'concrètes'],
  meilleur: ['meilleur', 'meilleure', 'meilleurs', 'meilleures'], supérieur: ['supérieur', 'supérieure', 'supérieurs', 'supérieures'], intérieur: ['intérieur', 'intérieure', 'intérieurs', 'intérieures'], extérieur: ['extérieur', 'extérieure', 'extérieurs', 'extérieures'], prometteur: ['prometteur', 'prometteuse', 'prometteurs', 'prometteuses'], protecteur: ['protecteur', 'protectrice', 'protecteurs', 'protectrices'], créateur: ['créateur', 'créatrice', 'créateurs', 'créatrices'],
  rieur: ['rieur', 'rieuse', 'rieurs', 'rieuses'], menteur: ['menteur', 'menteuse', 'menteurs', 'menteuses'], trompeur: ['trompeur', 'trompeuse', 'trompeurs', 'trompeuses'], travailleur: ['travailleur', 'travailleuse', 'travailleurs', 'travailleuses'], nageur: ['nageur', 'nageuse', 'nageurs', 'nageuses'],
  glacial: ['glacial', 'glaciale', 'glacials', 'glaciales'], banal: ['banal', 'banale', 'banals', 'banales'], natal: ['natal', 'natale', 'natals', 'natales'], naval: ['naval', 'navale', 'navals', 'navales'],
};
// Adjectifs réguliers (règles générales : +e, +s ; -x → -se ; -f → -ve ; -er → -ère ; -el, -en, -on → double consonne ; -eau → -eaux ; -al → -aux).
const REG = `grand petit joli noir vert gris bleu haut lourd fort froid chaud plein rond lent prudent content méchant gourmand blond brun vrai poli pointu mûr fleuri uni étroit profond puissant brillant excellent patient méfiant menaçant glissant captivant éclatant passionnant persévérant
laid vilain sourd prêt doré endormi enneigé escarpé étoilé glacé trempé effaré abandonné apprécié déterminé expérimenté fatigué rayé coloré cassé blessé passionné épuisé parfumé isolé fâché pressé sucré salé appliqué fané saccagé égaré décuplé suspendu inconnu
français anglais japonais allemand espagnol américain africain chinois
rouge jaune jeune calme rapide sage large tranquille immobile magnifique timide triste fragile solide propre sale aimable utile énorme célèbre sombre pauvre vaste immense limpide étrange antique magique céleste fidèle habile difficile facile remarquable véritable épouvantable incontournable favorable efficace lisse intrépide sauvage sympathique malade complexe scientifique historique botanique britannique suisse enthousiaste
heureux joyeux courageux curieux dangereux peureux délicieux silencieux nombreux merveilleux mystérieux généreux talentueux paresseux soigneux précieux savoureux majestueux ambitieux victorieux boueux rocheux sinueux
vif neuf sportif attentif actif naïf craintif pensif admiratif
léger fier cher dernier premier entier étranger printanier
bon mignon ancien moyen canadien italien australien norvégien
cruel naturel réel habituel éternel exceptionnel
muet coquet violet net
normal génial spécial royal amical médiéval local international départemental central
imposant impressionnant étonnant étincelant éblouissant ondulant convaincant élégant impatient bouillant
délicat clair fumant lointain argenté géant`.split(/\s+/);

function regular(m) {
  let f, mp, fp;
  if (/e$/.test(m)) f = m;
  else if (/eux$/.test(m)) f = m.replace(/x$/, 'se');
  else if (/f$/.test(m)) f = m.replace(/f$/, 've');
  else if (/er$/.test(m)) f = m.replace(/er$/, 'ère');
  else if (/(el|en|on|et)$/.test(m) && !/^(complet|discret|secret|inquiet|concret)$/.test(m)) f = m + m.slice(-1) + 'e';
  else f = m + 'e';
  if (/[sx]$/.test(m)) mp = m;
  else if (/eau$/.test(m)) mp = m + 'x';
  else if (/al$/.test(m)) mp = m.replace(/al$/, 'aux');
  else mp = m + 's';
  fp = f + 's';
  return [m, f, mp, fp];
}
/** Formes d'un adjectif : [ms, fs, mp, fp(, devant voyelle)]. */
export const adjForms = (m) => IRR[m] || regular(m);
/** Index : forme → [{ lemme, traits: ['ms','fs','mp','fp'] }] */
export const ADJ = {};
for (const m of [...REG, ...Object.keys(IRR)]) {
  const F = adjForms(m);
  ['ms', 'fs', 'mp', 'fp'].forEach((tr, i) => { ((ADJ[F[i]] ??= {})[m] ??= []).push(tr); });
  if (F[4]) ((ADJ[F[4]] ??= {})[m] ??= []).push('ms');
}
export const ADJ_LEMMAS = [...new Set([...REG, ...Object.keys(IRR)])];
