// 02 — Je distingue des mots qui se ressemblent (a / à, et / est, on / ont, son / sont, mais / mes,
// ou / où, quel(s) / quelle(s), leur / leurs).
// Méthode (slides « Les homophones ») : 1. je lis et je repère → 2. je teste les verbes (avait, était,
// avaient) → 3. je vérifie les autres mots (à, et puis, il) → 4. je choisis et je relis.
import { makeHomGen } from './homophones.js';

export const id = '02';
const G = makeHomGen('02', {
  steps: ['Je lis et je repère.', 'Je teste les verbes.', 'Je vérifie les autres mots.', 'Je choisis et je relis.'],
  easy: ['a', 'à', 'et', 'est', 'on', 'ont', 'son', 'sont'],
  weights: {
    1: { choix: 4, test: 3 },
    2: { choix: 3, saisie: 3, clic: 2, test: 1, tableau: 1 },
    3: { choix: 2, saisie: 2, tableau: 3, faute: 3 },
  },
  model: ['ortho-02#2', 'est'],
});
export const { bank, random, model, all } = G;
