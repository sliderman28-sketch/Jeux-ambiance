/* =====================================================================
   LES RÔLES ET LEURS CARTES ILLUSTRÉES
   Chaque carte est un dessin vectoriel (SVG) fait pour ce jeu : un fond de nuit
   à la couleur du rôle, une lune, des étoiles et une illustration au centre.
   ===================================================================== */

/* Les 12 rôles : équipe, couleur, nombre maximum dans le paquet */
const ROLES = {
  doppel:      { equipe: 'village', couleur: '#7E57C2', max: 1 },
  loup:        { equipe: 'loups',   couleur: '#C62828', max: 2 },
  sbire:       { equipe: 'loups',   couleur: '#8E24AA', max: 1 },
  macon:       { equipe: 'village', couleur: '#00897B', max: 2, paire: true },
  voyante:     { equipe: 'village', couleur: '#3949AB', max: 1 },
  voleur:      { equipe: 'village', couleur: '#546E7A', max: 1 },
  noiseuse:    { equipe: 'village', couleur: '#D81B60', max: 1 },
  soulard:     { equipe: 'village', couleur: '#EF6C00', max: 1 },
  insomniaque: { equipe: 'village', couleur: '#5C6BC0', max: 1 },
  villageois:  { equipe: 'village', couleur: '#43A047', max: 3 },
  chasseur:    { equipe: 'village', couleur: '#6D4C41', max: 1 },
  tanneur:     { equipe: 'tanneur', couleur: '#A1887F', max: 1 }
};
const ORDRE_ROLES = ['loup', 'villageois', 'voyante', 'voleur', 'noiseuse', 'insomniaque', 'soulard', 'chasseur', 'tanneur', 'macon', 'sbire', 'doppel'];

/* La composition conseillée selon le nombre de joueurs (toujours joueurs + 3 cartes) */
function compositionConseillee(n) {
  const c = { loup: 2, voyante: 1, voleur: 1, noiseuse: 1, villageois: 1 };
  if (n >= 4) c.villageois = 2;
  if (n >= 5) c.villageois = 3;
  if (n >= 6) c.insomniaque = 1;
  if (n >= 7) c.soulard = 1;
  if (n >= 8) c.chasseur = 1;
  if (n >= 9) c.tanneur = 1;
  if (n >= 10) c.sbire = 1;
  return c;
}

