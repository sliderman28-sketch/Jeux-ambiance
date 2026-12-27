"use strict";
/* =====================================================================
   AU PLUS PRÈS — les questions
   Q(question, réponse, unité, explication). Toutes les réponses sont des nombres.
   Les listes ...[[…],[…]].map(…) fabriquent plusieurs questions sur le même modèle.
   ===================================================================== */
const Q=(q,a,u,e)=>({q,a,u,e});
/* Écrit un nombre à la française : 17 098 242 ou 42,195 (une année reste collée : 1896) */
const fmt=(n,u)=>u==="année"?String(n).replace(".",","):(Math.round(n*10000)/10000).toLocaleString("fr-FR",{maximumFractionDigits:4}).replace(/[\u202f\u00a0]/g,"\u00a0");
const SPORT=[
 ...[["football",11],["rugby à XV",15],["basket-ball",5],["volley-ball",6],["handball",7],["hockey sur glace",6],["water-polo",7],["baseball",9],["football américain",11],["futsal",5],["beach-volley",2],["rugby à sept",7],["hockey sur gazon",11],["cricket",11],["polo",4]].map(([s,n])=>Q(`Combien de joueurs d’une même équipe sont sur le terrain en ${s} ?`,n,"joueurs",`En ${s}, une équipe aligne ${n} joueurs à la fois.`)),
 ...[["la distance d’un marathon",42.195,"km"],["la distance d’un semi-marathon",21.0975,"km"],["la distance de natation d’un triathlon olympique",1.5,"km"],["la distance de vélo d’un triathlon olympique",40,"km"],["la distance de course à pied d’un triathlon olympique",10,"km"],["la distance de natation d’un Ironman",3.8,"km"],["la distance de vélo d’un Ironman",180,"km"],["la longueur d’une piscine olympique",50,"m"],["la hauteur du panier de basket-ball",3.05,"m"],["la longueur d’un terrain de football pour un match international (valeur de référence)",105,"m"],["la largeur d’un terrain de football pour un match international (valeur de référence)",68,"m"],["la distance du point de penalty au but, au football",11,"m"],["la hauteur d’un filet de volley-ball masculin",2.43,"m"],["la hauteur d’un filet de volley-ball féminin",2.24,"m"],["la longueur d’une table de tennis de table",2.74,"m"]].map(([s,n,u])=>Q(`Quelle est ${s} ?`,n,u,`La valeur de référence est de ${fmt(n)} ${u}.`)),
 ...[["la durée réglementaire d’un match de football, hors arrêts de jeu",90,"minutes"],["la durée d’un match de rugby à XV",80,"minutes"],["la durée d’un match de handball senior",60,"minutes"],["la durée d’un match de basket-ball FIBA",40,"minutes"],["la durée d’un match de basket-ball NBA",48,"minutes"],["la durée d’un match de hockey sur glace, hors prolongations",60,"minutes"],["le nombre de sets gagnants dans un match de tennis masculin en Grand Chelem",3,"sets"],["le nombre de points pour gagner un set de volley-ball, hors set décisif",25,"points"],["le nombre de points pour gagner une manche de tennis de table",11,"points"],["le nombre de points pour gagner un set de badminton",21,"points"],["le nombre de trous d’un parcours de golf classique",18,"trous"],["le nombre de quilles au bowling",10,"quilles"],["le nombre de cases d’un échiquier",64,"cases"],["le nombre de dés utilisés au Yahtzee",5,"dés"],["le nombre de cartes d’un jeu de tarot",78,"cartes"]].map(([s,n,u])=>Q(`Quel est ${s} ?`.replace("Quel est la","Quelle est la").replace("Quel est le nombre","Quel est le nombre"),n,u,`La réponse est ${fmt(n)} ${u}.`)),
 ...[["les premiers Jeux olympiques modernes, à Athènes",1896],["la première Coupe du monde de football",1930],["la première édition du Tour de France",1903],["la création des Jeux olympiques d’hiver (première édition à Chamonix)",1924],["le premier marathon olympique féminin",1984],["la première Coupe du monde féminine de football",1991],["la fondation du Comité international olympique",1894],["la première édition de Roland-Garros sous sa forme internationale (Internationaux de France)",1925],["le premier Super Bowl",1967],["la première édition de la Ligue des champions sous ce nom (anciennement Coupe d’Europe des clubs champions)",1992],["les Jeux olympiques de Paris, un siècle après les précédents à Paris",2024],["la première traversée de la Manche à la nage par Matthew Webb",1875],["le premier vol en ballon au-dessus de Paris par Pilâtre de Rozier et le marquis d’Arlandes",1783],["la création de la FIFA",1904],["la première édition des Jeux paralympiques d’été à Rome",1960]].map(([s,y])=>Q(`En quelle année ${/^(les|des) /.test(s)?"ont":"a"} eu lieu ${s} ?`,y,"année",`C’était en ${y}.`))
];
const GEO=[
 ...[["de l’Everest",8849],["du K2",8611],["du Kangchenjunga",8586],["du Lhotse",8516],["du Makalu",8485],["du Cho Oyu",8188],["du Dhaulagiri",8167],["du Manaslu",8163],["du Nanga Parbat",8126],["de l’Annapurna I",8091],["du mont Blanc",4808],["du Kilimandjaro",5895],["de l’Aconcagua",6961],["du Denali",6190],["de l’Elbrouz",5642],["du mont Fuji",3776],["du Teide",3715],["du Mulhacén",3479],["du Vésuve",1281],["du mont Kosciuszko",2228]].map(([s,n])=>Q(`Quelle est l’altitude ${s} ?`,n,"mètres",`Son altitude de référence est d’environ ${fmt(n)} mètres.`)),
 ...[["du Nil",6650],["de l’Amazone",6400],["du Yangtsé",6300],["du Mékong",4350],["du Congo",4700],["de la Lena",4400],["de l’Irtych",4248],["du Niger",4180],["du Mississippi",3730],["de la Volga",3530],["du Danube",2850],["de l’Euphrate",2800],["du Gange",2525],["de l’Indus",3180],["du Rio Grande",3051],["du Saint-Laurent",3058],["de la Loire",1006],["du Rhône",812],["de la Seine",777],["du Rhin",1230]].map(([s,n])=>Q(`Quelle est la longueur approximative ${s} ?`,n,"km",`On lui attribue environ ${fmt(n)} km.`)),
 ...[["de la Russie",17098242],["du Canada",9984670],["de la Chine",9596961],["des États-Unis",9833517],["du Brésil",8515767],["de l’Australie",7692024],["de l’Inde",3287263],["de l’Argentine",2780400],["du Kazakhstan",2724900],["de l’Algérie",2381741],["de la France métropolitaine",551695],["de l’Espagne",505990],["de la Suède",450295],["de l’Allemagne",357588],["du Japon",377930],["de l’Italie",301340],["du Royaume-Uni",242495],["de Madagascar",587041],["de l’Indonésie",1904569],["du Mexique",1964375]].map(([s,n])=>Q(`Quelle est la superficie approximative ${s} ?`,n,"km²",`Sa superficie est d’environ ${fmt(n)} km².`))
];
const ECRAN=[
 ...[["Star Wars, épisode IV : Un nouvel espoir",1977],["Le Parrain",1972],["Titanic",1997],["Avatar",2009],["Jurassic Park",1993],["Pulp Fiction",1994],["Forrest Gump",1994],["Le Seigneur des anneaux : La Communauté de l’anneau",2001],["Harry Potter à l’école des sorciers",2001],["Intouchables",2011],["Le Fabuleux Destin d’Amélie Poulain",2001],["Les Visiteurs",1993],["Astérix et Obélix : Mission Cléopâtre",2002],["Le Roi Lion",1994],["Blanche-Neige et les Sept Nains",1937],["Casablanca",1942],["Psychose",1960],["2001, l’Odyssée de l’espace",1968],["Retour vers le futur",1985],["E.T., l’extra-terrestre",1982],["Les Dents de la mer",1975],["Alien, le huitième passager",1979],["Terminator",1984],["Amadeus",1984],["Cinéma Paradiso",1988]].map(([t,y])=>Q(`En quelle année est sorti le film « ${t} » ?`,y,"année",`« ${t} » est sorti en ${y}.`)),
 ...[["Thriller, de Michael Jackson",1982],["The Dark Side of the Moon, de Pink Floyd",1973],["Sgt. Pepper’s Lonely Hearts Club Band, des Beatles",1967],["Nevermind, de Nirvana",1991],["Rumours, de Fleetwood Mac",1977],["L’Histoire de Melody Nelson, de Serge Gainsbourg",1971],["OK Computer, de Radiohead",1997],["Discovery, de Daft Punk",2001],["Random Access Memories, de Daft Punk",2013],["21, d’Adele",2011],["Back in Black, d’AC/DC",1980],["Led Zeppelin IV",1971],["Kind of Blue, de Miles Davis",1959],["What’s Going On, de Marvin Gaye",1971],["Purple Rain, de Prince",1984]].map(([t,y])=>Q(`En quelle année est paru l’album « ${t} » ?`,y,"année",`Cet album est paru en ${y}.`)),
 ...[["la saga principale Star Wars (épisodes I à IX)",9,"films"],["la saga Harry Potter au cinéma",8,"films"],["la trilogie du Seigneur des anneaux de Peter Jackson",3,"films"],["la trilogie du Hobbit de Peter Jackson",3,"films"],["la série Indiana Jones au cinéma",5,"films"],["les films officiels James Bond produits par Eon Productions jusqu’à Mourir peut attendre",25,"films"],["les cordes d’une guitare classique",6,"cordes"],["les cordes d’un violon",4,"cordes"],["les touches d’un piano standard",88,"touches"],["les cordes d’une harpe de concert classique",47,"cordes"],["les membres du groupe ABBA",4,"membres"],["les membres du groupe Queen dans sa formation classique",4,"membres"],["les membres du groupe Daft Punk",2,"membres"],["les oscars remportés par Titanic",11,"oscars"],["les oscars remportés par Ben-Hur (1959)",11,"oscars"],["les oscars remportés par Le Seigneur des anneaux : Le Retour du roi",11,"oscars"],["la première cérémonie des Oscars",1929,"année"],["la première édition du Festival de Cannes",1946,"année"],["la première édition du concours de l’Eurovision",1956,"année"],["la première édition des Victoires de la musique",1985,"année"]].map(([s,n,u])=>Q(u==="année"?`En quelle année a eu lieu ${s} ?`:`Combien compte-t-on de ${u} pour ${s} ?`.replace("de films pour la saga","de films dans la saga").replace("de films pour la trilogie","de films dans la trilogie").replace("de films pour la série","de films dans la série").replace("de films pour les films","de films parmi les films").replace("de cordes pour les cordes d’","de cordes sur ").replace("de cordes pour les cordes d’un","de cordes sur un").replace("de touches pour les touches d’un","de touches sur un").replace("de membres pour les membres du","de membres dans le").replace("de oscars pour les oscars remportés par","d’oscars remportés par"),n,u,`La réponse est ${fmt(n)} ${u}.`))
];
const LETTRES=[
 ...[["Don Quichotte, de Cervantès",1605],["Les Misérables, de Victor Hugo",1862],["Madame Bovary, de Gustave Flaubert",1857],["Le Rouge et le Noir, de Stendhal",1830],["Germinal, d’Émile Zola",1885],["À la recherche du temps perdu, de Marcel Proust (premier volume, Du côté de chez Swann)",1913],["L’Étranger, d’Albert Camus",1942],["Le Petit Prince, d’Antoine de Saint-Exupéry",1943],["Les Fleurs du mal, de Charles Baudelaire",1857],["Candide, de Voltaire",1759],["Les Liaisons dangereuses, de Choderlos de Laclos",1782],["Crime et Châtiment, de Dostoïevski",1866],["Guerre et Paix, de Tolstoï",1869],["Orgueil et Préjugés, de Jane Austen",1813],["Jane Eyre, de Charlotte Brontë",1847],["Moby-Dick, de Herman Melville",1851],["Les Aventures de Tom Sawyer, de Mark Twain",1876],["Dracula, de Bram Stoker",1897],["Le Tour du monde en quatre-vingts jours, de Jules Verne",1872],["Vingt mille lieues sous les mers, de Jules Verne",1870],["Les Trois Mousquetaires, d’Alexandre Dumas",1844],["Le Comte de Monte-Cristo, d’Alexandre Dumas",1844],["Notre-Dame de Paris, de Victor Hugo",1831],["L’Assommoir, d’Émile Zola",1877],["Bel-Ami, de Guy de Maupassant",1885]].map(([t,y])=>Q(`Quelle est l’année de première publication de « ${t} » ?`,y,"année",`La première publication date de ${y}.`)),
 ...[["Victor Hugo",1802],["Molière",1622],["Voltaire",1694],["Jean-Jacques Rousseau",1712],["Charles Baudelaire",1821],["Gustave Flaubert",1821],["Émile Zola",1840],["Marcel Proust",1871],["Albert Camus",1913],["Simone de Beauvoir",1908],["William Shakespeare",1564],["Miguel de Cervantès",1547],["Léonard de Vinci",1452],["Michel-Ange",1475],["Rembrandt",1606]].map(([t,y])=>Q(`Quelle est l’année de naissance de ${t} ?`,y,"année",`${t} est né en ${y}.`.replace("Simone de Beauvoir est né","Simone de Beauvoir est née"))),
 ...[["Guernica, de Picasso",1937],["La Nuit étoilée, de Van Gogh",1889],["Impression, soleil levant, de Claude Monet",1872],["Le Déjeuner sur l’herbe, d’Édouard Manet",1863],["La Liberté guidant le peuple, d’Eugène Delacroix",1830],["Le Radeau de la Méduse, de Théodore Géricault",1819],["Les Demoiselles d’Avignon, de Picasso",1907],["La Persistance de la mémoire, de Salvador Dalí",1931],["Le Cri, d’Edvard Munch (première version)",1893],["La Jeune Fille à la perle, de Vermeer (vers)",1665],["La Ronde de nuit, de Rembrandt",1642],["Le Sacre de Napoléon, de Jacques-Louis David",1807],["Olympia, d’Édouard Manet",1863],["Un dimanche après-midi à l’Île de la Grande Jatte, de Georges Seurat",1886],["Les Tournesols, de Van Gogh (série d’Arles)",1888],["La Danse, d’Henri Matisse (première version)",1909],["Nu descendant un escalier, de Marcel Duchamp",1912],["Composition VIII, de Vassily Kandinsky",1923],["Le Baiser, de Gustav Klimt",1908],["American Gothic, de Grant Wood",1930]].map(([t,y])=>Q(`Quelle est l’année de réalisation de « ${t} » ?`,y,"année",`L’œuvre date de ${y}.`))
];

