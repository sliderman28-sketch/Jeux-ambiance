/* =====================================================================
   MYSTÈRE AU MANOIR — LES DÉCORS DES PIÈCES (vue de dessus)
   Chaque pièce du manoir est dessinée comme une maison de poupée vue
   d'en haut : le sol (marbre, parquet, carrelage…), les meubles, et une
   lumière chaude de lampe par-dessus.
   Tout est dessiné en « SVG » (dessin vectoriel) : c'est net sur tous
   les écrans et ça ne pèse presque rien.
   Si une vraie image existe pour une pièce (images/manoir-xxx.webp),
   le jeu l'utilise à la place du dessin.
   ===================================================================== */
(function () {
  let n = 0; // compteur pour donner des noms uniques aux motifs (sinon deux pièces se mélangeraient)

  /* ----- Les petits outils de dessin ----- */
  // un rectangle arrondi
  const R = (x, y, w, h, f, r = 1, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
  // un cercle
  const C = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
  // une ombre douce sous un meuble (pour donner du relief)
  const OMBRE = id => `<filter id="o${id}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".8" dy="1.4" stdDeviation="1" flood-color="#000" flood-opacity=".55"/></filter>`;
  // une plante vue de dessus : des feuilles vertes en étoile dans un pot
  const plante = (x, y, s = 1, id) => `<g filter="url(#o${id})">${C(x, y, 4 * s, '#6b4a2e')}${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${x}" cy="${y - 4.2 * s}" rx="${1.9 * s}" ry="${4.4 * s}" fill="${a % 120 ? '#3f8a45' : '#2f6e37'}" transform="rotate(${a} ${x} ${y})"/>`).join('')}${C(x, y, 1.4 * s, '#58a35c')}</g>`;
  // un fauteuil vu de dessus (dossier + accoudoirs + assise)
  const fauteuil = (x, y, rot, coul, id) => `<g transform="rotate(${rot} ${x} ${y})" filter="url(#o${id})">${R(x - 6, y - 6, 12, 12, coul, 3)}${R(x - 6, y - 6, 12, 4, 'rgba(0,0,0,.25)', 2)}${R(x - 6, y - 6, 3, 12, 'rgba(0,0,0,.18)', 2)}${R(x + 3, y - 6, 3, 12, 'rgba(0,0,0,.18)', 2)}${R(x - 3, y - 1.5, 6, 6, 'rgba(255,255,255,.12)', 2)}</g>`;
  // une lampe : un halo de lumière chaude
  const halo = (x, y, r, id) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#h${id})"/>`;
  // une étagère de livres le long d'un mur : des dos de livres de toutes les couleurs
  const livres = (x, y, w, h, vertical) => {
    const coul = ['#7a1f1f', '#1f3d6b', '#2f5d3a', '#8a6a1f', '#5a2d5f', '#3b3b3b', '#9b4a1c'];
    let s = R(x, y, w, h, '#4a2e17', .5), k = 0;
    if (vertical) for (let yy = y + .5; yy < y + h - 1; yy += 1.6) s += R(x + .5, yy, w - 1 - (k * 7 % 3) * .4, 1.3, coul[k++ % 7], .2);
    else for (let xx = x + .5; xx < x + w - 1; xx += 1.6) s += R(xx, y + .5, 1.3, h - 1 - (k * 7 % 3) * .4, coul[k++ % 7], .2);
    return s;
  };
  // un tapis rectangulaire avec une bordure et un médaillon
  const tapis = (x, y, w, h, fond, bord) => `${R(x, y, w, h, fond, 1.5)}<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="1" fill="none" stroke="${bord}" stroke-width="1.2"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1" fill="none" stroke="${bord}" stroke-width=".4" stroke-dasharray="1.5 1"/><ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 6}" ry="${h / 6}" fill="${bord}" opacity=".55"/>`;

  /* ----- Les sols (des motifs qui se répètent) ----- */
  const SOLS = {
    // marbre noir et blanc posé en diagonale
    marbre: id => `<pattern id="s${id}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${R(0, 0, 10, 10, '#ece6da', 0)}${R(0, 0, 5, 5, '#26232a', 0)}${R(5, 5, 5, 5, '#26232a', 0)}</pattern>`,
    // damier de cuisine
    damier: id => `<pattern id="s${id}" width="8" height="8" patternUnits="userSpaceOnUse">${R(0, 0, 8, 8, '#f1ece2', 0)}${R(0, 0, 4, 4, '#1d1b20', 0)}${R(4, 4, 4, 4, '#1d1b20', 0)}</pattern>`,
    // damier vert et blanc de la serre
    serre: id => `<pattern id="s${id}" width="8" height="8" patternUnits="userSpaceOnUse">${R(0, 0, 8, 8, '#e7eadf', 0)}${R(0, 0, 4, 4, '#4f7d5e', 0)}${R(4, 4, 4, 4, '#4f7d5e', 0)}</pattern>`,
    // parquet en lames de bois clair
    parquet: id => `<pattern id="s${id}" width="24" height="6" patternUnits="userSpaceOnUse">${R(0, 0, 24, 3, '#b07a45', 0)}${R(0, 3, 24, 3, '#a26d3b', 0)}<path d="M8 0v3M20 3v3M0 3h24" stroke="#6e4524" stroke-width=".3"/></pattern>`,
    // parquet sombre (bureau)
    sombre: id => `<pattern id="s${id}" width="24" height="6" patternUnits="userSpaceOnUse">${R(0, 0, 24, 3, '#6a3f22', 0)}${R(0, 3, 24, 3, '#5c351b', 0)}<path d="M10 0v3M18 3v3M0 3h24" stroke="#2e1a0b" stroke-width=".3"/></pattern>`,
    // dalles de pierre de la cave
    pierre: id => `<pattern id="s${id}" width="12" height="8" patternUnits="userSpaceOnUse">${R(0, 0, 12, 8, '#6d655c', 0)}<path d="M0 4h12M6 0v4M0 4v4M12 4v4" stroke="#3e3832" stroke-width=".6"/>${R(1, 1, 4, 2, 'rgba(255,255,255,.06)', .5)}</pattern>`
  };

  /* ----- Les meubles de chaque pièce ----- */
  const MEUBLES = {
    hall: id => `${tapis(25, 30, 50, 40, '#7a1f2b', '#d9b15f')}
      ${R(40, 93, 20, 5, '#5a3418', .5)}${R(49.6, 93, .8, 5, '#2a170a')}
      ${plante(12, 14, 1, id)}${plante(88, 14, 1, id)}${plante(12, 86, 1, id)}${plante(88, 86, 1, id)}
      <g filter="url(#o${id})">${C(50, 50, 7, 'none', 'stroke="#e9c46a" stroke-width="1"')}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => C(50 + 7 * Math.cos(a * Math.PI / 180), 50 + 7 * Math.sin(a * Math.PI / 180), 1.2, '#fff3c4')).join('')}${C(50, 50, 2.5, '#e9c46a')}</g>${halo(50, 50, 30, id)}`,
    bibliotheque: id => `${livres(4, 4, 92, 6)}${livres(4, 12, 6, 70, true)}${livres(90, 12, 6, 70, true)}
      <ellipse cx="50" cy="55" rx="28" ry="22" fill="#3f5a3a"/><ellipse cx="50" cy="55" rx="24" ry="18" fill="none" stroke="#c9a85a" stroke-width=".8"/>
      ${fauteuil(36, 50, -30, '#7a3b1f', id)}${fauteuil(64, 50, 30, '#7a3b1f', id)}
      <g filter="url(#o${id})">${C(50, 62, 5, '#5a3418')}${C(50, 62, 1.6, '#f6d77a')}</g>${halo(50, 62, 26, id)}`,
    bal: id => `<g opacity=".55">${Array.from({ length: 16 }, (_, i) => `<path d="M50 50L${50 + 40 * Math.cos(i * Math.PI / 8)} ${50 + 40 * Math.sin(i * Math.PI / 8)}" stroke="#6e4524" stroke-width="${i % 2 ? .4 : 1}"/>`).join('')}</g>
      <circle cx="50" cy="50" r="22" fill="none" stroke="#e9c46a" stroke-width="1"/><path d="M50 32l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#d9b15f" opacity=".85"/>
      <g filter="url(#o${id})"><path d="M8 10h22c6 0 9 4 9 9v4c0 6-5 9-11 9H8z" fill="#111"/><path d="M10 12h18c4 0 7 3 7 7v2" fill="none" stroke="#444" stroke-width=".8"/>${R(10, 30, 16, 2.4, '#fff', .3)}${R(14, 36, 10, 4, '#2a2a2a', 1)}</g>
      ${plante(88, 12, 1, id)}${plante(88, 88, 1, id)}${plante(12, 88, 1, id)}${halo(50, 50, 36, id)}`,
    bureau: id => `${livres(4, 4, 60, 6)}${tapis(18, 34, 64, 44, '#6b2430', '#caa45a')}
      <g filter="url(#o${id})">${R(28, 40, 44, 20, '#5a2e14', 1)}${R(32, 43, 36, 14, '#2f5a3f', .8)}${R(40, 46, 9, 7, '#f3ead2', .3)}${C(62, 48, 1.8, '#f6d77a')}</g>
      ${fauteuil(50, 68, 180, '#3b2316', id)}
      <g filter="url(#o${id})">${C(84, 20, 6, '#2f6a8f')}<path d="M80 17q4 3 8 0M79 22q5 2 10-1" stroke="#7fb069" stroke-width="1.6" fill="none"/>${C(84, 20, 6, 'none', 'stroke="#c9a85a" stroke-width=".8"')}</g>
      ${plante(12, 88, 1, id)}${halo(62, 48, 28, id)}`,
    salon: id => `${R(36, 3, 28, 8, '#7a6e64', .5)}${R(42, 5, 16, 5, '#1c1410', .5)}<ellipse cx="50" cy="9" rx="5" ry="2" fill="#ff8c2a"/>
      <circle cx="50" cy="52" r="26" fill="#6a2a55"/><circle cx="50" cy="52" r="22" fill="none" stroke="#e0b65a" stroke-width="1" stroke-dasharray="2 1"/><circle cx="50" cy="52" r="10" fill="#8e3d74"/>
      <g filter="url(#o${id})">${R(28, 74, 44, 12, '#4b2a6b', 3)}${R(28, 74, 44, 4, 'rgba(0,0,0,.25)', 2)}</g>
      ${fauteuil(24, 44, -90, '#4b2a6b', id)}${fauteuil(76, 44, 90, '#4b2a6b', id)}
      <g filter="url(#o${id})">${C(50, 52, 6, '#3a2418')}${C(50, 52, 2, '#c9a85a')}</g>${halo(50, 10, 30, id)}${halo(50, 52, 22, id)}`,
    salleamanger: id => `${tapis(10, 22, 80, 56, '#24406b', '#c9a85a')}
      <g filter="url(#o${id})">${[22, 34, 46, 58, 70].map(x => R(x, 28, 7, 6, '#4a2a14', 1) + R(x, 66, 7, 6, '#4a2a14', 1)).join('')}${R(16, 36, 68, 28, '#6b3a1a', 2)}${R(18, 38, 64, 24, '#f4efe4', 1)}
      ${[25, 37, 49, 61, 73].map(x => C(x + 1.5, 42, 2.4, '#fff', 'stroke="#c9a85a" stroke-width=".4"') + C(x + 1.5, 58, 2.4, '#fff', 'stroke="#c9a85a" stroke-width=".4"')).join('')}
      ${C(38, 50, 1.6, '#f6d77a')}${C(62, 50, 1.6, '#f6d77a')}${C(50, 50, 3, '#3f8a45')}</g>${halo(38, 50, 18, id)}${halo(62, 50, 18, id)}`,
    serre: id => `${R(3, 3, 94, 94, 'none', 2, 'stroke="#bfe3ff" stroke-width="1.5" opacity=".7"')}
      ${plante(14, 14, 1.4, id)}${plante(86, 14, 1.4, id)}${plante(14, 86, 1.4, id)}${plante(86, 86, 1.4, id)}${plante(50, 12, 1, id)}${plante(12, 50, 1, id)}${plante(88, 50, 1, id)}
      <g filter="url(#o${id})">${C(50, 52, 13, '#b8b2a6')}${C(50, 52, 10, '#3f7fa8')}${C(50, 52, 3, '#d9d4c8')}<circle cx="50" cy="52" r="6" fill="none" stroke="#bfe3ff" stroke-width=".6" opacity=".8"/></g>
      ${fauteuil(50, 82, 180, '#c9c1ad', id)}`,
    cuisine: id => `<g filter="url(#o${id})">${R(4, 4, 92, 9, '#cfc6b6', .5)}${R(4, 4, 9, 50, '#cfc6b6', .5)}
      ${R(60, 5, 22, 7, '#2b2b2b', .5)}${[64, 70, 76].map(x => C(x, 8.5, 2, '#444', 'stroke="#888" stroke-width=".4"')).join('')}
      ${R(30, 38, 40, 22, '#8a5a32', 1.5)}${R(32, 40, 36, 18, '#a8743f', 1)}
      ${C(40, 49, 3.5, '#b5652d', 'stroke="#7a3d16" stroke-width=".6"')}${C(52, 46, 2.6, '#c27a3a')}${C(60, 52, 3, '#d9a441')}${R(5, 24, 7, 10, '#9fc6d6', .5)}</g>
      ${plante(88, 88, 1, id)}${halo(50, 49, 26, id)}`,
    cave: id => `<g filter="url(#o${id})">${[[16, 18], [30, 18], [16, 32], [84, 70], [70, 84], [84, 84]].map(([x, y]) => C(x, y, 6.5, '#6b4220') + C(x, y, 6.5, 'none', 'stroke="#3a2412" stroke-width="1.2"') + C(x, y, 4, 'none', 'stroke="#3a2412" stroke-width=".7"') + C(x, y, 1, '#2a1a0c')).join('')}
      ${R(55, 4, 41, 10, '#3e2614', .5)}${Array.from({ length: 12 }, (_, i) => C(58 + i * 3.2, 7, 1.1, i % 3 ? '#4d1a22' : '#2f4a1f') + C(58 + i * 3.2, 11, 1.1, i % 2 ? '#4d1a22' : '#2f4a1f')).join('')}
      ${R(40, 44, 20, 12, '#5a3a1e', 1)}${C(46, 50, 1.6, '#4d1a22')}${C(54, 50, 1.6, '#f6d77a')}</g>${halo(54, 50, 24, id)}`,
    // une pièce « générique » pour les autres éditions : parquet, tapis et lampe
    autre: id => `${tapis(18, 22, 64, 56, '#5d2a3a', '#c9a85a')}${fauteuil(30, 50, -90, '#3f2a1a', id)}${fauteuil(70, 50, 90, '#3f2a1a', id)}${plante(12, 12, 1, id)}${plante(88, 88, 1, id)}${halo(50, 50, 30, id)}`
  };

  /* Quel sol va avec quelle pièce */
  const SOL_DE = { hall: 'marbre', bibliotheque: 'parquet', bal: 'parquet', bureau: 'sombre', salon: 'parquet', salleamanger: 'parquet', serre: 'serre', cuisine: 'damier', cave: 'pierre', autre: 'parquet' };

  /* Reconnaît le type de pièce d'après son nom (« Salle à manger » → salleamanger) */
  function typeDe(nom) {
    const s = (nom || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/hall|entree|vestibule/.test(s)) return 'hall';
    if (/biblio/.test(s)) return 'bibliotheque';
    if (/bal|danse|music/.test(s)) return 'bal';
    if (/bureau|cabinet|etude/.test(s)) return 'bureau';
    if (/manger|restaurant|banquet/.test(s)) return 'salleamanger';
    if (/salon|boudoir/.test(s)) return 'salon';
    if (/serre|jardin|verger/.test(s)) return 'serre';
    if (/cuisine|office/.test(s)) return 'cuisine';
    if (/cave|cellier|sous-sol/.test(s)) return 'cave';
    return 'autre';
  }

  /* Les vraies images (photoréalistes) déjà fournies : elles remplacent le dessin.
     Il suffit d'ajouter une ligne ici quand une nouvelle image de pièce arrive. */
  const IMAGES = {
    hall: 'images/manoir-hall.webp',
    bibliotheque: 'images/manoir-bibliotheque.webp',
    bal: 'images/manoir-bal.webp',
    bureau: 'images/manoir-bureau.webp',
    salon: 'images/manoir-salon.webp',
    salleamanger: 'images/manoir-salleamanger.webp',
    serre: 'images/manoir-serre.webp',
    cuisine: 'images/manoir-cuisine.webp',
    cave: 'images/manoir-cave.webp'
  };

  /* Le dessin complet d'une pièce, prêt à poser dans la page */
  window.decorPiece = function (nom) {
    const t = typeDe(nom), id = 'd' + (++n);
    // s'il existe une image pour cette pièce, on l'affiche (le dessin sert de secours si elle ne charge pas)
    if (IMAGES[t]) return `<img class="decor photo" src="${IMAGES[t]}?v=1" alt="" loading="eager" decoding="async">`;
    return `<svg class="decor" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${SOLS[SOL_DE[t]](id)}${OMBRE(id)}
      <radialGradient id="h${id}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".38"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
      <radialGradient id="v${id}"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#s${id})"/>${MEUBLES[t](id)}<rect width="100" height="100" fill="url(#v${id})"/></svg>`;
  };
  window.typePiece = typeDe;
})();
