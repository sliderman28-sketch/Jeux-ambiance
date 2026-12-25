/* =====================================================================
   PAREIL PAREIL — les règles
   À tour de rôle, une équipe tire une phrase à compléter. Chaque membre
   de l'équipe écrit sa réponse en secret sur son téléphone, puis on
   dévoile tout en même temps. Si c'est pareil, l'équipe gagne la carte
   et choisit : continuer (risqué) ou mettre ses cartes à l'abri.
   Une seule différence, et les cartes du tour sont perdues !
   À moins de 4 joueurs, tout le monde joue ensemble (mode coopératif).
   ===================================================================== */
(function () {
  const P = () => (typeof window !== 'undefined' ? window.PHRASES : require('./phrases.js'));
  function melanger(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  // on compare les réponses sans tenir compte des majuscules, accents, articles et pluriels
  function normaliser(t) {
    let s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/['’`-]/g, ' ').replace(/[^a-z0-9 ]/g, ' ').trim();
    s = s.split(/\s+/).filter(m => !['le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd'].includes(m)).map(m => m.length > 3 ? m.replace(/(s|x)$/, '') : m).join(' ');
    return s;
  }
  function creer(opt, joueurs) {
    const n = joueurs.length, R = Object.assign({ but: 15, temps: 30, tours: 8 }, opt);
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom })), pioche: melanger(P().map((_, i) => i)), equipes: [], tour: 0, nbTours: 0,
      phase: 'pret', carte: -1, reponses: {}, gain: 0, fin: 0, resultat: null, journal: [], evts: [], n: 0 };
    // les équipes : par 2 (une équipe de 3 si le nombre est impair), ou tous ensemble à moins de 4
    if (n < 4) { G.coop = true; G.equipes = [joueurs.map((_, k) => k)]; }
    else { const ks = joueurs.map((_, k) => k); while (ks.length) G.equipes.push(ks.length === 3 ? ks.splice(0, 3) : ks.splice(0, 2)); }
    G.scores = G.equipes.map(() => 0); G.meilleureSerie = 0;
    return G;
  }
  const equipeDe = (G, k) => G.equipes.findIndex(e => e.includes(k));
  function tirer(G) { if (!G.pioche.length) G.pioche = melanger(P().map((_, i) => i)); G.carte = G.pioche.pop(); G.reponses = {}; G.resultat = null; G.n++; G.phase = 'repondre'; G.fin = +G.regles.temps ? Date.now() + +G.regles.temps * 1000 : 0; G.evts.push({ k: 'carte' }); }
  function reveler(G) {
    const eq = G.equipes[G.tour], rs = eq.map(k => G.reponses[k]);
    const toutes = rs.every(r => r && r.trim()), memes = toutes && new Set(rs.map(normaliser)).size === 1;
    G.phase = 'revele'; G.resultat = memes ? 'pareil' : toutes ? 'doute' : 'rate';
    G.evts.push({ k: 'revele', r: G.resultat });
    if (memes) gagner(G); else if (!toutes) perdre(G);
  }
  function gagner(G) { G.gain++; G.resultat = 'pareil'; G.meilleureSerie = Math.max(G.meilleureSerie, G.gain); G.evts.push({ k: 'pareil', gain: G.gain }); }
  function perdre(G) { G.resultat = 'rate'; G.evts.push({ k: 'rate', perdu: G.gain }); G.journal.unshift(`${nomEquipe(G, G.tour)} perd ${G.gain} carte${G.gain > 1 ? 's' : ''}.`); G.gain = 0; }
  const nomEquipe = (G, e) => G.equipes[e].map(k => G.joueurs[k].nom).join(' & ');
  function suivant(G) {
    G.nbTours++;
    if (G.coop ? G.nbTours >= +G.regles.tours : G.scores.some(s => s >= +G.regles.but)) { G.phase = 'termine'; G.evts.push({ k: 'fin' }); return; }
    G.tour = (G.tour + 1) % G.equipes.length; G.phase = 'pret'; G.gain = 0; G.resultat = null; G.carte = -1; G.reponses = {};
    G.evts.push({ k: 'tour', e: G.tour });
  }
  function action(G, id, a, d) {
    d = d || {};
    const k = G.joueurs.findIndex(j => j.id === id), hote = id === 'hote';
    if (k < 0 && id !== 'hote') return 'Tu ne joues pas';
    const actif = k >= 0 && G.equipes[G.tour].includes(k);
    if (a === 'tirer') { if (G.phase !== 'pret' || !(actif || hote)) return 'Pas maintenant'; tirer(G); return; }
    if (a === 'repondre') {
      if (G.phase !== 'repondre' || !actif) return 'Pas maintenant';
      const t = String(d.t || '').trim().slice(0, 40); if (!t) return 'Écris une réponse';
      G.reponses[k] = t; G.evts.push({ k: 'repondu', qui: k });
      if (G.equipes[G.tour].every(q => G.reponses[q])) reveler(G);
      return;
    }
    // les réponses sont presque pareilles (synonymes, fautes) : l'équipe ou l'hôte tranche
    if (a === 'trancher') {
      if (G.phase !== 'revele' || G.resultat !== 'doute' || !(actif || hote)) return 'Pas maintenant';
      if (d.pareil) gagner(G); else perdre(G); return;
    }
    if (a === 'continuer') { if (G.phase !== 'revele' || G.resultat !== 'pareil' || !(actif || hote)) return 'Pas maintenant'; tirer(G); return; }
    if (a === 'abri') {
      if (G.phase !== 'revele' || G.resultat !== 'pareil' || !(actif || hote)) return 'Pas maintenant';
      G.scores[G.tour] += G.gain; G.journal.unshift(`${nomEquipe(G, G.tour)} met ${G.gain} carte${G.gain > 1 ? 's' : ''} à l’abri.`); G.evts.push({ k: 'abri', gain: G.gain });
      suivant(G); return;
    }
    if (a === 'suivant') { if (G.phase !== 'revele' || G.resultat !== 'rate' || !(actif || hote)) return 'Pas maintenant'; suivant(G); return; }
    return 'Action inconnue';
  }
  // le temps est écoulé : ceux qui n'ont pas répondu font rater la carte
  function horloge(G) { if (G.phase !== 'repondre' || !G.fin || Date.now() < G.fin) return false; reveler(G); return true; }
  function public_(G) {
    const Pb = Object.assign({}, G); delete Pb.pioche;
    Pb.phrase = G.carte >= 0 ? P()[G.carte] : '';
    if (G.phase === 'repondre') Pb.reponses = Object.fromEntries(Object.keys(G.reponses).map(q => [q, true])); // on cache les réponses avant la révélation
    return Pb;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, maReponse: G.reponses[k] || '' }; }
  const api = { creer, action, horloge, public: public_, prive, normaliser, equipeDe };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
