// Homophones grammaticaux (notions 00 et 02) : repérage dans une phrase annotée et rôle de chaque mot.
// Le BON mot est toujours celui du texte (le texte de l'auteur ou du cahier est juste).
// Le rôle sert à expliquer le choix (« je peux dire avait ») et à choisir les mots concurrents.
// Utilisé par l'application (gen/homophones.js) ET par le script du corpus (tools/corpus.mjs),
// qui vérifie que chaque homophone d'une phrase a un rôle connu.

/**
 * Rôles. lab : ce que dit la correction ; test : mot de remplacement de la méthode (null = pas de test) ;
 * fam : mots qui se prononcent pareil (propositions du QCM).
 */
export const ROLES = {
  'a': { w: 'a', lab: 'le verbe <b>avoir</b>', test: 'avait', fam: ['a', 'à'] },
  'à': { w: 'à', lab: 'une <b>préposition</b> (un petit mot invariable)', test: null, fam: ['à', 'a'] },
  'la-D': { w: 'la', lab: 'un <b>déterminant</b> : il est devant un nom', test: 'une', fam: ['la', 'là', "l'a"] },
  'la-P': { w: 'la', lab: 'un <b>pronom personnel</b> complément : il reprend un nom féminin', test: 'le', fam: ['la', 'là', "l'a"] },
  'là': { w: 'là', lab: 'un mot qui indique un <b>lieu</b>', test: 'ici', fam: ['là', 'la', "l'a"] },
  "l'a": { w: "l'a", lab: "le pronom <b>l’</b> + le verbe <b>avoir</b>", test: "l'avait", fam: ["l'a", 'la', 'là'] },
  'ou': { w: 'ou', lab: 'un mot qui indique un <b>choix</b>', test: 'ou bien', fam: ['ou', 'où'] },
  'où': { w: 'où', lab: 'un mot qui indique un <b>lieu</b> ou un <b>moment</b>', test: null, fam: ['où', 'ou'] },
  'voilà': { w: 'voilà', lab: 'un mot pour <b>montrer</b> ou <b>présenter</b> : un seul mot, avec un accent grave sur le à', test: null, fam: ['voilà', 'voila'] },
  'et': { w: 'et', lab: 'un <b>mot de liaison</b>', test: 'et puis', fam: ['et', 'est'] },
  'est': { w: 'est', lab: 'le verbe <b>être</b>', test: 'était', fam: ['est', 'et'] },
  'es': { w: 'es', lab: 'le verbe <b>être</b> avec « tu »', test: 'étais', fam: ['es', 'est', 'et'] },
  'on': { w: 'on', lab: 'un <b>pronom sujet</b>', test: 'il', fam: ['on', 'ont'] },
  'ont': { w: 'ont', lab: 'le verbe <b>avoir</b>', test: 'avaient', fam: ['ont', 'on'] },
  'son': { w: 'son', lab: 'un <b>déterminant possessif</b> (à lui, à elle)', test: 'mon', fam: ['son', 'sont'] },
  'sont': { w: 'sont', lab: 'le verbe <b>être</b>', test: 'étaient', fam: ['sont', 'son'] },
  'mais': { w: 'mais', lab: 'un <b>mot de liaison</b> qui marque une opposition', test: 'pourtant', fam: ['mais', 'mes'] },
  'mes': { w: 'mes', lab: 'un <b>déterminant possessif</b> (à moi)', test: 'tes', fam: ['mes', 'mais'] },
  'quel': { w: 'quel', lab: 'un <b>déterminant</b> exclamatif ou interrogatif : il s’accorde avec le nom (masculin singulier)', test: null, fam: ['quel', 'quels', 'quelle', 'quelles'] },
  'quels': { w: 'quels', lab: 'un <b>déterminant</b> exclamatif ou interrogatif : il s’accorde avec le nom (masculin pluriel)', test: null, fam: ['quels', 'quel', 'quelle', 'quelles'] },
  'quelle': { w: 'quelle', lab: 'un <b>déterminant</b> exclamatif ou interrogatif : il s’accorde avec le nom (féminin singulier)', test: null, fam: ['quelle', 'quel', 'quels', 'quelles'] },
  'quelles': { w: 'quelles', lab: 'un <b>déterminant</b> exclamatif ou interrogatif : il s’accorde avec le nom (féminin pluriel)', test: null, fam: ['quelles', 'quel', 'quels', 'quelle'] },
  'leur-P': { w: 'leur', lab: 'un <b>pronom</b> placé devant un verbe (= à eux, à elles) : il ne prend <b>jamais de s</b>', test: 'lui', fam: ['leur', 'leurs'] },
  'leur-D': { w: 'leur', lab: 'un <b>déterminant possessif</b> devant un nom au <b>singulier</b>', test: null, fam: ['leur', 'leurs'] },
  'leurs': { w: 'leurs', lab: 'un <b>déterminant possessif</b> devant un nom au <b>pluriel</b>', test: null, fam: ['leurs', 'leur'] },
};

