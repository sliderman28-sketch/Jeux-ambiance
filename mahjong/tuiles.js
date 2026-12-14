/* =====================================================================
   LES 42 DESSINS DE TUILES DU MAHJONG (faits pour ce jeu, en SVG)
   Chaque face est dessinée dans un rectangle de 60 × 78.
   Familles : caractères (wan), cercles (pin), bambous (sou), vents, dragons,
   fleurs et saisons. Une fleur va avec n'importe quelle fleur, une saison
   avec n'importe quelle saison ; les autres tuiles vont par paires identiques.
   ===================================================================== */
const CHIFFRES_CHINOIS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const POLICE_CJK = "'PingFang SC','Hiragino Sans GB','Noto Serif CJK SC','Noto Sans CJK SC','Microsoft YaHei',serif";

/* Où placer les points (cercles) et les bâtons (bambous) selon le chiffre */
const DISPOSITIONS = {
  1: [[30, 39]],
  2: [[30, 20], [30, 58]],
  3: [[15, 16], [30, 39], [45, 62]],
  4: [[17, 22], [43, 22], [17, 56], [43, 56]],
  5: [[16, 18], [44, 18], [30, 39], [16, 60], [44, 60]],
  6: [[18, 15], [42, 15], [18, 39], [42, 39], [18, 63], [42, 63]],
  7: [[13, 12], [30, 21], [47, 30], [18, 48], [42, 48], [18, 66], [42, 66]],
  8: [[18, 11], [42, 11], [18, 30], [42, 30], [18, 49], [42, 49], [18, 68], [42, 68]],
  9: [[12, 15], [30, 15], [48, 15], [12, 39], [30, 39], [48, 39], [12, 63], [30, 63], [48, 63]]
};

