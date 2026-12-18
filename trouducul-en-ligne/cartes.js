/* =====================================================================
   TROU DU CUL — LES CARTES (jeu classique de 52 cartes, dessiné ici en SVG)
   Une carte = { id, r: rang, s: couleur }.
   Rangs : 3 (le plus faible) … 10, 11 = Valet, 12 = Dame, 13 = Roi, 14 = As, 15 = 2 (le plus fort).
   Couleurs : 'p' pique ♠, 'c' cœur ♥, 'k' carreau ♦, 't' trèfle ♣.
   ===================================================================== */
const RANGS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const COULEURS_C = ['p', 'c', 'k', 't'];
const ROUGE = { c: true, k: true };

/* Le paquet complet, mélangé */
function nouveauPaquet() {
  const p = [];
  for (const r of RANGS) for (const s of COULEURS_C) p.push({ id: r + s, r, s });
  for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return p;
}
/* Les lettres des figures selon la langue (Valet/Dame/Roi en français, Jack/Queen/King…) */
const FIGURES = { fr: { 11: 'V', 12: 'D', 13: 'R', 14: 'A' }, de: { 11: 'B', 12: 'D', 13: 'K', 14: 'A' }, autre: { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' } };
function texteRang(r, lg) { if (r <= 10) return String(r); if (r === 15) return '2'; return (FIGURES[lg] || FIGURES.autre)[r]; }

/* Les 4 symboles, dessinés dans un carré de 100×100 */
const SYMBOLES = {
  c: '<path d="M50 90C22 68 5 52 5 31 5 16 17 5 31 5c9 0 16 5 19 13 3-8 10-13 19-13 14 0 26 11 26 26 0 21-17 37-45 59z"/>',
  k: '<path d="M50 3 88 50 50 97 12 50z"/>',
  p: '<path d="M50 4C50 4 91 34 91 58c0 14-10 22-22 22-8 0-14-4-16-9 1 11 5 19 12 24H35c7-5 11-13 12-24-2 5-8 9-16 9C19 80 9 72 9 58 9 34 50 4 50 4z"/>',
  t: '<circle cx="50" cy="27" r="19"/><circle cx="27" cy="58" r="19"/><circle cx="73" cy="58" r="19"/><circle cx="50" cy="50" r="10"/><path d="M46 52h8c1 20 6 33 14 42H32c8-9 13-22 14-42z"/>'
};
const symbole = (s, x, y, taille, envers) => `<g transform="translate(${x - taille / 2} ${y - taille / 2}) ${envers ? `rotate(180 ${taille / 2} ${taille / 2})` : ''} scale(${taille / 100})">${SYMBOLES[s]}</g>`;
/* La place des symboles au centre des cartes de 2 à 10 (les classiques) */
const PIPS = {
  2: [[50, 30], [50, 110]], 3: [[50, 30], [50, 70], [50, 110]], 4: [[32, 30], [68, 30], [32, 110], [68, 110]],
  5: [[32, 30], [68, 30], [50, 70], [32, 110], [68, 110]], 6: [[32, 30], [68, 30], [32, 70], [68, 70], [32, 110], [68, 110]],
  7: [[32, 30], [68, 30], [50, 50], [32, 70], [68, 70], [32, 110], [68, 110]], 8: [[32, 30], [68, 30], [50, 50], [32, 70], [68, 70], [50, 90], [32, 110], [68, 110]],
  9: [[32, 28], [68, 28], [32, 56], [68, 56], [50, 70], [32, 84], [68, 84], [32, 112], [68, 112]],
  10: [[32, 28], [68, 28], [50, 43], [32, 56], [68, 56], [32, 84], [68, 84], [50, 97], [32, 112], [68, 112]]
};
const POLICE_C = `font-family="'Archivo Black',Georgia,serif"`;
/* Une couronne (Roi), un diadème (Dame), un chapeau à plume (Valet) */
const COIFFES = {
  13: '<path d="M30 46l6-18 9 12 5-16 5 16 9-12 6 18z" fill="#F5B42A" stroke="#8a5a00" stroke-width="1.5"/><circle cx="36" cy="27" r="2.5" fill="#F5B42A"/><circle cx="50" cy="23" r="2.5" fill="#F5B42A"/><circle cx="64" cy="27" r="2.5" fill="#F5B42A"/>',
  12: '<path d="M33 46q17-22 34 0z" fill="#F5B42A" stroke="#8a5a00" stroke-width="1.5"/><circle cx="50" cy="33" r="4" fill="#e8344e"/><circle cx="41" cy="39" r="2" fill="#fff"/><circle cx="59" cy="39" r="2" fill="#fff"/>',
  11: '<path d="M32 46q2-14 18-16 16 2 18 16z" fill="#2F7BEB" stroke="#173f9c" stroke-width="1.5"/><path d="M60 32q12-10 16-2-8-1-14 6z" fill="#e8344e"/>'
};

/* Dessiner une carte. lg = la langue (pour V/D/R ou J/Q/K) */
function carteSVG(c, lg) {
  const coul = ROUGE[c.s] ? '#d0213a' : '#16161d', txt = texteRang(c.r, lg);
  let s = `<svg viewBox="0 0 100 140" aria-hidden="true"><g fill="${coul}">`;
  // les coins : la valeur et le petit symbole
  const coin = `<text x="11" y="22" text-anchor="middle" ${POLICE_C} font-size="${txt === '10' ? 15 : 18}">${txt}</text>${symbole(c.s, 11, 33, 13)}`;
  s += coin + `<g transform="rotate(180 50 70)">${coin}</g>`;
  if (c.r >= 3 && c.r <= 10) s += PIPS[c.r].map(([x, y]) => symbole(c.s, x, y, c.r >= 9 ? 17 : 19, y > 75)).join('');
  else if (c.r === 15) s += PIPS[2].map(([x, y]) => symbole(c.s, x, y, 21, y > 75)).join('');
  else if (c.r === 14) s += symbole(c.s, 50, 70, 46) + `<circle cx="50" cy="70" r="34" fill="none" stroke="${coul}" stroke-width="1.2" opacity=".35"/>`;
  else { // les figures : un cadre doré, la coiffe, la grande lettre et le symbole
    s += `</g><rect x="21" y="17" width="58" height="106" rx="7" fill="${ROUGE[c.s] ? '#fdeef0' : '#eef1fb'}" stroke="#c99a2e" stroke-width="2"/>`;
    s += `<rect x="25" y="21" width="50" height="98" rx="5" fill="none" stroke="#c99a2e" stroke-width=".8" opacity=".7"/>`;
    s += `<g transform="translate(0 4)">${COIFFES[c.r]}</g><g fill="${coul}"><text x="50" y="88" text-anchor="middle" ${POLICE_C} font-size="38">${txt}</text>${symbole(c.s, 50, 106, 18)}`;
  }
  return s + '</g></svg>';
}
/* Une carte prête à afficher ; sans carte = le dos */
const DOS_C = `<svg viewBox="0 0 100 140" aria-hidden="true"><rect x="6" y="6" width="88" height="128" rx="8" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/><text x="50" y="80" text-anchor="middle" font-size="34">💩</text></svg>`;
function carteHTML(c, lg, cls = '') {
  if (!c) return `<div class="carte dos ${cls}">${DOS_C}</div>`;
  return `<div class="carte ${cls}" data-id="${c.id}">${carteSVG(c, lg)}</div>`;
}
