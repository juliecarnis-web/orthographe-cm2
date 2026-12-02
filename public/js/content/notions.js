// Contenus pédagogiques : leçon (« Je retiens »), procédure en 4 étapes.
// À modifier librement : le texte est du HTML simple (<b>, <i>, <br>).
// Sources : mémos « Mon mémo leçons de français » (orthographe) et slides « savoir-faire en 4 étapes ».
// Les exemples modelés et les exercices sont fabriqués par les générateurs (js/gen/nXX.js)
// à partir des phrases annotées du corpus. Une notion sans contenu est affichée « Bientôt » (ready: false).

const T = (s) => `<span class="ter">${s}</span>`;
const tense = (inf, t, pers = '3s', fem = false) => ({ t: 'tense', inf, tense: t, pers, fem });

// Progression de la classe (orthographe 00 à 11), titres du cahier.
const PROG = [
  ['00', "J'utilise à, là, où, voilà", 'à, là, où, voilà'],
  ['01', "J'accorde le verbe avec le sujet", 'Accord sujet-verbe'],
  ['02', 'Je distingue des mots qui se ressemblent', 'Mots qui se ressemblent'],
  ['03', "J'écris les mots en -ail, -eil, -euil", '-ail, -eil, -euil'],
  ['04', 'Je maîtrise les accords dans le groupe nominal', 'Accords dans le GN'],
  ['05', "Je comprends la présence d'un -e muet à la fin de certains mots", 'Le -e muet final'],
  ['06', "Je choisis le participe passé ou l'infinitif", 'Participe passé ou infinitif'],
  ['07', "Je maîtrise les finales verbales : problèmes d'accents et cas particuliers", 'Finales verbales e, é, è'],
  ['08', 'Choisir entre n et m avec /ɔ̃/', 'n ou m devant m, b, p'],
  ['09', 'Je maîtrise les pronoms et les déterminants qui commencent par s ou c', 'Mots en s ou c'],
  ['10', "Je maîtrise l'accord du participe passé", 'Accord du participe passé'],
  ['11', 'Je maîtrise les pluriels particuliers', 'Pluriels particuliers'],
];

const MEMO02 = `<figure class="ctab-wrap"><figcaption>Je peux remplacer par… → j'écris…</figcaption><table class="ctab homtab"><tbody>
  <tr><td>avait</td><td>→ <b>a</b></td></tr><tr><td>était</td><td>→ <b>est</b></td></tr><tr><td>et puis</td><td>→ <b>et</b></td></tr>
  <tr><td>avaient</td><td>→ <b>ont</b></td></tr><tr><td>il</td><td>→ <b>on</b></td></tr><tr><td>étaient</td><td>→ <b>sont</b></td></tr>
  <tr><td>mon</td><td>→ <b>son</b></td></tr><tr><td>pourtant</td><td>→ <b>mais</b></td></tr><tr><td>tes</td><td>→ <b>mes</b></td></tr></tbody></table></figure>`;
const MEMO00 = `<figure class="ctab-wrap"><figcaption>Mes vérifications</figcaption><table class="ctab homtab"><tbody>
  <tr><td><b>a</b></td><td>→ avait</td></tr><tr><td><b>à</b></td><td>→ préposition</td></tr><tr><td><b>la</b></td><td>→ une ou le, selon son rôle</td></tr>
  <tr><td><b>là</b></td><td>→ ici (lieu)</td></tr><tr><td><b>l'a</b></td><td>→ l'avait</td></tr><tr><td><b>ou</b></td><td>→ ou bien</td></tr>
  <tr><td><b>où</b></td><td>→ lieu ou moment</td></tr><tr><td><b>voilà</b></td><td>→ je montre ou je présente</td></tr></tbody></table></figure>`;

