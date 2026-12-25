/* =====================================================================
   QUIZ GÉANT — les règles
   L'hôte pose les questions une par une, avec un chrono. Chacun répond
   sur son téléphone. Bonne réponse = 500 points + jusqu'à 500 de bonus de rapidité,
   + un bonus de série quand on enchaîne les bonnes réponses.
   ===================================================================== */
(function () {
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const NIVEAU_ROBOT = { facile: .45, moyen: .65, fort: .85 };
  function creer(opt, joueurs) {
    const R = Object.assign({ nb: 15, duree: 15, categories: 'toutes', robots: 'moyen' }, opt);
    const pool = QUESTIONS.filter(q => R.categories === 'toutes' || q[0] === R.categories);
    const choisies = melanger(pool.slice()).slice(0, Math.min(R.nb, pool.length)).map(q => { const ordre = melanger([0, 1, 2, 3]); return { cat: q[0], q: q[1], r: ordre.map(i => q[2][i]), bonne: ordre.indexOf(0) }; });
    const G = { regles: R, questions: choisies, n: -1, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, bot: !!p.bot, score: 0, serie: 0, gain: 0 })), reponses: {}, evts: [], phase: 'pret', fin: Date.now() + 3000 };
    return G;
  }
  function questionSuivante(G) {
    G.n++;
    if (G.n >= G.questions.length) { G.phase = 'termine'; G.evts.push({ k: 'termine' }); return; }
    G.phase = 'question'; G.reponses = {}; G.debut = Date.now(); G.fin = Date.now() + G.regles.duree * 1000;
    G.joueurs.forEach(j => { j.gain = 0; });
    // les robots décident déjà quand ils répondront, et s'ils auront bon
    G.robots = G.joueurs.map(j => j.bot ? { quand: Date.now() + (2 + Math.random() * (G.regles.duree - 4)) * 1000, bon: Math.random() < (NIVEAU_ROBOT[G.regles.robots] || .65) } : null);
    G.evts.push({ k: 'question', n: G.n });
  }
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    if (a === 'repondre') {
      if (G.phase !== 'question') return 'Trop tard !';
      if (G.reponses[k] !== undefined) return 'Tu as déjà répondu';
      const i = +d.i; if (!(i >= 0 && i < 4)) return;
      G.reponses[k] = { i, t: Date.now() - G.debut }; G.evts.push({ k: 'repondu', qui: k });
      if (G.joueurs.every((j, q) => G.reponses[q] !== undefined)) corriger(G);
      return;
    }
    if (a === 'suivante') { if (G.phase !== 'correction' && G.phase !== 'classement') return; G.fin = 0; return; }
    return 'Action inconnue';
  }
  function corriger(G) {
    const Q = G.questions[G.n], duree = G.regles.duree * 1000;
    G.joueurs.forEach((j, k) => {
      const r = G.reponses[k];
      if (r && r.i === Q.bonne) { j.serie++; j.gain = 500 + Math.round(500 * Math.max(0, 1 - r.t / duree)) + Math.min(4, j.serie - 1) * 100; j.score += j.gain; }
      else { j.serie = 0; j.gain = 0; }
    });
    G.phase = 'correction'; G.fin = Date.now() + 5000; G.evts.push({ k: 'correction', bonne: Q.bonne });
  }
  // chaque seconde : les robots répondent, le chrono avance
  function horloge(G) {
    const t = Date.now(); let change = false;
    if (G.phase === 'pret' && t > G.fin) { questionSuivante(G); return true; }
    if (G.phase === 'question') {
      G.joueurs.forEach((j, k) => { const R = G.robots[k]; if (R && G.reponses[k] === undefined && t > R.quand) { const Q = G.questions[G.n]; const faux = [0, 1, 2, 3].filter(i => i !== Q.bonne); G.reponses[k] = { i: R.bon ? Q.bonne : faux[Math.floor(Math.random() * 3)], t: t - G.debut }; G.evts.push({ k: 'repondu', qui: k }); change = true; } });
      if (G.joueurs.every((j, q) => G.reponses[q] !== undefined) || t > G.fin) { corriger(G); return true; }
    }
    if (G.phase === 'correction' && t > G.fin) {
      // un classement toutes les 5 questions (et pas à la toute fin)
      if ((G.n + 1) % 5 === 0 && G.n + 1 < G.questions.length) { G.phase = 'classement'; G.fin = t + 5000; G.evts.push({ k: 'classement' }); return true; }
      questionSuivante(G); return true;
    }
    if (G.phase === 'classement' && t > G.fin) { questionSuivante(G); return true; }
    return change;
  }
  function public_(G) {
    const P = Object.assign({}, G); delete P.questions; delete P.robots;
    P.nbQ = G.questions.length;
    if (G.n >= 0 && G.n < G.questions.length) { const Q = G.questions[G.n]; P.question = { cat: Q.cat, q: Q.q, r: Q.r, bonne: G.phase === 'question' ? -1 : Q.bonne }; }
    // pendant la question, on sait qui a répondu, mais pas quoi
    P.reponses = {}; Object.keys(G.reponses).forEach(k => { P.reponses[k] = G.phase === 'question' ? { ok: 1 } : G.reponses[k]; });
    P.reste = Math.max(0, (G.fin - Date.now()) / 1000);
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); return k < 0 ? null : { k, maReponse: G.reponses[k] ? G.reponses[k].i : null }; }
  const api = { creer, action, horloge, public: public_, prive };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
