# Orthographe CM2

Application web d'entraînement en orthographe pour le CM2, jumelle de « Étude de la langue CM2 » : même architecture, mêmes modes, même charte. Seuls l'icône et la couleur changent (vert **#33702a**). Elle suit la progression d'orthographe de la classe (notions 00 à 11), les mémos de leçon, les slides « savoir-faire en 4 étapes » et le cahier d'orthographe. Les exercices sont fabriqués à partir des phrases des **textes étudiés en littérature** et des **cahiers** de la classe.

**État : étape 4 — les 12 notions sont prêtes** : **00** (à, là, où, voilà), **01** (accord sujet-verbe), **02** (mots qui se ressemblent), **03** (-ail, -eil, -euil), **04** (accords dans le GN), **05** (-e muet final), **06** (participe passé ou infinitif), **07** (finales verbales e, é, è), **08** (n ou m), **09** (s ou c : ce/se, ces/ses, c'est/s'est, ça/sa), **10** (accord du participe passé), **11** (pluriels particuliers).

- **Apprendre** : choix d'une ou plusieurs notions → *Je retiens* → *Ma méthode* (4 étapes) → *Exemple guidé* → *À toi de jouer* (5 exercices, coup de pouce, 2 essais, correction en 4 étapes).
- **Réviser** : QCM sur les règles de chaque leçon (11 questions par notion), avec « À retenir » après chaque réponse et un bilan.
- **S'entraîner** : séries adaptatives (≥ 80 % → niveau suivant, < 50 % → niveau précédent), chrono facultatif, bilan, « Refaire mes erreurs ».
- **En classe (TNI)** : plein écran, niveaux 1/2/3 côte à côte, minuteur, auto-réponse, son, lien de séance, récapitulatif imprimable.

Types d'exercices : **saisie**, **choix**, **clic sur les mots** (le sujet, le nom noyau, les verbes, « les mots que je peux remplacer par *avait* », « le mot mal écrit »), **tableau** (plusieurs trous dans une phrase ou dans un texte du cahier).

Application 100 % statique : pas de serveur, pas de compte, aucune donnée envoyée. La progression reste dans le navigateur (`localStorage`, clé `cm2-orthographe-v1`, différente de celle de l'étude de la langue).

## Déployer (GitHub + Vercel)

1. Créez un dépôt GitHub (par exemple `orthographe-cm2`) et envoyez-y le contenu de ce dossier :
   ```bash
   git init && git add . && git commit -m "Orthographe CM2"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/orthographe-cm2.git
   git push -u origin main
   ```
2. Sur [vercel.com](https://vercel.com) : **Add New… → Project**, puis importez le dépôt.
3. Laissez les réglages par défaut : `vercel.json` indique déjà **Output Directory = `public`**, sans commande de build. Cliquez sur **Deploy**.
4. Chaque `git push` sur `main` redéploie le site.

Pour tester en local : `npm start` (ou `python3 -m http.server -d public 8080`), puis ouvrez http://localhost:8080.

## Utilisation en classe (TNI)

| Touche | Action |
|---|---|
| Espace / Entrée | Montrer la réponse, puis écran suivant |
| ← / → | Écran précédent / suivant |
| P | Pause du chronomètre |
| + / − (ou ↑ / ↓) | Ajouter / retirer 5 s |
| M | Voir / masquer la méthode (après la réponse) |
| F | Plein écran |
| Échap | Quitter |

**Affichage** (même logique que l'application d'étude de la langue) : la phrase support est en grand et les propositions de réponse, plus petites, sont en bas. La taille du texte s'ajuste à l'écran pour tout faire tenir sans défilement. Mesures pour un TNI 1920 × 1080 avec un seul niveau : la phrase fait 94 à 176 px et les réponses 31 à 39 px. Sur un téléphone avec plusieurs niveaux côte à côte, le texte ne descend plus sous une taille lisible (17 px environ) et la page défile.

## Réglages « Support » et « Exercices bruts » (S'entraîner et En classe)

- **Support** : toutes les phrases, **courtes** (8 mots au plus), **moyennes** (9 à 14), **longues** (15 et plus), ou **extrait** (2 à 4 phrases). En extrait, « clique sur tous les… » se fait sur plusieurs phrases qui se suivent ; sinon, la phrase est replacée dans son extrait. Si une notion manque de phrases de la longueur demandée, l'app prend la plus proche et l'indique. Paramètre de lien : `p=toutes|courte|moyenne|longue|extrait`.
- **Exercices bruts** (« Les deux / Phrases des textes / Exercices bruts », paramètre `v=mix|textes|brut`) : notions **01, 03, 04, 05, 07, 08**. En 07 : flash de formes verbales (il …… (acheter) → achète ; je vais …… → acheter ; j'ai …… → acheté). En 08 : une liste de mots relue à compléter avec n ou m. En 03 et 05 : des noms à compléter avec leur déterminant (un port…, la fum…, le pr…). En 04 : un adjectif à accorder avec un nom choisi pour que le groupe ait du sens (des pommes … (doux)). En 01 : Un groupe sujet et un verbe à accorder, sans phrase : « Le bouquet de fleurs … (embellir · présent) ». Les 32 groupes sujets jouent sur le piège du nom le plus proche et sur les sujets coordonnés (*ma sœur et moi*). Niveau 1 : verbes en -er au présent. Niveau 2 : verbes fréquents, présent, imparfait, futur. Niveau 3 : passé simple en plus (3ᵉ personne seulement). « Les deux » ≈ 1 exercice sur 3.
- Notions qui recevront aussi des exercices bruts (validées) : 03 (mots en -ail/-eil…), 04 (déterminant + nom + adjectif), 05 (mots à compléter), 07 (flash e/é/è), 08 (mots en m/n), 11 (singulier → pluriel).

## Le corpus

```
corpus/
  GUIDE.md          comment annoter une phrase (verbes, groupes, classes, annotations d'orthographe)
  textes/*.json     les 18 tapuscrits (383 phrases), repris de l'app d'étude de la langue
  manuel/o*.json    le cahier d'orthographe : o00 (68 phrases), o01 (41), o02 (59), o03 (47), o04 (33), o05 (52), o06 (65), o07 (46), o08 (45)
  cahier-edl/*.json le cahier d'étude de la langue (597 phrases déjà annotées), en réserve
  index.json        index généré (ne pas modifier à la main)
```

`npm run corpus` vérifie chaque annotation : forme de chaque verbe recalculée par le conjugueur, sujet de chaque verbe, rôle de chaque homophone (*la*, *leur*…), nom noyau dans un groupe sujet, phrase transformée du cahier. Le script régénère ensuite `public/js/content/corpus.js`. Voir `corpus/GUIDE.md`, section 5, pour les annotations propres à l'orthographe (`/NOY`, `vers` sujet, `la/DA` ou `la/PRP`, `leur/DPO` ou `leur/PRP`, `"ajout": true`).

**Outils.** `node tools/bundle.mjs` fabrique `dist/apercu.html`, toute l'application dans un seul fichier (pour l'aperçu publié ; Vercel utilise `public/`). `node tools/tag_homophones.mjs` liste les *la* et *leur* sans étiquette et propose l'étiquette ; `--write` l'inscrit dans les fichiers.

### Droits d'auteur (option c)
Les tapuscrits sont protégés (`"droits": "protégé"`). L'application n'affiche que des **phrases isolées**, chacune créditée (« D'après Fabienne Thiéry, *Le bufflon blanc* (Rue du monde, 2008) »). L'extrait montre au plus 4 phrases qui se suivent. Les cahiers (`"autorisé"`) sont crédités « D'après le cahier de la classe… (exercice NN) ». Les phrases ajoutées sont créditées « Phrase ajoutée pour l'entraînement ». Pour un site sans texte protégé : `npm run corpus -- --libres`.

## Structure du code

```
public/
  index.html, css/theme.css (couleur + icône), css/style.css (charte commune), assets/logo.png, favicon.png
  js/app.js            routeur (#accueil, #apprendre, #reviser, #entrainer, #classe) + écrans
  js/classroom.js      mode En classe
  js/exercise.js       un exercice (saisie, choix, clic, tableau), retours ciblés
  js/homo.js           homophones : rôle de chaque mot, mot de remplacement (avait, était, ici…), familles
  js/textes.js         accès au corpus, affichage, crédits
  js/conj.js, viz.js   conjugueur, tableaux de conjugaison
  js/content/notions.js  leçons (Je retiens) + méthodes en 4 étapes
  js/content/qcm.js      QCM de concepts
  js/gen/n00.js, n02.js  homophones (fabrique commune gen/homophones.js)
  js/gen/n01.js          accord sujet-verbe
  js/gen/n03, n05, n06, n07, n08.js  mots à compléter (fabrique commune gen/wordgap.js)
  js/gen/n04.js          accords dans le groupe nominal
  js/content/lexique.js  banques de mots validées (03, 04, 05) ; verbes de la 07 dans gen/n07.js
  js/gen/brut.js         exercices bruts
  js/gen/index.js        registre des notions, support, vérification des réponses
tools/  annot.mjs (lecture des annotations), corpus.mjs (validation + index), tag_homophones.mjs
tests/  run.mjs (Node), e2e.py (navigateur)
```

### Ajouter une notion
1. Créer `public/js/gen/nXX.js` sur le modèle de `n03.js` ou `n05.js` (un mot à compléter : il suffit d'écrire `targets` et `explain` pour `gen/wordgap.js`), de `n00.js` (mots à choisir dans une famille) ou de `n01.js` (verbes et sujets). Il exporte `bank()`, `random(niveau, rng)`, `model()` (l'exemple guidé) et `all()`. Chaque exercice a une consigne, un énoncé, une réponse, des pièges avec leur message et une correction en 4 étapes.
2. L'inscrire dans `public/js/gen/index.js` (`GENS`).
3. Ajouter sa leçon et sa méthode dans `content/notions.js` (le titre est déjà dans `PROG`), et ses questions dans `content/qcm.js`.
4. Ajouter le cahier de la notion dans `corpus/manuel/` et les annotations nécessaires (voir le GUIDE).
5. `npm test`, puis `npm run test:navigateur`.

### Tests
`npm test` valide le corpus puis :
- fabrique **tous** les exercices possibles (31 432 à partir de 1 566 phrases) ;
- vérifie dans chacun que la bonne réponse est acceptée, que chaque piège est refusé avec un message, qu'il n'y a qu'une seule bonne proposition (jamais deux fois la même), qu'un tableau signale la bonne case fausse, et que la correction a 4 étapes ;
- **revérifie chaque réponse de façon indépendante** : remise dans le trou, elle doit redonner exactement la phrase du fichier source, relue directement dans le JSON sans passer par l'analyseur. « Le mot mal écrit » doit différer de la source d'un seul mot. Le conjugueur est comparé à une table de formes écrite à la main ;
- fabrique 3 000 exercices au hasard par notion et par niveau ; contrôle les QCM, les séances, les exercices bruts et le réglage Support.

Dernier passage : **184 990 contrôles, 0 échec**.

`npm run test:navigateur` (Python + Playwright) parcourt les 4 modes dans Chrome sur téléphone (390 px), portable (1280 px) et TNI (1920 px) : Apprendre pour chaque notion prête, Réviser, S'entraîner (3 réglages de support et d'exercices bruts, « Refaire mes erreurs »), En classe (exercices flash, phrases longues, QCM). Il vérifie qu'aucune bonne réponse n'est refusée, qu'il n'y a ni erreur JavaScript, ni débordement horizontal, ni défilement sur le TNI. Il vérifie aussi le focus visible au clavier et le contraste des textes (≥ 4,5:1). Dernier passage : **1 423 contrôles, 0 problème**.

## Polices (RGPD)

Titres en cursive scolaire (*Playwrite FR Moderne*) et texte en *Andika*, chargés depuis Google Fonts. Pour un site sans service tiers : placer les `.woff2` dans `public/fonts/`, supprimer les `<link>` Google Fonts de `index.html` et ajouter les `@font-face` en tête de `style.css` (mêmes noms de familles). Sans ces polices, l'application reste utilisable avec les polices du système.

## À valider par l'enseignante

Tout ce qui suit a été rédigé ou décidé par Claude. Chaque phrase du corpus porte `"validé": false` jusqu'à relecture.

**Phrases ajoutées** (`"ajout": true`, créditées « Phrase ajoutée pour l'entraînement »)
- o00 : 38 phrases, surtout pour **où** (lieu et moment), **là**, **l'a** et **la** pronom, absents du cahier.
- o01 : 22 phrases pour les pièges que le cahier n'exerce pas : sujet inversé (*Dans la cour jouent les enfants*), pronom écran (*le boulanger nous vend*), sujets coordonnés (*Ma sœur et moi préparons*), *chacun*, imparfait et futur, et les deux phrases des slides (*Les élèves préparent et présentent…*).
- o02 : 30 phrases pour **son / sont**, **on / ont**, **es**, **mes / mais**, **quel**, **leur** (pronom et déterminant).

**Contenus rédigés**
- Leçons et méthodes : reprises des mémos et des slides (00, 01, 02). Ajouts : **l'a** (= l'avait) dans la notion 00 ; **son → mon**, **mais → pourtant**, **mes → tes**, **quel(s)/quelle(s)**, **leur/leurs** et **es** dans la notion 02 (absents des slides).
- Tableau-mémo 02 : la ligne « à cet endroit → à » est retirée (correction validée) ; « on avait → on » devient « il → on », comme dans les slides.
- Les 33 questions de QCM (11 par notion).
- Les 32 groupes sujets des exercices bruts (`gen/brut.js`).
- Messages des pièges et corrections en 4 étapes (titres des étapes repris des slides).

**Choix faits sur le cahier** (validés : « je suis tes observations »)
- 00 : les phrases « Pose-le / Lance-le / Range-le » restent avec « le » : seul *Voilà* y est demandé.
- 01 : ex. 15 « La majorité des élèves participe… » est retiré (les deux accords sont admis). En 12 et 16, le possessif suit le nouveau sujet : *Les remplaçants encouragent **leur** équipe*, *Ce système tourne autour de **son** étoile*.
- 02 : coquille 21 « (un gâteau ou / ou) » corrigée ; virgule ajoutée avant *mais* (22) ; 25 → « Lucas a retrouvé son ballon, **mais ses** chaussures… » et « Ses amis ont beaucoup ri **et sont** rentrés » ; « Quel drôle d'après-midi » retiré (les deux genres sont admis) ; 26 → « Personne **n'a** encore trouvé… mais chacun garde confiance **et reste** très attentif » ; 29 → « Quelles découvertes feront-ils demain ? **Où** iront-ils… ».
- Tous les homophones d'un texte du cahier sont demandés, pas seulement ceux du cahier (par ex. *son* dans l'exercice 20).

**Annotations ajoutées**
- 214 « la » et « leur » du cahier d'étude de la langue étiquetés automatiquement (`/DA`, `/PRP`, `/DPO`). Seuls deux pronoms : *la récupérer*, *leur conseille*.
- 40 noms noyaux (`/NOY`) dans les tapuscrits et le cahier d'étude de la langue (sujets avec complément). Non annotés : *Deux des princesses*, *chacun d'eux*, *le metteur en scène*, *le chef d'orchestre*.
- Rôles : *est* après *l'* et *son* après un déterminant ne sont jamais demandés (« l'est », « le son »).

**Choix des exercices**
- Le **à** majuscule en début de phrase n'est jamais utilisé pour « le mot mal écrit » (A s'écrit parfois sans accent). Le remplacement *ou → où* non plus (la phrase pourrait rester correcte).
- « Par quel mot peux-tu remplacer… ? » : les mots qui garderaient une phrase correcte en changeant le sens ne sont jamais proposés (*et* ↔ *ou bien*, *mais* ↔ *et puis*…).
- 01 : le verbe reste au temps du texte (présent, imparfait, futur, passé simple) ; les verbes avec le sujet *qui* ne sont pas encore exercés.

