/* =====================================================================
   LES CARTES DE TIME'S UP, rangées par boîte (en français)
   Une ligne = une carte. Pour Kids : « emoji mot ».
   Les autres langues sont traduites automatiquement sur chaque téléphone.
   Listes écrites pour ce jeu (ce ne sont pas celles des boîtes officielles).
   ===================================================================== */
const lignesC = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);

/* ----- Party (dès 12 ans) : célébrités, personnages, lieux, œuvres ----- */
const C_PARTY = lignesC(`
Napoléon
Cléopâtre
Albert Einstein
Marie Curie
Charles de Gaulle
Jeanne d'Arc
Louis XIV
Marilyn Monroe
Michael Jackson
Elvis Presley
Madonna
Beyoncé
Rihanna
Céline Dion
Édith Piaf
Johnny Hallyday
Stromae
Zinédine Zidane
Kylian Mbappé
Lionel Messi
Cristiano Ronaldo
Usain Bolt
Serena Williams
Teddy Riner
Thomas Pesquet
Neil Armstrong
Barack Obama
Nelson Mandela
Gandhi
Martin Luther King
Picasso
Léonard de Vinci
Mozart
Beethoven
Victor Hugo
Molière
Shakespeare
Charlie Chaplin
Louis de Funès
Omar Sy
Jean Dujardin
Brad Pitt
Leonardo DiCaprio
Angelina Jolie
Tom Cruise
Steve Jobs
Bill Gates
Elon Musk
Mark Zuckerberg
Coco Chanel
Karl Lagerfeld
Le Père Noël
La petite souris
Dracula
Frankenstein
Robin des Bois
Sherlock Holmes
James Bond
Tarzan
Zorro
Cendrillon
Blanche-Neige
Le Petit Prince
Pinocchio
Peter Pan
Astérix
Tintin
Le Petit Chaperon rouge
Superman
Batman
Spider-Man
Wonder Woman
Hulk
Dark Vador
Indiana Jones
Rocky
Mario
Pikachu
Shrek
Bob l'éponge
Mickey
Les Schtroumpfs
Gollum
King Kong
Godzilla
La Joconde
La tour Eiffel
La statue de la Liberté
Les pyramides d'Égypte
La Grande Muraille de Chine
Le Titanic
Le mont Saint-Michel
Versailles
Venise
New York
Las Vegas
Hollywood
Le Colisée
Le Big Ben
Le Machu Picchu
Le Kremlin
La Maison-Blanche
Disneyland
Le Tour de France
Les Jeux olympiques
Le festival de Cannes
La Coupe du monde
Le Seigneur des anneaux
Titanic (le film)
Les Misérables
Roméo et Juliette
La Belle et la Bête
Le Roi Lion
Star Wars
Harry Potter
Les Bronzés
Bienvenue chez les Ch'tis
Intouchables
La Marseillaise
Le Boléro de Ravel
Le Penseur de Rodin
La Vénus de Milo
`);

/* ----- Family (dès 8 ans) : objets, animaux, métiers ----- */
const C_FAMILY = lignesC(`
Un éléphant
Une girafe
Un kangourou
Un pingouin
Un crocodile
Un serpent
Une araignée
Un papillon
Une abeille
Un escargot
Un dauphin
Un requin
Une baleine
Une pieuvre
Un singe
Un lion
Un ours
Un loup
Un renard
Un lapin
Une poule
Un cochon
Une vache
Un cheval
Un mouton
Une grenouille
Un hibou
Un perroquet
Un chameau
Un hérisson
Un pompier
Un boulanger
Un médecin
Un dentiste
Un policier
Un facteur
Un pilote d'avion
Un astronaute
Un cuisinier
Un coiffeur
Un plombier
Un jardinier
Un professeur
Un chanteur
Un clown
Un magicien
Un pêcheur
Un agriculteur
Un photographe
Un vétérinaire
Un maçon
Un chauffeur de taxi
Un arbitre
Un pirate
Un chevalier
Une sorcière
Un fantôme
Un robot
Un extraterrestre
Une sirène
Un aspirateur
Une machine à laver
Un réfrigérateur
Un parapluie
Une brosse à dents
Un sèche-cheveux
Une fourchette
Une casserole
Un grille-pain
Une bougie
Une lampe de poche
Une échelle
Un marteau
Une perceuse
Un tournevis
Des ciseaux
Une agrafeuse
Un trombone
Une gomme
Un cartable
Un vélo
Une trottinette
Un skateboard
Une moto
Un hélicoptère
Une montgolfière
Un sous-marin
Un bateau à voile
Une fusée
Un train
Un ascenseur
Un escalier
Une piscine
Une balançoire
Un toboggan
Un trampoline
Un château de sable
Un bonhomme de neige
Un sapin de Noël
Un cadeau
Un gâteau d'anniversaire
Une pizza
Un hamburger
Des frites
Une crêpe
Une glace
Un croissant
Une baguette
Du pop-corn
Une banane
Une pastèque
Un ananas
Des lunettes
Une cravate
Des chaussettes
Un pyjama
Une couronne
Un téléphone
Une télécommande
Un ordinateur
Un appareil photo
Une guitare
Un piano
Une batterie
Une trompette
`);

