/* =====================================================================
   COULEURS FOLLES — LES CARTES
   1) les couleurs, 2) la composition des paquets des 4 versions,
   3) le dessin de chaque carte (en SVG, dessiné ici, aucune image).
   Une carte simple = { id, c: couleur, v: valeur }.
   Une carte Recto-Verso = { id, j: {c, v} (côté Jour), n: {c, v} (côté Nuit) }.
   La couleur 'w' veut dire « Joker » (carte multicolore).
   ===================================================================== */

/* ===== 1. Les couleurs de chaque côté ===== */
const COULEURS = {
  jour: { r: { hex: '#E8344E', fonce: '#B01E36' }, j: { hex: '#F5B42A', fonce: '#B67A07' }, v: { hex: '#22B573', fonce: '#11784A' }, b: { hex: '#2F7BEB', fonce: '#1B4FB0' } },
  nuit: { m: { hex: '#FF3D9A', fonce: '#FF3D9A' }, t: { hex: '#1ED6C6', fonce: '#1ED6C6' }, o: { hex: '#FF8B24', fonce: '#FF8B24' }, p: { hex: '#A57BFF', fonce: '#A57BFF' } }
};
const ORDRE_VALEURS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+1', '+2', '+4', '+5', 'passe', 'passeTous', 'inverse', 'retourne', 'defausse',
  'joker', 'joker+2', 'joker+4', 'jokerCouleur', 'jokerInv4', 'joker+6', 'joker+10', 'roulette', 'jPasse', 'jDoublePasse', 'jInverse', 'j+2', 'j+4', 'jCible', 'jEchange'];

/* Combien de cartes fait piocher chaque carte « + » */
const PIOCHE_N = { '+1': 1, '+2': 2, '+4': 4, '+5': 5, 'joker+2': 2, 'joker+4': 4, 'jokerInv4': 4, 'joker+6': 6, 'joker+10': 10, 'j+2': 2, 'j+4': 4 };

/* La face visible d'une carte, selon le côté où l'on joue */
function face(c, cote) { return c && c.j ? (cote === 'nuit' ? c.n : c.j) : c; }

/* Les points d'une carte restée en main en fin de manche */
function points(f) {
  if (/^[0-9]$/.test(f.v)) return +f.v;
  if (f.v === 'jokerCouleur') return 60;
  if (f.v === 'passeTous') return 30;
  if (f.c === 'w') return f.v.startsWith('j') && !f.v.startsWith('joker') ? (f.v === 'j+4' || f.v === 'jEchange' ? 40 : 30) : 50;
  return 20;
}

/* ===== 2. Les paquets des 4 versions ===== */
function construirePaquet(mode) {
  let n = 0;
  const C = (c, v) => ({ id: 'k' + (n++), c, v });
  const p = [];
  const fois = (k, f) => { for (let i = 0; i < k; i++) f(); };
  if (mode === 'classique') { // 108 cartes
    for (const c of 'rjvb') {
      p.push(C(c, '0'));
      for (let v = 1; v <= 9; v++) fois(2, () => p.push(C(c, String(v))));
      ['passe', 'inverse', '+2'].forEach(v => fois(2, () => p.push(C(c, v))));
    }
    fois(4, () => p.push(C('w', 'joker'))); fois(4, () => p.push(C('w', 'joker+4')));
  }
  if (mode === 'pitie') { // 132 cartes, version méchante
    for (const c of 'rjvb') {
      p.push(C(c, '0'));
      for (let v = 1; v <= 9; v++) fois(2, () => p.push(C(c, String(v))));
      ['passe', 'inverse', '+2', 'defausse'].forEach(v => fois(2, () => p.push(C(c, v))));
      p.push(C(c, '+4')); p.push(C(c, 'passeTous'));
    }
    ['jokerInv4', 'joker+6', 'joker+10', 'roulette'].forEach(v => fois(4, () => p.push(C('w', v))));
  }
  if (mode === 'joker') { // 100 cartes, toutes Joker
    [['joker', 24], ['jPasse', 16], ['jInverse', 16], ['j+2', 16], ['j+4', 8], ['jDoublePasse', 8], ['jCible', 8], ['jEchange', 4]].forEach(([v, k]) => fois(k, () => p.push(C('w', v))));
  }
  if (mode === 'recto') { // 112 cartes à deux faces : on mélange les deux côtés puis on les colle deux à deux
    const jour = [], nuit = [], F = (c, v) => ({ c, v });
    for (const c of 'rjvb') { for (let v = 1; v <= 9; v++) fois(2, () => jour.push(F(c, String(v)))); ['+1', 'inverse', 'passe', 'retourne'].forEach(v => fois(2, () => jour.push(F(c, v)))); }
    fois(4, () => jour.push(F('w', 'joker'))); fois(4, () => jour.push(F('w', 'joker+2')));
    for (const c of 'mtop') { for (let v = 1; v <= 9; v++) fois(2, () => nuit.push(F(c, String(v)))); ['+5', 'inverse', 'passeTous', 'retourne'].forEach(v => fois(2, () => nuit.push(F(c, v)))); }
    fois(4, () => nuit.push(F('w', 'joker'))); fois(4, () => nuit.push(F('w', 'jokerCouleur')));
    const m = a => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
    m(jour); m(nuit);
    jour.forEach((f, i) => p.push({ id: 'k' + (n++), j: f, n: nuit[i] }));
  }
  return p;
}

