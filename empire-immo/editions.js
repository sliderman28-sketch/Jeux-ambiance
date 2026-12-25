/* =====================================================================
   EMPIRE IMMO — les éditions (plateaux à thème)
   Un plateau = 40 cases autour d'un carré. Chaque édition donne les noms des 22 terrains
   (8 quartiers de couleur : 2, 3, 3, 3, 3, 3, 3, 2), des 4 gares, des 2 compagnies, des 2 taxes,
   la monnaie et les couleurs. Les prix, loyers et cartes sont communs et propres à ce jeu.
   ===================================================================== */
window.EDITIONS = {
  paris: { nom: 'Paris', ico: '🗼', monnaie: '€', fond: '#d8efe0', titre: 'EMPIRE IMMO', sous: 'Édition Paris',
    terrains: ['Rue Mouffetard', 'Rue des Martyrs', 'Rue Oberkampf', 'Canal Saint-Martin', 'Rue de Belleville', 'Place d’Italie', 'Butte-aux-Cailles', 'Parc Montsouris', 'Rue Lepic', 'Place du Tertre', 'Rue des Abbesses', 'Bd Saint-Germain', 'Rue de Rennes', 'Place Saint-Sulpice', 'Rue de Rivoli', 'Place des Vosges', 'Île Saint-Louis', 'Avenue de l’Opéra', 'Place de la Concorde', 'Avenue Foch', 'Avenue Montaigne', 'Place Vendôme'],
    gares: ['Gare d’Austerlitz', 'Gare de l’Est', 'Gare de Bercy', 'Gare Saint-Lazare'], compagnies: ['Centrale solaire', 'Château d’eau'], taxes: ['Taxe foncière', 'Amende de stationnement'] },
  france: { nom: 'Tour de France', ico: '🇫🇷', monnaie: '€', fond: '#e3ecfa', titre: 'EMPIRE IMMO', sous: 'Tour de France',
    terrains: ['Guéret', 'Mende', 'Vierzon', 'Châteauroux', 'Limoges', 'Clermont-Ferrand', 'Dijon', 'Tours', 'Rennes', 'Nantes', 'Strasbourg', 'Lille', 'Montpellier', 'Toulouse', 'Marseille', 'Bordeaux', 'Lyon', 'Nice', 'Cannes', 'Annecy', 'Saint-Tropez', 'Paris'],
    gares: ['Ligne Est', 'Ligne Atlantique', 'Ligne Sud', 'Ligne Nord'], compagnies: ['Barrage', 'Éoliennes'], taxes: ['Péage d’autoroute', 'Taxe de séjour'] },
  monde: { nom: 'Autour du monde', ico: '🌍', monnaie: '$', fond: '#fdf0d5', titre: 'EMPIRE IMMO', sous: 'Autour du monde',
    terrains: ['Katmandou', 'La Paz', 'Lima', 'Nairobi', 'Hanoï', 'Le Caire', 'Mexico', 'Istanbul', 'Buenos Aires', 'Rio', 'Lisbonne', 'Madrid', 'Rome', 'Berlin', 'Sydney', 'Singapour', 'Dubaï', 'Tokyo', 'Londres', 'Paris', 'New York', 'Monaco'],
    gares: ['Aéroport d’Asie', 'Aéroport d’Afrique', 'Aéroport d’Amérique', 'Aéroport d’Europe'], compagnies: ['Satellite', 'Câble sous-marin'], taxes: ['Frais de visa', 'Taxe d’aéroport'] },
  gourmand: { nom: 'Gourmand', ico: '🍰', monnaie: '€', fond: '#fde4ec', titre: 'EMPIRE MIAM', sous: 'Édition Gourmande',
    terrains: ['Pain sec', 'Soupe au chou', 'Croque-monsieur', 'Quiche', 'Crêpe', 'Pizza', 'Tarte flambée', 'Cassoulet', 'Raclette', 'Fondue', 'Tartiflette', 'Bouillabaisse', 'Couscous', 'Paella', 'Macarons', 'Éclair', 'Paris-Brest', 'Homard', 'Huîtres', 'Foie gras', 'Truffe', 'Caviar'],
    gares: ['Boulangerie', 'Fromagerie', 'Boucherie', 'Pâtisserie'], compagnies: ['Le four', 'Le frigo'], taxes: ['Note du resto', 'Pourboire'] },
  espace: { nom: 'Espace', ico: '🚀', monnaie: '◎', fond: '#e4e0f7', titre: 'EMPIRE COSMOS', sous: 'Édition Espace',
    terrains: ['Astéroïde B12', 'Comète', 'Phobos', 'Déimos', 'La Lune', 'Europe', 'Io', 'Titan', 'Mercure', 'Vénus', 'Mars', 'Uranus', 'Neptune', 'Pluton', 'Saturne', 'Jupiter', 'Le Soleil', 'Proxima', 'Sirius', 'Véga', 'Andromède', 'Trou noir'],
    gares: ['Spatioport Nord', 'Spatioport Est', 'Spatioport Sud', 'Spatioport Ouest'], compagnies: ['Panneaux solaires', 'Réacteur'], taxes: ['Taxe d’oxygène', 'Amende galactique'] },
  junior: { nom: 'Junior · Fête foraine', ico: '🎡', monnaie: '🎟️', fond: '#fff3c4', titre: 'EMPIRE JUNIOR', sous: 'La fête foraine', junior: true,
    terrains: ['Barbe à papa', 'Pomme d’amour', 'Pêche aux canards', 'Chamboule-tout', 'Machine à pinces', 'Manège', 'Chenille', 'Tasses', 'Train fantôme', 'Palais des glaces', 'Labyrinthe', 'Autos tamponneuses', 'Grand huit', 'Bateau pirate', 'Grande roue', 'Chute libre', 'Toboggan géant', 'Cirque', 'Magicien', 'Feu d’artifice', 'Château enchanté', 'Montagnes russes'],
    gares: ['Petit train rouge', 'Petit train bleu', 'Petit train vert', 'Petit train jaune'], compagnies: ['Stand de glaces', 'Stand de bonbons'], taxes: ['Ticket perdu', 'Glace renversée'] }
};