### Étape 2 (notions 03, 04, 05)

**Comment les mots sont choisis (rigueur du sens)**
- **03** : seuls les mots des banques de `content/lexique.js` sont demandés : 41 noms masculins, 53 féminins, 35 verbes, 3 adjectifs (pareil, vermeil, vieil). Le genre de chaque nom y est écrit à la main. Un verbe n'est reconnu que s'il est annoté dans la phrase (« il se réveille » ≠ « le réveil »). Les mots en -ille après un i (mordille, fusille, vacille, brille) ne sont pas demandés : on n'y entend ni /aj/, ni /ɛj/, ni /œj/.
- **04** : dans les textes, un adjectif n'est demandé que s'il est collé à son nom, avec un déterminant juste avant le groupe (« une souris rayée », « le vieux chêne »), et si le déterminant et la forme de l'adjectif donnent un accord sans ambiguïté. Les formes des adjectifs (264 adjectifs, dont 45 à formes particulières) sont calculées puis contrôlées par une table écrite à la main dans les tests.
- **05** : noms féminins (113), masculins sans -e (26), masculins en -ée (8) et féminins en -té (39) des banques, seulement après un déterminant. Verbes au présent annotés (je, il) en -ie, -ue, -oue, -oie, -aie (pas -que, -gue). Participes passés annotés : accordés avec être (-e muet) ou en -é avec avoir. Au pluriel, le déterminant (les, des, ses…) ne montre pas le genre : seuls les noms au singulier sont demandés (« ses ami(e)s » serait ambigu). « amie » et « partie » sont retirés de la banque pour la même raison.

