/* =====================================================================
   LA GRANDE ROUTE — les décors des cartes (les règles ne changent pas)
   Pour chaque carte : son nom (n) et son dessin (e, un emoji).
   ===================================================================== */
(function () {
  const base = {
    d25: { n: '25 km', e: '🐌' }, d50: { n: '50 km', e: '🚲' }, d75: { n: '75 km', e: '🦋' }, d100: { n: '100 km', e: '🐇' }, d200: { n: '200 km', e: '🐆' },
    rouge: { n: 'Feu rouge', e: '🔴' }, limite: { n: 'Limite de vitesse', e: '🐢' }, panne: { n: 'Panne d’essence', e: '⛽' }, crevaison: { n: 'Crevaison', e: '📌' }, accident: { n: 'Accident', e: '💥' },
    vert: { n: 'Feu vert', e: '🟢' }, finLimite: { n: 'Fin de limite', e: '🏁' }, essence: { n: 'Essence', e: '⛽' }, roue: { n: 'Roue de secours', e: '🛞' }, reparation: { n: 'Réparations', e: '🔧' },
    prioritaire: { n: 'Véhicule prioritaire', e: '🚑' }, citerne: { n: 'Citerne', e: '🛢️' }, increvable: { n: 'Increvable', e: '🛡️' }, as: { n: 'As du volant', e: '🏆' }
  };
  window.THEMES = {
    classique: { nom: 'Classique', ico: '🚗', vehicules: ['🚗', '🚙', '🏎️', '🚕', '🚐', '🛻'], unite: 'km', fond: '#1f5130', route: '#3b3f46', cartes: base },
    retro: { nom: 'Rétro 1960', ico: '🚙', vehicules: ['🚙', '🚌', '🛵', '🚚', '🚜', '🚘'], unite: 'km', fond: '#5a3b22', route: '#6d5a43', papier: '#f3e2bd', cartes: base },
    moto: { nom: 'Rallye moto', ico: '🏍️', vehicules: ['🏍️', '🛵', '🏍️', '🛵', '🏍️', '🛵'], unite: 'km', fond: '#3a1f4d', route: '#4b3b55', cartes: Object.assign({}, base, {
      crevaison: { n: 'Clou sur la piste', e: '📌' }, accident: { n: 'Chute', e: '💥' }, reparation: { n: 'Garage', e: '🔧' }, as: { n: 'Champion de moto', e: '🏆' } }) },
    espace: { nom: 'Course spatiale', ico: '🚀', vehicules: ['🚀', '🛸', '🛰️', '☄️', '🚀', '🛸'], unite: 'AL', fond: '#0d1530', route: '#1d2547', cartes: Object.assign({}, base, {
      d25: { n: '25 AL', e: '🌑' }, d50: { n: '50 AL', e: '🌓' }, d75: { n: '75 AL', e: '🌕' }, d100: { n: '100 AL', e: '🪐' }, d200: { n: '200 AL', e: '🌌' },
      rouge: { n: 'Décollage interdit', e: '🛑' }, limite: { n: 'Champ d’astéroïdes', e: '☄️' }, panne: { n: 'Plus de carburant', e: '🪫' }, crevaison: { n: 'Coque percée', e: '🕳️' }, accident: { n: 'Collision', e: '💥' },
      vert: { n: 'Mise à feu', e: '🔥' }, finLimite: { n: 'Espace dégagé', e: '✨' }, essence: { n: 'Plein de plasma', e: '🔋' }, roue: { n: 'Rustine spatiale', e: '🩹' }, reparation: { n: 'Robot réparateur', e: '🤖' },
      prioritaire: { n: 'Mission prioritaire', e: '🛰️' }, citerne: { n: 'Réacteur infini', e: '☢️' }, increvable: { n: 'Bouclier d’énergie', e: '🛡️' }, as: { n: 'Pilote d’élite', e: '👩‍🚀' } }) }
  };
})();
