# Guide d'annotation du corpus

Le corpus contient trois sortes de fichiers JSON :

- `corpus/textes/` : un fichier par **texte support** (tapuscrits de littérature). Nom conseillé : `s1-05-bufflon-blanc-1.json` (série, numéro, titre).
- `corpus/manuel/` : un fichier par **notion du cahier d'orthographe** (`o00.json`, `o01.json`…). Ils contiennent les phrases des exercices du cahier, et les phrases ajoutées (`"ajout": true`).
- `corpus/cahier-edl/` : les phrases du cahier d'**étude de la langue** (déjà annotées), reprises comme réserve de phrases.

Après chaque modification : `npm run corpus`. Le script vérifie tout et régénère l'index lu par l'application (`public/js/content/corpus.js` et `corpus/index.json`).
S'il trouve un problème, il l'explique (fichier, numéro de phrase, ce qui ne va pas) et ne modifie rien.
Puis `npm test` fabrique **tous** les exercices possibles et contrôle chaque consigne et chaque correction.

Ajouter des textes ne demande **aucune modification du code** : un nouveau fichier dans `corpus/textes/` suffit. Toutes les notions puisent automatiquement dans les nouvelles phrases annotées.

## La fiche du texte

```json
{
  "id": "bufflon-blanc-1",            // identifiant unique, sans espace ni accent
  "titre": "Le bufflon blanc (1)",
  "auteur": "Fabienne Thiéry",
  "oeuvre": "Le bufflon blanc",
  "editeur": "Rue du monde",
  "annee": 2008,
  "serie": "Série 1 · Livret A · n° 5",
  "temps": "présent",                  // pour information
  "droits": "protégé",                 // "domaine public" | "libre" | "autorisé" | "protégé"
  "validé": false,                     // passe à true quand vous avez relu tout le texte
  "phrases": [
    { "phrase": "[Le/DA vieux sage]S garde{garder|3s} le/DA silence un/DI long moment.", "validé": false }
  ]
}
```

Les fichiers du cahier ont en plus `"type": "manuel"` et, pour chaque phrase, `"exercice": 120` (numéro de l'exercice du cahier, affiché sous l'exercice).

Le texte de la phrase est recopié **tel quel**. On y ajoute seulement des marques. Une phrase sans aucune marque est acceptée, mais elle ne produira pas d'exercice.

## 1. Les verbes conjugués

| Marque | Sens | Exemple |
|---|---|---|
| `mot{infinitif\|personne}` | verbe conjugué (présent par défaut) | `garde{garder\|3s}` |

**Personnes** : `1s` je · `2s` tu · `3s` il, elle, on · `1p` nous · `2p` vous · `3p` ils, elles.

**Options** (après la personne, séparées par `|`) :

| Option | Quand l'utiliser | Exemple |
|---|---|---|
| `imp`, `ps`, `fut`, `imper` | imparfait, passé simple, futur, impératif | `fronça{froncer\|3s\|ps}` |
| `pc`, `pqp` + `aux` | passé composé, plus-que-parfait : on marque l'**auxiliaire** (avec l'infinitif du verbe principal) et le **participe** avec `/PPA` | `a{croquer\|3s\|pc\|aux} croqué/PPA` |
| `aux=avoir`, `aux=être` | l'auxiliaire n'est pas celui que propose le conjugueur | `est{passer\|3s\|pc\|aux\|aux=être} passé/PPA` |
| `subj`, `cond` | subjonctif, conditionnel (signalés, pas encore exercés : ajoutez `x`) | `puisse{pouvoir\|3s\|subj\|x}` |
| `=forme` | forme du présent (facultatif : le script la calcule) | `=fronce` |
| `@2` | le sujet n'est pas le groupe le plus proche avant le verbe (2e groupe sujet de la phrase) | `fit{faire\|3s\|ps\|@2}-[elle]Sf` |
| `sub` | on peut remplacer le sujet par je, tu, nous, vous… sans rendre la phrase fausse | `garde{garder\|3s\|sub}` |
| `rel` | le sujet est « qui » (relative) | `[qui]S vit{vivre\|3s\|rel}` |
| `x` | verbe conjugué signalé mais non exercé | `brillent{briller\|3p\|x}` |