**Phrases ajoutées** : o03 (22), o04 (15), o05 (22), pour les cas que le cahier n'exerce pas : -euil, -ueil, verbes en -ill-, adjectifs placés avant le nom, formes irrégulières (bel, vieille, douces, rousse), -e muet des verbes (aboie, salue, crie), pièges (le pré, l'amitié, un musée, il rit).

**Choix faits sur le cahier**
- 03 : les morceaux de phrase sont réunis (32, 36, 39). Ma lecture des trous : 34 « Il faut que je **fouille** », « …que je **veille** à donner à chacun une part **pareille** » (réécrite) ; 35 « je le **mouille** », « Tante Camille reviendra au **bercail** », « ces petites **canailles** qui **piaillent** sans arrêt » (réécrite) ; 37 « Les ennemis **grouillent** » ; 39 « un lit de **feuilles** ».
- 04 : la réponse attendue suit les slides (*Le chat rayé poursuit une souris grise*), et non le mémo, qui garde *Le chat gris… une souris rayée*. Exercices « déplacer » : 13 phrases du cahier. Je n'ai pas utilisé 43.1 et 44.1 (je ne sais pas quel adjectif va avec quel nom) ni 43.2, 45.2, 46.2 et 49.2 (les deux lectures ont un sens) ; ces quatre-là servent seulement aux exercices d'accord. En 45.2, « panneau nouveau » devient « panneau neuf ».
- 05 : 51.1 → « je fais la **revue** des vêtements de mon armoire » ; « planche » compte comme nom féminin (e après une consonne) ; « employée » (Jeanne est devenue employée) est un nom féminin ; « éteint » est gardé comme piège (« pas de -e : participe en -t »).

