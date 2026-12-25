/* =====================================================================
   DOMINOS — les règles du jeu et les robots
   Un domino s'écrit « 3-5 » (le plus petit nombre d'abord).
   La chaîne posée sur la table est une liste de dominos orientés
   { a, b } : a à gauche, b à droite. On joue à un bout ou à l'autre.
   Variantes : « bloc » (on passe si on ne peut pas jouer) ou « pioche »
   (on pioche jusqu'à pouvoir jouer) ; jeu double-six ou double-neuf.
   ===================================================================== */
(function () {
  const valeurs = d => d.split('-').map(Number);
  const points = d => valeurs(d)[0] + valeurs(d)[1];
  const estDouble = d => { const [a, b] = valeurs(d); return a === b; };

  function creer(opt, joueurs) {
    const G = {
      regles: Object.assign({ jeu: 6, mode: 'pioche', but: 100 }, opt),
      joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot })),
      scores: joueurs.map(() => 0), manche: 0, dernierGagnant: -1, journal: [], evts: []
    };
    nouvelleManche(G); return G;
  }
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  function nouvelleManche(G) {
    const max = +G.regles.jeu, n = G.joueurs.length, tous = [];
    for (let a = 0; a <= max; a++) for (let b = a; b <= max; b++) tous.push(a + '-' + b);
    melanger(tous);
    const parMain = max === 6 ? 7 : n <= 4 ? 9 : 7;
    G.mains = G.joueurs.map(() => tous.splice(0, parMain));
    G.pioche = tous; G.chaine = []; G.passes = 0; G.manche++; G.phase = 'jeu'; G.fin = null; G.dernierCoup = null;
    // qui commence : le gagnant de la manche précédente, sinon celui qui a le plus gros double
    if (G.dernierGagnant >= 0) G.tour = G.dernierGagnant;
    else {
      let best = -1, qui = 0;
      G.mains.forEach((m, k) => m.forEach(d => { const s = (estDouble(d) ? 100 : 0) + points(d); if (s > best) { best = s; qui = k; } }));
      G.tour = qui;
    }
    noter(G, `Manche ${G.manche} : ${G.joueurs[G.tour].nom} commence.`);
    G.evts.push({ k: 'donne' }, { k: 'tour', qui: G.tour });
  }
  function noter(G, t) { G.journal.unshift(t); G.journal = G.journal.slice(0, 50); }
  const bouts = G => G.chaine.length ? [G.chaine[0].a, G.chaine[G.chaine.length - 1].b] : null;
  // de quels côtés peut-on poser ce domino ? ('g' gauche, 'd' droite)
  function cotes(G, d) {
    const [x, y] = valeurs(d), B = bouts(G);
    if (!B) return ['d'];
    const r = [];
    if (x === B[0] || y === B[0]) r.push('g');
    if (x === B[1] || y === B[1]) r.push('d');
    return r;
  }
  const jouables = (G, k) => G.mains[k].filter(d => cotes(G, d).length);

  function action(G, id, a, d) {
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'finManche') return 'La manche n’est pas finie'; nouvelleManche(G); return; }
    const k = G.joueurs.findIndex(j => j.id === id);
    if (k < 0) return 'Tu ne joues pas';
    if (G.phase !== 'jeu') return 'La manche est finie';
    if (G.tour !== k) return 'Ce n’est pas ton tour';
    const main = G.mains[k], nom = G.joueurs[k].nom;
    if (a === 'jouer') {
      const dom = d.d; if (!main.includes(dom)) return 'Tu n’as pas ce domino';
      const cs = cotes(G, dom); if (!cs.length) return 'Ce domino ne va à aucun bout';
      const cote = cs.includes(d.cote) ? d.cote : cs.length === 1 ? cs[0] : null;
      if (!cote) return 'Choisis le côté';
      const [x, y] = valeurs(dom);
      if (!G.chaine.length) G.chaine.push({ a: x, b: y, d: dom });
      else if (cote === 'g') { const L = G.chaine[0].a; G.chaine.unshift(x === L ? { a: y, b: x, d: dom } : { a: x, b: y, d: dom }); }
      else { const R = G.chaine[G.chaine.length - 1].b; G.chaine.push(x === R ? { a: x, b: y, d: dom } : { a: y, b: x, d: dom }); }
      main.splice(main.indexOf(dom), 1); G.passes = 0; G.dernierCoup = { d: dom, cote, qui: k };
      G.evts.push({ k: 'pose', qui: k, d: dom, double: x === y });
      if (!main.length) return finir(G, k, false);
      return suivant(G);
    }
    if (a === 'piocher') {
      if (G.regles.mode !== 'pioche') return 'Pas de pioche dans cette variante';
      if (jouables(G, k).length) return 'Tu peux jouer : pas besoin de piocher';
      if (!G.pioche.length) return 'La pioche est vide : passe ton tour';
      main.push(G.pioche.pop()); G.evts.push({ k: 'pioche', qui: k }); return;
    }
    if (a === 'passer') {
      if (jouables(G, k).length) return 'Tu peux jouer un domino';
      if (G.regles.mode === 'pioche' && G.pioche.length) return 'Pioche d’abord';
      G.passes++; noter(G, `${nom} passe.`); G.evts.push({ k: 'passe', qui: k });
      if (G.passes >= G.joueurs.length) return finir(G, -1, true);
      return suivant(G);
    }
    return 'Action inconnue';
  }
  function suivant(G) { G.tour = (G.tour + 1) % G.joueurs.length; G.evts.push({ k: 'tour', qui: G.tour }); }
  // fin de manche : le gagnant marque les points de tous les autres
  function finir(G, g, bloque) {
    const restes = G.mains.map(m => m.reduce((s, d) => s + points(d), 0));
    if (bloque) { // personne ne peut jouer : celui qui a le moins de points en main gagne
      const mini = Math.min(...restes), qui = restes.map((r, k) => r === mini ? k : -1).filter(k => k >= 0);
      g = qui.length === 1 ? qui[0] : -1;
    }
    const gain = g >= 0 ? restes.reduce((s, r, k) => k === g ? s : s + r, 0) - (bloque ? restes[g] : 0) : 0;
    if (g >= 0) { G.scores[g] += Math.max(0, gain); G.dernierGagnant = g; }
    G.fin = { gagnant: g, bloque, gain: Math.max(0, gain), mains: G.mains.map(m => m.slice()), restes };
    noter(G, g >= 0 ? `${G.joueurs[g].nom} ${bloque ? 'a le moins de points (jeu bloqué)' : 'a posé tous ses dominos'} : +${Math.max(0, gain)} points.` : 'Jeu bloqué, égalité : personne ne marque.');
    const fini = G.scores.some(s => s >= +G.regles.but);
    G.phase = fini ? 'termine' : 'finManche';
    if (fini) { G.vainqueur = G.scores.indexOf(Math.max(...G.scores)); noter(G, `${G.joueurs[G.vainqueur].nom} gagne la partie !`); }
    G.evts.push({ k: 'finManche', g, bloque });
  }

  /* ----- Les robots : ils posent le plus gros domino jouable, en gardant de la variété ----- */
  function robot(G) {
    if (G.phase !== 'jeu') return false;
    const k = G.tour, j = G.joueurs[k]; if (!j || !j.bot) return false;
    const fait = (a, d) => !action(G, j.id, a, d);
    const ok = jouables(G, k);
    if (!ok.length) return fait(G.regles.mode === 'pioche' && G.pioche.length ? 'piocher' : 'passer');
    const main = G.mains[k];
    // note : points du domino + bonus si on garde des chiffres qu'on possède encore (pour pouvoir rejouer)
    const note = (d, cote) => {
      const [x, y] = valeurs(d), B = bouts(G);
      const libre = !B ? y : cote === 'g' ? (x === B[0] ? y : x) : (x === B[1] ? y : x);
      const reste = main.filter(m => m !== d), garde = reste.filter(m => valeurs(m).includes(libre)).length;
      return points(d) + (estDouble(d) ? 4 : 0) + garde * 3 + Math.random();
    };
    let best = null;
    ok.forEach(d => cotes(G, d).forEach(c => { const n = note(d, c); if (!best || n > best.n) best = { d, c, n }; }));
    return fait('jouer', { d: best.d, cote: best.c });
  }
  function robotAttend(G) { if (G.phase !== 'jeu') return 0; const j = G.joueurs[G.tour]; return j && j.bot ? 900 : 0; }

  function public_(G) {
    const P = Object.assign({}, G); delete P.mains; delete P.pioche;
    P.nbMain = G.mains.map(m => m.length); P.nbPioche = G.pioche.length; return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, main: G.mains[k].slice(), jouables: G.phase === 'jeu' && G.tour === k ? jouables(G, k) : [] }; }

  const api = { valeurs, points, estDouble, cotes, bouts, creer, action, robot, robotAttend, public: public_, prive };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
