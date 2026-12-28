"use strict";
/* =====================================================================
   BINGOMOTS — les thèmes, les contraintes et la comparaison des mots
   Un thème s'écrit : nom | dessin | réponses, de la plus évidente à la moins évidente.
   Pour ajouter un thème, copiez une ligne et changez le texte.
   ===================================================================== */
const THEMES=`
Instrument de musique|trumpet|Piano,Guitare,Trompette,Violon,Flûte,Batterie,Saxophone,Harpe,Clarinette,Accordéon,Trombone,Violoncelle,Harmonica,Banjo,Mandoline,Orgue
Animal de la ferme|cow|Vache,Poule,Cochon,Cheval,Mouton,Chèvre,Âne,Canard,Lapin,Dinde,Oie,Coq,Taureau,Agneau,Poussin,Chien
Dans un frigo|fridge|Lait,Fromage,Beurre,Œufs,Yaourt,Jambon,Salade,Tomate,Carotte,Jus,Crème,Confiture,Viande,Poisson,Chocolat,Mayonnaise
Chose qui fait peur|ghost|Fantôme,Araignée,Serpent,Monstre,Orage,Vampire,Squelette,Loup,Requin,Clown,Cauchemar,Ombre,Guêpe,Chauve-souris,Noir,Bruit
À acheter si tu gagnes au loto|diamond|Maison,Voiture,Voyage,Bateau,Île,Château,Diamant,Montre,Avion,Villa,Piscine,Restaurant,Appartement,Yacht,Cheval,Voilier
Métier avec un uniforme|cap|Policier,Pompier,Militaire,Pilote,Facteur,Cuisinier,Juge,Gendarme,Marin,Douanier,Chirurgien,Vigile,Infirmière,Hôtesse,Éboueur,Agent
Légume qui n'est pas vert|🥕|Carotte,Tomate,Aubergine,Potiron,Radis,Betterave,Oignon,Poivron,Navet,Maïs,Chou-fleur,Courge,Patate,Artichaut,Champignon,Panais
« J'aimerais avoir plus de… »|gift|Temps,Argent,Vacances,Chance,Amis,Sommeil,Énergie,Confiance,Liberté,Patience,Talent,Style,Calme,Force,Idées,Succès
Marque d'eau|💧|Évian,Volvic,Perrier,Vittel,Contrex,Badoit,Cristaline,Quézac,Salvetat,Thonon,Wattwiller,Abatilles,Châteldon,Orezza,Plancoët,Carola
Typique du Nord de la France|🍟|Frites,Bière,Maroilles,Braderie,Welsh,Carbonnade,Gaufre,Moules,Chicon,Bêtise,Beffroi,Géants,Ducasse,Spéculoos,Terril,Potjevleesch
Métier que les enfants rêvent de faire|rocket|Astronaute,Pompier,Vétérinaire,Footballeur,Pilote,Docteur,Professeur,Policier,Chanteur,Acteur,Boulanger,Danseuse,Pirate,Explorateur,Magicien,Cuisinier
Marque de montres|⌚|Rolex,Swatch,Cartier,Omega,Seiko,Casio,Fossil,Tissot,Longines,Breitling,Hublot,Festina,Lip,Guess,Armani,Tag Heuer
Sur internet|💻|Vidéo,Photo,Message,Site,Application,Réseau,E-mail,Commentaire,Like,Abonné,Live,Podcast,Forum,Blog,Emoji,Chat
Arbre|palm|Chêne,Pin,Sapin,Érable,Bouleau,Platane,Marronnier,Olivier,Palmier,Cerisier,Pommier,Saule,Frêne,Hêtre,Tilleul,Cèdre
Fruit|🍓|Pomme,Banane,Orange,Fraise,Citron,Poire,Raisin,Pêche,Melon,Ananas,Mangue,Kiwi,Cerise,Abricot,Prune,Figue
Sport olympique|🏅|Natation,Athlétisme,Judo,Football,Boxe,Escrime,Aviron,Cyclisme,Gymnastique,Tennis,Basket,Handball,Volley,Équitation,Voile,Tir
Dans une valise|🧳|T-shirt,Pantalon,Chaussures,Maillot,Serviette,Pyjama,Robe,Chaussettes,Lunettes,Crème,Chargeur,Livre,Casquette,Short,Veste,Brosse
À la plage|🏖️|Sable,Mer,Parasol,Serviette,Glace,Coquillage,Crabe,Vague,Soleil,Maillot,Seau,Château,Bateau,Crème,Lunettes,Volley
Couleur|🎨|Rouge,Bleu,Vert,Jaune,Orange,Violet,Rose,Noir,Blanc,Gris,Marron,Turquoise,Beige,Doré,Argenté,Bordeaux
Ville française|🗼|Paris,Lyon,Marseille,Bordeaux,Nantes,Lille,Toulouse,Nice,Strasbourg,Rennes,Grenoble,Dijon,Angers,Reims,Toulon,Montpellier
Pays|🌍|France,Italie,Espagne,Portugal,Belgique,Suisse,Canada,Japon,Brésil,Maroc,Grèce,Irlande,Suède,Norvège,Mexique,Australie
Plat français|🍲|Blanquette,Ratatouille,Quiche,Crêpes,Cassoulet,Bouillabaisse,Pot-au-feu,Aligot,Gratin,Tartiflette,Escargots,Magret,Coq au vin,Soupe,Salade niçoise,Bœuf bourguignon
Dessert|🍰|Tiramisu,Éclair,Macaron,Tarte,Glace,Chocolat,Crème brûlée,Millefeuille,Profiterole,Flan,Mousse,Cheesecake,Brownie,Cookie,Beignet,Paris-Brest
Boisson chaude|☕|Café,Thé,Chocolat,Tisane,Cappuccino,Espresso,Latte,Matcha,Infusion,Chicorée,Moka,Lait chaud,Bouillon,Verveine,Menthe,Citron chaud
Animal sauvage|🦁|Lion,Éléphant,Tigre,Girafe,Zèbre,Rhinocéros,Hippopotame,Loup,Ours,Renard,Singe,Crocodile,Panthère,Guépard,Koala,Panda
Oiseau|🦜|Pigeon,Moineau,Corbeau,Chouette,Aigle,Perroquet,Canard,Cygne,Hirondelle,Merle,Rouge-gorge,Flamant,Pingouin,Autruche,Faucon,Pic vert
Dans la cuisine|🍳|Four,Frigo,Évier,Table,Chaise,Assiette,Verre,Couteau,Fourchette,Cuillère,Poêle,Casserole,Robinet,Placard,Hotte,Balance
Vêtement|👕|Pantalon,Robe,Manteau,Pull,T-shirt,Jean,Jupe,Veste,Chemise,Short,Écharpe,Gants,Bonnet,Chaussettes,Pyjama,Maillot
Moyen de transport|🚲|Voiture,Train,Avion,Vélo,Bateau,Bus,Métro,Tramway,Moto,Trottinette,Hélicoptère,Camion,Taxi,Ferry,Skate,Cheval
Émotion|😍|Joie,Colère,Peur,Tristesse,Surprise,Honte,Fierté,Amour,Jalousie,Stress,Calme,Ennui,Dégoût,Espoir,Confiance,Timidité
Dans un bureau|🖇️|Ordinateur,Chaise,Bureau,Imprimante,Téléphone,Clavier,Souris,Écran,Stylo,Cahier,Agenda,Plante,Classeur,Lampe,Post-it,Machine à café
Au cinéma|🎬|Film,Popcorn,Écran,Acteur,Siège,Billet,Affiche,Comédie,Drame,Thriller,Animation,Caméra,Scénario,Réalisateur,Salle,Projecteur
Prénom de fille|👧|Marie,Emma,Léa,Jade,Louise,Chloé,Alice,Lina,Mia,Anna,Julie,Sophie,Camille,Manon,Élise,Nina
Prénom de garçon|👦|Louis,Hugo,Gabriel,Raphaël,Arthur,Jules,Adam,Noah,Liam,Ethan,Paul,Antoine,Thomas,Lucas,Nathan,Maxime
Fleur|🌷|Rose,Tulipe,Marguerite,Tournesol,Lys,Orchidée,Pivoine,Violette,Jasmin,Lavande,Iris,Dahlia,Coquelicot,Camélia,Hortensia,Muguet
Dans le ciel|🌈|Soleil,Lune,Étoile,Nuage,Avion,Oiseau,Arc-en-ciel,Planète,Comète,Fusée,Hélicoptère,Montgolfière,Pluie,Neige,Orage,Éclair
À Noël|🎄|Sapin,Cadeau,Père Noël,Guirlande,Bûche,Crèche,Renne,Lutin,Étoile,Boule,Chocolat,Neige,Bougie,Calendrier,Chaussette,Dinde
Métier de la santé|🩺|Médecin,Infirmière,Chirurgien,Dentiste,Pharmacien,Sage-femme,Psychologue,Orthophoniste,Podologue,Radiologue,Ambulancier,Opticien,Diététicien,Kinésithérapeute,Anesthésiste,Aide-soignant
Dans un jardin|🌻|Fleur,Arbre,Herbe,Banc,Table,Arrosoir,Tondeuse,Potager,Haie,Fontaine,Parasol,Chaise,Terre,Graine,Buisson,Allée
Chose ronde|ball|Ballon,Assiette,Roue,Lune,Soleil,Orange,Pièce,Bouton,Anneau,Bulle,Globe,Fromage,Disque,Volant,Perle,CD
Qui fait du bruit|📢|Klaxon,Tambour,Cloche,Sirène,Avion,Moto,Perceuse,Aspirateur,Tonnerre,Chien,Marteau,Sifflet,Radio,Téléphone,Corne,Feu d'artifice
À l'école|🎒|Maître,Tableau,Cahier,Stylo,Crayon,Gomme,Règle,Cartable,Livre,Cour,Récréation,Devoirs,Dictée,Calcul,Carte,Globe
Dans la salle de bain|🛁|Douche,Baignoire,Lavabo,Miroir,Serviette,Savon,Shampoing,Toilettes,Robinet,Peigne,Sèche-cheveux,Crème,Parfum,Rasoir,Éponge,Brosse à dents
Avec une balle|ball|Football,Tennis,Golf,Basket,Handball,Volley,Rugby,Billard,Ping-pong,Pétanque,Bowling,Baseball,Hockey,Squash,Pelote,Water-polo
Au marché|🧺|Fromage,Fruits,Légumes,Poisson,Viande,Fleurs,Pain,Miel,Œufs,Herbes,Olives,Charcuterie,Confiture,Champignons,Volaille,Épices
Dans l'espace|rocket|Lune,Mars,Étoile,Planète,Fusée,Astronaute,Soleil,Comète,Galaxie,Télescope,Satellite,Alien,Astéroïde,Orbite,Station,Univers
Au petit déjeuner|🥐|Croissant,Tartine,Confiture,Café,Céréales,Yaourt,Fruit,Pain au chocolat,Brioche,Œuf,Beurre,Miel,Thé,Compote,Pancake,Jus d'orange
Objet en bois|🪵|Table,Chaise,Porte,Planche,Cuillère,Crayon,Armoire,Étagère,Banc,Lit,Parquet,Cadre,Jouet,Bateau,Baguette,Échelle
Animal de compagnie|cat|Chien,Chat,Lapin,Hamster,Poisson,Perroquet,Tortue,Cochon d'Inde,Souris,Canari,Furet,Serpent,Perruche,Rat,Cheval,Gerbille
Au fast-food|burger|Hamburger,Frites,Nuggets,Soda,Ketchup,Glace,Sauce,Milkshake,Cheeseburger,Plateau,Salade,Paille,Mayonnaise,Wrap,Serviette,Menu
Super-pouvoir|💪|Voler,Invisibilité,Force,Télépathie,Vitesse,Téléportation,Immortalité,Feu,Magie,Glace,Élasticité,Laser,Métamorphose,Guérison,Télékinésie,Respirer sous l'eau
Dans une fête d'anniversaire|🎂|Gâteau,Bougie,Cadeau,Ballon,Musique,Ami,Invité,Bonbon,Jeu,Danse,Champagne,Photo,Carte,Surprise,Guirlande,Confetti
Garniture de pizza|🍕|Fromage,Jambon,Champignon,Olive,Mozzarella,Tomate,Chorizo,Anchois,Oignon,Poivron,Ananas,Saumon,Merguez,Chèvre,Basilic,Œuf
Fromage|🧀|Camembert,Brie,Roquefort,Comté,Emmental,Mozzarella,Chèvre,Reblochon,Raclette,Gruyère,Munster,Parmesan,Cantal,Maroilles,Beaufort,Feta
Dans un sac à main|👜|Portefeuille,Clés,Téléphone,Mouchoir,Rouge à lèvres,Lunettes,Papiers,Stylo,Miroir,Parfum,Chewing-gum,Agenda,Crème,Chargeur,Monnaie,Médicament
Animal marin|🐬|Dauphin,Baleine,Requin,Poulpe,Méduse,Tortue,Crabe,Orque,Phoque,Hippocampe,Étoile de mer,Raie,Homard,Thon,Murène,Otarie
Insecte ou petite bête|🐞|Mouche,Abeille,Moustique,Fourmi,Papillon,Guêpe,Araignée,Coccinelle,Sauterelle,Libellule,Cafard,Puce,Scarabée,Frelon,Chenille,Mille-pattes
Partie du corps|🦵|Bras,Jambe,Tête,Main,Pied,Nez,Œil,Bouche,Oreille,Doigt,Ventre,Genou,Dos,Épaule,Coude,Cheville
Loisir du dimanche|🛋️|Lecture,Sieste,Cinéma,Promenade,Sport,Cuisine,Télévision,Jardinage,Jeux,Vélo,Musée,Musique,Brocante,Bricolage,Piscine,Pêche
Chez le boulanger|🥖|Baguette,Croissant,Pain,Brioche,Éclair,Pain au chocolat,Tarte,Sandwich,Chausson aux pommes,Chouquette,Flan,Quiche,Farine,Four,Millefeuille,Religieuse
Outil|🔨|Marteau,Tournevis,Scie,Perceuse,Pince,Clé,Mètre,Hache,Pelle,Niveau,Râteau,Lime,Ciseaux,Pinceau,Échelle,Rabot
Personnage de conte|🧚|Princesse,Loup,Sorcière,Roi,Fée,Prince,Dragon,Ogre,Reine,Cendrillon,Blanche-Neige,Chaperon rouge,Nain,Géant,Chat botté,Chevalier
Dans un hôpital|🏥|Médecin,Lit,Infirmière,Malade,Seringue,Ambulance,Urgences,Chirurgien,Médicament,Pansement,Brancard,Blouse,Masque,Radio,Perfusion,Stéthoscope
Chose qui se perd|🔑|Clés,Téléphone,Temps,Chaussette,Argent,Mémoire,Parapluie,Lunettes,Cheveux,Portefeuille,Gant,Télécommande,Patience,Équilibre,Pari,Poids
Chose rouge|❤️|Tomate,Sang,Cerise,Fraise,Cœur,Rose,Pompier,Coquelicot,Vin,Feu,Ferrari,Piment,Père Noël,Coccinelle,Framboise,Rubis
Chose jaune|🍋|Soleil,Citron,Banane,Poussin,Tournesol,Or,Taxi,Maïs,Poste,Abeille,Moutarde,Jonquille,Ananas,Miel,Post-it,Mimosa
Chose froide|❄️|Glace,Neige,Glaçon,Hiver,Congélateur,Frigo,Igloo,Pôle Nord,Banquise,Vent,Sorbet,Iceberg,Montagne,Douche,Eau,Givre
À la montagne|⛰️|Ski,Neige,Chalet,Randonnée,Raclette,Sapin,Marmotte,Luge,Refuge,Téléski,Fondue,Glacier,Télésiège,Vache,Sommet,Lac
Au camping|⛺|Tente,Duvet,Matelas,Caravane,Barbecue,Lampe,Moustique,Piscine,Réchaud,Douche,Glacière,Table,Chaise,Feu,Piquet,Camping-car
Sucrerie|🍬|Bonbon,Chocolat,Caramel,Sucette,Guimauve,Nougat,Barbe à papa,Réglisse,Chewing-gum,Praline,Dragée,Gaufrette,Pâte de fruits,Macaron,Biscuit,Fraise
Danse|💃|Valse,Tango,Salsa,Rock,Hip-hop,Classique,Flamenco,Zumba,Samba,Charleston,Polka,Country,Disco,Bachata,Madison,Claquettes
Raison d'être en retard|⏰|Embouteillage,Réveil,Panne,Grève,Accident,Train,Pluie,Oubli,Neige,Enfant,Métro,Clés,Travaux,Maladie,Téléphone,Douche
Dans un château|🏰|Roi,Reine,Tour,Donjon,Trône,Chevalier,Pont-levis,Princesse,Cachot,Fantôme,Armure,Jardin,Remparts,Escalier,Salle de bal,Cheminée
À faire quand il pleut|☔|Lire,Dormir,Cinéma,Jeux,Cuisiner,Télévision,Puzzle,Ménage,Dessiner,Shopping,Musée,Gâteau,Bricoler,Ranger,Sieste,Musique
Capitale|🏛️|Paris,Londres,Madrid,Rome,Berlin,Lisbonne,Bruxelles,Tokyo,Athènes,Dublin,Vienne,Amsterdam,Oslo,Pékin,Moscou,Stockholm
`.trim().split("\n").map(l=>{const [nom,ico,mots]=l.split("|");return{nom,ico,mots:mots.split(",")}});
/* Les 12 objets brillants : planche (1 ou 2), position horizontale et verticale dans l'image */
const OBJETS={ghost:[1,0,0],fridge:[1,50,0],cow:[1,100,0],trumpet:[1,0,100],diamond:[1,50,100],cap:[1,100,100],burger:[2,0,0],rocket:[2,50,0],ball:[2,100,0],palm:[2,0,100],gift:[2,50,100],cat:[2,100,100]};