/* ----- Les illustrations (dessinées dans un carré de 200 × 200) ----- */
const DESSINS = {
  // tête de loup hurlant devant la pleine lune
  loup: `<circle cx="100" cy="92" r="62" fill="#FFF3C4" opacity=".95"/>
    <path d="M52 176 L60 120 L50 84 L70 98 L80 70 L92 96 L118 92 L150 70 L134 104 L146 128 L132 140 L118 136 L108 150 L120 176 Z" fill="#1a0f14"/>
    <path d="M118 92 L150 70 L144 86 Z" fill="#1a0f14"/><circle cx="104" cy="106" r="4" fill="#FFD54F"/><circle cx="104" cy="106" r="1.6" fill="#000"/>
    <path d="M132 140 L140 146 L126 148 Z" fill="#fff" opacity=".85"/>`,
  // chaumière avec une fenêtre allumée et une fourche
  villageois: `<path d="M40 110 L100 58 L160 110 Z" fill="#8D6E63"/><path d="M36 112 L100 54 L164 112" fill="none" stroke="#5D4037" stroke-width="8" stroke-linejoin="round"/>
    <rect x="54" y="108" width="92" height="66" fill="#EFEBE9"/><rect x="88" y="132" width="24" height="42" fill="#6D4C41"/>
    <rect x="62" y="122" width="20" height="18" fill="#FFD54F"/><rect x="118" y="122" width="20" height="18" fill="#FFD54F"/>
    <path d="M60 122 h24 M72 120 v22 M116 122 h24 M128 120 v22" stroke="#6D4C41" stroke-width="3"/>
    <rect x="160" y="96" width="5" height="80" fill="#A1887F"/><path d="M150 82 v18 h25 v-18 M162 82 v18" fill="none" stroke="#CFD8DC" stroke-width="4"/>`,
  // boule de cristal avec un œil
  voyante: `<ellipse cx="100" cy="176" rx="46" ry="10" fill="#000" opacity=".3"/><path d="M66 172 L76 150 H124 L134 172 Z" fill="#5D4037"/>
    <circle cx="100" cy="104" r="54" fill="url(#gBoule)"/><circle cx="100" cy="104" r="54" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
    <path d="M70 104 Q100 78 130 104 Q100 130 70 104 Z" fill="#fff"/><circle cx="100" cy="104" r="12" fill="#3949AB"/><circle cx="100" cy="104" r="5" fill="#000"/>
    <circle cx="80" cy="76" r="8" fill="#fff" opacity=".55"/>`,
  // masque de bandit et capuche
  voleur: `<path d="M40 180 Q44 70 100 50 Q156 70 160 180 Z" fill="#263238"/><path d="M64 180 Q66 96 100 84 Q134 96 136 180 Z" fill="#FFCCBC"/>
    <path d="M58 112 Q100 96 142 112 L138 132 Q100 122 62 132 Z" fill="#111"/><ellipse cx="84" cy="118" rx="9" ry="5" fill="#fff"/><ellipse cx="116" cy="118" rx="9" ry="5" fill="#fff"/>
    <circle cx="86" cy="118" r="3" fill="#000"/><circle cx="118" cy="118" r="3" fill="#000"/><path d="M90 156 Q100 162 112 154" stroke="#6D4C41" stroke-width="3" fill="none"/>
    <path d="M140 116 L160 108 M140 124 L162 126" stroke="#111" stroke-width="4"/>`,
  // deux cartes qu'on échange, avec des flèches
  noiseuse: `<g transform="rotate(-14 76 112)"><rect x="46" y="66" width="60" height="88" rx="8" fill="#FCE4EC" stroke="#880E4F" stroke-width="4"/><text x="76" y="122" font-size="34" text-anchor="middle" fill="#880E4F">?</text></g>
    <g transform="rotate(14 124 112)"><rect x="94" y="66" width="60" height="88" rx="8" fill="#FCE4EC" stroke="#880E4F" stroke-width="4"/><text x="124" y="122" font-size="34" text-anchor="middle" fill="#880E4F">?</text></g>
    <path d="M64 54 Q100 30 136 54" fill="none" stroke="#FFD54F" stroke-width="6" stroke-linecap="round"/><path d="M128 42 L138 56 L122 58 Z" fill="#FFD54F"/>
    <path d="M136 172 Q100 194 64 172" fill="none" stroke="#FFD54F" stroke-width="6" stroke-linecap="round"/><path d="M72 184 L62 170 L78 168 Z" fill="#FFD54F"/>`,
  // bouteille penchée et bulles
  soulard: `<g transform="rotate(-24 100 120)"><rect x="80" y="70" width="40" height="100" rx="12" fill="#2E7D32"/><rect x="92" y="44" width="16" height="30" rx="3" fill="#2E7D32"/>
    <rect x="90" y="38" width="20" height="10" rx="2" fill="#8D6E63"/><rect x="82" y="104" width="36" height="34" fill="#FFF8E1"/><text x="100" y="128" font-size="20" text-anchor="middle" fill="#BF360C" font-weight="bold">XXX</text>
    <rect x="86" y="76" width="7" height="80" rx="3" fill="#fff" opacity=".3"/></g>
    <circle cx="140" cy="58" r="8" fill="none" stroke="#FFE082" stroke-width="3"/><circle cx="156" cy="40" r="5" fill="none" stroke="#FFE082" stroke-width="3"/><circle cx="128" cy="34" r="4" fill="none" stroke="#FFE082" stroke-width="3"/>`,
  // grand œil grand ouvert avec des cernes, et une horloge
  insomniaque: `<path d="M30 104 Q100 40 170 104 Q100 168 30 104 Z" fill="#fff"/><circle cx="100" cy="104" r="28" fill="#5C6BC0"/><circle cx="100" cy="104" r="13" fill="#000"/><circle cx="92" cy="96" r="5" fill="#fff"/>
    <path d="M44 126 Q100 170 156 126" fill="none" stroke="#311B92" stroke-width="5" opacity=".6"/><path d="M52 136 Q100 176 148 136" fill="none" stroke="#311B92" stroke-width="4" opacity=".4"/>
    <g transform="translate(152 44)"><circle r="20" fill="#FFF8E1" stroke="#455A64" stroke-width="4"/><path d="M0 0 V-12 M0 0 H9" stroke="#455A64" stroke-width="3"/></g>`,
  // viseur et fusil
  chasseur: `<rect x="30" y="118" width="140" height="10" rx="4" fill="#5D4037" transform="rotate(-20 100 123)"/><rect x="34" y="120" width="56" height="20" rx="6" fill="#4E342E" transform="rotate(-20 100 123)"/>
    <circle cx="112" cy="84" r="40" fill="none" stroke="#FFCDD2" stroke-width="5"/><circle cx="112" cy="84" r="5" fill="#E53935"/>
    <path d="M112 34 v28 M112 106 v28 M62 84 h28 M134 84 h28" stroke="#FFCDD2" stroke-width="5" stroke-linecap="round"/>`,
  // peau tendue sur un cadre
  tanneur: `<rect x="34" y="40" width="132" height="132" rx="6" fill="none" stroke="#5D4037" stroke-width="8"/>
    <path d="M60 64 Q78 74 100 64 Q122 74 140 64 Q132 92 142 118 Q130 128 142 150 Q122 140 100 150 Q78 140 58 150 Q70 128 58 118 Q68 92 60 64 Z" fill="#D7B899" stroke="#8D6E63" stroke-width="3"/>
    <path d="M60 64 L38 44 M140 64 L162 44 M58 150 L38 168 M142 150 L162 168" stroke="#BCAAA4" stroke-width="2"/>
    <path d="M86 98 Q100 92 114 98 M88 122 Q100 130 112 122" stroke="#8D6E63" stroke-width="3" fill="none"/>`,
  // équerre et compas
  macon: `<path d="M100 40 L60 170 M100 40 L140 170" stroke="#FFD54F" stroke-width="10" stroke-linecap="round"/><circle cx="100" cy="40" r="10" fill="#FFD54F"/>
    <path d="M44 120 L100 176 L156 120" fill="none" stroke="#E0F2F1" stroke-width="12" stroke-linejoin="miter"/>
    <text x="100" y="140" font-size="30" text-anchor="middle" fill="#E0F2F1" font-weight="bold">G</text>`,
  // silhouette encapuchonnée aux yeux rouges
  sbire: `<path d="M44 182 Q40 90 100 44 Q160 90 156 182 Z" fill="#1a1020"/><path d="M70 182 Q70 104 100 84 Q130 104 130 182 Z" fill="#000"/>
    <ellipse cx="88" cy="118" rx="7" ry="4" fill="#FF1744"/><ellipse cx="112" cy="118" rx="7" ry="4" fill="#FF1744"/>
    <path d="M82 150 L96 144 L100 152 L104 144 L118 150" fill="none" stroke="#B71C1C" stroke-width="3"/>`,
  // un visage et son reflet dans un miroir
  doppel: `<ellipse cx="100" cy="108" rx="66" ry="80" fill="#B39DDB" stroke="#FFD54F" stroke-width="6"/><line x1="100" y1="30" x2="100" y2="186" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>
    <path d="M94 70 Q64 74 62 110 Q62 146 94 152 Z" fill="#311B92"/><path d="M106 70 Q136 74 138 110 Q138 146 106 152 Z" fill="#fff" opacity=".85"/>
    <circle cx="80" cy="102" r="5" fill="#FFD54F"/><circle cx="120" cy="102" r="5" fill="#311B92"/>`
};