/* Un cercle décoré (une « pièce ») */
function piece(x, y, r, couleur) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${couleur}"/><circle r="${r * .78}" fill="#fff"/><circle r="${r * .62}" fill="none" stroke="${couleur}" stroke-width="${r * .14}" stroke-dasharray="${r * .25} ${r * .18}"/>
    <circle r="${r * .36}" fill="${couleur}"/><circle r="${r * .14}" fill="#fff"/></g>`;
}
/* Un bâton de bambou */
function baton(x, y, couleur, h = 15) {
  return `<g transform="translate(${x} ${y})"><rect x="-4" y="${-h / 2}" width="8" height="${h}" rx="3.6" fill="${couleur}"/><rect x="-4" y="-1.3" width="8" height="2.6" fill="#fff" opacity=".6"/>
    <rect x="-1" y="${-h / 2 + 1.5}" width="2" height="${h - 3}" rx="1" fill="#fff" opacity=".25"/></g>`;
}
/* Le dessin de la face, selon le code de la tuile : 'c3' (3 caractères), 'p5' (5 cercles), 'b7', 'vE', 'dR', 'f2', 's4' */
function faceTuile(code) {
  const fam = code[0], n = +code.slice(1);
  if (fam === 'c') return `<text x="30" y="33" font-size="31" text-anchor="middle" fill="#1A3D7C" font-family="${POLICE_CJK}" font-weight="700">${CHIFFRES_CHINOIS[n - 1]}</text>
      <text x="30" y="72" font-size="37" text-anchor="middle" fill="#C21D1D" font-family="${POLICE_CJK}" font-weight="700">萬</text>`;
  if (fam === 'p') {
    const pos = DISPOSITIONS[n], r = n === 1 ? 23 : n <= 4 ? 11.5 : n <= 6 ? 9.6 : 8.4;
    const couleurs = ['#1E5BB8', '#1F8A4C', '#C62828'];
    return pos.map(([x, y], i) => piece(x, y, r, n === 1 ? '#C62828' : couleurs[(i + n) % 3])).join('');
  }
  if (fam === 'b') {
    if (n === 1) return oiseau();
    const pos = DISPOSITIONS[n], h = n <= 4 ? 26 : n <= 6 ? 20 : 17;
    return pos.map(([x, y], i) => baton(x, y, (n === 5 || n === 7 || n === 9) && i === Math.floor(pos.length / 2) ? '#C62828' : i % 2 ? '#1F8A4C' : '#1C6E8C', h)).join('');
  }
  if (fam === 'v') {
    const car = { 1: '東', 2: '南', 3: '西', 4: '北' }[n];
    return `<text x="30" y="56" font-size="50" text-anchor="middle" fill="#1B2A4A" font-family="${POLICE_CJK}" font-weight="700">${car}</text>`;
  }
  if (fam === 'd') {
    if (n === 1) return `<text x="30" y="57" font-size="52" text-anchor="middle" fill="#C21D1D" font-family="${POLICE_CJK}" font-weight="700">中</text>`;
    if (n === 2) return `<text x="30" y="56" font-size="48" text-anchor="middle" fill="#1F8A4C" font-family="${POLICE_CJK}" font-weight="700">發</text>`;
    return `<rect x="8" y="10" width="44" height="58" rx="4" fill="none" stroke="#1E5BB8" stroke-width="5"/><rect x="15" y="17" width="30" height="44" rx="2.5" fill="none" stroke="#1E5BB8" stroke-width="2"/>`;
  }
  if (fam === 'f') return fleur(n);
  if (fam === 's') return saison(n);
  return '';
}
/* Le bambou n° 1 : un petit oiseau (comme dans les jeux traditionnels) */
function oiseau() {
  return `<path d="M20 58 Q8 40 20 26 Q28 36 26 50 Z" fill="#1F8A4C"/><path d="M24 60 Q16 44 30 30 Q34 44 30 58 Z" fill="#1C6E8C"/>
    <ellipse cx="34" cy="48" rx="13" ry="10" fill="#C62828"/><circle cx="44" cy="32" r="7.5" fill="#C62828"/><circle cx="46" cy="30.5" r="1.8" fill="#fff"/><circle cx="46.4" cy="30.5" r=".9" fill="#000"/>
    <path d="M51 32 L57 34 L51 36 Z" fill="#E8A317"/><path d="M42 25 Q44 18 48 20" stroke="#1F8A4C" stroke-width="2" fill="none"/>
    <path d="M30 58 L28 68 M38 58 L40 68" stroke="#7a4a1a" stroke-width="2"/><path d="M14 70 H46" stroke="#1F8A4C" stroke-width="2.5"/>`;
}
/* Les 4 fleurs : prunier, orchidée, chrysanthème, bambou */
function fleur(n) {
  const nom = ['梅', '蘭', '菊', '竹'][n - 1], coul = ['#E25A8B', '#8E44AD', '#E8A317', '#1F8A4C'][n - 1];
  const petales = n === 4
    ? `<path d="M30 24 V56" stroke="#1F8A4C" stroke-width="4"/><path d="M30 32 Q20 26 14 30 Q22 34 30 34 M30 42 Q40 36 46 40 Q38 44 30 44" fill="#3BAF6A"/>`
    : Array.from({ length: n === 3 ? 10 : 5 }, (_, i) => { const a = i * (n === 3 ? 36 : 72); return `<ellipse cx="30" cy="${n === 3 ? 30 : 31}" rx="${n === 3 ? 3 : 5.5}" ry="${n === 3 ? 10 : 8}" fill="${coul}" opacity=".9" transform="rotate(${a} 30 40)"/>`; }).join('') + `<circle cx="30" cy="40" r="${n === 3 ? 5 : 4.5}" fill="#FFD54F"/>`;
  return `<g transform="translate(30 38) scale(1.22) translate(-30 -38)">${petales}</g><text x="30" y="74" font-size="14" text-anchor="middle" fill="${coul}" font-family="${POLICE_CJK}" font-weight="700">${nom}</text><text x="8" y="13" font-size="10" fill="#C21D1D" font-weight="700">${n}</text>`;
}
/* Les 4 saisons : printemps, été, automne, hiver */
function saison(n) {
  const nom = ['春', '夏', '秋', '冬'][n - 1];
  const dessin = [
    `<path d="M30 58 V34" stroke="#3BAF6A" stroke-width="3"/><path d="M30 40 Q18 30 20 22 Q30 26 30 40 M30 36 Q42 26 42 18 Q32 22 30 36" fill="#4CC27A"/>`,
    `<circle cx="30" cy="38" r="10" fill="#F5A623"/>${Array.from({ length: 8 }, (_, i) => `<rect x="28.8" y="18" width="2.4" height="7" rx="1.2" fill="#F5A623" transform="rotate(${i * 45} 30 38)"/>`).join('')}`,
    `<path d="M30 20 L34 30 L44 28 L38 36 L46 42 L36 43 L38 54 L30 47 L22 54 L24 43 L14 42 L22 36 L16 28 L26 30 Z" fill="#D9541E"/><path d="M30 47 V60" stroke="#8B4513" stroke-width="2"/>`,
    `${Array.from({ length: 3 }, (_, i) => `<g transform="rotate(${i * 60} 30 38)"><path d="M30 22 V54 M26 26 L30 30 L34 26 M26 50 L30 46 L34 50" stroke="#3A8DDE" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join('')}`
  ][n - 1];
  return `<g transform="translate(30 38) scale(1.22) translate(-30 -38)">${dessin}</g><text x="30" y="74" font-size="14" text-anchor="middle" fill="#1B2A4A" font-family="${POLICE_CJK}" font-weight="700">${nom}</text><text x="8" y="13" font-size="10" fill="#1E5BB8" font-weight="700">${n}</text>`;
}
/* Les 144 tuiles du jeu complet, rangées par paires qui vont ensemble */
function pairesCompletes() {
  const p = [];
  for (const fam of ['c', 'p', 'b']) for (let n = 1; n <= 9; n++) { p.push([fam + n, fam + n], [fam + n, fam + n]); }
  for (let n = 1; n <= 4; n++) p.push(['v' + n, 'v' + n], ['v' + n, 'v' + n]);
  for (let n = 1; n <= 3; n++) p.push(['d' + n, 'd' + n], ['d' + n, 'd' + n]);
  p.push(['f1', 'f2'], ['f3', 'f4'], ['s1', 's2'], ['s3', 's4']);
  return p; // 72 paires = 144 tuiles
}
/* Deux tuiles vont-elles ensemble ? */
function vontEnsemble(a, b) {
  if (a[0] === 'f' && b[0] === 'f') return true;
  if (a[0] === 's' && b[0] === 's') return true;
  return a === b;
}
