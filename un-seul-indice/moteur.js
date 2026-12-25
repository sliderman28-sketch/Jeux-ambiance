/* =====================================================================
   UN SEUL INDICE — les règles (jeu coopératif)
   13 cartes de 5 mots. À chaque carte, un joueur devine (il ne voit pas le mot),
   les autres écrivent chacun UN indice en secret. Les indices identiques
   s'annulent ! Le devineur a une seule réponse.
   ===================================================================== */
(function () {
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const simple = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’'`\-]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  // la « racine » d'un mot : sans le pluriel ni le féminin courant (chats = chat, chanteuse ≈ chanteur…)
  const racine = t => { let s = simple(t).replace(/ /g, ''); if (s.length > 4) s = s.replace(/(eaux|aux)$/, 'al').replace(/(s|x)$/, ''); if (s.length > 5) s = s.replace(/(euse|rice)$/, 'eur').replace(/(ienne)$/, 'ien').replace(/e$/, ''); return s; };
  function creer(opt, joueurs) {
    const R = Object.assign({ cartes: 13, niveau: 'normal' }, opt);
    const src = R.niveau === 'facile' ? MOTS.facile : R.niveau === 'difficile' ? MOTS.difficile.concat(MOTS.normal) : MOTS.normal.concat(MOTS.facile);
    const mots = melanger([...new Set(src)]);
    const paquet = Array.from({ length: R.cartes }, (_, i) => mots.slice(i * 5, i * 5 + 5));
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom })), paquet, carte: 0, devineur: -1, reussies: [], phase: 'nombre', evts: [], mot: null, indices: {}, n: 0 };
    nouvelleCarte(G); return G;
  }
  function nouvelleCarte(G) {
    if (G.carte >= G.paquet.length) { G.phase = 'termine'; G.evts.push({ k: 'termine' }); return; }
    G.n++; G.devineur = (G.devineur + 1) % G.joueurs.length; G.phase = 'nombre'; G.mot = null; G.indices = {}; G.barres = {}; G.reponse = null; G.resultat = null;
    G.evts.push({ k: 'carte', qui: G.devineur, n: G.n });
  }
  const donneurs = G => G.joueurs.map((j, k) => k).filter(k => k !== G.devineur);
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'nombre') {
      if (G.phase !== 'nombre' || k !== G.devineur) return 'Ce n’est pas à toi';
      const i = +d.i; if (!(i >= 0 && i < 5)) return 'Choisis un nombre de 1 à 5';
      G.mot = G.paquet[G.carte][i]; G.choisi = i + 1; G.phase = 'indices'; G.evts.push({ k: 'indices' }); return;
    }
    if (a === 'indice') {
      if (G.phase !== 'indices' || k === G.devineur) return 'Pas maintenant';
      const t = String(d.t || '').trim().slice(0, 30); if (!t) return 'Écris un indice';
      if (/\s/.test(t.trim()) && t.trim().split(/\s+/).length > 1) return 'Un seul mot !';
      G.indices[k] = t; G.evts.push({ k: 'indiceDonne', qui: k });
      if (donneurs(G).every(x => G.indices[x] !== undefined)) verifier(G);
      return;
    }
    if (a === 'barrer') { // pendant la vérification, on peut barrer un indice trop proche (ou le remettre)
      if (G.phase !== 'tri' || k === G.devineur) return 'Pas maintenant';
      const q = +d.q; if (G.indices[q] === undefined) return;
      G.barres[q] = G.barres[q] ? 0 : 2; return;
    }
    if (a === 'montrer') {
      if (G.phase !== 'tri' || k === G.devineur) return 'Pas maintenant';
      G.phase = 'reponse'; G.evts.push({ k: 'reponse', qui: G.devineur }); return;
    }
    if (a === 'repondre' || a === 'passer') {
      if (G.phase !== 'reponse' || k !== G.devineur) return 'Ce n’est pas à toi';
      const r = a === 'passer' ? null : String(d.t || '').trim().slice(0, 40);
      const juste = r && (simple(r) === simple(G.mot) || racine(r) === racine(G.mot));
      G.reponse = r; G.resultat = juste ? 'juste' : r ? 'faux' : 'passe';
      G.reussies.push(juste ? 1 : 0);
      // une mauvaise réponse fait perdre en plus la carte suivante
      if (G.resultat === 'faux' && G.carte + 1 < G.paquet.length) { G.carte++; G.reussies.push(0); }
      G.carte++; G.phase = 'resultat'; G.fin = Date.now() + 8000;
      G.evts.push({ k: 'resultat', r: G.resultat }); return;
    }
    if (a === 'suivante') { if (G.phase !== 'resultat') return; nouvelleCarte(G); return; }
    return 'Action inconnue';
  }
  // les indices identiques (ou presque) s'annulent, et un indice qui contient le mot est interdit
  function verifier(G) {
    const ks = donneurs(G), rac = {};
    ks.forEach(q => { const r = racine(G.indices[q]); (rac[r] = rac[r] || []).push(q); });
    ks.forEach(q => {
      const t = G.indices[q], r = racine(t), m = racine(G.mot);
      if (rac[r].length > 1) G.barres[q] = 1;            // en double
      else if (r === m || (m.length > 3 && r.includes(m)) || (r.length > 3 && m.includes(r))) G.barres[q] = 3; // trop proche du mot
    });
    G.phase = 'tri'; G.evts.push({ k: 'tri' });
  }
  function horloge(G) { if (G.phase === 'resultat' && Date.now() > G.fin) { nouvelleCarte(G); return true; } return false; }
  function public_(G) {
    const P = Object.assign({}, G); delete P.paquet;
    P.nbCartes = G.paquet.length;
    if (!['resultat', 'termine'].includes(G.phase)) delete P.mot;
    // les indices : visibles par tous seulement quand le devineur répond (sans les barrés) et au résultat
    P.indicesDonnes = Object.keys(G.indices).map(Number);
    if (G.phase === 'reponse') { P.indices = {}; Object.keys(G.indices).forEach(q => { if (!G.barres[q]) P.indices[q] = G.indices[q]; }); P.nbBarres = Object.keys(G.barres).filter(q => G.barres[q]).length; }
    else if (!['resultat', 'termine'].includes(G.phase)) { P.indices = {}; P.barres = {}; }
    return P;
  }
  function prive(G, id) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0 || k === G.devineur) return k < 0 ? null : { k };
    return { k, mot: G.mot, indices: G.phase === 'tri' ? G.indices : { [k]: G.indices[k] }, barres: G.phase === 'tri' ? G.barres : {} };
  }
  const api = { creer, action, horloge, public: public_, prive, racine, simple };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
