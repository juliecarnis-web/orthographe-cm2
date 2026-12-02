// 00 — J'utilise à, là, où, voilà.
// Méthode (mémo + slides) : a → avait ; à = préposition ; la → une / le ; là → ici ; l'a → l'avait ;
// ou → ou bien ; où = lieu ou moment ; voilà = je montre ou je présente.
import { makeHomGen } from './homophones.js';

export const id = '00';
const G = makeHomGen('00', {
  steps: ['Je lis la phrase et je cherche le rôle du mot.', 'Je teste avec un mot de remplacement.', 'J\'élimine les autres mots.', 'J\'écris le mot et je relis.'],
  easy: ['a', 'à', 'ou', 'où'],
  weights: {
    1: { choix: 4, test: 3 },
    2: { choix: 3, saisie: 3, clic: 2, test: 1, tableau: 1 },
    3: { choix: 2, saisie: 2, tableau: 3, faute: 3 },
  },
  model: ['ortho-00#1', 'a'],
});
export const { bank, random, model, all } = G;
