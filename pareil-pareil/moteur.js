/* =====================================================================
   PAREIL PAREIL — les règles (identiques à la version « un seul téléphone »)
   - Les joueurs forment des équipes de deux (une équipe de 3 si impair).
   - L'équipe qui joue tire une carte (« Un fruit »…). Chacun réfléchit en
     silence, puis « 1, 2, 3… MOUTON ! » : tous répondent en même temps.
   - Même mot = 1 point en jeu. Ensuite : encaisser, ou tenter une autre carte.
   - Réponses différentes : l'équipe perd les points en jeu de ce tour.
   - Carte Flash (1 chance sur 6) : 4 thèmes du tac au tac, les 4 réussis = 2 points.
   - La première équipe qui atteint l'objectif gagne.
   Deux façons de répondre : à voix haute (tout le monde dans la même pièce)
   ou par écrit sur son téléphone (pour jouer à distance).
   ===================================================================== */
(function () {
  const C = () => (typeof window !== 'undefined' ? { PAQUETS: window.PAQUETS, FLASH: window.FLASH } : require('./cartes.js'));
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  // pour comparer deux réponses écrites : sans majuscules, accents, articles ni pluriels
  function normaliser(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/['’`-]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').trim()
      .split(/\s+/).filter(m => !['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd'].includes(m)).map(m => m.length > 3 ? m.replace(/(s|x)$/, '') : m).join(' ');
  }
  const PAS_NORMAL = 850, PAS_RAPIDE = 480; // durée de chaque chiffre du compte à 3 (en millisecondes)
  const dureeCompte = pas => 3 * pas + 1000;

  function nouvellePioche(G) {
    const { PAQUETS } = C(), R = G.regles, tas = [];
    Object.entries(PAQUETS).forEach(([cle, p]) => { if (R.paquets[cle] !== false) p.cartes.forEach(c => tas.push({ cat: p.nom, texte: c })); });
    if (R.paquets.perso !== false) (R.perso || []).forEach(c => tas.push({ cat: 'Mes cartes', texte: c }));
    if (!tas.length) PAQUETS.famille.cartes.forEach(c => tas.push({ cat: 'Tout public', texte: c }));
    return melanger(tas);
  }
  function creer(opt, joueurs) {
    const R = Object.assign({ objectif: 7, mode: 'voix', flash: true, paquets: {}, perso: [] }, opt);
    const NOMS = ['Les Moutons Noirs', 'Les Agneaux', 'Les Bêêêlliqueux', 'Les Tondus', 'Les Brebis Égarées', 'Les Frisés'];
    const ks = joueurs.map((_, k) => k), equipes = [];
    if (ks.length < 4) equipes.push(ks.splice(0));
    while (ks.length) equipes.push(ks.length === 3 ? ks.splice(0, 3) : ks.splice(0, 2));
    const G = {
      regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom })),
      equipes: equipes.map((m, i) => ({ nom: NOMS[i % NOMS.length], membres: m, score: 0 })),
      tour: 0, enJeu: 0, perdus: 0, carte: null, phase: 'tirer', flashI: 0, reponses: {}, decompte: null, n: 0, evts: []
    };
    G.pioche = nouvellePioche(G);
    return G;
  }
  const membres = G => G.equipes[G.tour].membres;
  // une nouvelle carte (parfois une carte Flash)
  function tirer(G) {
    G.reponses = {}; G.n++;
    if (G.regles.flash && Math.random() < 1 / 6) { G.carte = { flash: true, themes: hasard(C().FLASH) }; G.flashI = 0; G.phase = 'flashIntro'; }
    else { if (!G.pioche.length) G.pioche = nouvellePioche(G); G.carte = G.pioche.pop(); G.phase = 'carte'; }
    G.evts.push({ k: 'carte', flash: !!G.carte.flash });
  }
  // le compte « 1, 2, 3… MOUTON ! », synchronisé sur tous les téléphones
  function lancerCompte(G, pas, delai = 0) { G.decompte = { debut: Date.now() + delai, pas }; G.phase = G.carte.flash ? 'flash' : 'decompte'; G.evts.push({ k: 'compte' }); }
  const tousOntRepondu = G => membres(G).every(k => G.reponses[k]);
  function reussi(G) {
    G.evts.push({ k: 'pareil' });
    if (G.carte.flash) {
      G.flashI++;
      if (G.flashI < 4) { G.reponses = {}; G.phase = 'flash'; if (G.regles.mode === 'voix') lancerCompte(G, PAS_RAPIDE, 1300); else G.decompte = null; return; }
      G.enJeu += 2; // carte Flash complète = 2 points
    } else G.enJeu += 1;
    const eq = G.equipes[G.tour];
    if (eq.score + G.enJeu >= +G.regles.objectif) { eq.score += G.enJeu; G.enJeu = 0; G.phase = 'termine'; G.vainqueur = G.tour; G.evts.push({ k: 'victoire' }); return; }
    G.phase = 'choix';
  }
  function rate(G) { G.perdus = G.enJeu; G.enJeu = 0; G.phase = 'rate'; G.evts.push({ k: 'rate' }); }
  function equipeSuivante(G) { G.tour = (G.tour + 1) % G.equipes.length; G.carte = null; G.phase = 'tirer'; G.reponses = {}; G.evts.push({ k: 'tour', e: G.tour }); }

  function action(G, id, a, d) {
    d = d || {};
    const k = G.joueurs.findIndex(j => j.id === id), hote = id === 'hote';
    if (k < 0 && !hote) return 'Tu ne joues pas';
    const actif = k >= 0 && membres(G).includes(k), peut = actif || hote, R = G.regles;
    if (G.phase === 'termine') return 'La partie est finie';
    if (G.decompte && ['decompte', 'flash'].includes(G.phase) && R.mode === 'voix' && a !== 'repondre') return 'Attends la fin du compte !';
    switch (a) {
      case 'tirer': if (G.phase !== 'tirer' || !peut) return 'Pas maintenant'; tirer(G); return;
      case 'encore': if (G.phase !== 'choix' || !peut) return 'Pas maintenant'; tirer(G); return;
      case 'changer': if (G.phase !== 'carte' || !peut) return 'Pas maintenant'; if (!G.pioche.length) G.pioche = nouvellePioche(G); G.carte = G.pioche.pop(); G.reponses = {}; G.n++; G.evts.push({ k: 'carte' }); return;
      case 'go': if (G.phase !== 'carte' || !peut || R.mode !== 'voix') return 'Pas maintenant'; lancerCompte(G, PAS_NORMAL); return;
      case 'flashGo': if (G.phase !== 'flashIntro' || !peut) return 'Pas maintenant'; G.phase = 'flash'; G.reponses = {}; if (R.mode === 'voix') lancerCompte(G, PAS_RAPIDE, 1100); return;
      case 'repondre': {
        // mode écrit : chacun envoie sa réponse en secret ; quand tout le monde a répondu, le compte démarre
        if (R.mode !== 'ecrit' || !actif || !['carte', 'flash'].includes(G.phase) || G.decompte) return 'Pas maintenant';
        const t = String(d.t || '').trim().slice(0, 40); if (!t) return 'Écris une réponse';
        G.reponses[k] = t; G.evts.push({ k: 'repondu', qui: k });
        if (tousOntRepondu(G)) lancerCompte(G, G.carte.flash ? PAS_RAPIDE : PAS_NORMAL);
        return;
      }
      case 'ok': if (G.phase !== 'verdict' || !peut) return 'Pas maintenant'; reussi(G); return;
      case 'ko': if (G.phase !== 'verdict' || !peut) return 'Pas maintenant'; rate(G); return;
      case 'encaisser': if (G.phase !== 'choix' || !peut) return 'Pas maintenant'; G.equipes[G.tour].score += G.enJeu; G.enJeu = 0; G.evts.push({ k: 'encaisse' }); equipeSuivante(G); return;
      case 'suivante': if (G.phase !== 'rate' || !peut) return 'Pas maintenant'; equipeSuivante(G); return;
    }
    return 'Action inconnue';
  }
  // l'hôte vérifie régulièrement si le compte à 3 est terminé
  function horloge(G) {
    if (!G.decompte || Date.now() < G.decompte.debut + dureeCompte(G.decompte.pas)) return false;
    G.decompte = null; G.phase = 'verdict';
    // en mode écrit, si les réponses sont identiques, c'est validé tout seul
    if (G.regles.mode === 'ecrit') {
      const rs = membres(G).map(k => normaliser(G.reponses[k]));
      G.memes = rs.every(r => r && r === rs[0]);
      if (G.memes) reussi(G);
    }
    G.evts.push({ k: 'revele' });
    return true;
  }
  function public_(G) {
    const P = Object.assign({}, G); delete P.pioche;
    // les réponses écrites restent secrètes jusqu'à la fin du compte
    if (G.decompte || ['carte', 'flash'].includes(G.phase)) P.reponses = Object.fromEntries(Object.keys(G.reponses).map(q => [q, true]));
    P.maintenant = Date.now();
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, maReponse: G.reponses[k] || '' }; }
  const api = { creer, action, horloge, public: public_, prive, normaliser, dureeCompte };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
