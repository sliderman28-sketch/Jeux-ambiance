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
    gares: ['Petit train rouge', 'Petit train bleu', 'Petit train vert', 'Petit train jaune'], compagnies: ['Stand de glaces', 'Stand de bonbons'], taxes: ['Ticket perdu', 'Glace renversée'] },
  noel: { nom: 'Noël', ico: '🎄', monnaie: '❄️', fond: '#e7f3ec', titre: 'EMPIRE NOËL', sous: 'Édition de Noël',
    terrains: ['Chaussette', 'Sucre d’orge', 'Bonhomme de neige', 'Bataille de boules', 'Luge', 'Calendrier de l’Avent', 'Pain d’épices', 'Marché de Noël', 'Chocolat chaud', 'Couronne de houx', 'Branche de gui', 'Bûche de Noël', 'Papillotes', 'Guirlandes', 'Sapin illuminé', 'Atelier des lutins', 'Hotte magique', 'Écurie des rennes', 'Village du Grand Nord', 'Palais de glace', 'Maison du Père Noël', 'Pôle Nord'],
    gares: ['Renne Flocon', 'Renne Grelot', 'Renne Paillette', 'Renne Étoile'], compagnies: ['Usine à jouets', 'Fabrique de bonbons'], taxes: ['Papier cadeau', 'Cadeau oublié'] },
  animaux: { nom: 'Les animaux', ico: '🦁', monnaie: '🦴', fond: '#f1ead2', titre: 'EMPIRE ZOO', sous: 'Le monde des animaux',
    terrains: ['Hamster', 'Poisson rouge', 'Lapin', 'Tortue', 'Perroquet', 'Chat', 'Chien', 'Cheval', 'Kangourou', 'Koala', 'Panda', 'Zèbre', 'Girafe', 'Hippopotame', 'Lion', 'Tigre', 'Guépard', 'Dauphin', 'Orque', 'Baleine', 'Gorille', 'Éléphant'],
    gares: ['Jeep de la savane', 'Bateau de la banquise', 'Liane de la jungle', 'Petit train du zoo'], compagnies: ['Grenier à foin', 'Réserve d’eau'], taxes: ['Sac de croquettes', 'Visite chez le véto'] },
  monstres: { nom: 'Monstres de poche', ico: '🐉', monnaie: '◉', fond: '#e8f0ff', titre: 'EMPIRE MONSTRES', sous: 'Monstres de poche',
    terrains: ['Moussillon', 'Cailloutin', 'Bullotin', 'Givrinette', 'Ondinou', 'Pétalune', 'Rosicorne', 'Fleurisson', 'Braisillon', 'Fumeroc', 'Cendrelou', 'Volcanox', 'Pyrogriffe', 'Magmaraptor', 'Étinceline', 'Zappeluche', 'Orageon', 'Sylvaroc', 'Feuillacier', 'Chênodon', 'Astralune', 'Dragonimbus'],
    gares: ['Tournoi du Nord', 'Tournoi de l’Est', 'Tournoi du Sud', 'Tournoi de l’Ouest'], compagnies: ['Centre de soins', 'Atelier des capsules'], taxes: ['Capsule perdue', 'Potion de soin'] },
  galaxie: { nom: 'Saga galactique', ico: '🪐', monnaie: 'Cr', fond: '#dfe3f3', titre: 'EMPIRE GALACTIQUE', sous: 'Saga galactique',
    terrains: ['Astéroport Zéta', 'Comptoir des marchands', 'Lune Vélora', 'Planète Sirocco', 'Station Kryos', 'Nébuleuse d’Opale', 'Anneaux de Talos', 'Ceinture de Varn', 'Cité flottante d’Éris', 'Jungle de Myrr', 'Marais de Glaurn', 'Forteresse noire', 'Croiseur Titan', 'Chantier spatial', 'Planète dorée', 'Capitale Lumina', 'Tour du Conseil', 'Temple des Gardiens', 'Académie des pilotes', 'Bouclier d’Orion', 'Étoile Polaris', 'Cœur de la galaxie'],
    gares: ['Hyperportail Alpha', 'Hyperportail Bêta', 'Hyperportail Gamma', 'Hyperportail Delta'], compagnies: ['Générateur de bouclier', 'Réacteur à plasma'], taxes: ['Droit de passage', 'Amende de l’Amirauté'] },
  sables: { nom: 'Planète des sables', ico: '🏜️', monnaie: '🪙', fond: '#f6e7c8', titre: 'EMPIRE DES SABLES', sous: 'Planète des sables',
    terrains: ['Puits asséché', 'Campement nomade', 'Oasis bleue', 'Palmeraie', 'Source cachée', 'Marché aux épices', 'Caravansérail', 'Souk aux tapis', 'Canyon rouge', 'Arche de pierre', 'Mesa du couchant', 'Cité troglodyte', 'Forteresse de sel', 'Mines de cristal', 'Dunes dorées', 'Mer de sable', 'Le Mirage', 'Jardins suspendus', 'Palais du vizir', 'Observatoire', 'Citadelle du désert', 'Trône des sables'],
    gares: ['Caravane du Nord', 'Caravane de l’Est', 'Caravane du Sud', 'Caravane de l’Ouest'], compagnies: ['Capteur de rosée', 'Ferme solaire'], taxes: ['Tempête de sable', 'Droit de passage'] },
  arcade: { nom: 'Arcade rétro', ico: '🕹️', monnaie: 'pts', fond: '#f0e4ff', titre: 'EMPIRE ARCADE', sous: 'Arcade rétro',
    terrains: ['Borne cassée', 'Pièce perdue', 'Flipper', 'Baby-foot', 'Air hockey', 'Jeu de danse', 'Pince à peluches', 'Simulateur de course', 'Pixel art', 'Musique 8 bits', 'Manette', 'Casse-briques', 'Jeu du serpent', 'Ping-pong rétro', 'Course de motos', 'Jeu de plateforme', 'Vaisseau spatial', 'Tableau des scores', 'Mode deux joueurs', 'Boss final', 'Niveau secret', 'Record mondial'],
    gares: ['Salle d’arcade Nord', 'Salle d’arcade Est', 'Salle d’arcade Sud', 'Salle d’arcade Ouest'], compagnies: ['Console de salon', 'Borne d’arcade'], taxes: ['Game over', 'Continuer ?'] }
};
