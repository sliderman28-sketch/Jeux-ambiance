/* =====================================================================
   LA SIXIÈME CARTE — les règles et les robots
   104 cartes numérotées. Chaque carte a des têtes de taureau (des points de pénalité).
   Tout le monde choisit une carte en même temps ; on les pose de la plus petite
   à la plus grande, chacune au bout de la rangée qui lui va le mieux.
   Celui qui pose la 6ᵉ carte d'une rangée la ramasse (aïe !).
   ===================================================================== */
(function () {
  const tetes = c => c === 55 ? 7 : c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 5 === 0 ? 2 : 1;
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const NOMS_ROBOTS = ['Gaston', 'Lulu', 'Bernard', 'Ginette', 'Fernand', 'Odette', 'Raymond', 'Suzette', 'Albert'];
  function creer(opt, joueurs) {
    const R = Object.assign({ fin: 66, tactique: false }, opt);
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot, score: 0, manche: 0, choisi: false })), manche: 0, evts: [], journal: [] };
    nouvelleManche(G); return G;
  }
  function nouvelleManche(G) {
    G.manche++;
    const n = G.joueurs.length, nbCartes = G.regles.tactique ? n * 10 + 4 : 104;
    // variante tactique : seulement les cartes de 1 à (10 × joueurs + 4), tout le monde sait lesquelles sont en jeu
    const paquet = melanger(Array.from({ length: nbCartes }, (_, i) => i + 1));
    G.mains = G.joueurs.map((_, k) => paquet.slice(k * 10, k * 10 + 10).sort((a, b) => a - b));
    G.rangees = [0, 1, 2, 3].map(r => [paquet[n * 10 + r]]).sort((a, b) => a[0] - b[0]);
    G.joueurs.forEach(j => { j.manche = 0; j.choisi = false; });
    G.choix = G.joueurs.map(() => null); G.phase = 'choix'; G.file = []; G.attente = -1; G.tour = 1; G.ramasse = G.joueurs.map(() => []);
    G.evts.push({ k: 'manche' });
  }
  // où va une carte : la rangée dont la dernière carte est la plus grande tout en restant plus petite
  function rangeePour(G, c) {
    let best = -1;
    G.rangees.forEach((r, i) => { const d = r[r.length - 1]; if (d < c && (best < 0 || d > G.rangees[best][G.rangees[best].length - 1])) best = i; });
    return best;
  }
  const tetesRangee = r => r.reduce((s, c) => s + tetes(c), 0);
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'finManche') return 'Pas maintenant'; nouvelleManche(G); return; }
    if (a === 'choisir') {
      if (G.phase !== 'choix') return 'Attends le prochain tour';
      const c = +d.c; if (!G.mains[k].includes(c)) return 'Tu n’as pas cette carte';
      G.choix[k] = c; G.joueurs[k].choisi = true; G.evts.push({ k: 'choisi', qui: k });
      if (G.choix.every(x => x !== null)) reveler(G);
      return;
    }
    if (a === 'rangee') {
      if (G.phase !== 'rangee' || G.attente !== k) return 'Ce n’est pas à toi de choisir';
      const r = +d.r; if (!(r >= 0 && r < 4)) return 'Rangée inconnue';
      ramasser(G, k, r, G.file[0].c); G.file.shift(); G.attente = -1; G.phase = 'pose'; G.prochain = Date.now() + 900;
      return;
    }
    return 'Action inconnue';
  }
  function reveler(G) {
    G.file = G.choix.map((c, k) => ({ k, c })).sort((a, b) => a.c - b.c);
    G.file.forEach(x => { G.mains[x.k].splice(G.mains[x.k].indexOf(x.c), 1); });
    G.reveles = G.file.slice(); G.phase = 'pose'; G.prochain = Date.now() + 1500;
    G.evts.push({ k: 'revele', cartes: G.reveles });
  }
  function ramasser(G, k, r, c) {
    const pris = G.rangees[r], t = tetesRangee(pris);
    G.joueurs[k].manche += t; G.ramasse[k].push(...pris); G.rangees[r] = [c];
    G.evts.push({ k: 'ramasse', qui: k, r, t, c });
    G.journal.unshift(`${G.joueurs[k].nom} ramasse ${pris.length} carte${pris.length > 1 ? 's' : ''} (${t} 🐮)`); G.journal = G.journal.slice(0, 40);
  }
  // l'hôte pose les cartes une par une, à une seconde d'intervalle (pour qu'on suive)
  function horloge(G) {
    if (G.phase !== 'pose' || Date.now() < G.prochain) return false;
    if (!G.file.length) { finTour(G); return true; }
    const x = G.file[0], r = rangeePour(G, x.c);
    if (r < 0) { // plus petite que toutes les rangées : le joueur choisit quelle rangée ramasser
      G.phase = 'rangee'; G.attente = x.k; G.evts.push({ k: 'aChoisir', qui: x.k, c: x.c });
      if (G.joueurs[x.k].bot) { const best = G.rangees.map((rg, i) => ({ i, t: tetesRangee(rg) * 10 + rg.length })).sort((a, b) => a.t - b.t)[0].i; ramasser(G, x.k, best, x.c); G.file.shift(); G.attente = -1; G.phase = 'pose'; G.prochain = Date.now() + 1300; }
      return true;
    }
    if (G.rangees[r].length >= 5) ramasser(G, x.k, r, x.c);
    else { G.rangees[r].push(x.c); G.evts.push({ k: 'pose', qui: x.k, r, c: x.c }); }
    G.file.shift(); G.prochain = Date.now() + 900;
    return true;
  }
  function finTour(G) {
    G.choix = G.joueurs.map(() => null); G.joueurs.forEach(j => { j.choisi = false; }); G.reveles = [];
    if (G.mains[0].length) { G.phase = 'choix'; G.tour++; G.evts.push({ k: 'tour' }); return; }
    G.joueurs.forEach(j => { j.score += j.manche; });
    const fini = G.joueurs.some(j => j.score >= G.regles.fin);
    G.phase = fini ? 'termine' : 'finManche'; G.evts.push({ k: 'finManche' });
  }

  /* ----- Les robots : ils évitent les rangées dangereuses ----- */
  function risque(G, c) {
    const r = rangeePour(G, c);
    if (r < 0) return Math.min(...G.rangees.map(tetesRangee)) * 3 + 2;
    const rg = G.rangees[r], ecart = c - rg[rg.length - 1];
    if (rg.length >= 5) return tetesRangee(rg) * 4 + 5;
    // plus la rangée est longue et l'écart grand, plus un autre risque de passer devant
    return (rg.length === 4 ? 2.5 : rg.length === 3 ? .8 : .2) * (1 + ecart / 15) + ecart / 60;
  }
  function robot(G) {
    let fait = false;
    if (G.phase === 'choix') G.joueurs.forEach((j, k) => {
      if (!j.bot || G.choix[k] !== null) return;
      const m = G.mains[k], scores = m.map(c => ({ c, s: risque(G, c) + Math.random() * .6 })).sort((a, b) => a.s - b.s);
      action(G, j.id, 'choisir', { c: scores[0].c }); fait = true;
    });
    return fait;
  }
  function robotAttend(G) { return G.phase === 'choix' && G.joueurs.some((j, k) => j.bot && G.choix[k] === null) ? 1200 : 0; }
  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; delete P.choix; delete P.ramasse;
    P.nbCartes = G.mains.map(m => m.length);
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); return k < 0 ? null : { k, main: G.mains[k].slice(), choix: G.choix[k] }; }
  const api = { tetes, rangeePour, tetesRangee, creer, action, horloge, robot, robotAttend, public: public_, prive, NOMS_ROBOTS };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
