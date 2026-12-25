/* =====================================================================
   TAROT — les règles et les robots
   78 cartes : 4 couleurs (1 à 10, Valet, Cavalier, Dame, Roi), 21 atouts, l'Excuse.
   Les cartes s'écrivent : 'R♥' (roi de cœur), 'C♠' (cavalier de pique), 'A12' (atout 12), 'EX' (l'Excuse).
   Les 3 « bouts » : le Petit (A1), le 21 (A21) et l'Excuse.
   ===================================================================== */
(function () {
  const COUL = ['♠', '♥', '♦', '♣'], RANGS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'C', 'D', 'R'];
  const estAtout = c => c[0] === 'A' && c.length > 1 && !isNaN(+c.slice(1));
  const coul = c => c === 'EX' ? 'EX' : estAtout(c) ? 'A' : c.slice(-1);
  const rang = c => estAtout(c) ? +c.slice(1) : RANGS.indexOf(c.slice(0, -1));
  const estBout = c => c === 'A1' || c === 'A21' || c === 'EX';
  const points = c => estBout(c) ? 4.5 : estAtout(c) ? .5 : ({ R: 4.5, D: 3.5, C: 2.5, V: 1.5 }[c.slice(0, -1)] || .5);
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const PAQUET = [].concat(...COUL.map(s => RANGS.map(r => r + s)), Array.from({ length: 21 }, (_, i) => 'A' + (i + 1)), ['EX']);
  const CONTRATS = [{ n: 'Petite', m: 1 }, { n: 'Garde', m: 2 }, { n: 'Garde sans le chien', m: 4 }, { n: 'Garde contre le chien', m: 6 }];
  const BESOIN = [56, 51, 41, 36]; // points à faire selon le nombre de bouts
  const POIGNEES = { 3: [13, 15, 18], 4: [10, 13, 15], 5: [8, 10, 13] };
  const NOMS_ROBOTS = ['Mamie Jo', 'Le Prof', 'Tonton', 'Bibi'];
  function trier(m) { return m.sort((a, b) => { const oa = coul(a) === 'EX' ? 5 : coul(a) === 'A' ? 4 : COUL.indexOf(coul(a)), ob = coul(b) === 'EX' ? 5 : coul(b) === 'A' ? 4 : COUL.indexOf(coul(b)); return oa - ob || rang(a) - rang(b); }); }

  function creer(opt, joueurs) {
    const R = Object.assign({ nb: 4, donnes: 10 }, opt), n = R.nb;
    joueurs = joueurs.slice(0, n); let i = 0;
    while (joueurs.length < n) joueurs.push({ id: 'robot' + i, nom: '🤖 ' + NOMS_ROBOTS[i++], bot: true });
    const G = { regles: R, n, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot })), scores: Array(n).fill(0), donneur: n - 1, manche: 0, journal: [], evts: [], historique: [] };
    nouvelleDonne(G); return G;
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 40); }
  function nouvelleDonne(G) {
    const n = G.n; G.manche++; G.donneur = (G.donneur + 1) % n;
    const p = melanger(PAQUET.slice()), tailleChien = n === 5 ? 3 : 6, parJ = (78 - tailleChien) / n;
    G.mains = Array.from({ length: n }, (_, k) => trier(p.slice(k * parJ, (k + 1) * parJ)));
    G.chien = p.slice(n * parJ);
    // le petit sec (le Petit seul, sans autre atout ni Excuse) : on redistribue
    if (G.mains.some(m => m.includes('A1') && m.filter(c => estAtout(c) || c === 'EX').length === 1)) { noter(G, 'Petit sec : on redistribue.'); G.manche--; G.donneur = (G.donneur + n - 1) % n; return nouvelleDonne(G); }
    G.phase = 'encheres'; G.tour = (G.donneur + 1) % n; G.parle = 0; G.enchere = -1; G.preneur = -1; G.appele = null; G.partenaire = -1; G.partenaireConnu = false;
    G.ecart = []; G.pli = []; G.plis = Array.from({ length: n }, () => []); G.dernierPli = null; G.poignees = []; G.excuse = null; G.fin = null; G.nbPlis = 0; G.chienVu = false;
    G.evts.push({ k: 'donne' }); noter(G, `Donne n°${G.manche}.`);
  }
  const camp = (G, k) => (k === G.preneur || k === G.partenaire) ? 'attaque' : 'defense';

  /* ----- Les cartes qu'on a le droit de jouer ----- */
  function jouables(G, k) {
    const main = G.mains[k];
    const premiere = G.pli.find(x => x.c !== 'EX'); // l'Excuse ne compte pas pour la couleur demandée
    if (!premiere) {
      // 5 joueurs : au premier tour, on ne peut pas entamer dans la couleur du roi appelé (sauf avec le roi lui-même)
      if (G.n === 5 && G.nbPlis === 0 && !G.pli.length && G.appele) { const s = G.appele.slice(-1), r = main.filter(c => coul(c) !== s || c === G.appele); if (r.length) return r; }
      return main.slice();
    }
    const dem = coul(premiere.c), atouts = main.filter(estAtout), ex = main.includes('EX') ? ['EX'] : [];
    const plusHaut = Math.max(0, ...G.pli.filter(x => estAtout(x.c)).map(x => rang(x.c)));
    const monter = l => { const m = l.filter(c => rang(c) > plusHaut); return m.length ? m : l; };
    if (dem === 'A') return atouts.length ? monter(atouts).concat(ex) : main.slice();
    const meme = main.filter(c => coul(c) === dem);
    if (meme.length) return meme.concat(ex);
    if (atouts.length) return monter(atouts).concat(ex);
    return main.slice();
  }
  function gagnantPli(G) {
    let best = -1;
    G.pli.forEach((x, i) => {
      if (x.c === 'EX') return;
      if (best < 0) { best = i; return; }
      const b = G.pli[best].c;
      if (estAtout(x.c) ? (!estAtout(b) || rang(x.c) > rang(b)) : (!estAtout(b) && coul(x.c) === coul(b) && rang(x.c) > rang(b))) best = i;
    });
    return best < 0 ? 0 : best;
  }

  /* ----- Les actions ----- */
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'finDonne') return 'Pas maintenant'; nouvelleDonne(G); return; }
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    if (G.phase === 'encheres') {
      const v = a === 'passer' ? -1 : +d.v;
      if (a !== 'passer' && (!(v >= 0 && v < 4) || v <= G.enchere)) return 'Il faut annoncer plus haut';
      if (v >= 0) { G.enchere = v; G.preneur = k; }
      G.evts.push({ k: 'parole', qui: k, t: v < 0 ? 'Passe' : CONTRATS[v].n }); G.parle++;
      if (G.parle >= G.n) {
        if (G.preneur < 0) { noter(G, 'Tout le monde passe : on redistribue.'); G.evts.push({ k: 'redonne' }); G.manche--; return nouvelleDonne(G); }
        noter(G, `${G.joueurs[G.preneur].nom} : ${CONTRATS[G.enchere].n} !`);
        if (G.n === 5) { G.phase = 'appel'; G.tour = G.preneur; return; }
        return apresAppel(G);
      }
      G.tour = (G.tour + 1) % G.n; return;
    }
    if (G.phase === 'appel') {
      if (a !== 'appeler') return 'Appelle un roi';
      const r = d.c; if (!/^[RD][♠♥♦♣]$/.test(r)) return 'Carte à appeler inconnue';
      if (r[0] === 'D' && !COUL.every(s => G.mains[k].includes('R' + s))) return 'On appelle une dame seulement si on a les 4 rois';
      G.appele = r; G.partenaire = G.mains.findIndex(m => m.includes(r)); if (G.partenaire < 0) G.partenaire = G.preneur; // le roi est au chien (ou chez le preneur)
      noter(G, `${G.joueurs[k].nom} appelle ${r[0] === 'R' ? 'le roi' : 'la dame'} de ${r.slice(-1)}.`); G.evts.push({ k: 'parole', qui: k, t: 'J’appelle ' + r });
      return apresAppel(G);
    }
    if (G.phase === 'ecart') {
      if (a !== 'ecarter') return 'Fais ton écart';
      const t = G.chien.length, cs = d.cartes || [];
      if (cs.length !== t || new Set(cs).size !== t || cs.some(c => !G.mains[k].includes(c))) return `Choisis ${t} cartes à mettre à l’écart`;
      if (cs.some(c => c.startsWith('R') || estBout(c))) return 'Interdit d’écarter un roi ou un bout';
      const nonAtouts = G.mains[k].filter(c => !estAtout(c) && c !== 'EX' && !c.startsWith('R'));
      if (cs.some(estAtout) && nonAtouts.length >= t) return 'Tu ne peux écarter des atouts que si tu n’as pas d’autre choix';
      G.ecart = cs; G.mains[k] = trier(G.mains[k].filter(c => !cs.includes(c)));
      if (cs.some(estAtout)) noter(G, `Atouts écartés : ${cs.filter(estAtout).join(', ')}`);
      G.evts.push({ k: 'ecart', qui: k }); return commencerJeu(G);
    }
    if (G.phase === 'jeu') {
      if (a === 'poignee') return; // déclarée automatiquement
      if (a !== 'jouer') return 'Joue une carte';
      const c = d.c; if (!G.mains[k].includes(c)) return 'Tu n’as pas cette carte';
      if (!jouables(G, k).includes(c)) {
        const dem = G.pli.find(x => x.c !== 'EX');
        if (!dem && G.n === 5 && G.nbPlis === 0) return 'Au premier tour, on n’entame pas dans la couleur du roi appelé';
        return dem && G.mains[k].some(x => coul(x) === coul(dem.c)) ? 'Tu dois fournir la couleur demandée (et monter à l’atout si tu peux)' : 'Tu dois couper (et monter à l’atout si tu peux)';
      }
      G.mains[k].splice(G.mains[k].indexOf(c), 1); G.pli.push({ k, c });
      if (c === G.appele && !G.partenaireConnu) { G.partenaireConnu = true; noter(G, `${G.joueurs[k].nom} est le partenaire !`); G.evts.push({ k: 'partenaire', qui: k }); }
      G.evts.push({ k: 'carte', qui: k, c });
      if (G.pli.length < G.n) { G.tour = (G.tour + 1) % G.n; return; }
      const gi = gagnantPli(G), g = G.pli[gi].k; G.nbPlis++;
      const dernier = G.mains.every(m => !m.length);
      // l'Excuse reste à son propriétaire (sauf au dernier pli, où elle va au gagnant)
      const ex = G.pli.find(x => x.c === 'EX');
      G.plis[g].push(...G.pli.filter(x => x.c !== 'EX' || dernier).map(x => x.c));
      if (ex && !dernier) { G.plis[ex.k].push('EX'); if (camp(G, ex.k) !== camp(G, g)) G.excuse = { de: ex.k, a: g }; }
      if (dernier && G.pli.some(x => x.c === 'A1')) G.petitAuBout = camp(G, g);
      G.dernierPli = { cartes: G.pli.slice(), gagnant: g, pts: G.pli.reduce((s, x) => s + points(x.c), 0) };
      G.evts.push({ k: 'pli', qui: g }); G.pli = []; G.tour = g;
      if (dernier) finDonne(G);
      return;
    }
    return 'Pas maintenant';
  }
  function apresAppel(G) {
    const m = CONTRATS[G.enchere].m;
    if (m <= 2) { // petite ou garde : le chien est montré à tous, le preneur le prend et fait son écart
      G.chienVu = true; G.mains[G.preneur].push(...G.chien); trier(G.mains[G.preneur]);
      G.phase = 'ecart'; G.tour = G.preneur; G.evts.push({ k: 'chien', cartes: G.chien.slice() }); return;
    }
    G.ecart = G.chien.slice(); // garde sans / contre : personne ne voit le chien
    return commencerJeu(G);
  }
  function commencerJeu(G) {
    G.phase = 'jeu'; G.tour = (G.donneur + 1) % G.n; G.petitAuBout = null;
    // les poignées (beaucoup d'atouts) sont annoncées automatiquement
    const seuils = POIGNEES[G.n];
    G.mains.forEach((m, k) => { const nb = m.filter(c => estAtout(c) || c === 'EX').length; const niv = seuils[2] <= nb ? 2 : seuils[1] <= nb ? 1 : seuils[0] <= nb ? 0 : -1; if (niv >= 0) { G.poignees.push({ k, niv }); noter(G, `${G.joueurs[k].nom} montre une ${['simple', 'double', 'triple'][niv]} poignée (${nb} atouts).`); G.evts.push({ k: 'parole', qui: k, t: ['Poignée !', 'Double poignée !', 'Triple poignée !'][niv] }); } });
  }

  /* ----- Le compte des points ----- */
  function finDonne(G) {
    const att = G.joueurs.map((j, k) => k).filter(k => camp(G, k) === 'attaque');
    let cartes = [].concat(...att.map(k => G.plis[k]));
    if (CONTRATS[G.enchere].m !== 6) cartes = cartes.concat(G.ecart); // l'écart (ou le chien) compte pour l'attaque, sauf en garde contre
    let pts = cartes.reduce((s, c) => s + points(c), 0);
    if (G.excuse) pts += camp(G, G.excuse.de) === 'attaque' ? -.5 : .5; // l'Excuse est échangée contre une carte à ½ point
    const bouts = cartes.filter(estBout).length, besoin = BESOIN[bouts], fait = pts >= besoin;
    const mult = CONTRATS[G.enchere].m, ecartPts = Math.round(Math.abs(pts - besoin));
    let base = (25 + ecartPts) * mult;
    let petit = 0; if (G.petitAuBout) petit = (G.petitAuBout === 'attaque' ? 10 : -10) * mult;
    const poig = G.poignees.reduce((s, p) => s + [20, 30, 40][p.niv], 0);
    let total = (fait ? base : -base) + petit + (fait ? poig : -poig);
    // répartition : le preneur paie ou reçoit de chaque défenseur
    const n = G.n, marque = Array(n).fill(0), def = G.joueurs.map((j, k) => k).filter(k => camp(G, k) === 'defense');
    def.forEach(k => { marque[k] = -total; });
    if (n === 5 && G.partenaire !== G.preneur) { marque[G.partenaire] = total; marque[G.preneur] = total * 2; }
    else marque[G.preneur] = total * def.length;
    marque.forEach((v, k) => { G.scores[k] += v; });
    G.historique.push(marque.slice());
    G.fin = { fait, pts: Math.round(pts * 2) / 2, besoin, bouts, base, petit, poig, mult, marque, contrat: CONTRATS[G.enchere].n };
    noter(G, fait ? `Contrat réussi (${G.fin.pts} points pour ${besoin}) !` : `Contrat chuté (${G.fin.pts} points pour ${besoin}).`);
    G.phase = G.manche >= G.regles.donnes ? 'termine' : 'finDonne';
    G.evts.push({ k: 'finDonne', fait });
  }

  /* =====================================================================
     LES ROBOTS
     ===================================================================== */
  function forceMain(m) {
    const atouts = m.filter(estAtout).length + (m.includes('EX') ? 1 : 0);
    let f = atouts * 3 + m.filter(estBout).length * 8 + (m.includes('A21') ? 4 : 0);
    COUL.forEach(s => { const r = m.includes('R' + s), dme = m.includes('D' + s), lg = m.filter(c => coul(c) === s).length; f += r ? 6 : 0; f += dme && r ? 3 : dme ? 1 : 0; if (lg === 0) f += 6; else if (lg === 1) f += 3; });
    if (m.includes('A1') && atouts < 5) f -= 6; // un petit mal gardé
    return f;
  }
  function robot(G) {
    const k = G.tour, j = G.joueurs[k]; if (!j || !j.bot) return false;
    const m = G.mains[k], id = j.id, n = G.n;
    if (G.phase === 'encheres') {
      const f = forceMain(m) * (n === 3 ? .85 : n === 5 ? 1.15 : 1);
      const voulu = f >= 92 ? 3 : f >= 80 ? 2 : f >= 68 ? 1 : f >= 50 ? 0 : -1;
      return !action(G, id, voulu > G.enchere ? 'annoncer' : 'passer', { v: voulu });
    }
    if (G.phase === 'appel') {
      const roiAbsent = COUL.find(s => !m.includes('R' + s));
      const c = roiAbsent ? 'R' + COUL.filter(s => !m.includes('R' + s)).sort((a, b) => m.filter(x => coul(x) === b).length - m.filter(x => coul(x) === a).length)[0] : 'D' + (COUL.find(s => !m.includes('D' + s)) || '♠');
      return !action(G, id, 'appeler', { c });
    }
    if (G.phase === 'ecart') {
      const t = G.chien.length;
      // on écarte de quoi faire des coupes : les couleurs courtes d'abord, les cartes qui ont des points ensuite
      const candidates = m.filter(c => !estAtout(c) && c !== 'EX' && !c.startsWith('R'));
      const lg = s => m.filter(c => coul(c) === s).length;
      candidates.sort((a, b) => lg(coul(a)) - lg(coul(b)) || points(b) - points(a));
      let choix = candidates.slice(0, t);
      if (choix.length < t) choix = choix.concat(m.filter(c => estAtout(c) && !estBout(c)).slice(0, t - choix.length));
      return !action(G, id, 'ecarter', { cartes: choix });
    }
    if (G.phase === 'jeu') return !action(G, id, 'jouer', { c: choisirCarte(G, k) });
    return false;
  }
  function choisirCarte(G, k) {
    const ok = jouables(G, k), moiCamp = camp(G, k);
    const ami = x => G.n === 5 && !G.partenaireConnu ? (k === G.preneur ? false : x === G.preneur ? false : moiCamp === 'defense') : camp(G, x) === moiCamp;
    const parPts = (a, b) => points(a) - points(b) || rang(a) - rang(b);
    const sansEx = ok.filter(c => c !== 'EX');
    if (!sansEx.length) return 'EX';
    if (!G.pli.length) {
      // entame : un roi s'il est probable qu'il passe, sinon une petite carte d'une couleur longue
      const rois = sansEx.filter(c => c.startsWith('R') && G.nbPlis < 6);
      if (rois.length) return rois[0];
      const petites = sansEx.filter(c => !estAtout(c) && points(c) <= .5);
      if (petites.length) return petites[Math.floor(Math.random() * petites.length)];
      const atoutsSansPetit = sansEx.filter(c => estAtout(c) && c !== 'A1');
      return (atoutsSansPetit.length ? atoutsSansPetit : sansEx).sort(parPts)[0];
    }
    const gi = gagnantPli(G), g = G.pli[gi].k, cg = G.pli[gi].c, dernier = G.pli.length === G.n - 1;
    const gagne = c => { const s = G.pli; G.pli = s.concat([{ k, c }]); const r = G.pli[gagnantPli(G)].k === k; G.pli = s; return r; };
    // le partenaire gagne : on lui donne des points (sauf le Petit, qu'on garde)
    if (ami(g) && (dernier || (estAtout(cg) && rang(cg) > 15) || cg.startsWith('R'))) { const l = sansEx.filter(c => c !== 'A21' && c !== 'A1'); return (l.length ? l : sansEx).sort(parPts).pop(); }
    // sauver le Petit si on peut le jouer et gagner avec
    if (sansEx.includes('A1') && gagne('A1')) return 'A1';
    const gagnantes = sansEx.filter(gagne);
    if (gagnantes.length) return gagnantes.sort((a, b) => rang(a) - rang(b))[dernier ? 0 : gagnantes.length - 1 > 0 && estAtout(gagnantes[0]) ? 0 : 0];
    // on perd le pli : l'Excuse si on allait lâcher des points, sinon la plus petite carte (jamais le Petit si possible)
    const perdantes = sansEx.filter(c => c !== 'A1').sort(parPts);
    if (ok.includes('EX') && perdantes.length && points(perdantes[0]) > 1) return 'EX';
    return (perdantes.length ? perdantes : sansEx)[0];
  }
  function robotAttend(G) {
    if (!['encheres', 'appel', 'ecart', 'jeu'].includes(G.phase)) return 0;
    const j = G.joueurs[G.tour]; if (!j || !j.bot) return 0;
    return G.phase === 'jeu' ? (G.pli.length === 0 && G.dernierPli ? 1500 : 750) : G.phase === 'ecart' ? 2500 : 1000;
  }

  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; P.nbCartes = G.mains.map(m => m.length);
    if (!G.chienVu || G.phase === 'jeu') delete P.chien; delete P.ecart;
    if (G.phase !== 'termine' && G.phase !== 'finDonne') { if (!G.partenaireConnu) P.partenaire = -1; }
    return P;
  }
  function prive(G, id) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null;
    return { k, main: G.mains[k].slice(), jouables: G.phase === 'jeu' && G.tour === k ? jouables(G, k) : [], ecart: k === G.preneur ? G.ecart : null };
  }
  const api = { COUL, CONTRATS, estAtout, coul, rang, points, estBout, creer, action, robot, robotAttend, jouables, public: public_, prive, camp };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