### Étape 3 (notions 06, 07, 08)

**Comment les mots sont choisis**
- **06** : infinitifs en -er annotés `/INF`, ou placés juste après une préposition (à, de, pour, sans) ou après un verbe conjugué annoté de la liste (aller, vouloir, pouvoir, devoir, falloir, laisser, aimer…). Le mot doit être un verbe du 1er groupe déjà annoté ailleurs dans le corpus. Participes passés annotés : avec avoir, seulement en -é (si le participe est accordé avec un COD placé avant, c'est la notion 10) ; avec être, accordés (-é, -ée, -és, -ées), comme décidé. Après « le / la / les », le mot n'est pas pris (« aimer le dîner » : nom ou verbe ?).
- **07** : verbes dont le radical change (e → è, é → è, -ll-, -tt- : acheter, lever, protéger, espérer, appeler, jeter, voleter, ruisseler…) au présent, à l'infinitif et au participe passé. Les propositions fausses sont l'autre terminaison (e / er / é) ou l'accent faux ; jamais les formes rectifiées de 1990 (*volète*, *ruissèle*), qui seraient justes pour certains.
- **08** : un mot est demandé seulement si l'on y entend un son nasal devant une consonne. Sont écartés : les fins en -ent des verbes (ils chantent), mm et nn sans son nasal (comme, donne ; sauf emm- : emmener), les mots qui commencent par une majuscule (peut-être un nom propre), et conte / comte / conter (l'autre lettre donne un autre vrai mot). Les pièges du cahier sans son nasal (ramasser, comment, moniteur, jardinier, résonne, donne) sont gardés, avec le message « ici, on n'entend pas de son nasal ».