/* ===== 3. Le dessin des cartes ===== */
const POLICE = `font-family="'Archivo Black',Impact,sans-serif"`;
/* le « moulin » 4 couleurs des Jokers : 4 quarts de disque légèrement écartés */
const moulins = {};
function moulin(r, cols) {
  const cle = r + cols.join();
  if (moulins[cle]) return moulins[cle];
  let s = '';
  for (let i = 0; i < 4; i++) {
    const a0 = (i * 90 - 135) * Math.PI / 180, a1 = a0 + Math.PI / 2, b = a0 + Math.PI / 4;
    const x = 50 + 2.4 * Math.cos(b), y = 75 + 2.4 * Math.sin(b);
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x + r * Math.cos(a0)).toFixed(1)} ${(y + r * Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(x + r * Math.cos(a1)).toFixed(1)} ${(y + r * Math.sin(a1)).toFixed(1)}Z" fill="${cols[i]}"/>`;
  }
  return (moulins[cle] = s);
}
const MOULIN_JOUR = ['#E8344E', '#2F7BEB', '#22B573', '#F5B42A'], MOULIN_NUIT = ['#FF3D9A', '#A57BFF', '#1ED6C6', '#FF8B24'];

/* Un texte (chiffre ou « +2 ») ; avec contour sombre quand il est posé sur le moulin */
const texte = (s, taille, coul, contour, y = 76) => `<text x="50" y="${y}" text-anchor="middle" dominant-baseline="central" ${POLICE} font-size="${taille}" fill="${coul}"${contour ? ' stroke="#111" stroke-width="5" paint-order="stroke" stroke-linejoin="round"' : ''}>${s}</text>`;

