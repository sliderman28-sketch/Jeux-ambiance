/* =====================================================================
   MOTS FLÉCHÉS & MOTS CROISÉS — le fabricant de grilles
   On part d'une liste de mots avec leurs définitions et on les pose un par un
   en les faisant se croiser, en gardant la grille dans une taille qui tient sur un téléphone.
   - Mots croisés : les cases vides autour des mots restent vides, les mots sont numérotés.
   - Mots fléchés : la case juste avant chaque mot (à gauche ou au-dessus) reçoit sa définition
     et une flèche. Une même case peut porter deux définitions (une → et une ↓).
   La même « graine » donne toujours exactement la même grille.
   ===================================================================== */
(function (racine) {
  function hasard(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const DIR = { h: [1, 0], v: [0, 1] };
  const cle = (x, y) => x + ',' + y;

  /* Un essai de grille avec un ordre de mots donné */
  function essai(liste, o, alea) {
    const fleches = o.type === 'fleches';
    const G = new Map(); // case → { l: lettre, dirs: {h, v} } ou { indice: { h: n°mot, v: n°mot } }
    const poses = [];
    let bx0 = 0, by0 = 0, bx1 = -1, by1 = -1; // la boîte qui contient tout
    // Peut-on poser ce mot ici ? Renvoie le nombre de croisements (ou -1 si impossible)
    const tester = (m, sx, sy, d) => {
      const [dx, dy] = DIR[d];
      const avant = G.get(cle(sx - dx, sy - dy)), apres = G.get(cle(sx + dx * m.length, sy + dy * m.length));
      if (avant && (avant.l || !fleches || avant.indice[d] !== undefined)) return -1;
      if (apres && apres.l) return -1;
      let croise = 0, nx0 = bx0, ny0 = by0, nx1 = bx1, ny1 = by1;
      const etendre = (x, y) => { nx0 = Math.min(nx0, x); ny0 = Math.min(ny0, y); nx1 = Math.max(nx1, x); ny1 = Math.max(ny1, y); };
      if (fleches) etendre(sx - dx, sy - dy);
      for (let i = 0; i < m.length; i++) {
        const x = sx + dx * i, y = sy + dy * i, c = G.get(cle(x, y));
        etendre(x, y);
        if (c) {
          if (!c.l || c.l !== m[i] || c.dirs[d]) return -1;
          croise++;
        } else {
          // pas de lettre collée sur les côtés (sinon on fabriquerait des mots qui n'existent pas)
          const a = G.get(cle(x + dy, y + dx)), b = G.get(cle(x - dy, y - dx));
          if ((a && a.l) || (b && b.l)) return -1;
        }
      }
      if (croise === m.length) return -1;
      if (nx1 - nx0 + 1 > o.largeur || ny1 - ny0 + 1 > o.hauteur) return -1;
      return { croise, aire: (nx1 - nx0 + 1) * (ny1 - ny0 + 1), nx0, ny0, nx1, ny1 };
    };
    const poser = (w, sx, sy, d, t) => {
      const [dx, dy] = DIR[d], n = poses.length;
      for (let i = 0; i < w.m.length; i++) {
        const k = cle(sx + dx * i, sy + dy * i), c = G.get(k) || { l: w.m[i], dirs: {} };
        c.dirs[d] = n; G.set(k, c);
      }
      if (fleches) { const k = cle(sx - dx, sy - dy), c = G.get(k) || { indice: {} }; c.indice[d] = n; G.set(k, c); }
      poses.push({ m: w.m, d: w.d, e: w.e, x: sx, y: sy, dir: d });
      bx0 = t.nx0; by0 = t.ny0; bx1 = t.nx1; by1 = t.ny1;
    };
    // le premier mot, à l'horizontale
    const premier = liste.find(w => w.m.length + (fleches ? 1 : 0) <= o.largeur);
    if (!premier) return null;
    poser(premier, 0, 0, 'h', tester(premier.m, 0, 0, 'h'));
    const restants = liste.filter(w => w !== premier);
    let progres = true;
    while (progres && poses.length < o.cible) {
      progres = false;
      for (let r = 0; r < restants.length && poses.length < o.cible; r++) {
        const w = restants[r]; let meilleur = null;
        for (const [k, c] of G) {
          if (!c.l) continue;
          const [x, y] = k.split(',').map(Number);
          for (let i = 0; i < w.m.length; i++) {
            if (w.m[i] !== c.l) continue;
            for (const d of ['h', 'v']) {
              if (c.dirs[d] !== undefined) continue;
              const [dx, dy] = DIR[d], sx = x - dx * i, sy = y - dy * i, t = tester(w.m, sx, sy, d);
              if (t === -1) continue;
              const note = t.croise * 12 - (t.aire - (bx1 - bx0 + 1) * (by1 - by0 + 1)) * .35 + alea() * 3;
              if (!meilleur || note > meilleur.note) meilleur = { note, sx, sy, d, t };
            }
          }
        }
        if (meilleur) { poser(w, meilleur.sx, meilleur.sy, meilleur.d, meilleur.t); restants.splice(r, 1); r--; progres = true; }
      }
    }
    return { G, poses, bx0, by0, bx1, by1 };
  }

  /* Fabriquer la grille : plusieurs essais, on garde le plus réussi */
  function fabriquer(mots, o) {
    const alea = hasard(o.graine);
    let meilleur = null, noteMax = -1e9;
    for (let n = 0; n < (o.essais || 24); n++) {
      const liste = mots.slice();
      for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
      // on commence plutôt par les mots longs, avec un peu de hasard
      liste.sort((a, b) => (b.m.length + alea() * 4) - (a.m.length + alea() * 4));
      const r = essai(liste, o, alea); if (!r) continue;
      const w = r.bx1 - r.bx0 + 1, h = r.by1 - r.by0 + 1;
      let lettres = 0, croisements = 0; for (const c of r.G.values()) if (c.l) { lettres++; if (c.dirs.h !== undefined && c.dirs.v !== undefined) croisements++; }
      const note = r.poses.length * 10 + croisements * 4 + lettres / (w * h) * 30;
      if (note > noteMax) { noteMax = note; meilleur = r; }
    }
    if (!meilleur) return null;
    // on recale tout en partant de (0, 0)
    const { G, poses, bx0, by0, bx1, by1 } = meilleur, L = bx1 - bx0 + 1, Hh = by1 - by0 + 1;
    const cases = new Array(L * Hh).fill(null);
    for (const [k, c] of G) {
      const [x, y] = k.split(',').map(Number), i = (y - by0) * L + (x - bx0);
      cases[i] = c.l ? { l: c.l, h: c.dirs.h, v: c.dirs.v } : { indice: Object.assign({}, c.indice) };
    }
    const liste = poses.map(p => ({ m: p.m, d: p.d, e: p.e, dir: p.dir, x: p.x - bx0, y: p.y - by0 }));
    // numéros des mots croisés (dans l'ordre de lecture)
    if (o.type === 'croises') {
      let n = 0; const num = new Map();
      for (let i = 0; i < cases.length; i++) {
        const x = i % L, y = Math.floor(i / L), debut = liste.filter(p => p.x === x && p.y === y);
        if (debut.length) { n++; num.set(i, n); debut.forEach(p => { p.num = n; }); }
      }
    }
    return { largeur: L, hauteur: Hh, cases, mots: liste, type: o.type };
  }

  racine.GRILLES = { fabriquer, hasard };
})(typeof window !== 'undefined' ? window : globalThis);
