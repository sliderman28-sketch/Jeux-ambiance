/* =====================================================================
   LETTRES EN CROIX — le moteur du jeu (sans rien à l'écran)
   - le sac de lettres de chaque langue (quantités et points calculés d'après
     la fréquence réelle des lettres dans le dictionnaire),
   - les cases bonus du plateau (disposition propre à ce jeu),
   - la vérification d'un coup et le calcul des points,
   - la recherche de tous les coups possibles (pour les robots).
   Le plateau est une chaîne de 225 caractères (15 × 15) :
   « . » = case vide, une MAJUSCULE = une lettre, une minuscule = un joker posé pour cette lettre.
   ===================================================================== */
(function (racine) {
  const N = 15, CENTRE = 7 * N + 7;

  /* ----- Les sacs : « lettre, nombre d'exemplaires : points » + 2 jokers (?) valant 0 ----- */
  const SACS_TEXTE = {
    fr: 'A9:1 B2:4 C4:2 D3:3 E12:1 F2:4 G3:3 H2:4 I7:1 J1:8 K1:10 L4:2 M3:3 N6:1 O5:2 P3:3 Q1:6 R7:1 S8:1 T6:1 U5:2 V2:4 X1:8 Y1:6 Z2:4',
    en: 'A7:1 B3:3 C4:2 D4:2 E9:1 F2:4 G3:3 H3:3 I7:1 J1:8 K2:4 L5:2 M3:3 N6:1 O6:1 P3:3 Q1:8 R6:1 S8:1 T6:1 U4:2 V1:6 W2:4 X1:8 Y2:4 Z1:6',
    es: 'A13:1 B3:3 C5:2 D4:2 E10:1 F2:4 G2:4 H2:4 I6:1 J1:6 L4:2 M3:3 N6:1 O7:1 P3:3 Q1:8 R8:1 S7:1 T4:2 U4:2 V2:4 X1:8 Y1:8 Z1:6',
    it: 'A10:1 B2:4 C5:2 D3:3 E8:1 F2:4 G3:3 H2:4 I9:1 J1:10 K1:6 L5:2 M3:3 N6:1 O8:1 P3:3 Q1:10 R7:1 S5:2 T7:1 U3:3 V2:4 W1:8 X1:10 Y1:6 Z1:6',
    de: 'A7:1 B3:3 C3:3 D3:3 E12:1 F2:4 G4:2 H4:2 I6:1 J1:10 K2:4 L5:2 M3:3 N7:1 O5:2 P2:4 Q1:10 R7:1 S6:1 T7:1 U4:2 V1:6 W1:6 X1:8 Y1:6 Z2:4',
    pt: 'A11:1 B2:4 C4:2 D4:2 E9:1 F2:4 G2:4 H2:4 I8:1 J1:8 K1:6 L4:2 M4:2 N6:1 O8:1 P3:3 Q1:8 R7:1 S6:1 T5:2 U4:2 V2:4 W1:8 X1:6 Y1:6 Z1:6'
  };
  const SACS = {};
  for (const lg in SACS_TEXTE) {
    const s = { nb: { '?': 2 }, pts: { '?': 0 } };
    for (const x of SACS_TEXTE[lg].split(' ')) { const [, l, n, p] = x.match(/([A-Z])(\d+):(\d+)/); s.nb[l] = +n; s.pts[l] = +p; }
    SACS[lg] = s;
  }
  /* Le dictionnaire du jeu ne contient pas les mots de 2 lettres : on les ajoute ici */
  const DEUX_TEXTE = {
    fr: 'AA AH AI AN AS AU AY BA BE BI BU CA CE CI DA DE DO DU EH EN ES ET EU EX FA FI GO HA HE HI HO IF IL IN JA JE KA LA LE LI LU MA ME MI MU NA NE NI NO NU OC OH OM ON OR OS OU PI PU QI RA RE RI RU SA SE SI SU TA TE TO TU UN US UT VA VE VU WU XI YA ZA',
    en: 'AA AB AD AE AG AH AI AL AM AN AR AS AT AW AX AY BA BE BI BO BY DA DE DO ED EF EH EL EM EN ER ES EW EX FA FE GI GO HA HE HI HM HO ID IF IN IS IT JA JO KA KI LA LI LO MA ME MI MM MO MU MY NA NE NO NU OD OE OF OH OI OK OM ON OP OR OS OW OX OY PA PE PI PO QI RE SH SI SO TA TE TI TO UH UM UN UP US UT WE WO XI XU YA YE YO ZA',
    es: 'AH AL AY CE DA DE DI EH EL EN ES EX FA FE HA HE HI HO HU IR JA JE JI JO LA LE LO LU MA ME MI MU NI NO OH OS PI RE SE SI SO TA TE TI TU UF UN UY VA VE VI YA YE YO',
    it: 'AD AI AL BE BI BO CE CI DA DI DO ED EH EN FA FE FU GI GO HA HO IL IN IO LA LE LI LO LU MA ME MI MO NE NI NO NU OH OR PE PI PO QU RE SE SI SO SU TE TI TU UN VA VE VI',
    de: 'AB AH AN AU BE DA DU EH EI EM ER ES HA HE HI IM IN IS JA JE NA NE OB OH OM PO RE SO TO UM UN UR WO ZU',
    pt: 'AH AI AL AO AS AU DA DE DO EI EL EM ES EU FE HA HE HI IA IR JA LA LE LI LO LU MA ME MI NA NE NO NU OI OS OU PA PE PO SE SI SO TA TE TU UM UI VA VE VI VO XA'
  };

  /* ----- Les cases bonus : L2/L3 = lettre ×2/×3, M2/M3 = mot ×2/×3 ----- */
  /* On décrit un huitième du plateau, puis on le recopie par symétrie */
  const BONUS = (() => {
    const b = new Array(N * N).fill('');
    const huitieme = { M3: [[0, 4], [1, 7]], M2: [[1, 2], [4, 6], [7, 7]], L3: [[1, 6], [4, 4]], L2: [[0, 0], [2, 7], [6, 6], [3, 4]] };
    for (const [type, liste] of Object.entries(huitieme)) for (const [r, c] of liste)
      for (const [a, d] of [[r, c], [c, r]]) for (const rr of [a, 14 - a]) for (const cc of [d, 14 - d]) b[rr * N + cc] = type;
    return b;
  })();

  /* ----- Le dictionnaire ----- */
  /* D = { mots : liste triée, deux : les mots de 2 lettres, cache : débuts de mots déjà vérifiés } */
  function preparerDico(mots, lg) { return { mots, deux: new Set(DEUX_TEXTE[lg].split(' ')), cache: new Map(), lg }; }
  function premierDes(mots, p) { let lo = 0, hi = mots.length; while (lo < hi) { const m = (lo + hi) >> 1; if (mots[m] < p) lo = m + 1; else hi = m; } return lo; }
  function estMot(D, m) { if (m.length < 2) return false; if (m.length === 2) return D.deux.has(m); const k = premierDes(D.mots, m); return k < D.mots.length && D.mots[k] === m; }
  /* Est-ce qu'au moins un mot commence par p ? (réponse mémorisée, c'est beaucoup demandé par les robots) */
  function debutPossible(D, p) {
    if (p.length <= 1) return true;
    let r = D.cache.get(p); if (r !== undefined) return r;
    const k = premierDes(D.mots, p);
    r = (k < D.mots.length && D.mots[k].startsWith(p)) || (p.length === 2 && D.deux.has(p));
    if (D.cache.size > 400000) D.cache.clear();
    D.cache.set(p, r); return r;
  }

  /* ----- Vérifier un coup et compter les points ----- */
  /* poses : [{ r, c, l, j }] (l = la lettre, j = vrai si c'est un joker) */
  function analyser(plateau, poses, D, lg, verifier = true) {
    const P = SACS[lg].pts, erreur = e => ({ ok: false, err: e, mots: [], total: 0 });
    if (!poses.length) return erreur('Pose au moins une lettre');
    const nouv = new Map();
    for (const p of poses) {
      const i = p.r * N + p.c;
      if (p.r < 0 || p.c < 0 || p.r >= N || p.c >= N || plateau[i] !== '.' || nouv.has(i)) return erreur('Case déjà prise');
      nouv.set(i, p);
    }
    const lettre = i => nouv.has(i) ? (nouv.get(i).j ? nouv.get(i).l.toLowerCase() : nouv.get(i).l) : plateau[i];
    const plein = (r, c) => r >= 0 && c >= 0 && r < N && c < N && lettre(r * N + c) !== '.';
    const lignes = new Set(poses.map(p => p.r)), cols = new Set(poses.map(p => p.c));
    let dir;
    if (poses.length === 1) dir = plein(poses[0].r, poses[0].c - 1) || plein(poses[0].r, poses[0].c + 1) ? 'h' : 'v';
    else if (lignes.size === 1) dir = 'h'; else if (cols.size === 1) dir = 'v'; else return erreur('Les lettres doivent être sur une même ligne');
    const premier = !/[^.]/.test(plateau);
    if (premier && !nouv.has(CENTRE)) return erreur('Le premier mot doit passer par l’étoile du centre');
    if (premier && poses.length < 2) return erreur('Le premier mot fait au moins 2 lettres');
    const [dr, dc] = dir === 'h' ? [0, 1] : [1, 0];
    // pas de trou entre les lettres posées
    const ordre = poses.slice().sort((a, b) => (a.r - b.r) || (a.c - b.c));
    for (let r = ordre[0].r, c = ordre[0].c; r !== ordre[ordre.length - 1].r || c !== ordre[ordre.length - 1].c; r += dr, c += dc) if (!plein(r, c)) return erreur('Il y a un trou dans ton mot');
    // il faut toucher une lettre déjà sur le plateau
    if (!premier && !poses.some(p => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => { const rr = p.r + a, cc = p.c + b; return rr >= 0 && cc >= 0 && rr < N && cc < N && plateau[rr * N + cc] !== '.'; })))
      return erreur('Ton mot doit toucher une lettre déjà posée');
    // lire un mot qui passe par (r, c) dans une direction, et compter ses points
    const lireMot = (r, c, dr, dc) => {
      while (plein(r - dr, c - dc)) { r -= dr; c -= dc; }
      let mot = '', pts = 0, mult = 1, cases = [];
      for (; plein(r, c); r += dr, c += dc) {
        const i = r * N + c, x = lettre(i), v = x === x.toLowerCase() ? 0 : P[x];
        mot += x.toUpperCase(); cases.push(i);
        if (nouv.has(i)) { const b = BONUS[i]; pts += v * (b === 'L2' ? 2 : b === 'L3' ? 3 : 1); mult *= b === 'M2' ? 2 : b === 'M3' ? 3 : 1; }
        else pts += v;
      }
      return { m: mot, pts: pts * mult, cases };
    };
    const mots = [];
    const principal = lireMot(ordre[0].r, ordre[0].c, dr, dc);
    if (principal.m.length >= 2) mots.push(principal);
    for (const p of poses) { const x = lireMot(p.r, p.c, dc, dr); if (x.m.length >= 2) mots.push(x); }
    if (!mots.length) return erreur('Forme un mot d’au moins 2 lettres');
    const invalides = verifier ? mots.filter(x => !estMot(D, x.m)).map(x => x.m) : [];
    const bonus7 = poses.length === 7 ? 50 : 0;
    const total = mots.reduce((s, x) => s + x.pts, 0) + bonus7;
    if (invalides.length) return { ok: false, err: (invalides.length > 1 ? 'Mots inconnus : ' : 'Mot inconnu : ') + invalides.join(', '), invalides, mots, total };
    return { ok: true, mots, total, bonus7, principal: principal.m.length >= 2 ? principal.m : mots[0].m };
  }

  /* ----- Les robots : trouver tous les coups possibles ----- */
  /* chevalet : chaîne de lettres, « ? » = joker */
  function tousLesCoups(plateau, chevalet, D, lg, limite = 4000) {
    const res = [], lettresLangue = Object.keys(SACS[lg].nb).filter(l => l !== '?');
    const vide = i => plateau[i] === '.';
    const premier = !/[^.]/.test(plateau);
    const pleinRC = (r, c) => r >= 0 && c >= 0 && r < N && c < N && !vide(r * N + c);
    const ancre = (r, c) => vide(r * N + c) && (premier ? r * N + c === CENTRE : pleinRC(r - 1, c) || pleinRC(r + 1, c) || pleinRC(r, c - 1) || pleinRC(r, c + 1));
    for (const horiz of [true, false]) {
      for (let a = 0; a < N && res.length < limite; a++) {
        // la ligne (ou la colonne) n° a : position k → case du plateau
        const rc = k => horiz ? [a, k] : [k, a];
        const caseK = k => { const [r, c] = rc(k); return r * N + c; };
        // les lettres permises sur chaque case, à cause des mots qui se forment en travers
        const permis = [], estAncre = [];
        for (let k = 0; k < N; k++) {
          const [r, c] = rc(k), i = r * N + c; estAncre[k] = ancre(r, c);
          if (!vide(i)) { permis[k] = null; continue; }
          const [dr, dc] = horiz ? [1, 0] : [0, 1];
          let avant = '', apres = '', rr = r - dr, cc = c - dc;
          while (pleinRC(rr, cc)) { avant = plateau[rr * N + cc].toUpperCase() + avant; rr -= dr; cc -= dc; }
          rr = r + dr; cc = c + dc;
          while (pleinRC(rr, cc)) { apres += plateau[rr * N + cc].toUpperCase(); rr += dr; cc += dc; }
          permis[k] = (avant || apres) ? new Set(lettresLangue.filter(l => estMot(D, avant + l + apres))) : 'tout';
        }
        if (!estAncre.some(Boolean)) continue;
        for (let s = 0; s < N; s++) {
          if (s > 0 && !vide(caseK(s - 1))) continue;
          // il faut pouvoir atteindre une ancre avec les lettres du chevalet
          let videsAvant = 0, ok = false;
          for (let k = s; k < N; k++) { if (vide(caseK(k))) videsAvant++; if (videsAvant > chevalet.length) break; if (estAncre[k]) { ok = true; break; } }
          if (!ok) continue;
          const pose = [];
          const etendre = (k, debut, reste, touche) => {
            if (res.length >= limite) return;
            if (k < N && !vide(caseK(k))) { const d = debut + plateau[caseK(k)].toUpperCase(); if (debutPossible(D, d)) etendre(k + 1, d, reste, true); return; }
            if (pose.length && touche && debut.length >= 2 && estMot(D, debut)) {
              const poses = pose.map(p => { const [r, c] = rc(p.k); return { r, c, l: p.l, j: p.j }; });
              const a = analyser(plateau, poses, D, lg, false);
              if (a.ok) res.push({ poses, total: a.total, mot: a.principal });
            }
            if (k >= N || !reste.length) return;
            const vus = new Set();
            for (let x = 0; x < reste.length; x++) {
              const l = reste[x]; if (vus.has(l)) continue; vus.add(l);
              const autres = reste.slice(0, x) + reste.slice(x + 1);
              const choix = l === '?' ? lettresLangue : [l];
              for (const L of choix) {
                if (permis[k] !== 'tout' && !permis[k].has(L)) continue;
                const d = debut + L; if (!debutPossible(D, d)) continue;
                pose.push({ k, l: L, j: l === '?' });
                etendre(k + 1, d, autres, touche || estAncre[k]);
                pose.pop();
              }
            }
          };
          etendre(s, '', chevalet, false);
        }
      }
    }
    return res;
  }

  /* ----- Le sac ----- */
  function nouveauSac(lg) { const s = []; for (const [l, n] of Object.entries(SACS[lg].nb)) for (let i = 0; i < n; i++) s.push(l); for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }
  const pointsLettre = (lg, l) => l === '?' || l === l.toLowerCase() ? 0 : SACS[lg].pts[l];

  racine.CROIX = { N, CENTRE, SACS, BONUS, preparerDico, estMot, debutPossible, analyser, tousLesCoups, nouveauSac, pointsLettre };
})(typeof window !== 'undefined' ? window : globalThis);