const CONTENT = {
  // ───────────────────────── 00
  '00': {
    retiens: {
      points: [
        `<b>a</b> (sans accent) est le verbe <b>avoir</b> : je peux dire <b>avait</b>. <i>Léa <b>a</b> oublié son manteau → Léa <b>avait</b> oublié son manteau.</i>`,
        `<b>à</b> (avec un accent) est une <b>préposition</b> : je ne peux pas dire « avait ». <i>Léa va <b>à</b> l'école.</i>`,
        `<b>la</b> est un <b>déterminant</b> devant un nom (<i>la chaise → une chaise</i>) ou un <b>pronom</b> qui reprend un nom féminin (<i>Je vois la chatte → je <b>la</b> regarde</i>). <b>là</b> indique un <b>lieu</b> : je peux souvent dire <b>ici</b> (<i>Le chat dort là</i>). <b>l'a</b> = l' + a : je peux dire <b>l'avait</b>.`,
        `<b>ou</b> indique un <b>choix</b> : je peux dire <b>ou bien</b>. <b>où</b> indique un <b>lieu</b> ou un <b>moment</b> : <i><b>Où</b> est ton manteau ? Le jour <b>où</b> tu es venu…</i>`,
        `<b>voilà</b> sert à <b>montrer</b> ou à <b>présenter</b> : un seul mot, avec un accent grave sur le à. <i>Regarde, <b>voilà</b> le chat qui dort sur la chaise.</i>`,
      ],
      idea: `<b>a</b> = avait · <b>à</b> = préposition · <b>là</b> / <b>où</b> = lieu · <b>voilà</b> = je montre. Je vérifie la phrase entière, pas seulement le son.`,
      traps: [
        `Deux mots différents peuvent être dans la même phrase : <i>Hugo <b>a</b> posé son sac <b>à</b> l'entrée.</i>`,
        `Après un verbe, « la » est un pronom : <i>Prends-<b>la</b> vite</i> (je peux dire « Prends-le ») ; ce n'est pas un lieu.`,
        `« où » peut aussi indiquer un <b>moment</b> : <i>le jour <b>où</b>…, au moment <b>où</b>…</i>`,
      ],
      viz: [{ t: 'html', html: MEMO00 }],
    },
    procedure: [
      { title: 'Je teste a ou à', text: `Je lis la phrase et j'essaie de remplacer par <b>avait</b>.<br>• Ça marche → <b>a</b> : verbe avoir. <i>Léa <b>a</b> oublié son manteau → Léa avait oublié son manteau.</i><br>• Ça ne marche pas → <b>à</b> : préposition. <i>Léa va <b>à</b> l'école.</i><br>Exemple résolu : <i>Léa <b>a</b> oublié son manteau <b>à</b> l'école.</i>` },
      { title: 'Je distingue la et là', text: `Je cherche le rôle et le sens du mot.<br>• <b>la</b> devant un nom : déterminant (<i>la chaise → une chaise</i>).<br>• <b>la</b> pronom personnel complément : il reprend un nom féminin singulier (<i>Je vois la chatte → je <b>la</b> regarde</i>).<br>• <b>là</b> indique un lieu ; je peux souvent dire <b>ici</b> (<i>Le chat dort là → le chat dort ici</i>).<br>• <b>l'a</b> : je peux dire <b>l'avait</b> (<i>Tom l'a mangé → Tom l'avait mangé</i>).<br>Je vérifie la phrase entière, pas seulement le son.` },
      { title: 'Je choisis ou ou où', text: `• <b>ou</b> indique un choix : je peux le remplacer par <b>ou bien</b>. <i>Veux-tu du jus <b>ou</b> de l'eau ? → ou bien de l'eau</i>.<br>• <b>où</b> indique un lieu ou un moment. <i><b>Où</b> est ton manteau ? Le jour <b>où</b> tu es venu…</i><br>Mémo : un choix → <b>ou</b> ; un lieu ou un moment → <b>où</b>.` },
      { title: 'J\'écris voilà et je relis', text: `<b>Voilà</b> sert à montrer ou à présenter : un seul mot, avec un accent grave sur le à.<br><i>Regarde, <b>voilà</b> le chat qui dort sur <b>la</b> chaise.</i><br>Mes vérifications : a → avait · la → une ou le, selon son rôle · là → ici, quand le sens convient · ou → ou bien · où → lieu ou moment · voilà → je montre ou je présente.` },
    ],
  },

  // ───────────────────────── 01
  '01': {
    retiens: {
      points: [
        `Le verbe s'accorde <b>en personne et en nombre</b> avec son <b>sujet</b>.`,
        `Pour trouver le sujet, je pose la question <b>« Qui est-ce qui… ? »</b> (ou « Qu'est-ce qui… ? ») devant le verbe.`,
        `Dans un groupe sujet, c'est le <b>nom noyau</b> qui commande l'accord, pas le nom le plus proche du verbe : <i>Le <b>bouquet</b> de fleurs embell${T('it')} la salle de classe.</i>`,
        `Je remplace le sujet par un <b>pronom</b> (il, elle, ils, elles…), je garde le temps de la phrase et je choisis la terminaison qui va avec ce pronom.`,
      ],
      idea: `Pour chaque verbe : <b>quel sujet ?</b> → <b>quel pronom ?</b> → <b>quelle terminaison ?</b>`,
      traps: [
        `Le sujet peut être placé <b>après</b> le verbe : <i>Dans la cour jou${T('ent')} les enfants de la classe.</i>`,
        `Un petit pronom devant le verbe n'est pas toujours le sujet : <i>Le boulanger <b>nous</b> vend du pain</i> → le sujet est « le boulanger » ; « nous » est un pronom écran.`,
        `Plusieurs sujets = un pluriel : <i>Léa et son frère part${T('ent')}.</i> · <i>Ma sœur et moi</i> = nous → <i>prépar${T('ons')}</i>.`,
        `Si je change un sujet, je modifie tous les verbes qui dépendent de lui.`,
      ],
      viz: [{ t: 'phrase', html: `<span class="suj">Le <b>bouquet</b> de fleurs</span> <span class="vbox">embell${T('it')}</span> la salle de classe.<br><span class="suj">Les <b>fleurs</b></span> <span class="vbox">embell${T('issent')}</span> la salle de classe.`, caption: 'Le nom noyau commande l\'accord : il → elles.' }, tense('embellir', 'pr', '3p')],
    },
    procedure: [
      { title: 'Je repère les verbes', text: `Je cherche tous les verbes conjugués. Je peux changer le temps de la phrase pour les repérer.<br><i>Aujourd'hui, les élèves <b>prépar${T('ent')}</b> une exposition. → Hier, les élèves <b>prépar${T('aient')}</b> une exposition.</i><br>Dans une phrase complexe, je vérifie <b>chaque</b> verbe conjugué : <i>Les élèves <b>préparent</b> une exposition pendant que la maîtresse <b>installe</b> les panneaux.</i>` },
      { title: 'Je trouve le sujet de chacun', text: `Pour chaque verbe, je demande « Qui est-ce qui… ? » ou « Qu'est-ce qui… ? ».<br><i><span class="suj">Le <b>bouquet</b> de fleurs</span> embellit la salle de classe.</i> → le bouquet de fleurs → <span class="pro">il</span>.<br>Le nom noyau est <b>bouquet</b> : il est au singulier. Je repère le <b>noyau</b> du groupe sujet, pas seulement le nom le plus proche du verbe.` },
      { title: 'J\'accorde avec le sujet', text: `Le verbe s'accorde en personne et en nombre avec son sujet. Je remplace le sujet par un pronom et je conserve le temps demandé.<br><i>Le bouquet de fleurs embell${T('it')} la salle (il) → Les fleurs embell${T('issent')} la salle (elles).</i><br><i>Le groupe d'élèves prépar${T('e')} une exposition (il) → Les élèves prépar${T('ent')} une exposition (ils).</i>`, viz: [tense('embellir', 'pr', '3p'), tense('préparer', 'pr', '3p')] },
      { title: 'Je vérifie tous les accords', text: `Plusieurs verbes peuvent avoir le même sujet ou des sujets différents.<br>• Un sujet, deux verbes : <i><span class="suj">Les élèves</span> prépar${T('ent')} et présent${T('ent')} leur exposition.</i><br>• Deux sujets différents : <i><span class="suj">Les élèves</span> prépar${T('ent')} une exposition pendant que <span class="suj">la maîtresse</span> install${T('e')} les panneaux.</i> (ils → préparent ; elle → installe)<br>Si je change un sujet, je modifie tous les verbes qui dépendent de lui.<br><b>Mémo</b> : pour chaque verbe, quel sujet ? quel pronom ? quelle terminaison ?` },
    ],
  },

  // ───────────────────────── 02
  '02': {
    retiens: {
      points: [
        `Les <b>homophones</b> se prononcent de la même façon, mais leur sens et leur écriture diffèrent. Le son seul ne suffit pas : je lis toute la phrase et je cherche le <b>rôle</b> du mot.`,
        `Des <b>verbes</b> : <b>a</b> → avait · <b>est</b> → était · <b>ont</b> → avaient · <b>sont</b> → étaient. Avec « tu », j'écris <b>es</b> (tu es).`,
        `D'autres mots : <b>à</b> préposition (avait ne convient pas) · <b>et</b> → et puis · <b>on</b> → il · <b>son</b> → mon · <b>mais</b> → pourtant · <b>mes</b> → tes.`,
        `<b>quel, quels, quelle, quelles</b> et <b>leur, leurs</b> devant un nom s'accordent avec ce nom : <i><b>Quelle</b> surprise ! · <b>leurs</b> instruments</i>. Devant un verbe, <b>leur</b> est un pronom (= à eux) et ne prend jamais de s : <i>la maîtresse <b>leur</b> explique</i>.`,
      ],
      idea: `Pour choisir entre des mots qui se ressemblent, je <b>remplace par un autre mot</b>. Celui qui convient s'impose.`,
      traps: [
        `Avec <b>on</b>, le verbe est à la 3ᵉ personne du singulier : <i><b>On</b> a gagné le match !</i>`,
        `Plusieurs homophones peuvent se suivre : <i>Paul <b>a</b> oublié son cartable. Il <b>est</b> arrivé en retard.</i>`,
        `<i>Ils <b>leur</b> parlent</i> (pronom, sans s) · <i><b>leurs</b> cahiers</i> (déterminant devant un nom au pluriel) · <i><b>leur</b> matériel</i> (nom au singulier).`,
      ],
      viz: [{ t: 'html', html: MEMO02 }],
    },
    procedure: [
      { title: 'Je lis et je repère', text: `Les homophones se prononcent de la même façon, mais leur sens et leur écriture diffèrent. Je lis toute la phrase : le son seul ne suffit pas pour choisir.<br>Exemple : <i>Paul (a / à) oublié son cartable.</i> J'observe le contexte : <i>oublié son cartable</i>.<br>Je cherche le rôle du mot : verbe, mot de liaison, préposition ou pronom.` },
      { title: 'Je teste les verbes', text: `Je remplace le mot par une autre forme du verbe :<br>• <b>a</b> (avoir) → <b>avait</b> : <i>Paul a oublié → Paul avait oublié.</i><br>• <b>est</b> (être) → <b>était</b> : <i>Il est arrivé → Il était arrivé.</i><br>• <b>ont</b> (avoir) → <b>avaient</b> : <i>Ses camarades ont retrouvé → avaient retrouvé.</i><br>• <b>sont</b> (être) → <b>étaient</b>.<br>Si le remplacement convient, j'écris a, est, ont ou sont.` },
      { title: 'Je vérifie les autres mots', text: `• <b>à</b> : préposition, le remplacement par « avait » ne convient pas (<i>Paul va à l'école</i>).<br>• <b>et</b> : mot de liaison, je peux le remplacer par <b>et puis</b> (<i>son cahier et son livre</i>).<br>• <b>on</b> : pronom sujet, je peux le remplacer par <b>il</b> (<i>On retrouve le cahier → Il retrouve le cahier</i>).<br>• <b>son</b> → mon · <b>mais</b> → pourtant · <b>mes</b> → tes.<br>Avec <b>on</b>, le verbe est à la 3ᵉ personne du singulier.` },
      { title: 'Je choisis et je relis', text: `J'écris le mot, puis je relis tout le texte : il doit garder son sens.<br><i>Ce matin, Paul <b>a</b> oublié son cartable. Il <b>est</b> arrivé en retard. Heureusement, ses camarades <b>ont</b> retrouvé son cahier <b>et</b> son livre près du portail.</i><br>Je justifie mes choix : a → avait · est → était · ont → avaient · et → et puis.<br>☑ J'ai vérifié chaque mot. ☑ Ma phrase garde un sens.` },
    ],
  },

  // ───────────────────────── 03
  '03': {
    retiens: {
      points: [
        `Pour le son /aj/, /ɛj/, /œj/ ou /uj/ à la fin d'un <b>nom</b>, je cherche son <b>genre</b> : je mets « un » ou « une » devant.`,
        `<b>Masculin</b> → <b>-ail, -eil, -euil, -ouil</b> : un portail, le sommeil, un fauteuil, du fenouil.`,
        `<b>Féminin</b> → <b>-aille, -eille, -euille, -ouille</b> : une paille, une oreille, une feuille, une nouille.`,
        `Un <b>verbe conjugué</b> s'écrit toujours avec <b>-ill-</b> : il travaille, je me réveille, ils fouillent (mais : le travail, le réveil).`,
      ],
      idea: `Je combine ce que j'entends et le <b>genre</b> du nom : masculin → <b>-il</b> ; féminin → <b>-ille</b>.`,
      traps: [
        `« l' » et « les » ne montrent pas le genre : je cherche le nom au singulier, avec un ou une (l'oseille → une oseille).`,
        `Après <b>c</b> ou <b>g</b>, le son « euil » s'écrit <b>-ueil</b> : un accueil, un recueil, l'orgueil.`,
        `Les noms masculins formés avec « feuille » gardent <b>-euille</b> : un portefeuille, un millefeuille.`,
        `Je n'oublie pas le <b>s</b> du pluriel : ses nouilles, des soleils.`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Je retiens</figcaption><table class="ctab homtab"><tbody><tr><td>-ail (masculin)</td><td>→ -aille (féminin)</td></tr><tr><td>-eil (masculin)</td><td>→ -eille (féminin)</td></tr><tr><td>-euil (masculin)</td><td>→ -euille (féminin)</td></tr><tr><td>-ouil (masculin)</td><td>→ -ouille (féminin)</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je repère le mot et je cherche son genre', text: `Je lis la phrase pour retrouver le mot. Je vérifie que c'est un nom, puis je cherche son genre.<br>• le somm… → le <b>sommeil</b> : masculin.<br>• sa ratat… → une <b>ratatouille</b> : féminin.<br>« l' » et « les » ne montrent pas le genre : je cherche le nom au singulier, avec un ou une, ou dans le dictionnaire (l'oseille → une plante : féminin).` },
      { title: 'Je choisis la terminaison', text: `En général, les noms masculins finissent par <b>-il</b> ; les féminins par <b>-ille</b>.<br>-ail : un portail · -aille : une paille<br>-eil : le sommeil · -eille : une oreille<br>-euil : un fauteuil · -euille : une feuille<br>-ouil : du fenouil · -ouille : une nouille<br>Je combine ce que j'entends et le genre du nom.` },
      { title: 'Je vérifie les cas particuliers', text: `• Les noms masculins formés avec « feuille » gardent <b>-euille</b> : un portefeuille, un millefeuille.<br>• Après <b>c</b> ou <b>g</b>, le son « euil » s'écrit <b>-ueil</b> : un accueil, un recueil, l'orgueil.<br>• Un verbe conjugué s'écrit toujours avec <b>-ill-</b> : il se réveille, il mâchouille.<br>En cas de doute, je consulte le dictionnaire.` },
      { title: 'Je complète et je relis', text: `Je vérifie le sens, le genre, la terminaison et le pluriel.<br><i>Mon papa adore manger de l'<b>ail</b>. Il en ajoute dans sa <b>ratatouille</b>, dans ses <b>nouilles</b>, dans sa soupe à l'<b>oseille</b>. « C'est très bon pour le <b>sommeil</b> ! »</i><br>une nouille → ses nouilles : je n'oublie pas le s du pluriel.<br>Sens ✓ · Genre ✓ · Terminaison ✓ · Pluriel ✓` },
    ],
  },

  // ───────────────────────── 04
  '04': {
    retiens: {
      points: [
        `Dans le groupe nominal : <b>déterminant → nom → adjectif</b>. Le nom noyau commande les accords.`,
        `L'adjectif s'accorde <b>toujours</b> avec le nom qu'il précise, en <b>genre</b> (masculin / féminin) et en <b>nombre</b> (singulier / pluriel).`,
        `Souvent, j'ajoute <b>-e</b> au féminin et <b>-s</b> au pluriel : un chat rayé, une souris rayé<b>e</b>, des souris rayée<b>s</b>.`,
        `Certaines formes sont particulières : heureux → heureuse ; sportif → sportive ; léger → légère ; ancien → ancienne ; blanc → blanche ; vieux → vieille ; beau → belle (un bel arbre).`,
      ],
      idea: `<b>1.</b> Je cherche le nom que l'adjectif précise → <b>2.</b> je trouve son genre et son nombre → <b>3.</b> j'accorde l'adjectif.`,
      traps: [
        `Je m'appuie sur le <b>déterminant</b> : « souris » finit par s, même au singulier (une souris).`,
        `L'adjectif peut être placé <b>avant</b> le nom : une <b>longue</b> écharpe.`,
        `Je vérifie les marques écrites, même celles que je n'entends pas : des fleurs parfumée<b>s</b>.`,
      ],
      viz: [{ t: 'phrase', html: `<b>la</b> fillette <b>blonde</b> ramasse <b>une</b> poupée <b>cassée</b>.`, caption: 'déterminant → nom noyau → adjectif' }],
    },
    procedure: [
      { title: 'Je comprends et je repère', text: `Je lis toute la phrase. Je repère les noms et les adjectifs.<br>Phrase à corriger : <i>La fillette <b>cassée</b> ramasse une poupée <b>blonde</b>.</i><br>Qui est blonde ? <b>La fillette</b>. Qu'est-ce qui est cassé ? <b>La poupée</b>.<br>Je cherche le nom que chaque adjectif doit préciser.` },
      { title: 'Je trouve le genre et le nombre', text: `Le nom noyau commande les accords dans son groupe nominal. Je repère son genre et son nombre.<br>• la fillette → féminin singulier · une poupée → féminin singulier<br>• le chat → masculin singulier · une souris → féminin singulier<br>⚠ « souris » finit par s, même au singulier : je m'appuie aussi sur le déterminant.` },
      { title: 'Je déplace puis j\'accorde', text: `Je place l'adjectif auprès du bon nom, puis je lui donne le même genre et le même nombre.<br>la fillette + blonde → la fillette <b>blonde</b><br>une poupée + cassé → une poupée cassé<b>e</b><br>au pluriel : une poupée cassée → de<b>s</b> poupée<b>s</b> cassée<b>s</b><br>Souvent, j'ajoute e au féminin et s au pluriel, mais certaines formes sont particulières.` },
      { title: 'Je réécris et je contrôle', text: `Je réécris toute la phrase, puis je vérifie le sens et chaque chaîne d'accord.<br><i>La fillette blonde ramasse une poupée cassée. Le chat rayé poursuit une souris grise.</i><br>Pour chaque groupe : déterminant → nom noyau → adjectif.<br>Sens ✓ · Genre ✓ · Nombre ✓ · Terminaisons ✓` },
    ],
  },

  // ───────────────────────── 05
  '05': {
    retiens: {
      points: [
        `On écrit un <b>-e muet</b> à la fin de certains mots. Je trouve pourquoi :`,
        `C'est un <b>nom féminin</b> : la gelée, la vie, la rue, la joie, la fumée.`,
        `C'est un <b>verbe conjugué</b> au présent : il trie, il cloue, il crie, il joue, le chien aboie.`,
        `C'est un <b>participe passé accordé au féminin</b> : la porte est resté<b>e</b> ouverte, les lettres ont été distribué<b>es</b>.`,
      ],
      idea: `<b>1.</b> Je complète le mot → <b>2.</b> j'identifie sa classe → <b>3.</b> j'explique le -e muet : nom féminin, verbe conjugué ou participe passé accordé.`,
      traps: [
        `Pas de -e muet à l'<b>infinitif</b> (préparer) ni au participe passé employé avec <b>avoir</b> (il a fermé).`,
        `Des noms masculins se terminent sans e : le pré, un ami, le menu, le roi. Mais : un musée, un lycée (exceptions).`,
        `Les noms féminins en <b>-té</b> ou <b>-tié</b> n'ont pas de e : la beauté, la liberté, l'amitié, la moitié.`,
        `Il <b>rit</b>, il finit (verbes en -ir, -re) : pas de -e, mais il crie, il trie (verbes en -ier).`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Pourquoi un -e muet ?</figcaption><table class="ctab homtab"><tbody><tr><td>nom féminin</td><td>la gelée de groseille</td></tr><tr><td>verbe conjugué</td><td>le facteur trie le courrier</td></tr><tr><td>participe passé accordé</td><td>la porte est restée ouverte</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je complète le mot', text: `Je lis la phrase et je complète le mot. Je l'écris avec un -e final s'il le faut.<br><i>Mamie fait de la gelé<b>e</b> de groseille. · Le facteur tri<b>e</b> le courrier.</i>` },
      { title: 'J\'identifie le mot', text: `Je choisis sa classe grammaticale : nom, verbe conjugué, participe passé…<br>Je mets « la » ou « une » devant un nom ; je change le temps de la phrase pour reconnaître un verbe conjugué (il trie → il triait).` },
      { title: 'J\'explique la présence du -e muet', text: `• <b>nom féminin</b> : la gelée, la fondue, la vue.<br>• <b>verbe conjugué</b> : il trie, la neige cloue les avions au sol.<br>• <b>participe passé accordé</b> : la porte est restée ouverte.<br>Pas de -e muet : préparer (infinitif), il a fermé (avoir), le pré (nom masculin), la beauté (-té).` },
      { title: 'Je vérifie', text: `Je relis la phrase et je vérifie chaque fin de mot.<br>Je me demande : nom féminin ? verbe conjugué ? participe passé accordé ? Sinon, pas de -e muet.` },
    ],
  },

  // ───────────────────────── 06
  '06': {
    retiens: {
      points: [
        `Un verbe du 1er groupe qui se termine par le son [e] peut s'écrire <b>-er</b> (infinitif) ou <b>-é</b> (participe passé).`,
        `Pour choisir, je remplace par un verbe du <b>3e groupe</b> : <b>mordre</b> ou <b>mordu</b>.`,
        `Si ça marche avec <b>mordre</b> → j'écris l'<b>infinitif -er</b> : <i>Papa nous laisse grimp<b>er</b> (laisser mordre).</i>`,
        `Si ça marche avec <b>mordu</b> → j'écris le <b>participe passé -é</b> : <i>J'ai cass<b>é</b> mon crayon (j'ai mordu).</i>`,
      ],
      idea: `Je remplace par un verbe du 3e groupe : <b>mordre → mordre ou mordu</b>. Le mot qui convient s'impose.`,
      traps: [
        `Après une <b>préposition</b> (à, de, pour, sans) ou un <b>verbe conjugué</b> (aller, vouloir, pouvoir, falloir, laisser…) : infinitif. <i>Il faut ferm<b>er</b> la porte.</i>`,
        `Après <b>avoir</b> ou <b>être</b> : participe passé. <i>Le ballon a éclat<b>é</b>.</i>`,
        `Avec <b>être</b>, le participe passé s'accorde avec le sujet : <i>la voiture est garé<b>e</b>, les pompiers sont arrivé<b>s</b>.</i>`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Je remplace par…</figcaption><table class="ctab homtab"><tbody><tr><td>mordre ✓</td><td>→ infinitif <b>-er</b></td></tr><tr><td>mordu ✓</td><td>→ participe passé <b>-é</b></td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je lis la phrase', text: `Je lis la phrase et je repère le verbe à compléter.<br><i>Papa nous laisse grimp___ dans le grand chêne. · J'ai cass___ mon crayon.</i>` },
      { title: 'Je remplace par un verbe du 3e groupe', text: `Je remplace le verbe par <b>mordre</b> ou <b>mordu</b>.<br><i>Papa nous laisse <b>mordre</b> ✓ · J'ai <b>mordu</b> ✓ · Tu veux <b>mordre</b> ✓ · Le ballon a <b>mordu</b> ✓ · Nous allons <b>mordre</b> ✓</i>` },
      { title: 'Je choisis la forme qui convient', text: `Si ça marche avec l'infinitif (mordre) → j'écris l'<b>infinitif -er</b> : grimp<b>er</b> (laisser + infinitif), dessin<b>er</b> (vouloir + infinitif), chant<b>er</b> (aller + infinitif).<br>Si ça marche avec le participe passé (mordu) → j'écris le <b>participe passé -é</b> : cass<b>é</b>, éclat<b>é</b> (action terminée).` },
      { title: 'Je vérifie l\'accord', text: `Avec <b>être</b>, le participe passé s'accorde avec le sujet (mordu, mordue, mordus, mordues) :<br><i>Le chien est rentr<b>é</b> · La voiture est gar<b>ée</b> · Les pompiers sont arriv<b>és</b> · Les portes sont rest<b>ées</b> ouvertes.</i>` },
    ],
  },

  // ───────────────────────── 07
  '07': {
    retiens: {
      points: [
        `À la fin d'un verbe du 1er groupe, je choisis <b>e, é ou è</b> selon la personne et le temps :`,
        `<b>-e</b> : présent (il achète) · <b>-er</b> : infinitif (acheter) · <b>-é</b> : participe passé (il a acheté).`,
        `Devant un <b>e muet</b>, le radical change : acheter → il ach<b>è</b>te ; protéger → il prot<b>è</b>ge ; espérer → j'esp<b>è</b>re ; geler → il g<b>è</b>le.`,
        `Certains verbes <b>doublent</b> la consonne devant un e muet : appeler → il appe<b>ll</b>e ; jeter → il je<b>tt</b>e ; ruisseler → il ruisse<b>ll</b>e ; voleter → il vole<b>tt</b>e.`,
      ],
      idea: `<b>1.</b> Je trouve le verbe, la personne et le temps → <b>2.</b> je choisis e, é ou è → <b>3.</b> je vérifie le radical (accent, consonne doublée).`,
      traps: [
        `Quand la syllabe suivante se prononce, le radical garde son e ou son é : ach<b>e</b>ter, ach<b>e</b>té, prot<b>é</b>ger, prot<b>é</b>gé.`,
        `À l'impératif aussi : <i>Ne t'inqui<b>è</b>te pas !</i>`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Je choisis e, é ou è</figcaption><table class="ctab homtab"><tbody><tr><td>-e</td><td>présent : il achète</td></tr><tr><td>-er</td><td>infinitif : acheter</td></tr><tr><td>-é</td><td>participe passé : il a acheté</td></tr></tbody></table></figure>` }, tense('acheter', 'pr', '3s'), tense('appeler', 'pr', '3s')],
    },
    procedure: [
      { title: 'Je trouve le verbe', text: `Je trouve le verbe, je repère la personne et le temps.<br><i>J'achèt___ une console de jeu.</i> → acheter, je, présent.` },
      { title: 'Je choisis la terminaison en e, é ou è', text: `• présent : <b>-e</b> → j'achèt<b>e</b><br>• infinitif : <b>-er</b> → Je vais achet<b>er</b> un appartement.<br>• participe passé : <b>-é</b> → Il a achet<b>é</b> un sandwich.` },
      { title: 'Je vérifie le sens et l\'orthographe', text: `Je vérifie le radical : devant un e muet, <b>è</b> (il achète, il protège) ou consonne doublée (il appelle, il jette) ; sinon, le radical ne change pas (acheter, protégé).` },
      { title: 'J\'écris et je relis', text: `J'écris le verbe et je relis toute la phrase.<br><i>La lionne protège ses petits. · Cette grange va nous protéger de la pluie. · L'écharpe a protégé mon cou du froid.</i>` },
    ],
  },

  // ───────────────────────── 08
  '08': {
    retiens: {
      points: [
        `Quand j'entends un son nasal (on, om, en, em, an, am, in, im, un, um…), je regarde la lettre qui suit.`,
        `Devant <b>m, b, p</b>, j'écris <b>m</b> : to<b>m</b>ber, co<b>m</b>pter, e<b>m</b>porter, i<b>m</b>possible, cha<b>m</b>bre, e<b>m</b>mener.`,
        `Dans les autres cas, j'écris <b>n</b> : co<b>n</b>te, lo<b>n</b>g, po<b>n</b>ton, e<b>n</b>lever, me<b>n</b>ton.`,
      ],
      idea: `La lettre qui suit est-elle <b>m, b ou p</b> ? Oui → j'écris <b>m</b>. Non → j'écris <b>n</b>.`,
      traps: [
        `Exceptions : bo<b>n</b>bon, bo<b>n</b>bonne, embo<b>n</b>point, néa<b>n</b>moins.`,
        `Si je n'entends pas de son nasal, la règle ne s'applique pas : ra<b>m</b>asser, co<b>mm</b>ent, mo<b>n</b>iteur, je dois connaître le mot.`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Choisir entre n et m</figcaption><table class="ctab homtab"><tbody><tr><td>m devant m, b, p</td><td>tomber, compter, emporter, chambre</td></tr><tr><td>n dans les autres cas</td><td>conte, long, ponton, enlever</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'J\'entends le son', text: `J'entends un son nasal : on, om, en, em, an, am, in, im, un, um…<br><i>c…teur, t…ber, ch…bre</i>` },
      { title: 'Je regarde la lettre qui suit', text: `La lettre qui suit est-elle <b>m, b ou p</b> ?<br><i>t…<b>b</b>er → b · c…<b>t</b>eur → t · ch…<b>b</b>re → b</i>` },
      { title: 'Je choisis m ou n', text: `Oui → j'écris <b>m</b> : tomber, compter, emporter, impossible, chambre.<br>Non → j'écris <b>n</b> : conte, long, ponton, enlever, menton.<br>Exceptions : bonbon, bonbonne, embonpoint, néanmoins.` },
      { title: 'J\'écris et je relis', text: `Quand j'entends le son nasal, j'écris <b>m</b> devant m, b ou p, et j'écris <b>n</b> dans les autres cas.<br><i>Le conteur a fait tomber sa montre. · Ce combat a commencé dans une petite chambre.</i>` },
    ],
  },

  // ───────────────────────── 09
  '09': {
    retiens: {
      points: [
        `<b>ce, cet, cette, ces</b> sont des <b>déterminants démonstratifs</b> : ils sont devant un nom et servent à montrer (ce livre, cet arbre, cette maison, ces enfants).`,
        `<b>son, sa, ses</b> sont des <b>déterminants possessifs</b> : l'objet est à lui ou à elle (sa sœur, ses jouets).`,
        `<b>se</b> (ou <b>s'</b>) est un <b>pronom</b> placé devant un verbe pronominal : il <b>se</b> lève, elle <b>s'</b>est lavée (je me lève, tu te lèves).`,
        `<b>c'</b> veut dire « cela » : <b>c'</b>est beau = cela est beau. <b>ça</b> veut dire « cela » : <b>ça</b> brille = cela brille.`,
        `<b>ce</b> peut aussi être un pronom : <b>ce</b> qui, <b>ce</b> que, <b>ce</b> sont… ; <b>celui, celle, ceux, celles</b> s'écrivent avec c.`,
      ],
      idea: `Je cherche le <b>rôle</b> du mot : déterminant qui montre → <b>c</b> ; déterminant « à lui, à elle » → <b>s</b> ; pronom devant un verbe pronominal → <b>s</b> ; « cela » → <b>c</b> ou <b>ç</b>.`,
      traps: [
        `<b>ces / ses</b> : ces enfants-là (je montre) ≠ ses enfants (les siens).`,
        `<b>c'est / s'est</b> : c'est = cela est ; s'est est suivi d'un participe passé (il s'est levé).`,
        `<b>ça / sa</b> : ça = cela ; sa = la sienne. Ça prend une cédille et un accent grave.`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>s ou c ?</figcaption><table class="ctab homtab"><tbody><tr><td>ce, cet, cette, ces</td><td>je montre : ce…-là (ce chien, ces chiens-là)</td></tr><tr><td>sa, ses</td><td>à lui, à elle : la sienne, les siens</td></tr><tr><td>se, s'</td><td>verbe pronominal : je me…, tu te…, il se…</td></tr><tr><td>c', ça</td><td>cela : c'est = cela est ; ça = cela</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je lis et je repère le mot', text: `Je lis toute la phrase et je repère le mot manquant.<br><i>Il …'est caché derrière …e mur.</i>` },
      { title: 'Je cherche son rôle', text: `Est-il devant un nom (déterminant) ? Devant un verbe pronominal (pronom) ? Veut-il dire « cela » ?<br><i>…'est caché : verbe pronominal (se cacher) · …e mur : devant un nom, je montre.</i>` },
      { title: 'Je choisis s, c ou ç', text: `Je montre → <b>c</b> ; à lui, à elle → <b>s</b> ; pronom devant un verbe pronominal → <b>s</b> ; cela → <b>c</b> (c'est) ou <b>ç</b> (ça).<br><i>Il <b>s</b>'est caché derrière <b>c</b>e mur.</i>` },
      { title: 'Je relis pour vérifier', text: `Je remplace pour vérifier : ce mur-là ✓ ; il <b>s</b>'est caché → je <b>m</b>e suis caché ✓.<br><i>C'est son frère qui s'est caché derrière ce mur.</i>` },
    ],
  },

  // ───────────────────────── 10
  '10': {
    retiens: {
      points: [
        `Employé avec l'auxiliaire <b>être</b>, le participe passé s'accorde en genre et en nombre avec le <b>sujet</b> : la neige est tomb<b>ée</b> ; les enfants sont rentr<b>és</b>.`,
        `Employé avec l'auxiliaire <b>avoir</b>, le participe passé ne s'accorde <b>jamais avec le sujet</b>.`,
        `Avec <b>avoir</b>, il s'accorde avec le <b>COD</b> seulement si le COD est placé <b>avant</b> le verbe : la question qu'il a pos<b>ée</b> ; ces chansons, nous les avons chant<b>ées</b>.`,
        `Si le COD est placé après le verbe, ou s'il n'y a pas de COD, le participe passé ne s'accorde pas : il a pos<b>é</b> une question.`,
      ],
      idea: `<b>Être</b> → j'accorde avec le sujet. <b>Avoir</b> → je cherche le COD : placé <b>avant</b> → j'accorde avec lui ; sinon → pas d'accord.`,
      traps: [
        `Avec avoir, je n'accorde pas avec le sujet : les filles ont <b>mangé</b> (et non « mangées »).`,
        `Pour entendre la terminaison, je mets le participe au féminin : pris → pri<b>s</b>e, fait → fai<b>t</b>e.`,
        `Le COD placé avant est souvent annoncé par <b>que (qu')</b> ou par un pronom <b>l', le, la, les</b>.`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>L'accord du participe passé</figcaption><table class="ctab homtab"><tbody><tr><td>avec être</td><td>accord avec le sujet : la porte est restée ouverte</td></tr><tr><td>avec avoir, COD avant</td><td>accord avec le COD : la question qu'il a posée</td></tr><tr><td>avec avoir, COD après ou pas de COD</td><td>pas d'accord : il a posé une question</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je repère l\'auxiliaire', text: `Le participe passé est-il employé avec <b>être</b> ou avec <b>avoir</b> ?<br><i>La carte que je lui ai envoy… → auxiliaire avoir (ai).</i>` },
      { title: 'Je cherche le COD', text: `Avec avoir, je cherche le COD (j'ai envoyé quoi ?) et je regarde s'il est placé <b>avant</b> le verbe.<br><i>J'ai envoyé quoi ? → la carte (que) : placé avant.</i>` },
      { title: 'J\'accorde', text: `Être → avec le sujet. Avoir + COD avant → avec le COD. Sinon → pas d'accord.<br><i>la carte : féminin singulier → envoy<b>ée</b>.</i>` },
      { title: 'Je vérifie (la flèche)', text: `Je trace une flèche du participe passé vers le mot avec lequel il s'accorde.<br><i>La carte que je lui ai envoyée ← la carte.</i>` },
    ],
  },

  // ───────────────────────── 11
  '11': {
    retiens: {
      points: [
        `Les noms et adjectifs en <b>-al</b> font leur pluriel en <b>-aux</b> : un cheval, des chevaux ; un journal local, des journaux locaux. Exceptions (+s) : bal, carnaval, chacal, festival, récital, régal.`,
        `Les noms en <b>-eau, -au, -eu</b> prennent un <b>x</b> : des bateaux, des tuyaux, des jeux. Exceptions (+s) : landau, sarrau, pneu, bleu, émeu.`,
        `Les noms en <b>-ou</b> prennent un <b>s</b> : des trous, des clous. Sept noms prennent un <b>x</b> : bijou, caillou, chou, genou, hibou, joujou, pou.`,
        `Les noms en <b>-ail</b> prennent un <b>s</b> : des détails, des éventails. Quelques-uns font <b>-aux</b> : travail, vitrail, corail, émail, bail, soupirail, vantail.`,
        `Pluriels irréguliers : un œil → des <b>yeux</b> ; le ciel → les <b>cieux</b>. Les mots terminés par <b>s, x, z</b> ne changent pas : un nez, des nez.`,
      ],
      idea: `Je retrouve le <b>singulier</b>, je regarde sa <b>fin</b>, j'applique la règle et je pense aux <b>exceptions</b>.`,
      traps: [
        `Les exceptions sont à apprendre par cœur : des bals, des pneus, des bijoux, des travaux.`,
        `Au féminin, les adjectifs en -al sont réguliers : des fêtes nationales (mais des hymnes nationaux).`,
      ],
      viz: [{ t: 'html', html: `<figure class="ctab-wrap"><figcaption>Les pluriels particuliers</figcaption><table class="ctab homtab"><tbody><tr><td>-al → -aux</td><td>chevaux, journaux · sauf bals, carnavals, chacals, festivals, récitals, régals</td></tr><tr><td>-eau, -au, -eu → +x</td><td>bateaux, tuyaux, jeux · sauf landaus, sarraus, pneus, bleus, émeus</td></tr><tr><td>-ou → +s</td><td>trous, clous · sauf bijoux, cailloux, choux, genoux, hiboux, joujoux, poux</td></tr><tr><td>-ail → +s</td><td>détails · sauf travaux, vitraux, coraux, émaux, baux, soupiraux, vantaux</td></tr><tr><td>irréguliers</td><td>yeux, cieux</td></tr></tbody></table></figure>` }],
    },
    procedure: [
      { title: 'Je retrouve le singulier', text: `Je repère le nom (ou l'adjectif) au pluriel et je retrouve son singulier.<br><i>Les … franchissent l'obstacle → un cheval.</i>` },
      { title: 'Je regarde la fin du mot', text: `Le singulier se termine-t-il par -al, -eau, -au, -eu, -ou, -ail ?<br><i>cheval → -al</i>` },
      { title: 'J\'applique la règle', text: `J'applique la règle et je vérifie que le mot n'est pas une exception.<br><i>-al → -aux : des chevaux (cheval n'est pas une exception).</i>` },
      { title: 'Je relis', text: `Je relis le groupe nominal et la phrase en entier : le verbe et les adjectifs sont-ils aussi au pluriel ?<br><i>Les chevaux noirs franchissent l'obstacle.</i>` },
    ],
  },
};

export const NOTIONS = PROG.map(([id, title, short]) => ({ id, n: Number(id), title, short, ready: !!CONTENT[id], ...CONTENT[id] }));
export const READY = NOTIONS.filter((n) => n.ready);
export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
