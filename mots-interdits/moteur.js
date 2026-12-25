/* =====================================================================
   MOTS INTERDITS — les règles
   Un joueur (l'orateur) fait deviner un maximum de mots à son équipe
   avant la fin du sablier, sans prononcer le mot ni les 5 mots interdits.
   L'équipe adverse voit la carte et appuie sur le buzzer en cas de faute.
   Mode « tous » : sans équipes, le joueur qui trouve marque aussi un point.
   ===================================================================== */
(function () {
  const C = () => (typeof window !== 'undefined' ? window.CARTES : require('./cartes.js'));
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  function creer(opt, joueurs) {
    const R = Object.assign({ mode: 'equipes', duree: 60, passes: 3, penalite: true, tours: 1 }, opt);
    if (joueurs.length < 4) R.mode = 'tous';
    const n = joueurs.length, G = {
      regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom })),
      equipe: joueurs.map((_, k) => k % 2), scores: R.mode === 'equipes' ? [0, 0] : joueurs.map(() => 0),
      pioche: melanger(C().map((_, i) => i)), ordre: [], idx: 0, phase: 'pret', carte: -1, mots: [], fin: 0, passesRestantes: 0, journal: [], evts: [], n: 0
    };
    // l'ordre des orateurs : une équipe puis l'autre, chacun son tour
    if (R.mode === 'equipes') {
      const A = G.equipe.map((e, k) => e === 0 ? k : -1).filter(k => k >= 0), B = G.equipe.map((e, k) => e === 1 ? k : -1).filter(k => k >= 0);
      const m = Math.max(A.length, B.length);
      for (let t = 0; t < +R.tours; t++) for (let i = 0; i < m; i++) G.ordre.push(A[i % A.length], B[i % B.length]);
    } else for (let t = 0; t < +R.tours; t++) for (let k = 0; k < n; k++) G.ordre.push(k);
    return G;
  }
  const orateur = G => G.ordre[G.idx];
  function tirer(G) { if (!G.pioche.length) G.pioche = melanger(C().map((_, i) => i)); G.carte = G.pioche.pop(); G.n++; }
  // qui a le droit de voir la carte ?
  function voitCarte(G, k) { if (k === orateur(G)) return true; return G.regles.mode === 'equipes' && G.equipe[k] !== G.equipe[orateur(G)]; }
  function marquer(G, k, pts) { if (G.regles.mode === 'equipes') G.scores[G.equipe[k]] += pts; else G.scores[k] += pts; }

  function action(G, id, a, d) {
    d = d || {};
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    const o = orateur(G), estOrateur = k === o;
    if (a === 'commencer') {
      if (G.phase !== 'pret') return 'Pas maintenant'; if (!estOrateur && id !== 'hote') return 'C’est à l’orateur de lancer le sablier';
      G.phase = 'tour'; G.fin = Date.now() + +G.regles.duree * 1000; G.mots = []; G.passesRestantes = +G.regles.passes; tirer(G);
      G.evts.push({ k: 'debut' }); return;
    }
    if (a === 'suivant') {
      if (G.phase !== 'bilan') return 'Pas maintenant';
      G.idx++;
      if (G.idx >= G.ordre.length) { G.phase = 'termine'; G.evts.push({ k: 'fin' }); return; }
      G.phase = 'pret'; G.evts.push({ k: 'pret', qui: orateur(G) }); return;
    }
    if (G.phase !== 'tour') return 'Le sablier ne tourne pas';
    if (d.n !== undefined && d.n !== G.n) return 'Trop tard, carte suivante !';
    const mot = C()[G.carte].mot;
    if (a === 'trouve') {
      if (!estOrateur) return 'Seul l’orateur valide';
      marquer(G, o, 1);
      let qui = null;
      if (G.regles.mode === 'tous') { qui = d.qui; if (qui === undefined || qui === o || !G.joueurs[qui]) return 'Qui a trouvé ?'; G.scores[qui] += 1; }
      G.mots.push({ mot, r: 'ok', qui }); G.evts.push({ k: 'trouve' }); tirer(G); return;
    }
    if (a === 'passer') {
      if (!estOrateur) return 'Seul l’orateur peut passer';
      if (G.passesRestantes <= 0) return 'Plus de « passe » disponible';
      G.passesRestantes--; G.mots.push({ mot, r: 'passe' }); G.evts.push({ k: 'passe' }); tirer(G); return;
    }
    if (a === 'buzz') {
      if (estOrateur || !voitCarte(G, k)) return 'Tu ne peux pas buzzer';
      if (G.regles.penalite) marquer(G, o, -1);
      G.mots.push({ mot, r: 'buzz', par: k }); G.evts.push({ k: 'buzz', par: k }); tirer(G); return;
    }
    return 'Action inconnue';
  }
  // le sablier : appelé régulièrement par l'hôte
  function horloge(G) {
    if (G.phase !== 'tour' || Date.now() < G.fin) return false;
    G.mots.push({ mot: C()[G.carte].mot, r: 'temps' }); G.phase = 'bilan'; G.carte = -1;
    G.evts.push({ k: 'temps' }); return true;
  }
  function public_(G) { const P = Object.assign({}, G); delete P.pioche; delete P.carte; P.orateur = orateur(G); return P; }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, carte: G.phase === 'tour' && voitCarte(G, k) ? C()[G.carte] : null, n: G.n }; }
  const api = { creer, action, horloge, public: public_, prive, orateur };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
