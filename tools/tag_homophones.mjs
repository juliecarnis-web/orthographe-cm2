#!/usr/bin/env node
// Aide à l'annotation des homophones « la » et « leur » (notions 00 et 02).
//   node tools/tag_homophones.mjs            → liste les « la » / « leur » sans étiquette et la proposition
//   node tools/tag_homophones.mjs --write    → inscrit les propositions dans les fichiers (/DA, /PRP, /DPO)
// Règle proposée : devant un verbe conjugué annoté, un infinitif (/INF), « ne », « y », « en »,
// ou après un trait d'union (« Prends-la ») → pronom (/PRP) ; sinon → déterminant (/DA pour la, /DPO pour leur).
// Relisez la liste : un infinitif NON annoté après « la » (« pour la voir ») doit être corrigé à la main.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSentence } from './annot.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['corpus/textes', 'corpus/manuel', 'corpus/cahier-edl'].map((d) => join(ROOT, d));
const write = process.argv.includes('--write');
const NEG = /^(ne|n'|y|en)$/i;
let n = 0;
for (const dir of DIRS) {
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const path = join(dir, f), raw = JSON.parse(readFileSync(path, 'utf8'));
    let changed = false;
    raw.phrases.forEach((ph, k) => {
      const p = parseSentence(ph.phrase);
      const todo = [];
      p.toks.forEach((t, i) => {
        const w = t.w.toLowerCase();
        if (!t.word || t.tag || (w !== 'la' && w !== 'leur')) return;
        let j = i + 1; while (p.toks[j] && !p.toks[j].word) j++;
        const nx = p.toks[j];
        const pro = p.toks[i - 1]?.w === '-' || (nx && (p.verbs.some((v) => v.i === j) || nx.tag === 'INF' || NEG.test(nx.w)));
        const tag = pro ? 'PRP' : w === 'la' ? 'DA' : 'DPO';
        todo.push({ i, tag });
        console.log(`${f} · phrase ${k + 1} : « ${t.w} ${nx?.w ?? ''} » → /${tag}`);
      });
      if (!todo.length) return;
      n += todo.length;
      // Réécriture : on repère les occurrences de « la » / « leur » non étiquetées dans le texte source, dans l'ordre.
      let occ = 0;
      const wanted = p.toks.map((t, i) => i).filter((i) => p.toks[i].word && ['la', 'leur'].includes(p.toks[i].w.toLowerCase()) && !p.toks[i].tag);
      ph.phrase = ph.phrase.replace(/(?<![\p{L}'’/])(?<!\p{L}-)(la|La|leur|Leur)(?![\p{L}'’/{-])/gu, (m, word) => {
        const i = wanted[occ++];
        const t = todo.find((x) => x.i === i);
        return t ? `${word}/${t.tag}` : m;
      });
      if (occ !== wanted.length) throw new Error(`${f} · phrase ${k + 1} : alignement impossible, étiquetez à la main`);
      changed = true;
    });
    if (write && changed) writeFileSync(path, JSON.stringify(raw, null, 1) + '\n');
  }
}
console.log(`${n} mot(s) ${write ? 'étiqueté(s)' : 'à étiqueter (relancer avec --write)'}.`);