## 2. Les groupes (fonctions)

On entoure le groupe de crochets et on écrit l'étiquette juste après `]`. Les groupes peuvent s'emboîter (sauf les sujets entre eux).

| Étiquette | Fonction | Exemple |
|---|---|---|
| `S` / `Sf` | groupe sujet (Sf : féminin, pour proposer « elle / elles ») | `[L'énorme pierre]Sf` |
| `COD`, `COI` | compléments d'objet | `parle{parler\|3s} [à son frère]COI` |
| `ATT` | attribut du sujet | `est{être\|3s} [solide]ATT` |
| `CCL`, `CCT`, `CCM`, `CC` | compléments circonstanciels (lieu, temps, manière, autre) | `[Au printemps]CCT,` |
| `CDN` | complément du nom | `Le livre [de Léa]CDN` |
| `EPI` | adjectif épithète | `[Le [vieux]EPI chêne]S` |
| `GV` | groupe verbal | |
| `APP` | apposition | |

## 3. Les classes de mots

On écrit la classe après le mot, avec une barre : `mot/CLASSE`.

| Classe | Mots | Classe | Mots |
|---|---|---|---|
| `N` | nom commun | `NP` | nom propre |
| `ADJ` | adjectif | `ADV` | adverbe |
| `DA` | article défini (le, la, l', les ; au, aux, du, des contractés) | `DI` | article indéfini (un, une, des ; de après une négation) |
| `DPA` | article partitif (du, de la, de l' : les deux mots) | `DPO` | déterminant possessif |
| `DDE` | déterminant démonstratif | `DNU` | déterminant numéral |
| `DIND` | déterminant indéfini (chaque, plusieurs…) | `DIN` | déterminant interrogatif / exclamatif |
| `PRP` | pronom personnel (le, la, les, leur devant un verbe…) | `PRO` / `PRR` | autre pronom / pronom relatif |
| `PREP` | préposition | `CCO` / `CSU` | conjonction de coordination / de subordination |
| `INF` | verbe à l'infinitif | `PPA` | participe passé (après un auxiliaire) |
| `INT` | interjection | | |

- Un `?` après la classe signale un cas **discutable** : `tous/DIND? les/DA jours`, `l'/DA? un après l'/DA? autre`. Le mot n'est jamais demandé, et l'élève n'est pas pénalisé s'il le clique.
- Les verbes conjugués (`{…}`) comptent automatiquement comme verbes. Les pronoms sujets seuls (`[il]S`) comptent comme pronoms personnels.
- Dans les **textes**, les déterminants sont annotés de façon **complète** (exercice « Clique sur tous les déterminants ») ; les adverbes ne le sont qu'en partie (exercices à choix).
- Une phrase du **cahier** dont **chaque mot** a sa classe sert aussi aux exercices « Clique sur tous les noms / adjectifs / adverbes… » (notions 04, 15, 20).
- Pour un nouveau texte, `node tools/tag_textes.mjs --review` propose les déterminants et les adverbes et liste les cas à trancher ; vos décisions vont dans `tools/tag_decisions.json` ; `--write` les inscrit dans les fichiers.

## 4. Champs particuliers (cahier)

| Champ | Notion | Exemple |
|---|---|---|
| `"vers": { "type": "interrogative", "phrase": "…" }` | 05 : la phrase transformée dans un autre type | `"type": "exclamative"` |
| `"vers": { "type": "genre", "phrase": "…" }` | 04 : la phrase réécrite en changeant le genre (même nombre de mots) | `"La jeune exploratrice courageuse…"` |
| `"adverbe": { "mot": "très", "complète": "difficile" }` | 15 : l'adverbe placé et le mot qu'il complète | |

| `"fonctions": true` | 21 (et toutes les fonctions) | toutes les fonctions de la phrase sont annotées (S, COD, COI, ATT, CC, CdN, épithètes) : la phrase peut servir aux révisions de la notion 21 |

## 5. Annotations propres à l'orthographe

| Marque | Notion | Exemple |
|---|---|---|
| `mot/NOY` | 01 : le **nom noyau** du groupe sujet (un seul par sujet). À mettre quand le sujet contient un complément : c'est lui qui permet le piège « mot le plus proche du verbe ». | `[Le bouquet/NOY de fleurs]S embellit{embellir\|3s}` |
| `"vers": { "type": "sujet", "phrase": "…" }` | 01 (cahier) : la phrase réécrite avec le nouveau sujet, **annotée** (verbe + sujet). Le script la vérifie comme les autres. | `"[Les fleurs/NOY]Sf embellissent{embellir\|3p} la/DA salle de classe."` |
| `la/DA`, `la/PRP` | 00 : « la » déterminant ou pronom | `Sens{sentir\|2s\|imper}-la/PRP doucement.` |
| `leur/DPO`, `leur/PRP` | 02 : « leur » déterminant ou pronom | `on leur/PRP garde leur/DPO chat` |
| `voilà/PRES` | 00 : présentatif (facultatif) | |
| `"ajout": true` | toutes | phrase rédigée pour l'application (à valider), créditée « Phrase ajoutée pour l'entraînement » |

**Homophones (notions 00 et 02).** Le bon mot est toujours celui du texte : le script n'a besoin que du **rôle** des mots ambigus. *a, à, là, l'a, ou, où, voilà, et, est, es, on, ont, son, sont, mais, mes, quel(s), quelle(s), leurs* se reconnaissent seuls. Pour **la** et **leur**, il faut une étiquette, sauf si le mot suivant est un verbe annoté, un infinitif `/INF`, *ne*, *y*, *en*, ou si « la » suit un trait d'union (« Prends-la »). `node tools/tag_homophones.mjs` liste les cas et propose l'étiquette ; `--write` l'inscrit. *son* / *est* étiquetés `/N` (« le son », « l'est ») ne sont jamais demandés.

Un verbe à l'impératif suivi de « -la » s'écrit avec ses accolades pour séparer les deux mots : `Prends{prendre|2s|imper}-la/PRP`.

## Règles

1. **Annoter tous les verbes conjugués de la phrase.** L'exercice « Clique sur les verbes conjugués » s'en sert.
2. Le sujet est le groupe le plus proche **avant** le verbe. S'il n'y en a pas, c'est le premier **après** (sujet inversé). Sinon, utilisez `@n`.
3. Le pronom réfléchi reste hors du verbe : `se met{se mettre|3s}`, `s'allonge{s'allonger|3s}`.
4. Les mots élidés (`l'`, `qu'`, `n'`, `s'`, `j'`) sont des mots à part : `[j']S obéis{obéir|1s}`, `l'/DA arbre`.
5. Une apposition n'appartient pas au sujet : `[Lu]S, le fils aîné de Li, se met{se mettre|3s} en marche`.

6. Pour « Clique sur le CC de lieu / l'épithète / l'attribut… », l'application ne pose la question que s'il n'y a **qu'un seul** groupe de ce type annoté : dans une phrase annotée, annotez donc **tous** les CC, toutes les épithètes et tous les attributs.
7. Les pronoms compléments (le, la, les, lui, leur…) ne sont pas annotés comme COD / COI dans les textes (la question « … quoi ? » ne s'y prête pas).

## Ce que le script vérifie

- La forme de chaque verbe correspond à celle que calcule le conjugueur pour l'infinitif, la personne et le temps indiqués (et l'accord du participe avec être). Ce double contrôle garantit une **correction unique**.
- Chaque verbe a un sujet, et un sujet pronom (je, il, ils…) correspond à la personne.
- `sub` n'est pas utilisé là où il rendrait la phrase fausse.
- Les classes et étiquettes existent ; l'adverbe du champ `adverbe` est bien dans la phrase.
- Chaque « la » / « leur » a un rôle connu ; chaque `/NOY` est dans un groupe sujet, et il n'y en a qu'un par sujet ; la phrase `vers` est annotée et juste.
- Les tests (`npm test`) fabriquent ensuite tous les exercices et vérifient : bonne réponse acceptée, pièges refusés, une seule bonne proposition, correction en 4 étapes…

## Options de publication

- `npm run corpus -- --libres` : ne garde que les textes libres de droits et le cahier.
- `npm run corpus -- --valides` : ne garde que les phrases relues (`"validé": true`).
