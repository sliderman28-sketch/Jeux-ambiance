/* =====================================================================
   MENTEUR AUX DÉS — les règles et les robots
   Chacun cache ses dés sous un gobelet. On annonce à tour de rôle une
   enchère sur TOUS les dés de la table : « au moins 4 dés qui montrent 5 ».
   Les 1 sont des jokers (ils comptent pour toutes les faces), sauf si on parie sur les 1.
   On surenchérit… ou on crie « Menteur ! ». Le perdant perd un dé.
   ===================================================================== */
(function () {
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const de = () => 1 + Math.floor(Math.random() * 6);
  const NOMS_ROBOTS = ['Pirate Barbe-Grise', 'Capitaine Tricheur', 'Miss Bluff', 'Le Fourbe', 'Dame Chance', 'Vieux Loup'];
  function creer(opt, joueurs) {
    const R = Object.assign({ des: 5, jokers: true, pile: true, palifico: true }, opt);
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot, nb: R.des })), manche: 0, evts: [], journal: [], tour: Math.floor(Math.random() * joueurs.length) };
    nouvelleManche(G); return G;
  }
  const vivants = G => G.joueurs.map((j, k) => k).filter(k => G.joueurs[k].nb > 0);
  function nouvelleManche(G) {
    G.manche++; G.des = G.joueurs.map(j => Array.from({ length: j.nb }, de).sort((a, b) => a - b));
    G.enchere = null; G.historique = []; G.phase = 'enchere'; G.revele = null;
    while (G.joueurs[G.tour].nb === 0) G.tour = (G.tour + 1) % G.joueurs.length;
    // palifico : quand un joueur n'a plus qu'un dé, pour cette manche les 1 ne sont plus des jokers
    G.palifico = G.regles.palifico && G.joueurs[G.tour].nb === 1 && G.joueurs.filter(j => j.nb > 0).length > 2 && !G.joueurs[G.tour].palificoFait;
    if (G.palifico) G.joueurs[G.tour].palificoFait = true;
    G.evts.push({ k: 'manche', qui: G.tour, palifico: G.palifico });
  }
  const totalDes = G => G.joueurs.reduce((s, j) => s + j.nb, 0);
  const jokers = G => G.regles.jokers && !G.palifico;
  // compter les dés de la table qui montrent une face (avec les jokers)
  function compter(G, face) { return [].concat(...G.des).filter(v => v === face || (jokers(G) && face !== 1 && v === 1)).length; }
  // une enchère est-elle plus haute que la précédente ?
  function plusHaute(G, q, f) {
    const E = G.enchere; if (!E) return q >= 1 && (f !== 1 || !jokers(G) || true);
    if (G.palifico) return f === E.f && q > E.q; // en palifico, on garde la même face
    if (!jokers(G)) return q > E.q || (q === E.q && f > E.f);
    if (E.f !== 1 && f === 1) return q >= Math.ceil(E.q / 2);          // passer aux jokers : la moitié suffit
    if (E.f === 1 && f !== 1) return q >= E.q * 2 + 1;                 // quitter les jokers : le double plus un
    return q > E.q || (q === E.q && f > E.f);
  }
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'suivante') { if (G.phase !== 'revelation') return; nouvelleManche(G); return; }
    if (G.phase !== 'enchere') return 'Attends la prochaine manche';
    if (k !== G.tour) return 'Ce n’est pas ton tour';
    if (a === 'encherir') {
      const q = Math.round(+d.q), f = Math.round(+d.f);
      if (!(f >= 1 && f <= 6) || !(q >= 1 && q <= totalDes(G))) return 'Enchère impossible';
      if (!G.enchere && f === 1 && jokers(G)) return 'On ne commence pas par les jokers (les 1)';
      if (!plusHaute(G, q, f)) return G.palifico ? 'Palifico : garde la même face et augmente le nombre' : 'Il faut annoncer plus haut';
      G.enchere = { q, f, k }; G.historique.push({ k, q, f }); G.evts.push({ k: 'enchere', qui: k, q, f });
      do { G.tour = (G.tour + 1) % G.joueurs.length; } while (G.joueurs[G.tour].nb === 0);
      return;
    }
    if (a === 'menteur' || a === 'pile') {
      if (!G.enchere) return 'Il faut d’abord une enchère';
      if (a === 'pile' && !G.regles.pile) return 'Le « pile » n’est pas activé';
      const E = G.enchere, n = compter(G, E.f);
      let perdant, gagnant = -1, texte;
      if (a === 'menteur') { perdant = n >= E.q ? k : E.k; texte = n >= E.q ? `Il y avait bien ${n} ! ${G.joueurs[k].nom} perd un dé.` : `Il n’y en avait que ${n} ! ${G.joueurs[E.k].nom} perd un dé.`; }
      else if (n === E.q) { gagnant = k; perdant = -1; texte = `Pile ${n} ! ${G.joueurs[k].nom} récupère un dé.`; }
      else { perdant = k; texte = `Raté, il y en avait ${n}. ${G.joueurs[k].nom} perd un dé.`; }
      if (perdant >= 0) G.joueurs[perdant].nb--;
      if (gagnant >= 0 && G.joueurs[gagnant].nb < G.regles.des) G.joueurs[gagnant].nb++;
      G.revele = { des: G.des.map(x => x.slice()), q: E.q, f: E.f, n, appel: a, qui: k, encherisseur: E.k, perdant, gagnant, texte, jokers: jokers(G) };
      G.journal.unshift(texte); G.journal = G.journal.slice(0, 30);
      G.evts.push({ k: 'revele', appel: a, perdant, gagnant, qui: k });
      // celui qui a perdu un dé (ou qui a fait pile) commence la manche suivante
      G.tour = perdant >= 0 ? perdant : k;
      if (G.joueurs[G.tour].nb === 0) do { G.tour = (G.tour + 1) % G.joueurs.length; } while (G.joueurs[G.tour].nb === 0);
      if (vivants(G).length <= 1) { G.phase = 'termine'; G.vainqueur = vivants(G)[0]; G.evts.push({ k: 'termine', qui: G.vainqueur }); return; }
      G.phase = 'revelation'; G.fin = Date.now() + 9000; return;
    }
    return 'Action inconnue';
  }
  function horloge(G) { if (G.phase === 'revelation' && Date.now() > G.fin) { nouvelleManche(G); return true; } return false; }

  /* ----- Les robots : ils comptent leurs dés et estiment le reste ----- */
  function attendu(G, k, f) {
    const mes = G.des[k].filter(v => v === f || (jokers(G) && f !== 1 && v === 1)).length;
    const inconnus = totalDes(G) - G.des[k].length, p = jokers(G) && f !== 1 ? 1 / 3 : 1 / 6;
    return { mes, esp: mes + inconnus * p, inconnus, p };
  }
  function robot(G) {
    if (G.phase !== 'enchere') return false;
    const k = G.tour, j = G.joueurs[k]; if (!j.bot) return false;
    const E = G.enchere;
    if (E) {
      const A = attendu(G, k, E.f), marge = E.q - A.esp;
      if (G.regles.pile && Math.abs(A.esp - E.q) < .25 && Math.random() < .08) return !action(G, j.id, 'pile');
      if (marge > 1.2 || (marge > .4 && Math.random() < .5)) return !action(G, j.id, 'menteur');
    }
    // chercher une enchère crédible au-dessus de l'actuelle
    const options = [];
    for (let f = 1; f <= 6; f++) for (let q = 1; q <= totalDes(G); q++) {
      if (!E && f === 1 && jokers(G)) continue;
      if (!plusHaute(G, q, f)) continue;
      const A = attendu(G, k, f); options.push({ q, f, s: A.esp - q + (A.mes ? .3 : 0) + Math.random() * .6 });
      if (options.length > 80) break;
    }
    options.sort((a, b) => b.s - a.s);
    const best = options[0];
    if (!best || (E && best.s < -1.5)) return !action(G, j.id, 'menteur');
    return !action(G, j.id, 'encherir', { q: best.q, f: best.f });
  }
  function robotAttend(G) { return G.phase === 'enchere' && G.joueurs[G.tour].bot ? 1500 : 0; }
  function public_(G) { const P = Object.assign({}, G); delete P.des; P.total = totalDes(G); return P; }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); return k < 0 ? null : { k, des: G.des[k].slice() }; }
  const api = { creer, action, horloge, robot, robotAttend, public: public_, prive, plusHaute, compter, NOMS_ROBOTS, jokers };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
