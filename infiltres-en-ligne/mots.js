/* =====================================================================
   LES PAIRES DE MOTS DES INFILTRÉS (écrites pour ce jeu, en français)
   Une ligne = « mot des Civils | mot des Infiltrés » : deux mots proches.
   Au hasard, le jeu peut inverser les deux. Pour en ajouter, ajoutez une ligne.
   Les autres langues sont traduites automatiquement sur chaque téléphone.
   ===================================================================== */
const lignesP = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean).map(s => s.split('|').map(x => x.trim()));

const PAQUETS_MOTS = {
  /* ----- Classique : pour tout le monde ----- */
  classique: { emoji: '🕵️', couleur: '#E63946', paires: lignesP(`
Plage | Piscine
Chat | Chien
Avion | Hélicoptère
Café | Thé
Guitare | Violon
Lune | Soleil
Montagne | Colline
Train | Métro
Vélo | Trottinette
Cinéma | Théâtre
Livre | Magazine
Téléphone | Tablette
Neige | Pluie
Pomme | Poire
Roi | Prince
Docteur | Infirmier
Football | Rugby
Tennis | Badminton
Bateau | Sous-marin
Lion | Tigre
Requin | Dauphin
Château | Palais
Forêt | Jungle
Désert | Savane
Mariage | Fiançailles
Anniversaire | Fête
Bougie | Lampe
Parapluie | Imperméable
Chaussure | Botte
Chapeau | Casquette
Pyjama | Peignoir
Lit | Canapé
Fourchette | Cuillère
Ciseaux | Couteau
Stylo | Crayon
École | Université
Professeur | Directeur
Police | Gendarme
Pompier | Secouriste
Hôpital | Clinique
Boulangerie | Pâtisserie
Supermarché | Marché
Voiture | Camion
Taxi | Bus
Autoroute | Route
Pont | Tunnel
Île | Presqu'île
Volcan | Geyser
Étoile | Planète
Fusée | Satellite
Robot | Ordinateur
Fantôme | Zombie
Vampire | Loup-garou
Sorcière | Fée
Pirate | Corsaire
Chevalier | Mousquetaire
Musée | Galerie
Photo | Tableau
Danse | Gymnastique
Natation | Plongée
Ski | Snowboard
Cirque | Zoo
Clown | Magicien
Noël | Pâques
Halloween | Carnaval
Été | Printemps
Matin | Soir
Réveil | Montre
Miroir | Fenêtre
Clé | Cadenas
Porte | Portail
Jardin | Parc
Arbre | Buisson
Rose | Tulipe
Abeille | Guêpe
Papillon | Libellule
Grenouille | Crapaud
Escargot | Limace
Hibou | Chouette
Poule | Canard
Cheval | Âne
Mouton | Chèvre
Vache | Taureau
Lapin | Lièvre
Souris | Rat
Écureuil | Hamster
Ours | Panda
Singe | Gorille
Girafe | Zèbre
Pingouin | Manchot
Crocodile | Alligator
Tortue | Escargot
Violoncelle | Contrebasse
Piano | Orgue
Batterie | Tambour
Chanteur | Rappeur
Concert | Festival
Radio | Podcast
Télévision | Cinéma
Journal | Blog
Instagram | TikTok
YouTube | Netflix
`) },
  /* ----- Cuisine : spécial gourmands ----- */
  cuisine: { emoji: '🍕', couleur: '#F4A261', paires: lignesP(`
Pizza | Quiche
Hamburger | Sandwich
Frites | Chips
Crêpe | Gaufre
Croissant | Pain au chocolat
Baguette | Brioche
Glace | Sorbet
Chocolat | Caramel
Gâteau | Tarte
Macaron | Meringue
Fromage | Beurre
Yaourt | Crème
Lait | Jus d'orange
Vin | Champagne
Bière | Cidre
Soupe | Bouillon
Salade | Taboulé
Riz | Pâtes
Sushi | Maki
Couscous | Paella
Raclette | Fondue
Ketchup | Mayonnaise
Moutarde | Wasabi
Sel | Poivre
Sucre | Miel
Fraise | Framboise
Citron | Orange
Banane | Mangue
Cerise | Prune
Tomate | Poivron
Carotte | Navet
Concombre | Courgette
Oignon | Ail
Poulet | Dinde
Saucisse | Merguez
Jambon | Bacon
Steak | Côtelette
Saumon | Thon
Crevette | Homard
Œuf | Omelette
Pop-corn | Barbe à papa
Café | Chocolat chaud
`) },
  /* ----- Enfants : mots simples ----- */
  kids: { emoji: '🧸', couleur: '#2A9D8F', paires: lignesP(`
Chat | Chien
Lapin | Souris
Ballon | Balle
Doudou | Poupée
Toboggan | Balançoire
Vélo | Tricycle
Bonbon | Sucette
Gâteau | Biscuit
Pomme | Banane
Soleil | Étoile
Pluie | Neige
Arbre | Fleur
Maison | Cabane
École | Crèche
Maîtresse | Maman
Pirate | Princesse
Dragon | Dinosaure
Licorne | Cheval
Fusée | Avion
Voiture | Moto
Train | Bus
Bateau | Canard en plastique
Plage | Bac à sable
Bain | Douche
Pyjama | Chaussettes
Lit | Berceau
Livre | Cahier
Crayon | Feutre
Château | Tour
Robot | Jouet
Père Noël | Lutin
Cadeau | Surprise
`) }
};
