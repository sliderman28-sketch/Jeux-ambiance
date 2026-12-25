/* =====================================================================
   DESSINE ET DEVINE — les règles (le dessin lui-même passe à part, en direct)
   Chacun son tour, un joueur choisit un mot parmi 3 et le dessine.
   Les autres tapent leurs propositions : plus on trouve vite, plus on gagne.
   ===================================================================== */
(function () {
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  // on compare sans les accents, majuscules, tirets ni espaces en trop
  const simple = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’'`\-]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  function distance(a, b) { // nombre de lettres à changer pour passer de a à b
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function creer(opt, joueurs) {
    const R = Object.assign({ duree: 80, tours: 2, niveau: 'normal' }, opt);
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, score: 0, trouve: false, gain: 0 })), n: 0, tourN: 1, dessinateur: -1, phase: 'choix', mot: null, choix: [], chat: [], evts: [], dejaVus: [], fin: 0 };
    suivant(G); return G;
  }
  function piocherMots(G) {
    const R = G.regles, src = R.niveau === 'facile' ? MOTS.facile : R.niveau === 'difficile' ? MOTS.difficile.concat(MOTS.normal) : MOTS.normal.concat(MOTS.facile.slice(0, 40));
    const dispo = melanger(src.filter(m => !G.dejaVus.includes(m)));
    return dispo.slice(0, 3);
  }
  function suivant(G) {
    G.n++;
    G.dessinateur = (G.dessinateur + 1) % G.joueurs.length;
    if (G.dessinateur === 0 && G.n > 1) G.tourN++;
    if (G.tourN > G.regles.tours) { G.phase = 'termine'; G.evts.push({ k: 'termine' }); return; }
    G.phase = 'choix'; G.mot = null; G.choix = piocherMots(G); G.fin = Date.now() + 15000; G.indices = [];
    G.joueurs.forEach(j => { j.trouve = false; j.gain = 0; });
    G.chat = []; G.evts.push({ k: 'choix', qui: G.dessinateur, n: G.n });
  }
  function commencer(G, mot) {
    G.mot = mot; G.dejaVus.push(mot); G.phase = 'dessin'; G.debut = Date.now(); G.fin = Date.now() + G.regles.duree * 1000; G.indices = [];
    G.evts.push({ k: 'dessin', qui: G.dessinateur, n: G.n });
  }
  function finTour(G, raison) {
    G.phase = 'resultat'; G.fin = Date.now() + 6000; G.raison = raison;
    const d = G.joueurs[G.dessinateur], nb = G.joueurs.filter(j => j.trouve).length;
    d.gain = nb ? Math.round(30 + 70 * nb / (G.joueurs.length - 1)) : 0; d.score += d.gain;
    G.evts.push({ k: 'resultat', mot: G.mot, n: G.n });
  }
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'choisir') {
      if (G.phase !== 'choix' || k !== G.dessinateur) return 'Ce n’est pas à toi de choisir';
      const m = G.choix[+d.i]; if (!m) return 'Mot inconnu'; commencer(G, m); return;
    }
    if (a === 'deviner') {
      if (G.phase !== 'dessin') return 'Attends le prochain dessin';
      const t = String(d.t || '').trim().slice(0, 60); if (!t) return;
      if (k === G.dessinateur) return 'Tu dessines : pas de réponse !';
      const j = G.joueurs[k];
      if (j.trouve) { G.chat.push({ k, t, entre: true }); G.chat = G.chat.slice(-40); return; } // les gagnants discutent entre eux
      const ok = simple(t) === simple(G.mot);
      if (ok) {
        const ordre = G.joueurs.filter(x => x.trouve).length;
        const reste = Math.max(0, (G.fin - Date.now()) / (G.regles.duree * 1000));
        j.trouve = true; j.gain = Math.round(50 + 100 * reste) + Math.max(0, 30 - ordre * 10); j.score += j.gain;
        G.chat.push({ k, trouve: true }); G.evts.push({ k: 'trouve', qui: k });
        if (G.joueurs.every((x, i) => i === G.dessinateur || x.trouve)) finTour(G, 'tous');
      } else {
        const proche = simple(G.mot).length > 3 && distance(simple(t), simple(G.mot)) <= 1;
        G.chat.push({ k, t, proche }); if (proche) G.evts.push({ k: 'proche', qui: k });
      }
      G.chat = G.chat.slice(-40); return;
    }
    if (a === 'passer') { // le dessinateur abandonne ce mot
      if (G.phase !== 'dessin' || k !== G.dessinateur) return 'Pas maintenant';
      finTour(G, 'abandon'); return;
    }
    return 'Action inconnue';
  }
  // appelée chaque seconde par l'hôte : la minuterie, les lettres données en indice
  function horloge(G) {
    if (G.phase === 'termine') return false;
    const t = Date.now();
    if (G.phase === 'choix' && t > G.fin) { commencer(G, G.choix[0]); return true; }
    if (G.phase === 'dessin') {
      if (t > G.fin) { finTour(G, 'temps'); return true; }
      // à la moitié puis aux trois quarts du temps, une lettre est dévoilée
      const ecoule = (t - G.debut) / (G.regles.duree * 1000), voulu = ecoule > .75 ? 2 : ecoule > .5 ? 1 : 0;
      if (G.indices.length < voulu && G.mot.replace(/[^a-zàâäéèêëïîôöùûüçœ]/gi, '').length > 3) {
        const libres = [...G.mot].map((c, i) => i).filter(i => /[a-zàâäéèêëïîôöùûüçœ]/i.test(G.mot[i]) && !G.indices.includes(i));
        G.indices.push(libres[Math.floor(Math.random() * libres.length)]); return true;
      }
    }
    if (G.phase === 'resultat' && t > G.fin) { suivant(G); return true; }
    return false;
  }
  // le mot caché : des tirets, avec les espaces et les lettres données en indice
  const masque = G => G.mot ? [...G.mot].map((c, i) => /[a-zàâäéèêëïîôöùûüçœ]/i.test(c) ? (G.indices.includes(i) ? c : '_') : c).join('') : '';
  function public_(G) {
    const P = Object.assign({}, G); delete P.choix; delete P.dejaVus;
    if (G.phase !== 'resultat' && G.phase !== 'termine') { delete P.mot; P.masque = masque(G); }
    P.reste = Math.max(0, Math.round((G.fin - Date.now()) / 1000));
    return P;
  }
  function prive(G, id) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null;
    const P = { k };
    if (k === G.dessinateur) { P.choix = G.phase === 'choix' ? G.choix : null; P.mot = G.mot; }
    else if (G.joueurs[k].trouve) P.mot = G.mot;
    return P;
  }
  const api = { creer, action, horloge, public: public_, prive, simple };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