const INSOLITE=[
 Q("Combien d’os compte le squelette d’un être humain adulte ?",206,"os","Un adulte compte généralement 206 os."),
 Q("Combien de dents compte une dentition humaine adulte complète, dents de sagesse comprises ?",32,"dents","La dentition adulte complète compte 32 dents."),
 Q("Combien de cœurs possède une pieuvre ?",3,"cœurs","La pieuvre possède trois cœurs."),
 Q("Combien de pattes possède une araignée ?",8,"pattes","Une araignée possède huit pattes."),
 Q("Combien de pattes possède un insecte ?",6,"pattes","Un insecte possède six pattes."),
 Q("Combien de pattes possède un crabe ?",10,"pattes","Un crabe possède dix pattes, pinces comprises."),
 Q("Combien de bras possède une pieuvre ?",8,"bras","La pieuvre possède huit bras."),
 Q("Combien de tentacules possède un calmar, bras compris ?",10,"tentacules","Le calmar compte huit bras et deux tentacules, soit dix appendices."),
 Q("Combien d’estomacs possède une vache, en comptant ses compartiments gastriques ?",4,"compartiments","La vache possède quatre compartiments gastriques."),
 Q("Combien de côtés possède un hexagone ?",6,"côtés","Un hexagone possède six côtés."),
 Q("Combien de côtés possède un octogone ?",8,"côtés","Un octogone possède huit côtés."),
 Q("Combien de faces possède un cube ?",6,"faces","Un cube possède six faces."),
 Q("Combien de lettres compte l’alphabet français, sans les lettres accentuées ?",26,"lettres","L’alphabet français compte 26 lettres."),
 Q("Combien de cartes compte un jeu de cartes français classique, sans les jokers ?",52,"cartes","Un jeu classique compte 52 cartes."),
 Q("Combien de dominos compte un jeu de dominos double-six ?",28,"dominos","Un jeu double-six compte 28 dominos."),
 Q("Combien de pièces possède chaque joueur aux échecs au début d’une partie ?",16,"pièces","Chaque joueur commence avec 16 pièces."),
 Q("Combien de cases compte un plateau de Scrabble ?",225,"cases","Le plateau de Scrabble compte 225 cases."),
 Q("Combien de jetons de lettres compte un jeu de Scrabble en français ?",102,"jetons","Le Scrabble français compte 102 jetons, dont deux jokers."),
 Q("Combien de minutes compte une journée complète ?",1440,"minutes","Une journée compte 24 × 60, soit 1 440 minutes."),
 Q("Combien de secondes compte une heure ?",3600,"secondes","Une heure compte 3 600 secondes."),
 Q("Combien de jours compte une année bissextile ?",366,"jours","Une année bissextile compte 366 jours."),
 Q("Tous les combien d’années, en règle générale, y a-t-il une année bissextile ?",4,"années","En règle générale, une année sur quatre est bissextile, avec des exceptions pour certaines années séculaires."),
 Q("Combien de semaines complètes compte approximativement une année ?",52,"semaines","Une année compte environ 52 semaines."),
 Q("Combien de mois compte un trimestre ?",3,"mois","Un trimestre compte trois mois."),
 Q("Combien de côtés possède un panneau « stop » ?",8,"côtés","Le panneau stop est un octogone, avec huit côtés."),
 Q("Combien de couleurs compte un arc-en-ciel dans la classification traditionnelle ?",7,"couleurs","La classification traditionnelle distingue sept couleurs."),
 Q("Combien de notes compte une gamme musicale majeure, sans répéter la tonique à l’octave ?",7,"notes","Une gamme majeure compte sept notes distinctes."),
 Q("Combien de demi-tons compte une octave au piano ?",12,"demi-tons","Une octave compte douze demi-tons."),
 Q("Combien de joueurs faut-il au minimum pour jouer au bridge ?",4,"joueurs","Le bridge se joue à quatre joueurs."),
 Q("Combien de trous compte un parcours de mini-golf classique ?",18,"trous","Un parcours classique compte 18 trous."),
 Q("Quelle est la durée approximative de la gestation d’une éléphante ?",22,"mois","La gestation de l’éléphante dure environ 22 mois."),
 Q("Quelle est la durée approximative de la gestation d’une jument ?",11,"mois","La gestation de la jument dure environ 11 mois."),
 Q("Quelle est la durée approximative de la gestation d’une chienne ?",2,"mois","La gestation de la chienne dure environ deux mois."),
 Q("Combien d’œufs pond en moyenne une poule pondeuse en un an, en élevage ?",300,"œufs","Une poule pondeuse moderne pond environ 300 œufs par an."),
 Q("Quelle est la vitesse de pointe approximative d’un guépard en course ?",100,"km/h","Le guépard peut approcher les 100 km/h sur une courte distance."),
 Q("Quelle est la masse approximative d’un éléphant d’Afrique mâle adulte ?",6000,"kg","Un grand mâle peut peser environ 6 000 kg."),
 Q("Quelle est la hauteur approximative d’une girafe adulte ?",5.5,"mètres","Une girafe adulte mesure environ 5,5 mètres."),
 Q("Quelle est la longueur approximative de la langue d’une girafe ?",45,"cm","La langue de la girafe mesure environ 45 cm."),
 Q("Combien de vertèbres cervicales possède une girafe ?",7,"vertèbres","Comme presque tous les mammifères, la girafe possède sept vertèbres cervicales."),
 Q("Combien de vertèbres cervicales possède un être humain ?",7,"vertèbres","L’être humain possède sept vertèbres cervicales."),
 Q("Combien de paires de côtes possède généralement un être humain ?",12,"paires","On compte généralement douze paires de côtes."),
 Q("Combien de litres de sang contient approximativement le corps d’un adulte ?",5,"litres","Un adulte contient environ cinq litres de sang."),
 Q("Combien de battements par minute effectue un cœur humain au repos, en valeur moyenne ?",70,"battements/minute","Au repos, on compte environ 70 battements par minute."),
 Q("Combien de fois cligne-t-on des yeux en une journée, approximativement ?",15000,"clignements","On cligne des yeux environ 15 000 fois par jour."),
 Q("Combien de cheveux possède approximativement une tête humaine ?",100000,"cheveux","Une tête humaine porte environ 100 000 cheveux."),
 Q("Combien de papilles gustatives possède approximativement une langue humaine ?",8000,"papilles","On en compte environ 8 000."),
 Q("Quelle est la longueur approximative de l’intestin grêle d’un adulte ?",6,"mètres","L’intestin grêle mesure environ six mètres."),
 Q("Combien de muscles faut-il approximativement pour sourire, selon l’estimation populaire ?",17,"muscles","L’estimation populaire est d’environ 17 muscles."),
 Q("Combien de degrés compte un angle droit ?",90,"degrés","Un angle droit mesure 90 degrés."),
 Q("Combien de degrés compte la somme des angles d’un triangle ?",180,"degrés","La somme des angles d’un triangle vaut 180 degrés."),
 Q("Combien de degrés compte un tour complet ?",360,"degrés","Un tour complet vaut 360 degrés."),
 Q("Combien de zéros compte un milliard écrit en chiffres ?",9,"zéros","Un milliard s’écrit 1 000 000 000, avec neuf zéros."),
 Q("Combien de zéros compte un million écrit en chiffres ?",6,"zéros","Un million s’écrit 1 000 000, avec six zéros."),
 Q("Combien de faces possède un dé classique ?",6,"faces","Un dé classique possède six faces."),
 Q("Quelle est la somme des faces opposées d’un dé classique ?",7,"points","Les faces opposées d’un dé classique totalisent sept."),
 Q("Combien de points compte au maximum un dé classique ?",6,"points","Le maximum est de six points."),
 Q("Combien de boules numérotées compte le Loto français, hors numéro chance ?",49,"boules","Le Loto français utilise 49 boules numérotées."),
 Q("Combien de numéros faut-il cocher au Loto français, hors numéro chance ?",5,"numéros","Il faut cocher cinq numéros, plus le numéro chance."),
 Q("Combien de cases compte un plateau de Monopoly ?",40,"cases","Le plateau du Monopoly compte 40 cases."),
 Q("Combien de pions possède chaque joueur au jeu des Petits Chevaux ?",4,"pions","Chaque joueur possède quatre pions.")
];
const HISTOIRE=[
 ...[["la chute de l’Empire romain d’Occident",476],["le sacre de Charlemagne comme empereur",800],["la bataille de Hastings",1066],["la prise de la Bastille",1789],["la proclamation de la Première République française",1792],["le sacre de Napoléon Ier",1804],["la bataille de Waterloo",1815],["l’abolition de l’esclavage dans les colonies françaises",1848],["la proclamation de la Troisième République",1870],["l’achèvement de la tour Eiffel pour l’Exposition universelle",1889],["la loi française de séparation des Églises et de l’État",1905],["le début de la Première Guerre mondiale",1914],["l’armistice de la Première Guerre mondiale",1918],["le krach boursier de Wall Street",1929],["le début de la Seconde Guerre mondiale en Europe",1939],["l’appel du 18 juin du général de Gaulle",1940],["le débarquement en Normandie",1944],["la capitulation de l’Allemagne nazie",1945],["la création de l’Organisation des Nations unies",1945],["le premier pas de l’être humain sur la Lune",1969],["la chute du mur de Berlin",1989],["la dissolution de l’Union soviétique",1991],["l’entrée en circulation des pièces et billets en euros",2002],["les attentats du 11 septembre aux États-Unis",2001],["la fondation de Rome, selon la tradition (avant notre ère)",753],["la mort de Jules César (avant notre ère)",44],["la bataille d’Alésia (avant notre ère)",52],["la découverte de l’Amérique par Christophe Colomb",1492],["la publication des 95 thèses de Martin Luther",1517],["le massacre de la Saint-Barthélemy",1572]].map(([s,y])=>Q(`En quelle année ${/^les /.test(s)?"ont":"a"} eu lieu ${s} ?`,y,"année",`C’était en ${y}${s.includes("avant notre ère")?" avant notre ère":""}.`)),
 ...[["l’indépendance des États-Unis",1776],["la Révolution d’Octobre en Russie",1917],["la fondation de la République populaire de Chine",1949],["l’indépendance de l’Inde",1947],["la création de l’État d’Israël",1948],["la guerre de Corée (début)",1950],["la crise des missiles de Cuba",1962],["l’assassinat de John F. Kennedy",1963],["la fin de la guerre du Vietnam avec la chute de Saïgon",1975],["la réunification de l’Allemagne",1990],["la signature du traité de Maastricht",1992],["l’abolition de la peine de mort en France",1981],["le droit de vote des femmes en France (ordonnance)",1944],["la légalisation de l’interruption volontaire de grossesse en France (loi Veil)",1975],["les accords d’Évian mettant fin à la guerre d’Algérie",1962],["la création de la Cinquième République française",1958],["la première élection présidentielle française au suffrage universel direct (premier scrutin)",1965],["la construction du mur de Berlin",1961],["le premier vol spatial habité de Youri Gagarine",1961],["le premier satellite artificiel, Spoutnik 1",1957],["la découverte de la pénicilline par Alexander Fleming",1928],["la publication de la théorie de la relativité restreinte d’Einstein",1905],["la publication de L’Origine des espèces de Darwin",1859],["la première photographie permanente de Nicéphore Niépce (vue depuis la fenêtre)",1827],["l’invention du téléphone par Alexander Graham Bell (brevet)",1876],["le premier vol motorisé des frères Wright",1903],["l’ouverture du canal de Suez",1869],["l’ouverture du canal de Panama",1914],["la première ascension de l’Everest par Edmund Hillary et Tenzing Norgay",1953],["le naufrage du Titanic",1912]].map(([s,y])=>Q(`En quelle année situe-t-on ${s} ?`,y,"année",`C’était en ${y}.`))
];
const VIE=[
 ...[["de coton",1],["de cuir",2],["de froment",3],["de cire",4],["de bois",5],["de chypre",6],["de laine",7],["de coquelicot",8],["de faïence",9],["d’étain",10],["de corail",11],["de soie",12],["de muguet",13],["de plomb",14],["de cristal",15],["de saphir",16],["de rose",17],["de turquoise",18],["de cretonne",19],["de porcelaine",20],["d’argent",25],["de perle",30],["d’émeraude",40],["d’or",50],["de diamant",60]].map(([s,n])=>Q(`Combien d’années de mariage célèbre-t-on lors des noces ${s} ?`,n,"années",`Les noces ${s} correspondent à ${n} ans de mariage.`)),
 ...[["janvier",31],["février lors d’une année bissextile",29],["mars",31],["avril",30],["mai",31],["juin",30],["juillet",31],["août",31],["septembre",30],["octobre",31],["novembre",30],["décembre",31]].map(([s,n])=>Q(`Combien de jours compte le mois de ${s} ?`,n,"jours",`Le mois de ${s} compte ${n} jours.`)),
 Q("Quel jour de décembre fête-t-on Noël ?",25,"décembre","Noël se fête le 25 décembre."),
 Q("Quel jour de janvier souhaite-t-on la bonne année ?",1,"janvier","Le jour de l’An est le 1er janvier."),
 Q("Quel jour de mai fête-t-on traditionnellement le muguet et le travail en France ?",1,"mai","Le 1er mai est la fête du Travail et du muguet."),
 Q("Quel jour de juillet célèbre-t-on la fête nationale française ?",14,"juillet","La fête nationale française est le 14 juillet."),
 Q("Quel jour de novembre fête-t-on la Toussaint ?",1,"novembre","La Toussaint est le 1er novembre."),
 Q("Quel jour de novembre commémore-t-on l’armistice de 1918 en France ?",11,"novembre","L’armistice est commémoré le 11 novembre."),
 Q("Quel jour de février célèbre-t-on la Saint-Valentin ?",14,"février","La Saint-Valentin est le 14 février."),
 Q("Quel jour d’octobre fête-t-on Halloween ?",31,"octobre","Halloween se fête le 31 octobre."),
 Q("Combien de langues officielles compte la Suisse au niveau fédéral ?",4,"langues","La Suisse compte quatre langues nationales et officielles au niveau fédéral, le romanche étant officiel pour les rapports avec ses locuteurs."),
 Q("Combien de langues officielles compte la Belgique ?",3,"langues","La Belgique compte trois langues officielles : le néerlandais, le français et l’allemand."),
 Q("Combien de langues officielles compte le Canada au niveau fédéral ?",2,"langues","Le Canada compte deux langues officielles fédérales : l’anglais et le français."),
 Q("Combien de langues officielles compte le Luxembourg ?",3,"langues","Le Luxembourg compte trois langues officielles : le luxembourgeois, le français et l’allemand."),
 Q("À quel âge devient-on majeur en France ?",18,"ans","La majorité légale est fixée à 18 ans en France."),
 Q("Combien de jours de congés payés annuels minimum prévoit le droit français pour un salarié à temps plein ?",25,"jours ouvrés","Le minimum est de 25 jours ouvrés, soit cinq semaines."),
 Q("Combien d’heures compte la durée légale hebdomadaire du travail en France ?",35,"heures","La durée légale est de 35 heures par semaine."),
 Q("Combien de fuseaux horaires différents utilise la France, outre-mer compris ?",12,"fuseaux","Avec l’outre-mer, la France utilise 12 fuseaux horaires : c’est le record du monde."),
 Q("Combien de couleurs compte le drapeau français ?",3,"couleurs","Le drapeau français compte trois couleurs : bleu, blanc et rouge."),
 Q("Combien d’étoiles compte le drapeau européen ?",12,"étoiles","Le drapeau européen compte douze étoiles."),
 Q("Combien de continents distingue-t-on traditionnellement dans l’enseignement français ?",7,"continents","On distingue traditionnellement sept continents, en séparant l’Amérique du Nord et l’Amérique du Sud."),
 Q("Combien d’océans distingue-t-on aujourd’hui dans la classification internationale ?",5,"océans","On distingue cinq océans, dont l’océan Austral."),
 Q("Combien de signes compte le zodiaque occidental ?",12,"signes","Le zodiaque occidental compte douze signes."),
 Q("Combien de saisons compte une année sous nos latitudes ?",4,"saisons","Une année compte quatre saisons."),
 Q("Combien de points cardinaux principaux distingue-t-on ?",4,"points","On distingue quatre points cardinaux : nord, sud, est et ouest.")
];