/* ----- Kids (dès 4 ans) : des images à faire deviner (pas besoin de savoir lire) ----- */
const C_KIDS = lignesC(`
🐶 Chien
🐱 Chat
🐭 Souris
🐰 Lapin
🦊 Renard
🐻 Ours
🐼 Panda
🐨 Koala
🐯 Tigre
🦁 Lion
🐮 Vache
🐷 Cochon
🐸 Grenouille
🐵 Singe
🐔 Poule
🐧 Pingouin
🦆 Canard
🦉 Hibou
🐴 Cheval
🦄 Licorne
🐝 Abeille
🐌 Escargot
🦋 Papillon
🐢 Tortue
🐍 Serpent
🐙 Pieuvre
🦈 Requin
🐬 Dauphin
🐳 Baleine
🐘 Éléphant
🦒 Girafe
🦓 Zèbre
🦕 Dinosaure
🍎 Pomme
🍌 Banane
🍓 Fraise
🍉 Pastèque
🥕 Carotte
🍕 Pizza
🍦 Glace
🎂 Gâteau
🍪 Biscuit
🥛 Lait
🚗 Voiture
🚌 Bus
🚂 Train
✈️ Avion
🚀 Fusée
🚲 Vélo
⛵ Bateau
🚒 Camion de pompiers
🚁 Hélicoptère
⚽ Ballon
🎈 Ballon de baudruche
🪁 Cerf-volant
🧸 Ours en peluche
🎁 Cadeau
⏰ Réveil
☂️ Parapluie
👓 Lunettes
👑 Couronne
🎩 Chapeau
👟 Basket
🧦 Chaussette
🦷 Dent
👂 Oreille
👃 Nez
✋ Main
🌞 Soleil
🌙 Lune
⭐ Étoile
🌈 Arc-en-ciel
❄️ Neige
⛄ Bonhomme de neige
🌧️ Pluie
🌳 Arbre
🌸 Fleur
🏠 Maison
🏰 Château
🎃 Citrouille
🎄 Sapin de Noël
👻 Fantôme
🤖 Robot
🧙 Magicien
🧜 Sirène
🦸 Super-héros
🎸 Guitare
🥁 Tambour
📚 Livre
✏️ Crayon
✂️ Ciseaux
🛁 Baignoire
🪥 Brosse à dents
🛏️ Lit
`);

/* ----- Academy (culture) : savants, artistes, monuments, œuvres et grands moments de l'histoire ----- */
const C_ACADEMY = lignesC(`
Isaac Newton
Galilée
Charles Darwin
Louis Pasteur
Nikola Tesla
Thomas Edison
Stephen Hawking
Archimède
Pythagore
Copernic
Christophe Colomb
Marco Polo
Magellan
Jules César
Alexandre le Grand
Charlemagne
Toutânkhamon
Gengis Khan
Attila
Vercingétorix
Marie-Antoinette
Robespierre
Abraham Lincoln
Winston Churchill
Joséphine Baker
Simone Veil
Frida Kahlo
Vincent van Gogh
Claude Monet
Salvador Dalí
Michel-Ange
Rembrandt
Andy Warhol
Auguste Rodin
Frédéric Chopin
Jean-Sébastien Bach
Vivaldi
Jules Verne
Alexandre Dumas
Émile Zola
Jean de La Fontaine
Agatha Christie
Homère
Socrate
Platon
Freud
Gustave Eiffel
Les frères Lumière
Les frères Wright
Coco Chanel
La Révolution française
La prise de la Bastille
Le premier pas sur la Lune
La chute du mur de Berlin
L'invention de l'imprimerie
La découverte de l'Amérique
Le Moyen Âge
La Renaissance
La préhistoire
Les dinosaures
Les Vikings
Les Romains
Les pharaons
Les samouraïs
Les mousquetaires
Le Sphinx
Stonehenge
L'Acropole
Le Taj Mahal
L'Arc de triomphe
Notre-Dame de Paris
Le château de Chambord
La tour de Pise
La Sagrada Família
L'Opéra de Sydney
Le Christ rédempteur de Rio
L'île de Pâques
Le Louvre
Le Cri de Munch
La Nuit étoilée
Les Nymphéas
La Cène
L'Odyssée
Le Petit Prince (le livre)
Vingt mille lieues sous les mers
Les Quatre Saisons de Vivaldi
La Flûte enchantée
La gravité
L'électricité
La photosynthèse
Le système solaire
Un volcan
Un tremblement de terre
Une éclipse
L'ADN
Le Big Bang
La relativité
Un trou noir
La pénicilline
Le vaccin
`);

/* Les boîtes : couleur, cartes, nombre de manches */
const BOITES = {
  party:   { cartes: C_PARTY,   couleur: '#7B2FF7', manches: 3, age: '12+' },
  family:  { cartes: C_FAMILY,  couleur: '#FF7A00', manches: 3, age: '8+' },
  kids:    { cartes: C_KIDS,    couleur: '#18B26B', manches: 2, age: '4+' },
  academy: { cartes: C_ACADEMY, couleur: '#1E6FD9', manches: 3, age: '12+' }
};
/* Sépare l'emoji du mot pour les cartes Kids (« 🐶 Chien » → ['🐶', 'Chien']) */
function decouperKids(s) { const i = s.indexOf(' '); return i > 0 && /\p{Extended_Pictographic}/u.test(s.slice(0, i)) ? [s.slice(0, i), s.slice(i + 1)] : ['', s]; }
