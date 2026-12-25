/* =====================================================================
   SUR LA MÊME ONDE — les règles
   Le « médium » voit une échelle (par ex. Froid ↔ Chaud) et une cible secrète
   (un nombre de 0 à 100). Il donne un indice ; chacun place son aiguille.
   Plus on est près de la cible, plus on gagne de points.
   ===================================================================== */
(function () {
  const ECHELLES = [
    ['Froid', 'Chaud'], ['Nul', 'Génial'], ['Facile', 'Difficile'], ['Mauvais pour la santé', 'Bon pour la santé'], ['Petit', 'Énorme'], ['Moche', 'Magnifique'],
    ['Triste', 'Joyeux'], ['Inutile', 'Indispensable'], ['Ringard', 'Branché'], ['Calme', 'Bruyant'], ['Bon marché', 'Hors de prix'], ['Ennuyeux', 'Passionnant'],
    ['Lent', 'Rapide'], ['Doux', 'Piquant'], ['Faible', 'Puissant'], ['Sucré', 'Salé'], ['Pour les enfants', 'Pour les adultes'], ['Rare', 'Courant'],
    ['Propre', 'Sale'], ['Héros', 'Méchant'], ['Sous-estimé', 'Surestimé'], ['Mou', 'Dur'], ['Léger', 'Lourd'], ['Ancien', 'Moderne'],
    ['Naturel', 'Artificiel'], ['Sûr', 'Dangereux'], ['Silencieux', 'Assourdissant'], ['Simple', 'Compliqué'], ['Banal', 'Bizarre'], ['Détendu', 'Stressant'],
    ['Romantique', 'Pas du tout romantique'], ['Sport facile', 'Sport difficile'], ['Mauvais film', 'Chef-d’œuvre'], ['Repas léger', 'Repas copieux'], ['Pas drôle', 'Hilarant'], ['Fragile', 'Indestructible'],
    ['Mauvaise odeur', 'Bonne odeur'], ['Mauvais cadeau', 'Super cadeau'], ['Petit animal', 'Gros animal'], ['Animal mignon', 'Animal effrayant'], ['Métier facile', 'Métier difficile'], ['Mauvaise idée', 'Excellente idée'],
    ['Peu connu', 'Très célèbre'], ['Ordinaire', 'Extraordinaire'], ['Paresseux', 'Travailleur'], ['Mauvais conducteur', 'Bon conducteur'], ['Désordonné', 'Maniaque'], ['Timide', 'Extraverti'],
    ['Vieux jeu', 'À la mode'], ['Été', 'Hiver'], ['Matin', 'Soir'], ['Ville', 'Campagne'], ['Mer', 'Montagne'], ['Chien', 'Chat'],
    ['Aliment mou', 'Aliment croquant'], ['Boisson', 'Nourriture'], ['Plat raté', 'Plat parfait'], ['Fruit', 'Légume'], ['Petit déjeuner', 'Dîner'], ['Fait maison', 'Industriel'],
    ['Mauvaise série', 'Série culte'], ['Chanson triste', 'Chanson joyeuse'], ['Jeu de hasard', 'Jeu de réflexion'], ['Mauvais super-pouvoir', 'Super-pouvoir génial'], ['Rêve', 'Cauchemar'], ['Réel', 'Imaginaire'],
    ['Souvenir mauvais', 'Souvenir merveilleux'], ['Vacances ratées', 'Vacances de rêve'], ['Activité solitaire', 'Activité en groupe'], ['Intérieur', 'Extérieur'], ['Mouillé', 'Sec'], ['Rond', 'Pointu'],
    ['Nuit', 'Jour'], ['Lisse', 'Rugueux'], ['Clair', 'Sombre'], ['Vide', 'Plein'], ['Court', 'Long'], ['Bas', 'Haut'],
    ['Tranquille', 'Aventurier'], ['Prévisible', 'Surprenant'], ['Gentil', 'Méchant'], ['Généreux', 'Radin'], ['Honnête', 'Menteur'], ['Prudent', 'Casse-cou'],
    ['Mauvais prénom', 'Super prénom'], ['Mot facile à dire', 'Mot imprononçable'], ['Objet utile', 'Gadget inutile'], ['Invention ratée', 'Invention géniale'], ['Lieu calme', 'Lieu animé'], ['Pas cher à entretenir', 'Ruineux'],
    ['Peur bête', 'Peur justifiée'], ['Excuse bidon', 'Excuse crédible'], ['Petite bêtise', 'Énorme bêtise'], ['Mauvaise habitude', 'Bonne habitude'], ['Sous-coté', 'Hors de prix'], ['Débutant', 'Expert']
  ];
  const melanger = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const points = (cible, v) => { const d = Math.abs(cible - v); return d <= 4 ? 4 : d <= 11 ? 3 : d <= 18 ? 2 : 0; };
  function creer(opt, joueurs) {
    const R = Object.assign({ tours: 2, mode: 'chacun' }, opt);
    const G = { regles: R, joueurs: joueurs.map(p => ({ id: p.id, nom: p.nom, score: 0, gain: 0 })), pioche: melanger(ECHELLES.map((e, i) => i)), medium: -1, n: 0, tourN: 1, evts: [], equipe: 0 };
    nouvelleManche(G); return G;
  }
  function nouvelleManche(G) {
    G.n++; G.medium = (G.medium + 1) % G.joueurs.length;
    if (G.medium === 0 && G.n > 1) G.tourN++;
    if (G.tourN > G.regles.tours) { G.phase = 'termine'; G.evts.push({ k: 'termine' }); return; }
    G.echelle = ECHELLES[G.pioche.pop()]; if (!G.pioche.length) G.pioche = melanger(ECHELLES.map((e, i) => i));
    G.cible = 4 + Math.floor(Math.random() * 93); G.indice = null; G.aiguilles = {}; G.valide = {}; G.phase = 'indice'; G.changements = 1;
    G.joueurs.forEach(j => { j.gain = 0; });
    G.evts.push({ k: 'manche', qui: G.medium, n: G.n });
  }
  const devineurs = G => G.joueurs.map((j, k) => k).filter(k => k !== G.medium);
  function action(G, id, a, d) {
    const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return 'Tu ne joues pas';
    d = d || {};
    if (a === 'changer') { if (G.phase !== 'indice' || k !== G.medium || G.changements <= 0) return 'Plus de changement possible'; G.changements--; G.echelle = ECHELLES[G.pioche.pop()]; G.cible = 4 + Math.floor(Math.random() * 93); return; }
    if (a === 'indice') {
      if (G.phase !== 'indice' || k !== G.medium) return 'Ce n’est pas à toi';
      const t = String(d.t || '').trim().slice(0, 60); if (!t) return 'Écris un indice';
      G.indice = t; G.phase = 'devine'; G.evts.push({ k: 'indice' }); return;
    }
    if (a === 'aiguille') {
      if (G.phase !== 'devine' || k === G.medium) return 'Pas maintenant';
      const v = Math.max(0, Math.min(100, Math.round(+d.v))); if (isNaN(v)) return;
      G.aiguilles[k] = v; if (d.ok) { G.valide[k] = true; G.evts.push({ k: 'valide', qui: k }); }
      if (devineurs(G).every(q => G.valide[q])) reveler(G);
      return;
    }
    if (a === 'suivante') { if (G.phase !== 'resultat') return; nouvelleManche(G); return; }
    return 'Action inconnue';
  }
  function reveler(G) {
    const ds = devineurs(G);
    if (G.regles.mode === 'equipe') {
      // en équipe : on prend la moyenne des aiguilles, et toute l'équipe marque les mêmes points
      const moy = Math.round(ds.reduce((s, q) => s + (G.aiguilles[q] ?? 50), 0) / ds.length);
      G.moyenne = moy; const p = points(G.cible, moy);
      G.joueurs.forEach(j => { j.gain = p; j.score += p; }); G.equipe += p;
    } else {
      ds.forEach(q => { const p = points(G.cible, G.aiguilles[q] ?? 50); G.joueurs[q].gain = p; G.joueurs[q].score += p; });
      // le médium gagne la moyenne des points de ses devineurs (arrondie au-dessus)
      const m = G.joueurs[G.medium]; m.gain = Math.ceil(ds.reduce((s, q) => s + G.joueurs[q].gain, 0) / ds.length); m.score += m.gain;
    }
    G.phase = 'resultat'; G.fin = Date.now() + 15000; G.evts.push({ k: 'resultat' });
  }
  function horloge(G) { if (G.phase === 'resultat' && Date.now() > G.fin) { nouvelleManche(G); return true; } return false; }
  function public_(G) {
    const P = Object.assign({}, G); delete P.pioche;
    if (G.phase !== 'resultat' && G.phase !== 'termine') { delete P.cible; P.aiguilles = {}; }
    return P;
  }
  function prive(G, id) { const k = G.joueurs.findIndex(j => j.id === id); if (k < 0) return null; return { k, cible: k === G.medium ? G.cible : null, aiguille: G.aiguilles[k] }; }
  const api = { ECHELLES, points, creer, action, horloge, public: public_, prive };
  if (typeof window !== 'undefined') window.MOTEUR = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