**Phrases ajoutées** : o06 (15), o07 (16), o08 (15).

**Choix faits sur le cahier**
- 06 : 67.3 « pendant la chaleur » → « à cause de la chaleur » ; en 69.1, « poursuivre » (3e groupe) n'est pas demandé ; en 63.2, « arroser » est demandé en plus de « penser ».
- 07 : 71.3 « L'écharpe t'a protég__ » → « L'écharpe a protégé mon cou du froid » (avec « t' », l'accord dépend de l'élève : protégé ou protégée) ; 73.3 « s'inquit__ » → « s'inquiéter » ; 74.3 « espéré longtemps avant son retour » → « espéré longtemps son retour » ; « Ne t'inquiète pas » est classé à l'impératif.
- 08 : « matin » et « demain » (n en fin de mot) sont gardés avec la règle « en fin de mot, le plus souvent n ». Dans « champion », seul le m est demandé (un trou par mot). En 89.1, « Le co__te raconte une histoire à ses enfants » : *conte* et *comte* conviennent tous les deux → remplacé par « Le conteur raconte… » ; seul « enfants » est demandé.

### Étape 4 (notions 09, 10, 11)

**Comment les mots sont choisis**
- **09** : dans les textes, seulement les cas sûrs : ce / cet / cette annotés déterminants démonstratifs, sa annoté possessif, ça, celui / celle / ceux / celles, se / s' devant un verbe pronominal annoté, c' devant être, ce devant qui / que / dont. **ses / ces** ne sont à compléter que dans le cahier, et jamais en « mot mal écrit ». Dans les textes, ils servent à **collecter et classer** (validé) : « clique sur tous les déterminants possessifs / démonstratifs de la phrase » et « « ses » est un déterminant possessif ou démonstratif ? ». Pour la collecte, « ce » non annoté et « leur » non annoté ne sont ni exigés ni comptés faux ; « le son » et « les leurs » ne sont pas des déterminants.
- **10** : avec **être**, le participe s'accorde avec le sujet (si le sujet est je / tu / nous / vous au masculin, le genre n'est pas connu : pas demandé). Avec **avoir**, dans les textes, seulement quand il n'y a ni « que » ni pronom (l', le, la, les, me, te, nous, vous) avant l'auxiliaire, donc aucun COD placé avant : réponse « pas d'accord ». L'accord avec le COD placé avant vient du cahier et des phrases ajoutées. Les verbes pronominaux (*elle s'est levée*) ne sont pas demandés : la règle n'est pas dans le mémo.
- **11** : un lexique de pluriels particuliers (`content/pluriels.js`) : -al, -eau, -au, -eu, -ou, -ail, œil, avec leurs exceptions. Un mot n'est demandé que si sa forme ne peut être qu'un pluriel (*chevaux, bijoux, jeux…*). Exercices bruts ajoutés (singulier → pluriel).

