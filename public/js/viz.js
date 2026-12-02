// Visuels : tableau de conjugaison (radical en couleur de la matière, terminaison en rouge)
// et phrase analysée (sujet souligné, verbe encadré).
import { presentForms, split, PERS, PRONOUN_LONG, groupLabel, bare, conjugate, TENSES } from './conj.js';
import { esc } from './lib.js';

export function conjTable({ inf, pers }) {
  const forms = presentForms(inf);
  if (!forms) return '';
  const pronominal = /^(s'|se )/.test(inf);
  const refl = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nous', '2p': 'vous', '3p': 'se' };
  const rows = PERS.map((p, k) => {
    const f = forms[k];
    if (!f) return '';
    const [r, t] = split(f, inf, p);
    let pro = PRONOUN_LONG[p];
    let rf = pronominal ? `${refl[p]} ` : '';
    if (pronominal && /^[aeiouyéèêh]/.test(f) && rf.match(/^(me|te|se) $/)) rf = rf.replace('e ', '’');
    if (!pronominal && p === '1s' && /^[aeiouyéèêh]/.test(f)) pro = 'j’';
    return `<tr class="${p === pers ? 'on' : ''}"><td>${pro}</td><td>${rf}${r ? `<span class="rad">${esc(r)}</span>` : ''}<span class="ter">${esc(t)}</span></td></tr>`;
  }).join('');
  return `<figure class="ctab-wrap"><figcaption>${esc(inf)} au présent · ${groupLabel(bare(inf))}</figcaption><table class="ctab"><tbody>${rows}</tbody></table></figure>`;
}

/** Tableau d'un verbe à un temps donné (passé composé : auxiliaire en bleu, participe en rouge). */
export function tenseTable({ inf, tense, pers, fem = false }) {
  if (tense === 'pr') return conjTable({ inf, pers });
  const rows = PERS.map((p) => {
    const c = conjugate(inf, tense, p, { fem: p === pers ? fem : false });
    if (!c.form) return '';
    let pro = PRONOUN_LONG[p];
    if (p === '1s' && /^[aeiouyéèêh]/.test(c.form)) pro = 'j’';
    let html;
    if (c.af) html = `<span class="rad">${esc(c.af)}</span> <span class="ter">${esc(c.form.slice(c.af.length + 1))}</span>`;
    else { const m = c.form.match(/^(.*?)(ais|ait|ions|iez|aient|ai|as|a|âmes|âtes|èrent|is|it|îmes|îtes|irent|us|ut|ûmes|ûtes|urent|ins|int|inrent|ons|ez|ont|e|es|ent|s|t)$/); html = m && m[1] ? `<span class="rad">${esc(m[1])}</span><span class="ter">${esc(m[2])}</span>` : `<span class="ter">${esc(c.form)}</span>`; }
    return `<tr class="${p === pers ? 'on' : ''}"><td>${pro}</td><td>${html}</td></tr>`;
  }).join('');
  return `<figure class="ctab-wrap"><figcaption>${esc(inf)} · ${TENSES[tense]}</figcaption><table class="ctab"><tbody>${rows}</tbody></table></figure>`;
}

/** Impératif : 3 personnes, sans sujet. */
export function imperTable({ inf, pers = '2s' }) {
  const rows = [['2s', 'tu'], ['1p', 'nous'], ['2p', 'vous']].map(([p, lab]) => {
    const f = conjugate(inf, 'imper', p).form;
    const m = f && f.match(/^(.*?)(ons|ez|es|e|s|is|x|a)$/);
    return f ? `<tr class="${p === pers ? 'on' : ''}"><td>(${lab})</td><td>${m && m[1] ? `<span class="rad">${esc(m[1])}</span><span class="ter">${esc(m[2])}</span>` : `<span class="ter">${esc(f)}</span>`} !</td></tr>` : '';
  }).join('');
  return `<figure class="ctab-wrap"><figcaption>${esc(inf)} · impératif présent</figcaption><table class="ctab"><tbody>${rows}</tbody></table></figure>`;
}

export const phraseViz = ({ html, caption = '' }) => `<figure class="sentence-viz">${html}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;

export function renderViz(spec) {
  if (spec.t === 'conj') return conjTable(spec);
  if (spec.t === 'tense') return tenseTable(spec);
  if (spec.t === 'imper') return imperTable(spec);
  if (spec.t === 'phrase') return phraseViz(spec);
  if (spec.t === 'html') return spec.html;
  return '';
}
export const renderVizList = (list) => (list || []).map((v) => `<div class="viz">${renderViz(v)}</div>`).join('');
