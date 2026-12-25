/* =====================================================================
   LA GRANDE ROUTE — les règles du jeu (le « moteur »)
   Un jeu de cartes de course : on pose des cartes de kilomètres pour
   avancer, on attaque les autres (feu rouge, crevaison…), on répare,
   et on garde ses « bottes » (cartes de protection) pour un coup fourré.
   Ce fichier ne dessine rien : le téléphone hôte l'utilise pour décider,
   les autres pour savoir quelles cartes on peut jouer.
   ===================================================================== */
(function () {
  /* ----- Les 106 cartes ----- */
  const COMPOSITION = {
    d25: 10, d50: 10, d75: 10, d100: 12, d200: 4,                       // kilomètres
    rouge: 5, limite: 4, panne: 3, crevaison: 3, accident: 3,          // attaques
    vert: 14, finLimite: 6, essence: 6, roue: 6, reparation: 6,         // parades
    prioritaire: 1, citerne: 1, increvable: 1, as: 1                    // bottes
  };
  const ATTAQUES = ['rouge', 'limite', 'panne', 'crevaison', 'accident'];
  const PARADES = ['vert', 'finLimite', 'essence', 'roue', 'reparation'];
  const BOTTES = ['prioritaire', 'citerne', 'increvable', 'as'];
  const PARADE_DE = { rouge: 'vert', limite: 'finLimite', panne: 'essence', crevaison: 'roue', accident: 'reparation' };
  const BOTTE_DE = { rouge: 'prioritaire', limite: 'prioritaire', panne: 'citerne', crevaison: 'increvable', accident: 'as' };
  const KM = { d25: 25, d50: 50, d75: 75, d100: 100, d200: 200 };
  const type = c => KM[c] ? 'km' : ATTAQUES.includes(c) ? 'attaque' : PARADES.includes(c) ? 'parade' : 'botte';
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const paquetNeuf = () => melanger([].concat(...Object.entries(COMPOSITION).map(([c, n]) => Array(n).fill(c))));

  /* ----- Créer une partie -----
     joueurs : [{ id, nom, bot }] ; regles : distance, allonge, feuVert ('classique' ou 'facile'),
     coupFourre (oui/non), but (0 = une seule manche, sinon les points à atteindre), equipes (oui/non) */
  function creer(regles, joueurs) {
    const n = joueurs.length;
    const R = Object.assign({ distance: 'auto', allonge: false, feuVert: 'classique', coupFourre: true, but: 5000, equipes: true, theme: 'classique' }, regles);
    // les équipes : à 4 ou 6 joueurs, les partenaires sont face à face (1 et 3, 2 et 4…)
    const enEquipe = R.equipes && (n === 4 || n === 6), nbEq = enEquipe ? n / 2 : n;
    // distance « auto » : 1000 km à 2 équipes, 700 km à 3 équipes ou plus (avec l'allonge possible), comme le veut la règle
    if (R.distance === 'auto') { R.distance = nbEq >= 3 ? 700 : 1000; if (nbEq >= 3) R.allonge = true; }
    const G = {
      regles: R, nbEq,
      joueurs: joueurs.map((p, k) => ({ id: p.id, nom: p.nom, bot: !!p.bot, eq: k % nbEq, nbCartes: 0 })),
      scores: Array(nbEq).fill(0), manche: 0, journal: [], evts: [], historiqueScores: []
    };
    nouvelleManche(G);
    return G;
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 50); }
  function nouvelleManche(G) {
    G.manche++;
    G.pioche = paquetNeuf(); G.defausse = [];
    G.mains = G.joueurs.map(() => G.pioche.splice(0, 6));
    G.equipes = Array.from({ length: G.nbEq }, () => ({ km: 0, bataille: [], limite: false, bottes: [], cf: 0, n200: 0, poses: [], allonge: false }));
    G.cible = G.regles.distance;
    G.tour = (G.manche - 1) % G.joueurs.length; G.phase = 'jouer'; G.fin = null; G.dernier = null; G.coup = 0;
    G.piocheVideA = -1;
    majNb(G); piocher(G);
    noter(G, `Manche ${G.manche} : en route pour ${G.cible} km !`);
    G.evts.push({ k: 'manche' });
  }
  function majNb(G) { G.joueurs.forEach((j, k) => { j.nbCartes = G.mains[k].length; }); }
  // au début de son tour, on pioche une carte (s'il en reste)
  function piocher(G) {
    if (G.pioche.length) { G.mains[G.tour].push(G.pioche.pop()); if (!G.pioche.length && G.piocheVideA < 0) G.piocheVideA = G.coup; }
    majNb(G);
  }

  /* ----- Peut-on rouler ? ----- */
  const sommet = T => T.bataille.length ? T.bataille[T.bataille.length - 1] : null;
  function roule(G, T) {
    const s = sommet(T);
    if (s && ATTAQUES.includes(s)) return false;           // une attaque nous bloque
    if (s === 'vert') return true;
    if (T.bottes.includes('prioritaire')) return true;     // le véhicule prioritaire n'a pas besoin de feu vert
    if (G.regles.feuVert === 'facile') return true;        // variante facile : pas besoin de feu vert pour démarrer ni après une réparation
    return false;
  }
  const protege = (T, att) => T.bottes.includes(BOTTE_DE[att]);

  /* ----- Où peut-on jouer cette carte ? -----
     Renvoie la liste des cibles possibles : 'moi' (son équipe), ou le numéro d'une équipe adverse. Liste vide = injouable. */
  function cibles(G, k, c) {
    const eq = G.joueurs[k].eq, T = G.equipes[eq], t = type(c);
    if (t === 'km') {
      const v = KM[c];
      return roule(G, T) && T.km + v <= G.cible && (!T.limite || v <= 50) && (v !== 200 || T.n200 < 2) ? ['moi'] : [];
    }
    if (t === 'botte') return ['moi'];
    if (t === 'parade') {
      const s = sommet(T);
      if (c === 'finLimite') return T.limite ? ['moi'] : [];
      if (c === 'vert') {
        if (G.regles.feuVert === 'facile') return s === 'rouge' ? ['moi'] : [];   // variante facile : le feu vert sert seulement contre un feu rouge
        if (T.bottes.includes('prioritaire')) return [];                           // inutile avec le véhicule prioritaire
        return s === null || s === 'rouge' || (PARADES.includes(s) && s !== 'vert') ? ['moi'] : [];
      }
      return s && PARADE_DE[s] === c ? ['moi'] : [];
    }
    // une attaque : sur une équipe adverse qui roule (la limite de vitesse : à tout moment)
    const r = [];
    G.equipes.forEach((U, e) => {
      if (e === eq || protege(U, c)) return;
      if (c === 'limite' ? !U.limite : roule(G, U)) r.push(e);
    });
    return r;
  }

  /* ----- Jouer une carte ----- */
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas dans cette partie';
    d = d || {};
    if (a === 'allonge') {
      if (G.phase !== 'allonge' || G.tour !== k) return 'Pas maintenant';
      if (d.oui) { G.cible = 1000; G.equipes[G.joueurs[k].eq].allonge = true; noter(G, `${G.joueurs[k].nom} annonce l’allonge : on va jusqu’à 1000 km !`); G.evts.push({ k: 'allonge', qui: k }); G.phase = 'jouer'; suivant(G, false); }
      else finManche(G, G.joueurs[k].eq);
      return;
    }
    if (a === 'suivante') { if (G.phase !== 'finManche') return 'La manche n’est pas finie'; nouvelleManche(G); return; }
    if (G.phase !== 'jouer') return 'Attends un peu';
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    const main = G.mains[k], i = main.indexOf(d.c);
    if (i < 0) return 'Tu n’as pas cette carte';
    const c = d.c, eq = G.joueurs[k].eq, T = G.equipes[eq];
    G.coup++;
    if (a === 'defausser') {
      if (type(c) === 'botte') return 'On ne jette jamais une botte !';
      main.splice(i, 1); G.defausse.push(c); G.dernier = { qui: k, c, def: true };
      G.evts.push({ k: 'defausse', qui: k, c }); suivant(G, false); return;
    }
    if (a !== 'jouer') return 'Action inconnue';
    const ok = cibles(G, k, c), cible = d.cible === undefined ? 'moi' : d.cible;
    if (!ok.length) return 'Cette carte ne peut pas être jouée maintenant';
    if (!ok.includes(cible)) return 'Tu ne peux pas la jouer là';
    main.splice(i, 1); G.dernier = { qui: k, c, cible };
    const t = type(c);
    if (t === 'km') {
      T.km += KM[c]; T.poses.push(c); if (c === 'd200') T.n200++;
      G.evts.push({ k: 'km', qui: k, c, eq });
      if (T.km === G.cible) {
        noter(G, `🏁 ${G.joueurs[k].nom} atteint les ${G.cible} km !`);
        if (G.regles.allonge && G.cible < 1000 && !T.allonge) { G.phase = 'allonge'; majNb(G); return; }
        finManche(G, eq); return;
      }
      suivant(G, false); return;
    }
    if (t === 'parade') {
      if (c === 'finLimite') { T.limite = false; G.defausse.push(c); }
      else T.bataille.push(c);
      G.evts.push({ k: 'parade', qui: k, c, eq }); suivant(G, false); return;
    }
    if (t === 'botte') {
      T.bottes.push(c);
      const s = sommet(T);
      if (s && ATTAQUES.includes(s) && BOTTE_DE[s] === c) T.bataille.pop();     // la botte efface l'attaque en cours
      if (c === 'prioritaire') T.limite = false;
      noter(G, `${G.joueurs[k].nom} pose une botte et rejoue !`);
      G.evts.push({ k: 'botte', qui: k, c, eq }); suivant(G, true); return;    // une botte fait rejouer
    }
    // une attaque
    const U = G.equipes[cible];
    G.evts.push({ k: 'attaque', qui: k, c, eq: cible });
    // coup fourré : quelqu'un de l'équipe attaquée a la botte qui protège ? elle part toute seule !
    const botte = BOTTE_DE[c];
    const parant = G.regles.coupFourre ? G.joueurs.findIndex((j, p) => j.eq === cible && G.mains[p].includes(botte)) : -1;
    if (parant >= 0) {
      G.mains[parant].splice(G.mains[parant].indexOf(botte), 1);
      U.bottes.push(botte); U.cf++; G.defausse.push(c);
      if (botte === 'prioritaire') U.limite = false;
      if (G.pioche.length) G.mains[parant].push(G.pioche.pop());
      noter(G, `⚡ COUP FOURRÉ de ${G.joueurs[parant].nom} !`);
      G.evts.push({ k: 'coupFourre', qui: parant, c: botte, eq: cible });
      G.tour = parant; piocher(G); verifierFinPioche(G); G.evts.push({ k: 'tour', qui: parant }); return;               // c'est lui qui joue maintenant
    }
    if (c === 'limite') U.limite = true; else U.bataille.push(c);
    noter(G, `${G.joueurs[k].nom} attaque ${nomEq(G, cible)} !`);
    suivant(G, false);
  }
  const nomEq = (G, e) => G.joueurs.filter(j => j.eq === e).map(j => j.nom).join(' & ');

  /* Au suivant (ou on rejoue après une botte) */
  function suivant(G, rejoue) {
    majNb(G);
    if (!rejoue) {
      // on saute ceux qui n'ont plus de cartes (quand la pioche est vide)
      for (let i = 0; i < G.joueurs.length; i++) { G.tour = (G.tour + 1) % G.joueurs.length; if (G.mains[G.tour].length || G.pioche.length) break; }
    }
    piocher(G); verifierFinPioche(G);
    if (G.phase === 'jouer') G.evts.push({ k: 'tour', qui: G.tour });
  }
  // plus de pioche et plus personne n'a de cartes : la manche s'arrête sans vainqueur
  function verifierFinPioche(G) { if (G.phase === 'jouer' && !G.pioche.length && G.mains.every(m => !m.length)) finManche(G, -1); }

  /* ----- Fin de manche : on compte les points ----- */
  function finManche(G, gagnant) {
    const det = G.equipes.map((T, e) => {
      const l = [];
      if (T.km) l.push(['Kilomètres', T.km]);
      if (T.bottes.length) l.push([`${T.bottes.length} botte${T.bottes.length > 1 ? 's' : ''}`, T.bottes.length * 100]);
      if (T.bottes.length === 4) l.push(['Les 4 bottes !', 300]);
      if (T.cf) l.push([`${T.cf} coup${T.cf > 1 ? 's' : ''} fourré${T.cf > 1 ? 's' : ''}`, T.cf * 300]);
      if (e === gagnant) {
        l.push(['Voyage terminé', 400]);
        if (G.piocheVideA >= 0) l.push(['Arrivée après la fin de la pioche', 300]);
        if (!T.n200) l.push(['Sans carte 200 (prudence !)', 300]);
        if (T.allonge) l.push(['Allonge réussie', 200]);
        if (G.equipes.some((U, f) => f !== e && U.km === 0)) l.push(['Capot (un adversaire à 0 km)', 500]);
      }
      return { l, total: l.reduce((s, x) => s + x[1], 0) };
    });
    det.forEach((d, e) => { G.scores[e] += d.total; });
    G.historiqueScores.push(det.map(d => d.total));
    G.fin = { gagnant, det };
    const finie = G.regles.but === 0 || G.scores.some(s => s >= G.regles.but);
    G.phase = finie ? 'termine' : 'finManche';
    if (finie) { const m = Math.max(...G.scores); G.vainqueur = G.scores.indexOf(m); }
    G.evts.push({ k: 'finManche', gagnant });
  }

  /* =====================================================================
     LES ROBOTS : ils jouent la carte la plus utile du moment
     ===================================================================== */
  function robot(G) {
    if (G.phase === 'allonge') { const k = G.tour; if (!G.joueurs[k].bot) return false; const e = G.joueurs[k].eq; const devant = G.pioche.length > 35 && G.equipes.every((U, f) => f === e || U.km <= 350); /* on allonge seulement si on est loin devant et qu'il reste beaucoup de cartes */ return !action(G, G.joueurs[k].id, 'allonge', { oui: devant }); }
    if (G.phase !== 'jouer') return false;
    const k = G.tour, j = G.joueurs[k]; if (!j.bot) return false;
    const main = G.mains[k], eq = j.eq, T = G.equipes[eq];
    const jouer = (c, cible) => !action(G, j.id, 'jouer', { c, cible });
    const peut = c => cibles(G, k, c);
    const fin = G.pioche.length < 8;
    // 1. finir la course
    const finir = main.find(c => type(c) === 'km' && T.km + KM[c] === G.cible && peut(c).length);
    if (finir) return jouer(finir, 'moi');
    // 2. une botte qui nous débloque, ou toutes les bottes en fin de partie
    const bloque = sommet(T), botteUtile = main.find(c => type(c) === 'botte' && ((bloque && BOTTE_DE[bloque] === c) || (T.limite && c === 'prioritaire') || fin));
    if (botteUtile) return jouer(botteUtile, 'moi');
    // 3. se réparer
    const rep = main.find(c => type(c) === 'parade' && peut(c).length);
    if (rep && (!roule(G, T) || (rep === 'finLimite'))) return jouer(rep, 'moi');
    // 4. attaquer l'équipe la plus avancée
    const att = main.filter(c => type(c) === 'attaque' && peut(c).length);
    if (att.length) {
      let best = null;
      att.forEach(c => peut(c).forEach(e => { const sc = G.equipes[e].km + (c === 'limite' ? -150 : 0) + Math.random() * 40; if (!best || sc > best.sc) best = { c, e, sc }; }));
      // on attaque si l'adversaire est proche de l'arrivée, ou devant nous et qu'on ne peut pas avancer d'un bon coup
      const peutAvancer = main.some(c => type(c) === 'km' && KM[c] >= 75 && peut(c).length);
      if (best && (G.cible - G.equipes[best.e].km <= 250 || (!peutAvancer && G.equipes[best.e].km >= T.km - 100) || (G.equipes[best.e].km > T.km + 150))) return jouer(best.c, best.e);
    }
    // 5. avancer le plus possible (sans se bloquer à l'arrivée)
    const kms = main.filter(c => type(c) === 'km' && peut(c).length).sort((a, b) => KM[b] - KM[a]);
    if (kms.length) return jouer(kms[0], 'moi');
    if (att.length) { const c = att[0]; return jouer(c, peut(c)[0]); }
    if (rep) return jouer(rep, 'moi');
    // 6. sinon, jeter la carte la moins utile (jamais une botte)
    const valeur = c => {
      const t = type(c);
      if (t === 'botte') return 999;
      if (t === 'parade') { const att = Object.keys(PARADE_DE).find(a => PARADE_DE[a] === c); return T.bottes.includes(BOTTE_DE[att]) ? 0 : (c === 'vert' && G.regles.feuVert === 'facile' ? 20 : 70) - (main.filter(x => x === c).length - 1) * 45; }
      if (t === 'attaque') return 45 - (main.filter(x => x === c).length - 1) * 20;
      // les kilomètres sont précieux, sauf s'ils font dépasser l'arrivée
      const v = KM[c]; return T.km + v > G.cible ? 1 : c === 'd200' && T.n200 >= 2 ? 2 : 60 + v / 5;
    };
    const jetable = main.filter(c => type(c) !== 'botte').sort((a, b) => valeur(a) - valeur(b))[0];
    if (jetable) return !action(G, j.id, 'defausser', { c: jetable });
    return jouer(main[0], 'moi');
  }

  /* Ce que tout le monde voit (sans les mains) et ce que chacun voit en privé */
  function public_(G) { const P = Object.assign({}, G); delete P.mains; P.nbPioche = G.pioche.length; delete P.pioche; P.defausseHaut = G.defausse[G.defausse.length - 1] || null; delete P.defausse; return P; }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); return k < 0 ? null : { k, main: G.mains[k].slice() }; }

  const api = { COMPOSITION, ATTAQUES, PARADES, BOTTES, PARADE_DE, BOTTE_DE, KM, type, creer, action, robot, cibles, roule, sommet, public: public_, prive, nomEq };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
