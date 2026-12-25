/* =====================================================================
   MYSTÈRE AU MANOIR — les règles du jeu (le « moteur »)
   Ce fichier ne dessine rien : il garde la partie en mémoire, vérifie que
   chaque action est permise et fait jouer les robots détectives.
   Le téléphone qui a créé la partie (l'« hôte ») est le seul à l'utiliser
   pour décider ; les autres téléphones s'en servent seulement pour
   afficher (par exemple, les pièces qu'on peut atteindre avec les dés).

   Le principe : 1 suspect, 1 arme et 1 pièce sont cachés dans l'enveloppe.
   Toutes les autres cartes sont distribuées. On se déplace de pièce en
   pièce, on fait des hypothèses (« je soupçonne X avec Y dans cette pièce »)
   et les autres doivent montrer en secret une carte qui la contredit.
   Le premier qui accuse juste gagne. Une accusation fausse élimine.
   ===================================================================== */
(function () {
  const NB = { s: 6, a: 6, l: 9 };
  // toutes les cartes : s0…s5 (suspects), a0…a5 (armes), l0…l8 (pièces)
  const TOUTES = [].concat(...['s', 'a', 'l'].map(t => Array.from({ length: NB[t] }, (_, i) => t + i)));
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const de6 = () => 1 + Math.floor(Math.random() * 6);

  /* ----- Le plateau : 9 pièces sur 3 lignes de 3, avec des couloirs entre elles -----
     Chaque pièce a des coordonnées (colonne, ligne). Les couloirs se croisent
     entre les pièces. La distance en « pas » se calcule à partir des coordonnées :
     4 pas pour aller dans la pièce voisine, 6 en diagonale, 3 depuis un carrefour. */
  const centre = k => ({ x: k % 3, y: Math.floor(k / 3) });
  const PASSAGES = { 0: 8, 8: 0, 2: 6, 6: 2 }; // passages secrets entre les coins
  const CARREFOURS = [{ x: .5, y: .5 }, { x: 1.5, y: .5 }, { x: .5, y: 1.5 }, { x: 1.5, y: 1.5 }];
  function distance(p, q) {
    const dx = Math.abs(p.x - q.x), dy = Math.abs(p.y - q.y);
    return Math.round((4 * Math.max(dx, dy) + 2 * Math.min(dx, dy)) * 1000) / 1000;
  }
  const pas = (p, k) => Math.ceil(distance(p, centre(k)) - 1e-6); // nombre de pas (arrondi) jusqu'à la pièce k

  /* Les pièces qu'on peut atteindre avec un lancer de dés (jamais celle qu'on vient de quitter) */
  function atteignables(G, total) {
    const j = G.joueurs[G.tour], p = G.pos[j.perso], r = [];
    for (let k = 0; k < 9; k++) if (k !== p.salle && pas(p, k) <= total) r.push(k);
    return r;
  }

  /* ----- Créer une partie -----
     joueurs : [{ id, nom, bot }] dans l'ordre du jeu. Chacun reçoit un suspect (son pion). */
  function creer(edition, regles, joueurs) {
    const cartes = { s: melanger(TOUTES.filter(c => c[0] === 's')), a: melanger(TOUTES.filter(c => c[0] === 'a')), l: melanger(TOUTES.filter(c => c[0] === 'l')) };
    const solution = { s: cartes.s.pop(), a: cartes.a.pop(), l: cartes.l.pop() };
    const reste = melanger([...cartes.s, ...cartes.a, ...cartes.l]); // 18 cartes
    const n = joueurs.length, parJoueur = Math.floor(reste.length / n);
    const mains = joueurs.map((_, k) => reste.slice(k * parJoueur, (k + 1) * parJoueur));
    const visibles = reste.slice(n * parJoueur); // ce qui ne se partage pas : visible par tous
    const persos = melanger([0, 1, 2, 3, 4, 5]).slice(0, n).sort((a, b) => a - b);
    const G = {
      id: Math.random().toString(36).slice(2, 10), edition, regles: Object.assign({ mode: 'classique', aide: 'simple', robots: 'moyen' }, regles),
      joueurs: joueurs.map((p, k) => ({ id: p.id, nom: p.nom, bot: !!p.bot, perso: persos[k], elimine: false, nbCartes: mains[k].length, convoque: false })),
      solution, mains, visibles, vus: joueurs.map(() => []),
      // chaque suspect (joueur ou non) a un pion sur le plateau, au départ sur les carrefours
      pos: Array.from({ length: 6 }, (_, s) => Object.assign({ salle: -1 }, CARREFOURS[s % 4])),
      armes: melanger([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 6), // chaque arme commence dans une pièce au hasard
      tour: 0, tourN: 1, phase: 'deplacer', des: [0, 0], nLancer: 0, total: 0, depart: -1,
      hyp: null, nHyp: 0, historique: [], journal: [], evts: [], gagnant: -1, finTexte: ''
    };
    // celui qui joue en premier : le pion le plus « haut » dans la liste des suspects (comme le veut la tradition)
    G.tour = 0;
    noter(G, `L’enquête commence ! ${G.joueurs[0].nom} joue en premier.`);
    G.evts.push({ k: 'debut' });
    return G;
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 60); }
  const actifs = G => G.joueurs.map((j, k) => k).filter(k => !G.joueurs[k].elimine);

  /* ----- Passer au joueur suivant (on saute les éliminés) ----- */
  function suivant(G) {
    const j = G.joueurs[G.tour]; j.convoque = false;
    let k = G.tour;
    for (let i = 0; i < G.joueurs.length; i++) { k = (k + 1) % G.joueurs.length; if (!G.joueurs[k].elimine) break; }
    if (k <= G.tour) G.tourN++;
    G.tour = k; G.phase = 'deplacer'; G.hyp = null; G.total = 0; G.depart = -1;
    G.evts.push({ k: 'tour', qui: k });
  }

  /* Entrer dans une pièce : on peut ensuite faire une hypothèse */
  function entrer(G, perso, salle) {
    const p = G.pos[perso]; p.salle = salle; Object.assign(p, centre(salle));
  }

  /* ----- Les hypothèses : chercher, dans l'ordre, qui peut contredire ----- */
  function chercherRefuteur(G) {
    const h = G.hyp, n = G.joueurs.length, trio = [h.s, h.a, h.l];
    while (h.prochain < n) {
      const k = (h.qui + h.prochain) % n; h.prochain++;
      const ok = G.mains[k].filter(c => trio.includes(c));
      if (!ok.length) { h.passes.push(k); continue; }
      if (ok.length === 1 || G.joueurs[k].bot) { montrer(G, k, ok.length === 1 ? ok[0] : choixRobotMontrer(G, k, ok)); return; }
      G.phase = 'refuter'; h.attente = k; return; // un humain choisit quelle carte montrer
    }
    // personne n'a pu contredire !
    h.refuteur = -1; G.phase = 'apres';
    G.historique.unshift({ n: G.nHyp, qui: h.qui, s: h.s, a: h.a, l: h.l, refuteur: -1, passes: h.passes.slice() });
    noter(G, `Personne n’a pu contredire ${G.joueurs[h.qui].nom} !`);
    G.evts.push({ k: 'personne', qui: h.qui });
  }
  function montrer(G, k, carte) {
    const h = G.hyp; h.refuteur = k; h.montre = carte; h.attente = -1;
    G.vus[h.qui].push({ c: carte, de: k, n: G.nHyp });
    G.historique.unshift({ n: G.nHyp, qui: h.qui, s: h.s, a: h.a, l: h.l, refuteur: k, passes: h.passes.slice() });
    noter(G, `${G.joueurs[k].nom} a montré une carte à ${G.joueurs[h.qui].nom}.`);
    G.evts.push({ k: 'montre', de: k, a: h.qui, n: G.nHyp });
    G.phase = 'apres';
  }
  // un robot qui doit montrer une carte montre de préférence une carte déjà montrée à la même personne
  function choixRobotMontrer(G, k, ok) {
    const deja = G.vus[G.hyp.qui].filter(v => v.de === k).map(v => v.c), c = ok.find(x => deja.includes(x));
    return c || ok[Math.floor(Math.random() * ok.length)];
  }

  /* ----- Les actions des joueurs -----
     Renvoie un message d'erreur (texte) si l'action n'est pas permise, sinon rien. */
  function action(G, id, a, d) {
    if (G.phase === 'termine') return 'La partie est finie';
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas dans cette partie';
    d = d || {};
    // montrer une carte : c'est le seul cas où ce n'est pas forcément à son tour
    if (a === 'montrer') {
      if (G.phase !== 'refuter' || G.hyp.attente !== k) return 'Ce n’est pas à toi de montrer une carte';
      if (!G.mains[k].includes(d.c) || ![G.hyp.s, G.hyp.a, G.hyp.l].includes(d.c)) return 'Tu dois montrer une des trois cartes demandées';
      montrer(G, k, d.c); return;
    }
    if (k !== G.tour) return 'Ce n’est pas ton tour';
    const j = G.joueurs[k], p = G.pos[j.perso];
    switch (a) {
      case 'lancer': {
        if (G.phase !== 'deplacer') return 'Tu as déjà bougé';
        if (G.regles.mode === 'rapide') return 'En partie rapide, touche directement une pièce';
        G.des = [de6(), de6()]; G.total = G.des[0] + G.des[1]; G.nLancer++; G.depart = p.salle;
        G.phase = 'choisir'; G.evts.push({ k: 'des', qui: k, des: G.des });
        return;
      }
      case 'aller': {
        const l = +d.l; if (!(l >= 0 && l < 9)) return 'Pièce inconnue';
        if (G.regles.mode === 'rapide') {
          if (G.phase !== 'deplacer') return 'Tu as déjà bougé';
          if (l === p.salle) return 'Tu es déjà dans cette pièce : choisis-en une autre (ou reste pour enquêter)';
          G.depart = p.salle; entrer(G, j.perso, l); G.phase = 'hypothese';
          noter(G, `${j.nom} entre dans [l${l}].`); G.evts.push({ k: 'entre', qui: k, l });
          return;
        }
        if (G.phase !== 'choisir') return 'Lance d’abord les dés';
        if (l === G.depart) return 'Tu viens de cette pièce : va ailleurs';
        const dist = pas(p, l);
        if (dist <= G.total) { entrer(G, j.perso, l); G.phase = 'hypothese'; G.evts.push({ k: 'entre', qui: k, l }); return; }
        // trop loin : on avance dans le couloir en direction de la pièce
        const c = centre(l), dd = distance(p, c), f = G.total / dd;
        p.x = p.x + (c.x - p.x) * f; p.y = p.y + (c.y - p.y) * f; p.salle = -1;
        G.phase = 'apres'; G.evts.push({ k: 'avance', qui: k });
        noter(G, `${j.nom} avance dans les couloirs.`);
        return;
      }
      case 'passage': {
        if (G.phase !== 'deplacer') return 'Tu as déjà bougé';
        if (!(p.salle in PASSAGES)) return 'Il n’y a pas de passage secret ici';
        G.depart = p.salle; entrer(G, j.perso, PASSAGES[p.salle]); G.phase = 'hypothese';
        noter(G, `${j.nom} emprunte un passage secret !`); G.evts.push({ k: 'passage', qui: k, l: p.salle });
        return;
      }
      case 'rester': {
        if (G.phase !== 'deplacer') return 'Tu as déjà bougé';
        if (!j.convoque || p.salle < 0) return 'Tu ne peux rester que si on t’a fait venir dans cette pièce';
        G.phase = 'hypothese'; return;
      }
      case 'hypothese': {
        if (G.phase !== 'hypothese') return 'Entre d’abord dans une pièce';
        const s = 's' + (+d.s), ar = 'a' + (+d.a);
        if (!TOUTES.includes(s) || !TOUTES.includes(ar)) return 'Choisis un suspect et une arme';
        const l = 'l' + p.salle; G.nHyp++;
        G.hyp = { qui: k, s, a: ar, l, prochain: 1, passes: [], refuteur: -1, montre: null, attente: -1, n: G.nHyp };
        // le suspect désigné est amené dans la pièce, l'arme aussi
        const sv = +d.s;
        if (sv !== j.perso) { entrer(G, sv, p.salle); const autre = G.joueurs.find(x => x.perso === sv); if (autre) autre.convoque = true; }
        G.armes[+d.a] = p.salle;
        noter(G, `${j.nom} soupçonne [${s}] avec [${ar}] dans [${l}].`);
        G.evts.push({ k: 'hypothese', qui: k, s, a: ar, l });
        chercherRefuteur(G); return;
      }
      case 'accuser': {
        if (!['deplacer', 'apres', 'hypothese'].includes(G.phase)) return 'Attends la fin de l’hypothèse';
        const s = 's' + (+d.s), ar = 'a' + (+d.a), l = 'l' + (+d.l);
        const juste = s === G.solution.s && ar === G.solution.a && l === G.solution.l;
        G.evts.push({ k: 'accuse', qui: k, s, a: ar, l, juste });
        if (juste) { G.gagnant = k; G.phase = 'termine'; G.finTexte = 'trouve'; noter(G, `🎉 ${j.nom} a résolu l’énigme !`); return; }
        j.elimine = true; noter(G, `❌ ${j.nom} s’est trompé dans son accusation : il est éliminé (mais montre toujours ses cartes).`);
        const reste = actifs(G);
        if (reste.length === 1) { G.gagnant = reste[0]; G.phase = 'termine'; G.finTexte = 'dernier'; noter(G, `${G.joueurs[reste[0]].nom} est le dernier détective en course : il gagne !`); return; }
        if (!reste.length) { G.phase = 'termine'; G.finTexte = 'personne'; return; }
        suivant(G); return;
      }
      case 'finTour': {
        if (G.phase !== 'apres') return 'Tu ne peux pas finir ton tour maintenant';
        suivant(G); return;
      }
    }
    return 'Action inconnue';
  }

  /* =====================================================================
     LE CERVEAU DES ROBOTS (et l'aide du carnet de détective)
     À partir de ce qu'un joueur sait, on déduit qui possède quoi.
     savoir[p][c] = true (le joueur p a la carte c), false (il ne l'a pas), ou rien (on ne sait pas).
     Les règles utilisées :
     - mes cartes et les cartes visibles ne sont pas dans l'enveloppe ;
     - une carte qu'on m'a montrée appartient à celui qui me l'a montrée ;
     - un joueur qui « passe » sur une hypothèse n'a aucune des 3 cartes ;
     - un joueur qui a contredit quelqu'un d'autre a au moins 1 des 3 cartes ;
     - chacun a un nombre de cartes connu ;
     - dans chaque catégorie, exactement 1 carte est dans l'enveloppe.
     ===================================================================== */
  function deduire(G, k, connu, niveau) {
    // connu = { main, vus } : ce que le joueur k sait en privé (pour un robot, on le lit dans G)
    // niveau : 1 = seulement les cartes vues ; 2 = + les joueurs qui passent ; 3 = tous les raisonnements
    niveau = niveau || 3;
    const main = connu ? connu.main : G.mains[k], vus = connu ? connu.vus : G.vus[k];
    const n = G.joueurs.length, autres = G.joueurs.map((_, p) => p).filter(p => p !== k);
    const savoir = Array.from({ length: n }, () => ({}));
    const fixer = (p, c, v) => { if (savoir[p][c] === undefined) { savoir[p][c] = v; return true; } return false; };
    TOUTES.forEach(c => { const a = main.includes(c); for (let p = 0; p < n; p++) if (p === k) savoir[p][c] = a; else if (a || G.visibles.includes(c)) savoir[p][c] = false; });
    vus.forEach(v => { fixer(v.de, v.c, true); autres.forEach(p => { if (p !== v.de) fixer(p, v.c, false); }); });
    const clauses = [];
    G.historique.forEach(h => {
      const trio = [h.s, h.a, h.l];
      if (niveau >= 2) h.passes.forEach(p => { if (p !== k) trio.forEach(c => fixer(p, c, false)); });
      if (niveau >= 3 && h.refuteur >= 0 && h.refuteur !== k && h.qui !== k) clauses.push({ p: h.refuteur, cs: trio });
    });
    const enveloppe = {};
    let change = true, tours = 0;
    while (change && tours++ < 30) {
      change = false;
      // une carte possédée par quelqu'un n'est chez personne d'autre
      TOUTES.forEach(c => { const p = autres.find(q => savoir[q][c] === true); if (p !== undefined) autres.forEach(q => { if (q !== p && fixer(q, c, false)) change = true; }); });
      // les clauses : « p a au moins une de ces cartes »
      clauses.forEach(cl => {
        if (cl.cs.some(c => savoir[cl.p][c] === true)) return;
        const possibles = cl.cs.filter(c => savoir[cl.p][c] !== false);
        if (possibles.length === 1 && fixer(cl.p, possibles[0], true)) change = true;
      });
      // le compte des cartes de chacun
      if (niveau >= 3) autres.forEach(p => {
        const oui = TOUTES.filter(c => savoir[p][c] === true).length, inconnues = TOUTES.filter(c => savoir[p][c] === undefined);
        if (!inconnues.length) return;
        const nb = G.joueurs[p].nbCartes;
        if (oui === nb) { inconnues.forEach(c => fixer(p, c, false)); change = true; }
        else if (oui + inconnues.length === nb) { inconnues.forEach(c => fixer(p, c, true)); change = true; }
      });
      // l'enveloppe : une carte que personne n'a ; ou la seule carte non possédée de sa catégorie
      ['s', 'a', 'l'].forEach(t => {
        const cs = TOUTES.filter(c => c[0] === t);
        const libres = cs.filter(c => !(G.visibles.includes(c) || main.includes(c) || autres.some(p => savoir[p][c] === true)));
        const sures = cs.filter(c => !G.visibles.includes(c) && !main.includes(c) && autres.every(p => savoir[p][c] === false));
        const trouvee = sures[0] || (libres.length === 1 ? libres[0] : null);
        if (trouvee && enveloppe[t] !== trouvee) { enveloppe[t] = trouvee; autres.forEach(p => { if (fixer(p, trouvee, false)) change = true; }); }
      });
    }
    // statut de chaque carte pour ce joueur : 'innocent' (quelqu'un l'a), 'coupable' (dans l'enveloppe) ou '?'
    const statut = {};
    TOUTES.forEach(c => {
      if (enveloppe[c[0]] === c) statut[c] = 'coupable';
      else if (main.includes(c) || G.visibles.includes(c) || autres.some(p => savoir[p][c] === true) || enveloppe[c[0]]) statut[c] = 'innocent';
      else statut[c] = '?';
    });
    return { savoir, enveloppe, statut };
  }

  /* Un robot agit s'il doit agir. Renvoie true s'il a fait quelque chose. */
  const NIVEAUX = { facile: 1, moyen: 1, fort: 3 };
  function robot(G) {
    if (G.phase === 'termine') return false;
    if (G.phase === 'refuter') {
      const k = G.hyp.attente; if (!G.joueurs[k].bot) return false;
      const ok = G.mains[k].filter(c => [G.hyp.s, G.hyp.a, G.hyp.l].includes(c));
      return !action(G, G.joueurs[k].id, 'montrer', { c: choixRobotMontrer(G, k, ok) });
    }
    const k = G.tour, j = G.joueurs[k]; if (!j.bot) return false;
    const D = deduire(G, k, null, NIVEAUX[G.regles.robots] || 2), env = D.enveloppe, p = G.pos[j.perso];
    const tout = env.s && env.a && env.l;
    const accuser = () => action(G, j.id, 'accuser', { s: +env.s.slice(1), a: +env.a.slice(1), l: +env.l.slice(1) });
    if (tout && ['deplacer', 'apres'].includes(G.phase)) return !accuser();
    // les pièces qui valent le coup : celles dont on ne sait pas encore si elles sont innocentes
    const interessante = l => D.statut['l' + l] === '?';
    if (G.phase === 'deplacer') {
      if (j.convoque && p.salle >= 0 && (interessante(p.salle) || env.l)) return !action(G, j.id, 'rester');
      if (G.regles.mode === 'rapide') {
        const choix = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(l => l !== p.salle && (env.l ? true : interessante(l)));
        const l = choix.length ? choix[Math.floor(Math.random() * choix.length)] : (p.salle + 1) % 9;
        return !action(G, j.id, 'aller', { l });
      }
      if (p.salle in PASSAGES && interessante(PASSAGES[p.salle]) && Math.random() < .8) return !action(G, j.id, 'passage');
      return !action(G, j.id, 'lancer');
    }
    if (G.phase === 'choisir') {
      // (on entre dans une pièce dès qu'on peut : les dés sont précieux)
      const acc = atteignables(G, G.total).filter(l => l !== G.depart);
      const bonnes = acc.filter(l => interessante(l) || env.l);
      if (bonnes.length) return !action(G, j.id, 'aller', { l: bonnes[Math.floor(Math.random() * bonnes.length)] });
      // sinon, on se rapproche de la pièce intéressante la plus proche
      const cibles = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(l => l !== G.depart && (interessante(l) || acc.length === 0));
      cibles.sort((a, b) => pas(p, a) - pas(p, b));
      const l = cibles[0] !== undefined ? cibles[0] : acc[0];
      return !action(G, j.id, 'aller', { l: l === undefined ? (G.depart + 1) % 9 : l });
    }
    if (G.phase === 'hypothese') {
      const choisir = t => {
        // le robot « débutant » est un peu tête en l'air : parfois il nomme n'importe quelle carte
        if (G.regles.robots === 'facile' && Math.random() < .4) { const cs = TOUTES.filter(c => c[0] === t); return cs[Math.floor(Math.random() * cs.length)]; }
        if (env[t]) return env[t];                     // déjà trouvée : on la nomme pour tester les autres
        const inc = TOUTES.filter(c => c[0] === t && D.statut[c] === '?');
        return inc[Math.floor(Math.random() * inc.length)] || TOUTES.filter(c => c[0] === t)[0];
      };
      return !action(G, j.id, 'hypothese', { s: +choisir('s').slice(1), a: +choisir('a').slice(1) });
    }
    if (G.phase === 'apres') return !action(G, j.id, 'finTour');
    return false;
  }

  /* Ce que tout le monde peut voir (on retire les cartes cachées) */
  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; delete P.vus;
    if (G.phase !== 'termine') delete P.solution;
    if (G.hyp) { P.hyp = Object.assign({}, G.hyp); delete P.hyp.montre; }
    return P;
  }
  /* Ce que seul le joueur d'identifiant id doit voir */
  function prive(G, id) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null;
    const h = G.hyp, P = { k, main: G.mains[k].slice(), vus: G.vus[k].slice() };
    if (h && G.phase === 'refuter' && h.attente === k) P.aMontrer = G.mains[k].filter(c => [h.s, h.a, h.l].includes(c));
    if (h && h.qui === k && h.montre) P.montre = { c: h.montre, de: h.refuteur, n: h.n };
    if (h && h.refuteur === k && h.montre) P.jaiMontre = { c: h.montre, a: h.qui, n: h.n };
    return P;
  }

  const api = { TOUTES, NB, PASSAGES, centre, distance, pas, atteignables, creer, action, robot, deduire, public: public_, prive, actifs };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