/* Les symboles des cartes Action. G = couleur du trait. */
function symbole(v, G, contour) {
  const trait = (d, w = 6) => (contour ? `<path d="${d}" fill="none" stroke="#111" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>` : '') + `<path d="${d}" fill="none" stroke="${G}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const plein = d => `<path d="${d}" fill="${G}"${contour ? ' stroke="#111" stroke-width="3" paint-order="stroke"' : ''}/>`;
  const passe = (cx, cy, r) => trait(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0M${cx - r * .68} ${cy + r * .68}L${cx + r * .68} ${cy - r * .68}`, r > 10 ? 6 : 4.5);
  const fleches = () => trait('M36 72q0-13 15-13h8') + plein('M57 51l9 8-9 8z') + `<g transform="rotate(180 50 75)">${trait('M36 72q0-13 15-13h8') + plein('M57 51l9 8-9 8z')}</g>`;
  switch (v) {
    case 'passe': case 'jPasse': return passe(50, 75, 15);
    case 'passeTous': return passe(50, 70, 12) + texte('TOUS', 10, G, contour, 94);
    case 'jDoublePasse': return passe(40, 75, 10) + passe(60, 75, 10);
    case 'inverse': case 'jInverse': return fleches();
    case 'retourne': return `<rect x="33" y="58" width="21" height="30" rx="4" fill="${G}" opacity=".45" transform="rotate(-16 44 73)"/>` + `<rect x="46" y="62" width="21" height="30" rx="4" fill="${G}" transform="rotate(14 56 77)"/>` + trait('M36 56q14-10 28 0', 4) + plein('M62 50l6 7-9 2z');
    case 'defausse': return `<rect x="35" y="64" width="22" height="30" rx="4" fill="${G}" opacity=".35"/><rect x="40" y="60" width="22" height="30" rx="4" fill="${G}" opacity=".6"/><rect x="45" y="56" width="22" height="30" rx="4" fill="${G}"/>` + `<path d="M51 66l10 10M61 66l-10 10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    case 'jCible': return trait('M50 58v-6M50 92v6M33 75h-6M67 75h6', 4) + trait('M38 75a12 12 0 1 0 24 0a12 12 0 1 0 -24 0', 4) + texte('+2', 15, G, contour);
    case 'jEchange': return trait('M34 67h30', 5) + plein('M62 60l9 7-9 7z') + trait('M66 83h-30', 5) + plein('M38 76l-9 7 9 7z');
    case 'roulette': return texte('?', 26, G, contour) + plein('M50 47l6 9h-12z');
    case 'jokerCouleur': return texte('?', 30, G, contour);
    case 'jokerInv4': return texte('+4', 24, G, contour, 72) + trait('M38 92q12 6 24 0', 3.5) + plein('M60 88l6 4-7 3z');
  }
  const n = PIOCHE_N[v];
  if (n) return texte('+' + n, n >= 10 ? 26 : 30, G, contour);
  return '';
}
/* Le petit signe des coins */
function coinTexte(v) {
  if (/^[0-9]$/.test(v)) return v;
  const n = PIOCHE_N[v]; if (n) return '+' + n;
  return { passe: '⊘', jPasse: '⊘', passeTous: '⊘⊘', jDoublePasse: '⊘⊘', inverse: '⇅', jInverse: '⇅', retourne: '◐', defausse: '✕', joker: '★', jokerCouleur: '?', roulette: '◎', jCible: '◎', jEchange: '⇄' }[v] || '';
}

/* Le dessin d'une face (le fond coloré vient du CSS : classes k-r, k-j…) */
function faceSVG(f, nuit) {
  const wild = f.c === 'w';
  const col = wild ? null : COULEURS[nuit ? 'nuit' : 'jour'][f.c];
  const G = wild ? '#fff' : (nuit ? col.hex : col.fonce);
  const coinC = wild ? '#fff' : (nuit ? col.hex : '#fff');
  const coin = coinTexte(f.v), tc = coin.length > 2 ? 12 : coin.length > 1 ? 16 : 19;
  let s = `<svg viewBox="0 0 100 150" aria-hidden="true">`;
  s += `<rect x="4.5" y="4.5" width="91" height="141" rx="9" fill="none" stroke="${nuit && !wild ? col.hex : '#fff'}" stroke-width="2.5" opacity="${nuit ? .95 : .85}"/>`;
  // le losange central
  const L = 'x="23" y="48" width="54" height="54" rx="13" transform="rotate(45 50 75)"';
  if (wild) s += nuit ? `<rect ${L} fill="#17132b" stroke="#fff" stroke-width="2"/>` : `<rect ${L} fill="#fff"/>`;
  else s += nuit ? `<rect ${L} fill="#0e0c1d" stroke="${col.hex}" stroke-width="3"/>` : `<rect ${L} fill="#fff"/>`;
  // le motif
  if (wild) {
    const cols = nuit ? MOULIN_NUIT : MOULIN_JOUR;
    if (f.v === 'joker') s += moulin(24, cols);
    else s += `<g opacity="${f.v.startsWith('j') && !f.v.startsWith('joker') ? .9 : 1}">${moulin(21, cols)}</g>` + symbole(f.v, '#fff', true);
  } else if (/^[0-9]$/.test(f.v)) {
    s += texte(f.v, 48, G, false);
    if (f.v === '6' || f.v === '9') s += `<rect x="41" y="100" width="18" height="4" rx="2" fill="${G}"/>`;
  } else s += symbole(f.v, G, false);
  // les coins (en haut à gauche, et à l'envers en bas à droite) : chiffre ou « +2 » en texte, sinon le symbole en petit
  let c1;
  if (/^[0-9]$/.test(f.v) || (PIOCHE_N[f.v] && f.c !== 'w')) c1 = `<text x="13" y="${12 + tc * .8}" ${POLICE} font-size="${tc}" fill="${coinC}">${coin}</text>`;
  else if (f.c === 'w') c1 = `<g transform="translate(5 -1) scale(.34)">${moulin(24, nuit ? MOULIN_NUIT : MOULIN_JOUR)}${f.v === 'joker' ? '' : symbole(f.v, '#fff', true)}</g>`;
  else c1 = `<g transform="translate(3 -3) scale(.38)">${symbole(f.v, coinC, false)}</g>`;
  s += c1 + `<g transform="rotate(180 50 75)">${c1}</g>`;
  return s + '</svg>';
}
/* Le dos des cartes */
const DOS_SVG = `<svg viewBox="0 0 100 150" aria-hidden="true"><rect x="4.5" y="4.5" width="91" height="141" rx="9" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/>
  <circle cx="50" cy="75" r="31" fill="#0d0f24" stroke="#fff" stroke-width="2"/>${moulin(24, MOULIN_JOUR)}
  <text x="50" y="122" text-anchor="middle" ${POLICE} font-size="10.5" fill="#fff" letter-spacing="1">COULEURS</text>
  <text x="50" y="135" text-anchor="middle" ${POLICE} font-size="10.5" fill="#F5B42A" letter-spacing="2">FOLLES</text>
  <text x="50" y="32" text-anchor="middle" ${POLICE} font-size="16" fill="#fff" opacity=".9">★</text></svg>`;

/* Une carte prête à afficher (c = la carte, cote = 'jour' ou 'nuit' ; c vide = le dos) */
function carteHTML(c, cote, cls = '') {
  if (!c) return `<div class="carte dos ${cls}">${DOS_SVG}</div>`;
  const nuit = !!c.j && cote === 'nuit', f = face(c, cote);
  return `<div class="carte ${nuit ? 'nuit' : ''} k-${f.c} ${cls}">${faceSVG(f, nuit)}</div>`;
}