/* Une carte complète (dessin + nom), en HTML. « nom » est le nom traduit du rôle. */
function carteHTML(role, nom, classe = '') {
  const R = ROLES[role]; if (!R) return carteDos(classe);
  return `<div class="carte-role ${classe}" style="--rc:${R.couleur}"><svg viewBox="0 0 200 280" aria-hidden="true">
    <defs><linearGradient id="gF${role}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${R.couleur}"/><stop offset="1" stop-color="#0b0a18"/></linearGradient>
      <radialGradient id="gBoule" cx=".35" cy=".3"><stop offset="0" stop-color="#E8EAF6"/><stop offset=".6" stop-color="#7986CB"/><stop offset="1" stop-color="#1A237E"/></radialGradient></defs>
    <rect x="0" y="0" width="200" height="280" rx="16" fill="url(#gF${role})"/>
    <g fill="#fff" opacity=".7"><circle cx="24" cy="30" r="1.6"/><circle cx="60" cy="18" r="1.2"/><circle cx="170" cy="24" r="1.6"/><circle cx="150" cy="54" r="1"/><circle cx="30" cy="70" r="1"/><circle cx="182" cy="90" r="1.3"/></g>
    ${role !== 'loup' ? '<circle cx="170" cy="40" r="14" fill="#FFF8E1" opacity=".85"/><circle cx="176" cy="36" r="13" fill="' + R.couleur + '"/>' : ''}
    <g transform="translate(0 12)">${DESSINS[role]}</g>
    <rect x="8" y="8" width="184" height="264" rx="12" fill="none" stroke="#FFD54F" stroke-opacity=".75" stroke-width="2.5"/>
    <rect x="12" y="12" width="176" height="256" rx="10" fill="none" stroke="#fff" stroke-opacity=".25"/>
    <path d="M18 226 H182 V258 Q100 268 18 258 Z" fill="#0b0a18" opacity=".75"/></svg>
    <span class="nom-carte">${nom}</span></div>`;
}
/* Le dos des cartes : nuit étoilée, lune et deux yeux de loup */
function carteDos(classe = '') {
  return `<div class="carte-role dos ${classe}"><svg viewBox="0 0 200 280" aria-hidden="true">
    <defs><radialGradient id="gDos" cx=".5" cy=".35"><stop offset="0" stop-color="#283593"/><stop offset="1" stop-color="#0b0a18"/></radialGradient>
      <pattern id="pDos" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 0 L20 10 L10 20 L0 10 Z" fill="none" stroke="#FFD54F" stroke-opacity=".12"/></pattern></defs>
    <rect width="200" height="280" rx="16" fill="url(#gDos)"/><rect width="200" height="280" rx="16" fill="url(#pDos)"/>
    <circle cx="100" cy="120" r="46" fill="#FFF8E1" opacity=".9"/><circle cx="118" cy="110" r="40" fill="#1a237e" opacity=".9"/>
    <path d="M62 196 Q74 186 88 196 Q74 202 62 196 Z M112 196 Q126 186 138 196 Q126 202 112 196 Z" fill="#FFD54F"/><circle cx="76" cy="195" r="2.5"/><circle cx="125" cy="195" r="2.5"/>
    <rect x="8" y="8" width="184" height="264" rx="12" fill="none" stroke="#FFD54F" stroke-opacity=".6" stroke-width="2.5"/></svg></div>`;
}