**Phrases ajoutées** : o09 (13), o10 (12), o11 (16).

**Contenus rédigés** : leçons et méthodes 09, 10, 11 (d'après les mémos et les slides : flèche de vérification en 10) ; 33 questions de QCM ; lexique des pluriels particuliers. Par prudence, ne sont jamais demandés : *idéal* (idéals / idéaux), *pieu* (« pieux » est aussi un adjectif), *ciel* (ciels / cieux), *émail* et *bail* (deux pluriels). Pour *bal*, le piège proposé est « baux » (vrai mot, mais pluriel de *bail*).

**Choix faits sur le cahier**
- 09 : 90.1 est coupé en deux phrases ; en 94.3, « son » n'est pas demandé (l'autre lettre ne donne pas un mot acceptable) ; « ce n'est pas grave » (97.3) est classé « pronom démonstratif ».
- 10 : les phrases au passif (*ont été posées*, *ont été dessinées*…) sont classées « avec être » ; en 108.3, « arrivée » (être) est demandé en plus de « envoyée ».
- 11 : toute la phrase est mise au pluriel (validé), sauf quand le pluriel n'aurait pas de sens : *au lever du soleil*, *sur le sol*, *beaucoup de monde*, *ce soir*, *avec aisance*, *feux de cheminée*. 110.2 « au levé du soleil » → « au lever du soleil ». 119.2 (*carnaval de Nice*, un seul carnaval) et 119.3 (*chou-fleur*, nom composé) ne sont pas utilisés.

## Décisions déjà prises
- 03 élargie à -ouil(le), -ille et -ueil (slides : *fenouil, nouille, accueil, portefeuille*).
- 06 : l'accord avec être est exigé dès la notion 06.
- Orthographe d'avant 1990 (*volette*, *ruisselle*, *maîtrise*).
- 08 : *ramasser, comment, moniteur…* gardés comme pièges (« on n'entend pas /ɔ̃/ ») ; *bonbon* ajouté aux exceptions ; *timide* remplacé dans le mémo.
- 05 : classement *nom féminin / verbe conjugué / participe passé* (comme le cahier).
