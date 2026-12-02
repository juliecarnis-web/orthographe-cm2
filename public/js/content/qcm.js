// QCM de concepts : définitions, vocabulaire et règles à connaître avant d'appliquer la procédure.
// Chaque question : [énoncé, bonne réponse, [3 mauvaises réponses], explication « À retenir »].
// Pour ajouter une question : ajouter une ligne dans la notion concernée (réponses toutes différentes).
// Questions rédigées à partir des mémos et des slides : toutes à valider par l'enseignante.
import { shuffle } from '../lib.js';

export const QCM = {
  '06': [
    ['Pour choisir entre -er et -é, je remplace le verbe par…', 'mordre ou mordu', ['manger ou mangé', 'finir ou fini', 'être ou avoir'], 'Je prends un verbe du 3e groupe : <b>mordre</b> (infinitif) ou <b>mordu</b> (participe passé).'],
    ['Si « mordre » convient, j\'écris…', 'l\'infinitif en -er', ['le participe passé en -é', 'l\'imparfait en -ait', 'le présent en -e'], 'mordre = infinitif → <b>-er</b>.'],
    ['Si « mordu » convient, j\'écris…', 'le participe passé en -é', ['l\'infinitif en -er', 'le futur en -ra', 'le présent en -ez'], 'mordu = participe passé → <b>-é</b>.'],
    ['« Papa nous laisse grimp__ » →', 'grimper', ['grimpé', 'grimpée', 'grimpez'], 'Papa nous laisse <b>mordre</b> ✓ → infinitif : grimper.'],
    ['« J\'ai cass__ mon crayon » →', 'cassé', ['casser', 'cassez', 'cassait'], 'J\'ai <b>mordu</b> ✓ → participe passé : cassé.'],
    ['Après une préposition (à, de, pour, sans), le verbe est…', 'à l\'infinitif', ['au participe passé', 'au présent', 'à l\'imparfait'], 'Avant de quitt<b>er</b>, pour gagn<b>er</b>, sans hésit<b>er</b>.'],
    ['Après « aller », « vouloir », « pouvoir », « falloir », le verbe est…', 'à l\'infinitif', ['au participe passé', 'au futur', 'au présent'], 'Nous allons chant<b>er</b>, il faut ferm<b>er</b>.'],
    ['Après l\'auxiliaire avoir, j\'écris…', 'le participe passé', ['l\'infinitif', 'le présent', 'l\'imparfait'], 'Le ballon a éclat<b>é</b> : action terminée.'],
    ['« La voiture est gar__ devant la maison » →', 'garée', ['garer', 'garé', 'garés'], 'Avec être, le participe passé s\'accorde avec le sujet « la voiture » (féminin) → gar<b>ée</b>.'],
    ['« Les pompiers sont arriv__ » →', 'arrivés', ['arriver', 'arrivé', 'arrivées'], 'Avec être : accord avec « les pompiers » (masculin pluriel) → arriv<b>és</b>.'],
    ['« Il faut pens__ à arroser les fleurs » →', 'penser', ['pensé', 'pensez', 'pensée'], 'Il faut <b>mordre</b> ✓ → infinitif : penser.'],
  ],
  '07': [
    ['À la fin d\'un verbe au présent (il achète), j\'écris…', '-e', ['-er', '-é', '-ez'], 'Présent : <b>-e</b> (il achète).'],
    ['À l\'infinitif, un verbe du 1er groupe se termine par…', '-er', ['-e', '-é', '-ez'], 'Infinitif : <b>-er</b> (acheter).'],
    ['Le participe passé d\'un verbe du 1er groupe se termine par…', '-é', ['-e', '-er', '-è'], 'Participe passé : <b>-é</b> (il a acheté).'],
    ['« J\'ach_te » : quel accent ?', 'achète', ['achéte', 'achete', 'achête'], 'Devant un e muet, le e devient <b>è</b> : j\'achète.'],
    ['« Je vais ach_ter » : quel accent ?', 'acheter', ['achèter', 'achéter', 'achêter'], 'La syllabe suivante se prononce : le radical garde <b>e</b> → acheter.'],
    ['« La lionne prot_ge ses petits » →', 'protège', ['protége', 'protege', 'protêge'], 'Devant un e muet, é devient <b>è</b> : elle protège.'],
    ['« Cette grange va nous prot_ger » →', 'protéger', ['protèger', 'proteger', 'protêger'], 'À l\'infinitif, le radical garde <b>é</b> : protéger.'],
    ['« Ma sœur appe__e le chat » →', 'appelle', ['appele', 'appèle', 'apelle'], 'Appeler double le l devant un e muet : elle appe<b>ll</b>e.'],
    ['« Le papillon vole__e » →', 'volette', ['volete', 'volléte', 'vollete'], 'Voleter double le t devant un e muet : il vole<b>tt</b>e.'],
    ['« Ne t\'inqui_te pas ! » →', 'inquiète', ['inquiéte', 'inquiete', 'inquiéter'], 'Impératif : devant un e muet, é devient <b>è</b> → inquiète.'],
    ['« J\'ai répét__ ma pièce » →', 'répété', ['répète', 'répéter', 'répèté'], 'Après « j\'ai » : participe passé <b>répété</b> (le radical garde é).'],
  ],
  '09': [
    ['« ce, cet, cette, ces » sont des…', 'déterminants démonstratifs', ['déterminants possessifs', 'pronoms personnels', 'adjectifs'], 'Ils sont devant un nom et servent à <b>montrer</b> : ce livre-là.'],
    ['« son, sa, ses » sont des…', 'déterminants possessifs', ['déterminants démonstratifs', 'pronoms démonstratifs', 'verbes'], 'L\'objet est <b>à lui ou à elle</b> : sa sœur = la sienne.'],
    ['Dans « il se lève », « se » est…', 'un pronom', ['un déterminant', 'un nom', 'un adverbe'], '<b>se</b> est un pronom devant un verbe pronominal : je <b>me</b> lève, il <b>se</b> lève.'],
    ['« C\'est beau » : « c\' » veut dire…', 'cela', ['se', 'son', 'ces'], 'c\'est = <b>cela</b> est.'],
    ['Quelle phrase est correcte ?', 'Ça brille au soleil.', ['Sa brille au soleil.', 'Ca brille au soleil.', 'Çà brille au soleil.'], '<b>ça</b> = cela : cela brille.'],
    ['Quelle phrase est correcte ?', 'Il s\'est caché.', ['Il c\'est caché.', 'Il ses caché.', 'Il cest caché.'], 'se cacher : il <b>s\'</b>est caché (je me suis caché).'],
    ['« … enfants-là sont mes voisins » →', 'Ces', ['Ses', 'Ce', 'Se'], 'Je montre : <b>ces</b> enfants-là.'],
    ['« Léa range … affaires » (les siennes) →', 'ses', ['ces', 'c\'est', 's\'est'], 'Les affaires sont à elle : <b>ses</b> affaires.'],
    ['Devant un nom masculin qui commence par une voyelle, j\'écris…', 'cet', ['cette', 'ce', 'cet\''], 'cet arbre, cet oiseau.'],
    ['« Le chat joue avec … balle » (la sienne) →', 'sa', ['ça', 'ce', 'cette'], 'La balle est à lui : <b>sa</b> balle.'],
    ['« celui, celle, ceux » s\'écrivent avec…', 'c', ['s', 'ç', 'ss'], '<b>celui</b>, <b>celle</b>, <b>ceux</b>, <b>celles</b> : pronoms démonstratifs avec c.'],
  ],
  '10': [
    ['Avec l\'auxiliaire être, le participe passé s\'accorde avec…', 'le sujet', ['le COD', 'le verbe', 'rien'], 'Être → accord avec le <b>sujet</b> : la neige est tombée.'],
    ['Avec l\'auxiliaire avoir, le participe passé s\'accorde avec le sujet…', 'jamais', ['toujours', 'au pluriel seulement', 'au féminin seulement'], 'Avec avoir, <b>jamais</b> d\'accord avec le sujet.'],
    ['Avec avoir, le participe passé s\'accorde avec le COD quand…', 'le COD est placé avant le verbe', ['le COD est placé après le verbe', 'il n\'y a pas de COD', 'le sujet est au pluriel'], 'COD <b>avant</b> → accord : la question qu\'il a posée.'],
    ['« Les filles ont mang… des crêpes » →', 'mangé', ['mangées', 'mangés', 'mangée'], 'Avoir, COD après (des crêpes) → pas d\'accord : <b>mangé</b>.'],
    ['« La neige est tomb… » →', 'tombée', ['tombé', 'tombés', 'tombées'], 'Être → accord avec « la neige » : <b>tombée</b>.'],
    ['« La carte que j\'ai envoy… » →', 'envoyée', ['envoyé', 'envoyés', 'envoyer'], 'COD « que » (= la carte) placé avant → <b>envoyée</b>.'],
    ['Dans « La question qu\'il a posée », le COD est…', 'qu\' (la question)', ['il', 'a', 'posée'], 'Il a posé quoi ? → <b>qu\'</b>, mis pour « la question ».'],
    ['« Les enfants sont rentr… » →', 'rentrés', ['rentré', 'rentrées', 'rentrer'], 'Être → accord avec « les enfants », masculin pluriel : <b>rentrés</b>.'],
    ['Pour savoir si « pris » prend un s, je peux…', 'le mettre au féminin (prise)', ['le mettre à l\'infinitif', 'chercher le sujet', 'regarder le temps'], 'Au féminin, j\'entends la lettre finale : pri<b>s</b>e.'],
    ['« Les erreurs que j\'ai fait… » →', 'faites', ['fait', 'faits', 'faite'], 'COD « que » (= les erreurs, féminin pluriel) avant → <b>faites</b>.'],
    ['Pour vérifier mon accord, je trace…', 'une flèche vers le mot avec lequel il s\'accorde', ['un trait sous le verbe', 'un cercle autour du sujet', 'une croix sur le COD'], 'La flèche relie le participe passé au mot qui commande l\'accord.'],
  ],
  '11': [
    ['Les noms en -al font en général leur pluriel en…', '-aux', ['-als', '-aus', '-ales'], 'un cheval → des chev<b>aux</b>.'],
    ['Quel nom en -al prend un s au pluriel ?', 'festival', ['cheval', 'journal', 'animal'], 'Exceptions : bal, carnaval, chacal, <b>festival</b>, récital, régal.'],
    ['Les noms en -eau prennent au pluriel…', 'un x', ['un s', 'rien', '-aux'], 'un bateau → des bateau<b>x</b>.'],
    ['Quel pluriel est correct ?', 'des pneus', ['des pneux', 'des pneu', 'des pneaux'], '<b>pneu</b> est une exception : il prend un s.'],
    ['Les noms en -ou prennent en général…', 'un s', ['un x', '-aux', 'rien'], 'un trou → des trou<b>s</b>.'],
    ['Lequel de ces noms en -ou prend un x ?', 'bijou', ['trou', 'clou', 'kangourou'], 'Les 7 : <b>bijou</b>, caillou, chou, genou, hibou, joujou, pou.'],
    ['Quel pluriel est correct ?', 'des travaux', ['des travails', 'des travals', 'des travaus'], '<b>travail</b> fait partie des mots en -ail en -aux.'],
    ['Quel pluriel est correct ?', 'des détails', ['des détaux', 'des détailx', 'des détail'], 'Les mots en -ail prennent le plus souvent un <b>s</b>.'],
    ['Le pluriel de « œil » est…', 'yeux', ['œils', 'œilx', 'yeus'], 'Pluriel irrégulier : un œil, des <b>yeux</b>.'],
    ['Le pluriel de « un nez » est…', 'des nez', ['des nezs', 'des nezx', 'des nés'], 'Les mots en s, x, z <b>ne changent pas</b> au pluriel.'],
    ['Pour écrire un pluriel particulier, je regarde d\'abord…', 'la fin du mot au singulier', ['la première lettre', 'le verbe', 'le nombre de syllabes'], 'La fin du singulier (-al, -eau, -ou, -ail…) donne la règle.'],
  ],
  '08': [
    ['Devant m, b, p, j\'écris…', 'm', ['n', 'mm', 'nn'], 'Devant <b>m, b, p</b> : m (tomber, compter, emmener).'],
    ['Devant les autres consonnes, j\'écris…', 'n', ['m', 'mm', 'nn'], 'Dans les autres cas : <b>n</b> (conte, long, menton).'],
    ['Quel mot est bien écrit ?', 'chambre', ['chanbre', 'chammbre', 'chamre'], 'Devant b → <b>m</b> : chambre.'],
    ['Quel mot est bien écrit ?', 'menton', ['memton', 'mentom', 'memtom'], 'Devant t → <b>n</b> : menton.'],
    ['Quel mot est bien écrit ?', 'impossible', ['inpossible', 'imposible', 'inposible'], 'Devant p → <b>m</b> : impossible.'],
    ['Quel mot est bien écrit ?', 'emmener', ['enmener', 'emener', 'ennemener'], 'Devant m → <b>m</b> : emmener.'],
    ['Quel mot est une exception ?', 'bonbon', ['tomber', 'chambre', 'compter'], 'bo<b>n</b>bon : n devant b (exception).'],
    ['Pour choisir entre n et m, je regarde…', 'la lettre qui suit', ['la lettre qui précède', 'la fin du mot', 'le nombre de syllabes'], 'La lettre qui suit est-elle m, b ou p ?'],
    ['Dans « ramasser », pourquoi la règle ne s\'applique-t-elle pas ?', 'on n\'entend pas de son nasal', ['c\'est une exception', 'c\'est un verbe', 'le mot est trop long'], 'ra-mas-ser : pas de son nasal, je dois connaître le mot.'],
    ['Quel mot est bien écrit ?', 'emporter', ['enporter', 'emportter', 'anporter'], 'Devant p → <b>m</b> : emporter.'],
    ['Quel mot est bien écrit ?', 'tante', ['tamte', 'tantte', 'tannte'], 'Devant t → <b>n</b> : tante.'],
  ],
  '03': [
    ['Un nom masculin qui se termine par le son /ɛj/ s\'écrit…', '-eil', ['-eille', '-eile', '-ail'], 'Masculin → <b>-eil</b> : le sommeil, le réveil.'],
    ['Un nom féminin qui se termine par le son /aj/ s\'écrit…', '-aille', ['-ail', '-aile', '-ailles'], 'Féminin → <b>-aille</b> : une paille, une bataille.'],
    ['Quel mot est bien écrit ?', 'un fauteuil', ['un fauteuille', 'un fauteil', 'un fautueil'], '« fauteuil » est masculin → <b>-euil</b>.'],
    ['Quel mot est bien écrit ?', 'une oreille', ['une oreil', 'une oreile', 'une oreuille'], '« oreille » est féminin → <b>-eille</b>.'],
    ['Pour choisir la terminaison d\'un nom, je cherche d\'abord…', 'son genre', ['son nombre de syllabes', 'sa première lettre', 'le verbe de la phrase'], 'Je mets « un » ou « une » devant le nom : masculin → -il, féminin → -ille.'],
    ['« l\'oseille » : comment trouver le genre ?', 'je dis « une oseille »', ['je regarde le « l\' »', 'je compte les lettres', 'je regarde le verbe'], '« l\' » ne montre pas le genre : je cherche le nom avec un ou une.'],
    ['Après c ou g, le son « euil » s\'écrit…', '-ueil', ['-euil', '-euille', '-ueille'], 'Un acc<b>ueil</b>, un rec<b>ueil</b>, l\'org<b>ueil</b> : le u reste devant le e.'],
    ['Quel mot est un cas particulier ?', 'un portefeuille', ['un fauteuil', 'une feuille', 'un écureuil'], 'Les noms formés avec « feuille » gardent <b>-euille</b>, même au masculin.'],
    ['Dans « Il se ___ tôt », il faut écrire…', 'réveille', ['réveil', 'réveile', 'réveils'], 'C\'est un <b>verbe conjugué</b> (se réveiller) : toujours -ill- → il se réveille.'],
    ['« Le ___ de la classe » (le son /aj/) s\'écrit…', 'travail', ['travaille', 'travaile', 'travails'], '« le travail » est un nom masculin → <b>-ail</b> (il travaille : verbe).'],
    ['Quel mot est bien écrit ?', 'des nouilles', ['des nouils', 'des nouille', 'des nouilless'], 'une nouille → des nouille<b>s</b> : je n\'oublie pas le s du pluriel.'],
  ],
  '04': [
    ['Dans le groupe nominal, l\'adjectif s\'accorde avec…', 'le nom qu\'il précise', ['le verbe', 'le sujet de la phrase', 'le mot le plus proche'], 'L\'adjectif s\'accorde toujours avec le <b>nom noyau</b> qu\'il précise.'],
    ['L\'adjectif s\'accorde…', 'en genre et en nombre', ['seulement en genre', 'seulement en nombre', 'en temps et en personne'], 'Genre (masculin / féminin) et nombre (singulier / pluriel).'],
    ['Pour trouver le nom que l\'adjectif précise, je demande…', '« Qui (qu\'est-ce qui) est… ? »', ['« Où ? »', '« Quand ? »', '« Comment ? »'], 'Qui est blonde ? → la fillette.'],
    ['« une souris (gris) » →', 'une souris grise', ['une souris gris', 'une souris grises', 'une souris grisse'], '« souris » est féminin singulier (une souris) → <b>grise</b>.'],
    ['« des chiens (blessé) » →', 'des chiens blessés', ['des chiens blessé', 'des chiens blessées', 'des chiens blessée'], 'masculin pluriel → <b>blessés</b>.'],
    ['Le féminin de « heureux » est…', 'heureuse', ['heureuxe', 'heureuze', 'heureusse'], '-x devient <b>-se</b>.'],
    ['Le féminin de « sportif » est…', 'sportive', ['sportife', 'sportiffe', 'sportiv'], '-f devient <b>-ve</b>.'],
    ['« un (beau) arbre » →', 'un bel arbre', ['un beau arbre', 'un belle arbre', 'un beaux arbre'], 'Devant un nom masculin qui commence par une voyelle : <b>bel</b>.'],
    ['« des pommes (doux) » →', 'des pommes douces', ['des pommes doux', 'des pommes douses', 'des pommes douce'], 'doux → <b>douce</b> au féminin, + s au pluriel.'],
    ['« souris » finit par s. Pour savoir si le nom est au pluriel, je regarde…', 'le déterminant', ['la dernière lettre', 'le verbe', 'la longueur du mot'], 'une souris (singulier), des souris (pluriel) : le <b>déterminant</b> me le dit.'],
    ['Quelle phrase est bien accordée ?', 'Le chat rayé poursuit une souris grise.', ['Le chat rayée poursuit une souris gris.', 'Le chat rayé poursuit une souris gris.', 'Le chat rayés poursuit une souris grise.'], 'chat : masculin singulier → rayé ; souris : féminin singulier → grise.'],
  ],
  '05': [
    ['Dans « Mamie fait de la gelée », « gelée » a un -e muet car c\'est…', 'un nom féminin', ['un verbe conjugué', 'un participe passé', 'un nom masculin'], '<b>la gelée</b> : nom féminin.'],
    ['Dans « Le facteur trie le courrier », « trie » a un -e muet car c\'est…', 'un verbe conjugué', ['un nom féminin', 'un participe passé', 'un infinitif'], 'trier → il <b>trie</b> : verbe conjugué au présent.'],
    ['Dans « La porte est restée ouverte », « restée » a un -e muet car c\'est…', 'un participe passé accordé', ['un nom féminin', 'un verbe à l\'infinitif', 'un adjectif masculin'], 'Avec être, le participe passé s\'accorde avec le sujet « la porte » (féminin).'],
    ['Quel mot n\'a PAS de -e muet ?', 'le pré', ['la fumée', 'la purée', 'la marée'], '« le pré » est un nom masculin : pas de -e.'],
    ['Quel nom féminin s\'écrit SANS -e ?', 'la beauté', ['la fumée', 'la montée', 'la pensée'], 'Les noms féminins en <b>-té</b> ou <b>-tié</b> n\'ont pas de e : la beauté, l\'amitié.'],
    ['Dans « Nous allons prépar__ le repas », j\'écris…', 'préparer', ['préparée', 'prépare', 'préparé'], 'Après « aller », le verbe est à l\'<b>infinitif</b> : préparer (pas de -e muet).'],
    ['Dans « Il a ferm__ les fenêtres », j\'écris…', 'fermé', ['fermée', 'fermer', 'fermes'], 'Avec avoir, le participe passé ne s\'accorde pas avec le sujet : <b>fermé</b>.'],
    ['Quel nom masculin s\'écrit pourtant avec -ée ?', 'un musée', ['un pré', 'un marché', 'un café'], '<b>musée</b>, lycée, trophée : exceptions à connaître.'],
    ['Dans « Sur le manège, Léo ___ de joie » (crier), j\'écris…', 'crie', ['cri', 'crit', 'cries'], 'crier → il <b>crie</b> : le verbe garde le e.'],
    ['Dans « Léo ___ aux éclats » (rire), j\'écris…', 'rit', ['rie', 'ri', 'ris'], 'rire → il <b>rit</b> : pas de -e.'],
    ['Les trois raisons d\'un -e muet final sont…', 'nom féminin, verbe conjugué, participe passé accordé', ['nom masculin, adjectif, adverbe', 'infinitif, participe passé, nom', 'pluriel, féminin, présent'], 'Je me demande : nom féminin ? verbe conjugué ? participe passé accordé ?'],
  ],
  '00': [
    ['Dans « Léa ___ oublié son manteau », il faut écrire…', 'a', ['à', 'as', 'ah'], 'Je peux dire « Léa <b>avait</b> oublié son manteau » : c\'est le verbe avoir → <b>a</b>.'],
    ['« à » avec un accent est…', 'une préposition', ['le verbe avoir', 'un déterminant', 'un nom'], '<b>à</b> est une préposition : je ne peux pas le remplacer par « avait ».'],
    ['Pour savoir s\'il faut écrire « a », je le remplace par…', 'avait', ['était', 'ici', 'ou bien'], '<b>a</b> est le verbe avoir : je peux dire <b>avait</b>.'],
    ['« là » (avec un accent) indique…', 'un lieu', ['un choix', 'une personne', 'une action'], '<b>là</b> indique un lieu : je peux souvent dire <b>ici</b>.'],
    ['Dans « Je vois la chatte, je ___ regarde », il faut écrire…', 'la', ['là', 'l\'a', 'las'], '« la » reprend « la chatte » : c\'est un <b>pronom</b> (je peux dire « je le regarde »).'],
    ['« ou » (sans accent) indique…', 'un choix', ['un lieu', 'un moment', 'une personne'], '<b>ou</b> indique un choix : je peux dire <b>ou bien</b>.'],
    ['Dans « Le jour ___ tu es venu », il faut écrire…', 'où', ['ou', 'ou bien', 'là'], '<b>où</b> indique un lieu ou un <b>moment</b> : ici, un moment.'],
    ['Comment s\'écrit le mot qui sert à montrer ou à présenter ?', 'voilà', ['voila', 'voi là', 'vois-la'], '<b>voilà</b> : un seul mot, avec un accent grave sur le à.'],
    ['Dans « Le gâteau ? Tom ___ mangé », il faut écrire…', 'l\'a', ['la', 'là', 'l\'as'], 'Je peux dire « Tom <b>l\'avait</b> mangé » : l\' (le gâteau) + a (verbe avoir).'],
    ['Quelle phrase est bien écrite ?', 'Hugo a posé son sac à l’entrée.', ['Hugo à posé son sac a l’entrée.', 'Hugo a posé son sac a l’entrée.', 'Hugo à posé son sac à l’entrée.'], 'Hugo <b>a</b> posé (avait posé) son sac <b>à</b> l\'entrée (préposition).'],
    ['Dans « Pose ton cartable ___, près de la porte », il faut écrire…', 'là', ['la', 'l\'a', 'las'], 'C\'est un lieu : je peux dire « pose ton cartable <b>ici</b> » → <b>là</b>.'],
  ],
  '01': [
    ['Le verbe s\'accorde avec…', 'son sujet', ['son complément', 'le mot le plus proche', 'le nom qui le suit'], 'Le verbe s\'accorde en personne et en nombre avec son <b>sujet</b>.'],
    ['Pour trouver le sujet, je pose la question…', '« Qui est-ce qui… ? »', ['« Où ? »', '« Quand ? »', '« Comment ? »'], 'Le sujet répond à la question <b>« Qui est-ce qui… ? »</b> ou « Qu\'est-ce qui… ? ».'],
    ['Dans « Le bouquet de fleurs embellit la salle », le nom noyau du sujet est…', 'bouquet', ['fleurs', 'salle', 'le'], 'Le nom noyau est <b>bouquet</b> : « de fleurs » le complète. Le verbe s\'accorde avec le noyau.'],
    ['« Le groupe d’élèves » se remplace par…', 'il', ['ils', 'elles', 'nous'], 'Le noyau « groupe » est au singulier → <b>il</b> (le groupe d\'élèves prépare).'],
    ['« Ma sœur et moi » se remplace par…', 'nous', ['elles', 'ils', 'vous'], 'Moi + une autre personne = <b>nous</b> → ma sœur et moi préparons.'],
    ['Dans « Le boulanger nous vend du pain », le sujet est…', 'le boulanger', ['nous', 'du pain', 'vend'], '« nous » est un <b>pronom écran</b> : c\'est le boulanger qui vend → il vend.'],
    ['Dans « Dans la cour jouent les enfants », le sujet est…', 'les enfants', ['la cour', 'jouent', 'dans la cour'], 'Ce sont les enfants qui jouent : le sujet est placé <b>après</b> le verbe.'],
    ['Quelle phrase est bien accordée ?', 'Les branches de cet arbre résistent au vent.', ['Les branches de cet arbre résiste au vent.', 'Les branches de cet arbre résistes au vent.', 'Les branche de cet arbre résiste au vent.'], 'Le noyau est « branches » (pluriel) → elles <b>résistent</b>.'],
    ['Avec « ils » ou « elles », au présent, les verbes en -er se terminent par…', '-ent', ['-e', '-es', '-ez'], 'Ils / elles : terminaison <b>-ent</b> (ils jouent), qui ne se prononce pas.'],
    ['Si je change le sujet d\'une phrase, je dois…', 'modifier les verbes qui dépendent de lui', ['changer le temps de la phrase', 'supprimer les compléments', 'garder les verbes tels quels'], 'Si je change un sujet, je modifie <b>tous les verbes</b> qui dépendent de lui.'],
    ['« Léa et Tom » se remplace par…', 'ils', ['il', 'elle', 'vous'], 'Plusieurs sujets = un pluriel → <b>ils</b> (Léa et Tom partent).'],
  ],
  '02': [
    ['Des homophones sont des mots qui…', 'se prononcent pareil mais s’écrivent différemment', ['s’écrivent pareil mais se prononcent différemment', 'ont toujours le même sens', 'sont toujours des verbes'], 'Les homophones se prononcent de la même façon, mais leur sens et leur écriture diffèrent.'],
    ['Pour savoir s\'il faut écrire « est », je le remplace par…', 'était', ['avait', 'et puis', 'il'], '<b>est</b> est le verbe être : je peux dire <b>était</b>.'],
    ['Pour savoir s\'il faut écrire « ont », je le remplace par…', 'avaient', ['étaient', 'avait', 'il'], '<b>ont</b> est le verbe avoir : je peux dire <b>avaient</b>.'],
    ['« et » (sans s ni t) est…', 'un mot de liaison', ['le verbe être', 'le verbe avoir', 'un pronom'], '<b>et</b> relie deux mots ou deux groupes : je peux dire <b>et puis</b>.'],
    ['Dans « ___ a gagné le match ! », il faut écrire…', 'On', ['Ont', 'Ils', 'Elles'], '<b>On</b> est un pronom sujet (je peux dire « il ») ; avec on, le verbe est à la 3ᵉ personne du singulier.'],
    ['« son » (sans t) est…', 'un déterminant possessif', ['le verbe être', 'un mot de liaison', 'une préposition'], '<b>son</b> → mon (à lui, à elle) ; <b>sont</b> → étaient (verbe être).'],
    ['Dans « Elle a pris son parapluie, ___ il ne pleut pas », il faut écrire…', 'mais', ['mes', 'met', 'mai'], '<b>mais</b> marque une opposition : je peux dire « pourtant ».'],
    ['Dans « ___ magnifique paysage ! », il faut écrire…', 'Quel', ['Quelle', 'Quels', 'Quelles'], '« paysage » est masculin singulier → <b>Quel</b>.'],
    ['Dans « La maîtresse ___ explique la règle », il faut écrire…', 'leur', ['leurs', 'l’heure', 'leure'], 'Devant un verbe, <b>leur</b> est un pronom (= à eux) : jamais de s.'],
    ['Dans « Les musiciens accordent ___ instruments », il faut écrire…', 'leurs', ['leur', 'l’heure', 'leure'], 'Devant un nom au pluriel, le déterminant possessif prend un s → <b>leurs</b> instruments.'],
    ['Après « tu », le verbe être s\'écrit…', 'es', ['est', 'et', 'ai'], 'Tu <b>es</b> (2ᵉ personne) ; il <b>est</b> (3ᵉ personne).'],
  ],
};