/* ---------- comparer deux mots ----------
   brut  : minuscules, sans accent, sans espace (sert aux contraintes)
   clef  : en plus, sans article, sans pluriel, et avec les mots jumeaux (sert à savoir si deux mots sont pareils) */
const sansAccent=t=>String(t||"").toLowerCase().replace(/œ/g,"oe").replace(/æ/g,"ae").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const sansArticle=t=>{const r=t.trim().replace(/^(?:les|le|la|une|un|des|du|de la|mon|ma|mes)\s+(?=\S)|^[ld][’'](?=\S)/i,"");return r||t};
const brut=t=>sansAccent(sansArticle(t)).replace(/[^a-z0-9]/g,"");
const JUMEAUX=[["velo","bicyclette","bicloune"],["frigo","refrigerateur","frigidaire"],["voiture","auto","automobile"],["television","tele","televiseur","tv"],["telephone","portable","smartphone","mobile"],["patate","pommedeterre"],["medecin","docteur"],["maitre","maitresse","professeur","prof","instituteur","institutrice"],["ordinateur","ordi","pc"],["internet","web","net"],["hamburger","burger"],["pieuvre","poulpe"],["toilette","wc"],["infirmiere","infirmier"],["boulanger","boulangere"],["policier","police","policiere"],["pompier","pompiere"],["footballeur","footballeuse"],["football","foot"],["basket","basketball"],["volley","volleyball"],["handball","hand"],["tshirt","teeshirt"],["photo","photographie"],["email","mail","courriel"],["agriculteur","fermier"],["cochon","porc"],["ane","anesse"],["painauchocolat","chocolatine"],["machineacafe","cafetiere"],["restaurant","resto"],["vacance","conge"],["danseuse","danseur"],["chanteur","chanteuse"],["acteur","actrice","comedien","comedienne"],["cuisinier","cuisiniere","chef"],["facteur","factrice"],["gendarme","gendarmerie"],["camescope","camera"],["tram","tramway"],["helicoptere","helico"],["shampoing","shampooing"],["cle","clef"],["chewinggum","chewing"],["loup","mechantloup"],["chaperonrouge","petitchaperonrouge"],["planete","planette"]];
const JUMEAU={};JUMEAUX.forEach(l=>l.forEach(m=>JUMEAU[m]=l[0]));
const clef=t=>{const c=sansAccent(sansArticle(t)).split(/[^a-z0-9]+/).filter(Boolean).map(m=>m.length>3?m.replace(/(?:s|x)$/,""):m).join("");return JUMEAU[c]||c};
/* Une seule lettre de différence (faute de frappe) dans un mot d'au moins 6 lettres */
function uneFaute(a,b){if(a[0]!==b[0]||Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const A=a.slice(i),B=b.slice(i);return A.slice(1)===B.slice(1)||A.slice(1)===B||A===B.slice(1)||(A[0]===B[1]&&A[1]===B[0]&&A.slice(2)===B.slice(2))}
const TOUTES=new Set(THEMES.flatMap(t=>t.mots.map(clef))); // deux vrais mots différents (cerise / cerisier) ne sont jamais confondus
const pareils=(a,b,memeTheme)=>{const x=clef(a),y=clef(b);return !!x&&(x===y||!!memeTheme&&!(TOUTES.has(x)&&TOUTES.has(y))&&uneFaute(x,y))};

/* ---------- les contraintes : phrase, difficulté de 1 à 3, vérification (n : lettres sans accent, w : mot écrit) ---------- */
const lettre=(t,d,re)=>({t,d,ok:n=>re.test(n)});
const CONTRAINTES=[lettre("Commence par une voyelle",1,/^[aeiouy]/),
 ...[..."AEIOS"].map(l=>lettre("Contient la lettre "+l,1,new RegExp(l,"i"))),lettre("Finit par la lettre E",1,/e$/),
 ...[..."RTLNM"].map(l=>lettre("Contient la lettre "+l,2,new RegExp(l,"i"))),lettre("Finit par la lettre S",2,/s$/),
 ...[..."CPMBST"].map(l=>lettre("Commence par la lettre "+l,2,new RegExp("^"+l,"i"))),
 {t:"Contient un accent",d:2,ok:(n,w)=>/[àâäéèêëîïôöùûüÿç]/i.test(w)},lettre("Commence par la lettre L",3,/^l/),
 ...[4,5,6,7].map(k=>lettre(`En ${k} lettres exactement`,3,new RegExp(`^.{${k}}$`))),lettre("Contient une double lettre",3,/(.)\1/),lettre("Ne contient pas la lettre E",3,/^[^e]+$/)];
const respecte=(c,w)=>CONTRAINTES[c].ok(brut(w),sansArticle(w));