/** Rôles travaillés par chaque notion. */
export const NOTION_ROLES = {
  '00': ['a', 'à', 'la-D', 'la-P', 'là', "l'a", 'ou', 'où', 'voilà'],
  '02': ['a', 'à', 'et', 'est', 'es', 'on', 'ont', 'son', 'sont', 'mais', 'mes', 'ou', 'où', 'quel', 'quels', 'quelle', 'quelles', 'leur-P', 'leur-D', 'leurs'],
};
/** Familles (pour équilibrer les tirages : chaque famille a autant de chances, quel que soit le nombre de phrases). */
export const FAMILY = {
  'a': 'a/à', 'à': 'a/à', 'la-D': 'la/là/l’a', 'la-P': 'la/là/l’a', 'là': 'la/là/l’a', "l'a": 'la/là/l’a', 'ou': 'ou/où', 'où': 'ou/où', 'voilà': 'voilà',
  'et': 'et/est', 'est': 'et/est', 'es': 'et/est', 'on': 'on/ont', 'ont': 'on/ont', 'son': 'son/sont', 'sont': 'son/sont', 'mais': 'mais/mes', 'mes': 'mais/mes',
  'quel': 'quel(s)/quelle(s)', 'quels': 'quel(s)/quelle(s)', 'quelle': 'quel(s)/quelle(s)', 'quelles': 'quel(s)/quelle(s)', 'leur-P': 'leur/leurs', 'leur-D': 'leur/leurs', 'leurs': 'leur/leurs',
};

const DET_BEFORE = /^(le|un|du|ce|cet|au|ton|mon|son|leur|notre|votre|quel)$/i;
const NEG = /^(ne|n')$/i;
const isVerbAt = (L, verbs, k) => verbs.some((v) => v.i === k);
const nextWordIdx = (L, k) => { for (let j = k + 1; j < L.length; j++) if (L[j].word) return j; return -1; };

/**
 * Rôle d'un mot. L : mots [{w, word, tag}], verbs : [{i}], k : indice.
 * Retourne { role, n } (n = nombre de mots couverts : 2 pour « l'a »), ou { unknown: 'raison' } si le mot
 * est un homophone dont le rôle ne peut pas être établi, ou null si ce n'est pas un homophone travaillé.
 */
export function roleAt(L, verbs, k) {
  const t = L[k];
  if (!t?.word) return null;
  const w = t.w.toLowerCase().replace(/’/g, "'");
  const prev = L[k - 1], nx = nextWordIdx(L, k), next = L[nx];
  switch (w) {
    case 'a': if (prev?.w.toLowerCase() === "l'") return null; return { role: 'a', n: 1 }; // « l'a » est pris sur le l'
    case 'à': return { role: 'à', n: 1 };
    case "l'": return L[k + 1]?.w.toLowerCase() === 'a' ? { role: "l'a", n: 2 } : null;
    case 'là': return { role: 'là', n: 1 };
    case 'la': {
      if (t.tag === 'DA') return { role: 'la-D', n: 1 };
      if (t.tag === 'PRP') return { role: 'la-P', n: 1 };
      if (t.tag) return { unknown: `« la » étiqueté /${t.tag}` };
      if (prev?.w === '-' || (next && (isVerbAt(L, verbs, nx) || next.tag === 'INF' || NEG.test(next.w) || /^(y|en)$/i.test(next.w)))) return { role: 'la-P', n: 1 };
      return { unknown: '« la » sans étiquette (/DA ou /PRP)' };
    }
    case 'ou': return { role: 'ou', n: 1 };
    case 'où': return { role: 'où', n: 1 };
    case 'voilà': return { role: 'voilà', n: 1 };
    case 'et': return { role: 'et', n: 1 };
    case 'est': return prev?.w.toLowerCase() === "l'" || t.tag === 'N' ? null : { role: 'est', n: 1 }; // « l'est » (point cardinal)
    case 'es': return { role: 'es', n: 1 };
    case 'on': return { role: 'on', n: 1 };
    case 'ont': return { role: 'ont', n: 1 };
    case 'son': return t.tag === 'N' || (prev && DET_BEFORE.test(prev.w)) ? null : { role: 'son', n: 1 }; // « le son » (bruit)
    case 'sont': return { role: 'sont', n: 1 };
    case 'mais': return { role: 'mais', n: 1 };
    case 'mes': return { role: 'mes', n: 1 };
    case 'quel': case 'quels': case 'quelle': case 'quelles': return { role: w, n: 1 };
    case 'leurs': return { role: 'leurs', n: 1 };
    case 'leur': {
      if (t.tag === 'PRP') return { role: 'leur-P', n: 1 };
      if (t.tag === 'DPO') return { role: 'leur-D', n: 1 };
      if (t.tag) return { unknown: `« leur » étiqueté /${t.tag}` };
      if (next && (isVerbAt(L, verbs, nx) || next.tag === 'INF' || NEG.test(next.w) || /^(en|y)$/i.test(next.w))) return { role: 'leur-P', n: 1 };
      if (next?.tag === 'N' || next?.tag === 'NOY') return { role: 'leur-D', n: 1 };
      return { unknown: '« leur » sans étiquette (/DPO ou /PRP)' };
    }
    default: return null;
  }
}

/** Tous les homophones d'une phrase : [{ k, n, role }] et les cas inconnus [{ k, why }]. */
export function scan(L, verbs) {
  const found = [], unknown = [];
  for (let k = 0; k < L.length; k++) {
    const r = roleAt(L, verbs, k);
    if (!r) continue;
    if (r.unknown) unknown.push({ k, why: r.unknown });
    else { found.push({ k, n: r.n, role: r.role }); k += r.n - 1; }
  }
  return { found, unknown };
}