const MONDE=[
 Q("Combien d’États membres compte l’Organisation des Nations unies ?",193,"États membres","L’ONU compte 193 États membres."),
 Q("Combien de pays compte l’Union européenne ?",27,"pays","L’Union européenne compte 27 pays membres."),
 Q("Combien de députés siègent à l’Assemblée nationale française ?",577,"députés","L’Assemblée nationale compte 577 députés."),
 Q("Combien de sénateurs siègent au Sénat français ?",348,"sénateurs","Le Sénat compte 348 sénateurs."),
 Q("Combien de régions compte la France, outre-mer compris ?",18,"régions","La France compte 18 régions, dont cinq d’outre-mer."),
 Q("Combien de départements compte la France, outre-mer compris ?",101,"départements","La France compte 101 départements."),
 Q("Combien d’États fédérés compte les États-Unis ?",50,"États","Les États-Unis comptent 50 États."),
 Q("Combien de cantons compte la Suisse ?",26,"cantons","La Suisse compte 26 cantons."),
 Q("Combien de Länder compte l’Allemagne ?",16,"Länder","L’Allemagne compte 16 Länder."),
 Q("Combien de provinces compte le Canada ?",10,"provinces","Le Canada compte dix provinces et trois territoires."),
 Q("Combien de territoires compte le Canada ?",3,"territoires","Le Canada compte trois territoires."),
 Q("Combien d’États fédérés compte l’Australie ?",6,"États","L’Australie compte six États et deux territoires continentaux principaux."),
 Q("Combien de communautés autonomes compte l’Espagne ?",17,"communautés","L’Espagne compte 17 communautés autonomes."),
 Q("Combien de régions administratives compte l’Italie ?",20,"régions","L’Italie compte 20 régions."),
 Q("Combien de nations constitutives compte le Royaume-Uni ?",4,"nations","Le Royaume-Uni réunit quatre nations constitutives."),
 Q("Combien de membres permanents compte le Conseil de sécurité de l’ONU ?",5,"membres permanents","Le Conseil de sécurité compte cinq membres permanents."),
 Q("Combien de membres au total compte le Conseil de sécurité de l’ONU ?",15,"membres","Le Conseil de sécurité compte 15 membres."),
 Q("Combien de juges siègent à la Cour internationale de justice ?",15,"juges","La Cour internationale de justice compte 15 juges."),
 Q("Combien de membres compte le Conseil constitutionnel français, hors anciens présidents de la République ?",9,"membres","Le Conseil constitutionnel compte neuf membres nommés."),
 Q("Quelle est la durée du mandat d’un député français ?",5,"ans","Un député est élu pour cinq ans."),
 Q("Quelle est la durée du mandat d’un sénateur français ?",6,"ans","Un sénateur est élu pour six ans."),
 Q("Quelle est la durée du mandat du président de la République française ?",5,"ans","Le mandat présidentiel français dure cinq ans."),
 Q("Quelle est la durée du mandat d’un maire en France ?",6,"ans","Le mandat municipal dure six ans."),
 Q("Combien de pays ont fondé la Communauté économique européenne en 1957 ?",6,"pays","Six pays ont signé le traité de Rome en 1957."),
 Q("Combien de pays ont signé la Charte des Nations unies en 1945 ?",50,"pays","Cinquante pays ont signé la Charte à San Francisco en 1945."),
 ...[["l’adhésion de la Suède à l’OTAN",2024],["la signature du traité de Rome créant la Communauté économique européenne",1957],["la signature des accords de Schengen",1985],["l’entrée en vigueur du traité de Lisbonne",2009],["la création de l’OTAN",1949],["la création du Fonds monétaire international (accords de Bretton Woods)",1944],["la création de la Banque mondiale (accords de Bretton Woods)",1944],["la création de l’Organisation mondiale de la santé",1948],["l’entrée en vigueur de l’acte fondateur de l’Unesco",1946],["la création de l’Organisation mondiale du commerce",1995],["la signature de la Déclaration universelle des droits de l’homme",1948],["la signature de la Convention de Genève relative aux prisonniers de guerre (convention actuelle)",1949],["la création du Conseil de l’Europe",1949],["le premier élargissement de la Communauté économique européenne",1973],["l’adhésion de l’Espagne et du Portugal à la Communauté européenne",1986],["l’adhésion de la Suisse à l’ONU",2002],["l’entrée en vigueur de l’euro comme monnaie scripturale",1999],["l’entrée de la Croatie dans l’Union européenne",2013],["la création de la Cour pénale internationale (entrée en vigueur du statut de Rome)",2002],["la signature de l’accord de Paris sur le climat",2015]].map(([s,y])=>Q(`En quelle année situe-t-on ${s} ?`,y,"année",`C’était en ${y}.`)),
 ...[["le Japon",47,"préfectures"],["le Mexique, Mexico compris",32,"entités fédératives"],["le Brésil, district fédéral non compris",26,"États"],["l’Inde",28,"États"],["le Pakistan",4,"provinces"],["la Turquie",81,"provinces"],["l’Argentine, ville de Buenos Aires non comprise",23,"provinces"],["l’Afrique du Sud",9,"provinces"],["le Nigeria",36,"États"],["l’Éthiopie, villes-charte non comprises",12,"régions"],["la Pologne",16,"voïvodies"],["les Pays-Bas",12,"provinces"],["la Suède",21,"comtés"],["la Norvège, après la réforme de 2024",15,"comtés"],["le Danemark",98,"communes"]].map(([s,n,u])=>Q(`Combien ${/^[ÉEée]/.test(u)?"d’":"de "}${u} ${/^les /.test(s)?"comptent":"compte"} ${s} ?`,n,u,`On en compte ${fmt(n)}.`))
];
const SCIENCES=[
 ...["hydrogène","hélium","lithium","béryllium","bore","carbone","azote","oxygène","fluor","néon","sodium","magnésium","aluminium","silicium","phosphore","soufre","chlore","argon","potassium","calcium","scandium","titane","vanadium","chrome","manganèse","fer","cobalt","nickel","cuivre","zinc"].map((el,i)=>Q(`Quel est le numéro atomique de l’élément « ${el} » ?`,i+1,"n° atomique",`Le numéro atomique ${/^[aho]/.test(el)?"de l’":"du "}${el} est ${i+1}.`)),
 ...[["Mercure",57.9],["Vénus",108.2],["la Terre",149.6],["Mars",227.9],["Jupiter",778.5],["Saturne",1434],["Uranus",2871],["Neptune",4495]].map(([p,d])=>Q(`Quelle est la distance moyenne ${p==="la Terre"?"de la Terre":p==="Mercure"||p==="Mars"||p==="Jupiter"||p==="Saturne"||p==="Uranus"||p==="Neptune"?"de "+p:"de "+p} au Soleil ?`,d,"millions de km",`La distance moyenne est d’environ ${fmt(d)} millions de km.`)),
 Q("Quelle est la vitesse de la lumière dans le vide, arrondie au km/s près ?",299792,"km/s","La vitesse de la lumière dans le vide est de 299 792 km/s environ."),
 Q("À quelle température l’eau bout-elle au niveau de la mer, en degrés Celsius ?",100,"°C","Au niveau de la mer, l’eau bout à 100 °C."),
 Q("À quelle température l’eau pure gèle-t-elle, en degrés Celsius ?",0,"°C","L’eau pure gèle à 0 °C à pression normale."),
 Q("Quelle est la valeur approximative de l’accélération de la pesanteur à la surface de la Terre ?",9.81,"m/s²","Elle vaut environ 9,81 m/s²."),
 Q("Combien de minutes met approximativement la lumière du Soleil à atteindre la Terre ?",8.3,"minutes","La lumière du Soleil met environ 8 minutes et 20 secondes à nous parvenir."),
 Q("Quel est le diamètre approximatif de la Terre à l’équateur ?",12756,"km","Le diamètre équatorial de la Terre est d’environ 12 756 km."),
 Q("Quelle est la circonférence approximative de la Terre à l’équateur ?",40075,"km","La circonférence équatoriale est d’environ 40 075 km."),
 Q("Quelle est la distance moyenne de la Terre à la Lune ?",384400,"km","La distance moyenne Terre-Lune est d’environ 384 400 km."),
 Q("Combien de jours met la Terre à accomplir une révolution autour du Soleil, arrondi au jour près ?",365,"jours","La Terre met environ 365 jours et un quart."),
 Q("Combien d’heures met la Terre à tourner sur elle-même, arrondi à l’heure près ?",24,"heures","La rotation terrestre dure environ 24 heures."),
 Q("Combien de chromosomes compte une cellule humaine ordinaire ?",46,"chromosomes","Une cellule humaine ordinaire compte 46 chromosomes."),
 Q("Combien de paires de chromosomes compte une cellule humaine ordinaire ?",23,"paires","On compte 23 paires de chromosomes."),
 Q("Combien de planètes compte le Système solaire selon la classification actuelle ?",8,"planètes","Le Système solaire compte huit planètes."),
 Q("Combien de lunes possède Mars ?",2,"lunes","Mars possède deux lunes : Phobos et Déimos."),
 Q("Quelle est la température de surface approximative de Vénus ?",464,"°C","La surface de Vénus avoisine les 464 °C."),
 Q("Quelle est l’altitude approximative de la ligne de Kármán, limite conventionnelle de l’espace ?",100,"km","La ligne de Kármán se situe à 100 km d’altitude."),
 Q("Combien de grammes pèse un litre d’eau pure à 4 °C, approximativement ?",1000,"grammes","Un litre d’eau pure pèse environ 1 000 grammes."),
 Q("Combien de grammes pèse environ un litre d’air au niveau de la mer ?",1.2,"grammes","Un litre d’air pèse environ 1,2 gramme."),
 Q("Combien de secondes met le son à parcourir environ un kilomètre dans l’air ?",3,"secondes","Le son parcourt environ un kilomètre en trois secondes."),
 Q("Quelle est la vitesse approximative du son dans l’air à 20 °C ?",343,"m/s","Le son se propage à environ 343 m/s dans l’air à 20 °C."),
 Q("Combien de watts consomme approximativement une ampoule LED domestique courante ?",10,"watts","Une ampoule LED courante consomme environ 10 watts."),
 Q("Quelle est la tension nominale du réseau électrique domestique en France ?",230,"volts","Le réseau domestique français est en 230 volts.")
];

/* ---------- les 9 thèmes et leur médaille ---------- */
const CATS=[
 {id:"sport",n:"Sport",l:"Terrains et records",c:"#f0394a",qs:SPORT},
 {id:"geo",n:"Géographie",l:"Pays, fleuves, sommets",c:"#3b82f6",qs:GEO},
 {id:"ecran",n:"Ciné & musique",l:"Films, albums, scène",c:"#ec4899",qs:ECRAN},
 {id:"lettres",n:"Arts & lettres",l:"Livres et tableaux",c:"#14b8a6",qs:LETTRES},
 {id:"insolite",n:"Insolite",l:"Chiffres étonnants",c:"#22c55e",qs:INSOLITE},
 {id:"histoire",n:"Histoire",l:"Les grandes dates",c:"#d97706",qs:HISTOIRE},
 {id:"vie",n:"Quotidien",l:"Coutumes et calendrier",c:"#a855f7",qs:VIE},
 {id:"monde",n:"Le monde",l:"États et institutions",c:"#facc15",qs:MONDE},
 {id:"sciences",n:"Sciences",l:"Nature et univers",c:"#06b6d4",qs:SCIENCES}
];