export const conceptTotal = (ids) => ids.reduce((a, id) => a + (QCM[id]?.length || 0), 0);

/** Une question de concepts sous forme d'« exercice » (même forme que les générateurs : kind 'choice'). */
export function buildConcept(id, idx, rng = Math.random) {
  const [q, ok, bad, why] = QCM[id][idx];
  const opts = shuffle(rng, [ok, ...bad]);
  return {
    notion: id, level: 0, concept: true, kind: 'choice', key: `qcm|${id}|${idx}`,
    instr: 'Choisis la bonne réponse.', q, why,
    choices: opts, correct: [opts.indexOf(ok)], choiceMsgs: opts.map(() => null),
    answerHtml: ok, solution: [why], solTitle: 'À retenir', viz: [],
    hint: 'Relis la leçon : « Je retiens ».',
  };
}

/** Série de questions : notions mélangées (ou l'une après l'autre), sans répétition, au plus `count`. */
export function buildConceptSet({ ids, count, spread = 'mix', rng = Math.random }) {
  const pools = ids.filter((id) => QCM[id]).map((id) => shuffle(rng, QCM[id].map((_, i) => i)).map((i) => [id, i]));
  const out = [];
  if (spread === 'block') {
    for (const p of pools) for (const [id, i] of p) { if (out.length < count) out.push(buildConcept(id, i, rng)); }
    return out;
  }
  while (out.length < count && pools.some((p) => p.length)) {
    for (const p of shuffle(rng, pools)) {
      if (out.length >= count) break;
      const next = p.pop();
      if (next) out.push(buildConcept(next[0], next[1], rng));
    }
  }
  return out;
}
