/* =====================================================================
   MOTS INTERDITS — les cartes
   Chaque ligne : le mot à faire deviner | les 5 mots qu'on n'a pas le droit de dire
   ===================================================================== */
const CARTES = `Plage|sable,mer,soleil,vacances,serviette
Pizza|Italie,fromage,tomate,four,pâte
Football|ballon,but,match,joueur,équipe
Chocolat|cacao,noir,lait,tablette,sucre
Avion|voler,ciel,pilote,aéroport,ailes
Hôpital|médecin,malade,infirmière,soigner,urgences
Anniversaire|gâteau,bougies,fête,âge,cadeau
Téléphone|appeler,portable,sonner,numéro,écran
Neige|blanc,froid,hiver,flocon,ski
Pompier|feu,camion,rouge,incendie,sauver
Dentiste|dents,carie,bouche,brosse,fraise
Vampire|sang,dents,nuit,Dracula,cou
Boulangerie|pain,baguette,croissant,boulanger,farine
Ordinateur|écran,clavier,souris,internet,portable
Mariage|mariée,robe,alliance,église,époux
Cinéma|film,écran,salle,popcorn,acteur
Piscine|nager,eau,maillot,plonger,bassin
Chat|miauler,animal,souris,poils,ronronner
Chien|aboyer,animal,os,niche,laisse
Noël|sapin,cadeaux,décembre,Père,neige
Professeur|école,élève,classe,cours,enseigner
Pirate|bateau,trésor,crochet,perroquet,mer
Château|roi,reine,tour,fort,princesse
Fantôme|drap,peur,hanté,esprit,mort
Banane|fruit,jaune,singe,éplucher,peau
Guitare|cordes,musique,instrument,jouer,électrique
Parapluie|pluie,ouvrir,mouillé,sec,tenir
Montagne|sommet,ski,neige,grimper,haut
Pain perdu|œuf,lait,sucre,brioche,poêle
Escargot|lent,coquille,bave,limace,jardin
Lune|nuit,ciel,étoile,croissant,pleine
Soleil|chaud,jaune,étoile,lumière,briller
Réveil|sonner,matin,heure,dormir,lever
Cuisine|repas,manger,four,cuisinier,recette
Voiture|rouler,moteur,conduire,route,roues
Vélo|pédaler,roues,selle,guidon,cycliste
Train|gare,rails,wagon,voyager,SNCF
Policier|police,voleur,arrêter,menottes,uniforme
Sorcière|balai,magie,chapeau,potion,Halloween
Dinosaure|préhistoire,fossile,disparu,énorme,T-rex
Cirque|clown,chapiteau,acrobate,lion,spectacle
Magicien|tour,lapin,chapeau,baguette,magie
Abeille|miel,piquer,ruche,jaune,insecte
Fromage|lait,camembert,vache,odeur,trou
Vin|rouge,bouteille,raisin,boire,verre
Café|boire,tasse,noir,expresso,matin
Bébé|biberon,couche,pleurer,naissance,petit
Docteur|médecin,malade,soigner,ordonnance,cabinet
Bibliothèque|livre,lire,emprunter,silence,étagère
Livre|lire,page,auteur,roman,histoire
Supermarché|courses,caddie,caisse,acheter,rayon
Argent|euros,payer,billet,riche,banque
Banque|argent,compte,carte,conseiller,crédit
Facteur|lettre,courrier,poste,boîte,colis
Tour Eiffel|Paris,fer,monument,haute,France
Paris|capitale,France,Eiffel,ville,Seine
Camping|tente,vacances,caravane,dormir,nature
Tente|camping,dormir,piquets,toile,monter
Ours|animal,brun,polaire,miel,hiberner
Lion|roi,crinière,savane,félin,rugir
Éléphant|trompe,défenses,gros,Afrique,gris
Girafe|cou,long,tachetée,Afrique,grande
Requin|mer,dents,poisson,dangereux,aileron
Serpent|ramper,venin,siffler,reptile,long
Arc-en-ciel|couleurs,pluie,soleil,ciel,sept
Tempête|vent,pluie,orage,météo,violent
Orage|éclair,tonnerre,pluie,nuage,bruit
Ski|neige,montagne,descendre,piste,hiver
Pêche|poisson,canne,ligne,hameçon,fruit
Jardin|fleurs,plantes,pelouse,arroser,potager
Fleur|rose,pétale,jardin,bouquet,tige
Rose|fleur,rouge,épine,couleur,amour
Bouquet|fleurs,offrir,vase,mariée,roses
Fourchette|couteau,manger,cuillère,dents,table
Couteau|couper,lame,fourchette,cuisine,pointu
Lit|dormir,matelas,chambre,oreiller,couette
Oreiller|tête,dormir,lit,plume,coussin
Miroir|reflet,glace,regarder,salle de bain,image
Douche|eau,laver,savon,salle de bain,shampoing
Savon|laver,mousse,mains,propre,bulle
Brosse à dents|dents,dentifrice,laver,matin,soir
Lunettes|yeux,voir,verres,soleil,myope
Montre|heure,poignet,temps,aiguilles,bracelet
Chapeau|tête,porter,casquette,soleil,bonnet
Chaussure|pied,lacets,marcher,basket,talon
Pantalon|jambes,jean,porter,short,ceinture
Robe|fille,porter,mariée,jupe,vêtement
Cravate|cou,costume,nœud,chemise,homme
Bijou|bague,collier,or,précieux,porter
Bague|doigt,mariage,anneau,bijou,or
Cadeau|offrir,paquet,anniversaire,Noël,surprise
Ballon|gonfler,jouer,rond,foot,air
Poupée|jouet,fille,Barbie,jouer,habiller
Puzzle|pièces,assembler,image,jeu,morceaux
Cartes|jouer,jeu,as,roi,distribuer
Dés|lancer,six,jeu,points,hasard
Échecs|roi,reine,pion,plateau,mat
Musique|écouter,chanson,instrument,note,son
Chanteur|chanter,voix,micro,chanson,concert
Concert|musique,scène,chanteur,groupe,public
Piano|touches,noir,blanc,instrument,jouer
Batterie|tambour,frapper,baguettes,musique,charger
Danse|danser,musique,bouger,valse,salsa
Peinture|pinceau,couleur,tableau,mur,artiste
Musée|tableaux,visiter,art,exposition,Louvre
Photo|appareil,prendre,image,souvenir,selfie
Selfie|photo,téléphone,soi,prendre,réseaux
Internet|web,site,connexion,ordinateur,wifi
Wifi|internet,connexion,code,box,réseau
Jeu vidéo|console,manette,jouer,écran,Mario
Robot|machine,métal,automatique,intelligent,humain
Fusée|espace,décoller,lune,astronaute,NASA
Astronaute|espace,fusée,lune,combinaison,étoiles
Extraterrestre|martien,soucoupe,espace,vert,alien
Volcan|lave,éruption,montagne,feu,cratère
Île|mer,eau,entourée,plage,déserte
Désert|sable,chaud,dune,Sahara,chameau
Forêt|arbres,bois,feuilles,animaux,champignons
Arbre|bois,feuilles,branches,tronc,racines
Pomme|fruit,rouge,verte,arbre,tarte
Fraise|rouge,fruit,été,confiture,sucre
Citron|jaune,acide,fruit,jus,tarte
Tomate|rouge,légume,fruit,salade,sauce
Carotte|orange,légume,lapin,racine,manger
Pomme de terre|frites,purée,légume,patate,terre
Frites|pommes de terre,huile,ketchup,friteuse,belges
Hamburger|pain,steak,McDo,fromage,américain
Crêpe|pâte,poêle,Bretagne,Chandeleur,sucre
Gâteau|anniversaire,dessert,farine,four,bougies
Glace|froid,cornet,vanille,été,boule
Bonbon|sucre,sucré,enfant,friandise,dents
Miel|abeille,sucré,ruche,jaune,pot
Œuf|poule,coquille,jaune,blanc,omelette
Poule|œuf,ferme,cot,plumes,coq
Vache|lait,ferme,meuh,pré,taches
Cochon|ferme,rose,boue,jambon,groin
Mouton|laine,blanc,bêler,troupeau,berger
Cheval|monter,galoper,sabot,cavalier,crinière
Lapin|carotte,oreilles,sauter,terrier,Pâques
Grenouille|sauter,verte,mare,crapaud,coasser
Papillon|ailes,voler,chenille,couleurs,fleur
Araignée|toile,pattes,huit,insecte,peur
Fourmi|petite,insecte,colonie,travail,fourmilière
Hiver|froid,neige,saison,décembre,manteau
Été|chaud,saison,vacances,soleil,juillet
Printemps|saison,fleurs,mars,avril,beau
Automne|saison,feuilles,tombent,septembre,octobre
Vacances|partir,repos,été,voyage,école
Valise|voyage,bagage,vêtements,partir,roulettes
Passeport|voyage,pays,frontière,identité,avion
Hôtel|chambre,dormir,nuit,réception,vacances
Restaurant|manger,serveur,menu,table,chef
Serveur|restaurant,plateau,commande,table,café
Chef|cuisine,cuisinier,patron,restaurant,toque
Médaille|or,gagner,podium,olympique,récompense
Jeux olympiques|sport,médaille,athlète,anneaux,tous les quatre ans
Course|courir,vite,arrivée,ligne,sprint
Tennis|raquette,balle,filet,Roland-Garros,court
Rugby|ballon,ovale,essai,mêlée,match
Boxe|gants,ring,coup,poing,combat
Natation|nager,piscine,eau,brasse,crawl
Vélo d'appartement|pédaler,sport,maison,fixe,salle
Yoga|posture,respirer,tapis,méditation,souple
Marathon|courir,42,kilomètres,course,coureur
Arbitre|sifflet,match,carton,règles,juge
Carton rouge|arbitre,expulsé,football,jaune,faute
Sifflet|siffler,arbitre,bruit,bouche,son
Clown|cirque,nez,rouge,rire,drôle
Blague|rire,drôle,humour,raconter,histoire
Rire|drôle,blague,sourire,éclater,humour
Larme|pleurer,œil,triste,goutte,joue
Peur|effrayer,angoisse,horreur,frisson,trouille
Amour|aimer,cœur,amoureux,couple,sentiment
Cœur|battre,amour,organe,rouge,sang
Bisou|embrasser,joue,lèvres,baiser,tendresse
Câlin|serrer,bras,tendresse,doudou,affection
Doudou|peluche,enfant,dormir,nounours,câlin
Nounours|peluche,ours,enfant,doux,câlin
Sieste|dormir,après-midi,repos,courte,lit
Rêve|dormir,nuit,cauchemar,imaginer,songe
Cauchemar|rêve,peur,nuit,dormir,mauvais
Pyjama|dormir,nuit,porter,vêtement,lit
Pantoufles|chaussons,pieds,maison,chaud,porter
Télévision|écran,regarder,chaîne,programme,télécommande
Télécommande|télé,boutons,zapper,canapé,piles
Canapé|asseoir,salon,divan,coussins,sofa
Frigo|froid,réfrigérateur,cuisine,glace,porte
Four|cuire,chaud,cuisine,gâteau,micro-ondes
Aspirateur|poussière,ménage,nettoyer,sol,bruit
Balai|ménage,sorcière,poussière,nettoyer,manche
Clé|porte,serrure,ouvrir,fermer,trousseau
Porte|ouvrir,fermer,entrer,poignée,maison
Fenêtre|vitre,ouvrir,regarder,carreau,volet
Escalier|marches,monter,descendre,étage,rampe
Ascenseur|monter,étage,bouton,descendre,immeuble
Maison|habiter,toit,murs,chambre,foyer
Toit|maison,tuiles,haut,cheminée,pluie
Cheminée|feu,bois,Père Noël,fumée,toit
Bougie|cire,flamme,allumer,mèche,anniversaire
Allumette|feu,frotter,boîte,bois,allumer
Pompe à essence|station,carburant,voiture,plein,diesel
Embouteillage|bouchon,voitures,route,attente,circulation
Feu rouge|arrêter,vert,orange,route,carrefour
Autoroute|péage,route,voiture,vitesse,voies
Moto|deux roues,casque,motard,rouler,vitesse
Casque|tête,protéger,moto,vélo,musique
Bateau|mer,naviguer,voile,port,capitaine
Sous-marin|mer,plonger,sous l'eau,périscope,jaune
Plongée|mer,bouteille,poisson,masque,palmes
Phare|lumière,mer,côte,bateaux,tour
Port|bateaux,quai,mer,marin,amarrer
Marin|bateau,mer,matelot,navire,capitaine
Capitaine|bateau,chef,équipe,commandant,crochet
Trésor|or,coffre,pirate,cacher,carte
Carte au trésor|pirate,croix,chercher,île,trésor
Roi|reine,couronne,royaume,trône,château
Reine|roi,couronne,Angleterre,royaume,épouse
Princesse|prince,château,conte,robe,reine
Chevalier|armure,épée,cheval,Moyen Âge,château
Dragon|feu,cracher,ailes,légende,monstre
Licorne|corne,cheval,magique,arc-en-ciel,blanche
Fée|baguette,magie,ailes,clochette,conte
Sapin|Noël,arbre,épines,décorer,vert
Père Noël|cadeaux,barbe,rouge,traîneau,décembre
Pâques|œufs,chocolat,cloches,lapin,printemps
Halloween|citrouille,bonbons,déguisement,peur,octobre
Citrouille|orange,Halloween,courge,soupe,carrosse
Déguisement|costume,carnaval,masque,Halloween,fête
Masque|visage,cacher,carnaval,déguisement,porter
Carnaval|déguisement,masque,défilé,fête,Venise
Feu d'artifice|14 juillet,ciel,exploser,couleurs,nuit
Vacances scolaires|école,repos,enfants,congés,été
École|élèves,classe,maîtresse,apprendre,cartable
Cartable|école,sac,livres,dos,élève
Récréation|école,cour,jouer,pause,élèves
Crayon|écrire,dessiner,mine,papier,gomme
Gomme|effacer,crayon,erreur,caoutchouc,trousse
Ciseaux|couper,papier,lames,pointus,coiffeur
Coiffeur|cheveux,couper,salon,brushing,ciseaux
Cheveux|tête,coiffeur,blond,brun,peigne
Barbe|poils,menton,homme,raser,moustache
Moustache|poils,lèvre,barbe,homme,raser
Tatouage|peau,encre,dessin,aiguille,bras
Médicament|malade,pharmacie,cachet,soigner,ordonnance
Pharmacie|médicaments,croix verte,pharmacien,ordonnance,acheter
Rhume|nez,moucher,malade,éternuer,froid
Mouchoir|nez,moucher,papier,rhume,larme
Éternuer|atchoum,nez,rhume,allergie,poivre
Sport|courir,exercice,match,muscler,équipe
Muscle|fort,biceps,musculation,bras,corps
Smartphone|téléphone,écran,applications,appeler,tactile
Réseaux sociaux|Facebook,Instagram,partager,abonnés,likes
Influenceur|Instagram,abonnés,réseaux,vidéos,célèbre
Youtube|vidéo,chaîne,regarder,abonnés,internet
Podcast|écouter,émission,radio,épisode,audio
Radio|écouter,station,musique,émission,ondes
Journal|lire,actualités,papier,journaliste,quotidien
Météo|temps,pluie,soleil,prévision,températures
Élection|voter,président,candidat,urne,bulletin
Président|chef,élu,pays,Élysée,république
Mairie|maire,ville,mariage,commune,papiers
Prison|enfermé,cellule,barreaux,prisonnier,voleur
Voleur|voler,police,cambrioler,prison,bijoux
Détective|enquête,indice,loupe,mystère,Sherlock
Loupe|grossir,voir,petit,verre,détective
Mystère|énigme,secret,inconnu,enquête,résoudre
Secret|cacher,dire,personne,confidence,mystère
Surprise|inattendu,fête,cadeau,étonner,cacher
Fête|danser,musique,soirée,amis,célébrer
Champagne|bulles,boire,fête,bouteille,trinquer
Apéritif|boire,avant,repas,chips,verre
Barbecue|griller,viande,saucisses,charbon,été
Pique-nique|manger,dehors,nappe,panier,herbe
Raclette|fromage,pommes de terre,fondre,appareil,hiver
Fondue|fromage,caquelon,pain,Savoie,tremper
Croissant|petit-déjeuner,boulangerie,beurre,viennoiserie,matin
Baguette|pain,boulangerie,magique,longue,française
Confiture|fruits,sucre,pot,tartine,fraise
Tartine|pain,beurre,confiture,petit-déjeuner,tranche
Sandwich|pain,jambon,beurre,midi,manger
Salade|laitue,vinaigrette,verte,légumes,manger
Soupe|chaud,légumes,bol,cuillère,potage
Sel|poivre,saler,blanc,cuisine,mer
Poivre|sel,épice,moulin,noir,piquant
Moutarde|Dijon,jaune,piquant,sauce,pot
Ketchup|tomate,rouge,sauce,frites,bouteille
Pâtes|spaghetti,Italie,cuire,eau,sauce
Riz|grain,blanc,cuire,Chine,sushi
Sushi|Japon,riz,poisson,cru,baguettes
Chine|pays,Asie,Pékin,muraille,chinois
Japon|pays,Tokyo,sushi,Asie,japonais
Espagne|pays,Madrid,espagnol,paella,flamenco
Italie|pays,Rome,pizza,pâtes,italien
Afrique|continent,savane,lion,pays,désert
Amérique|États-Unis,continent,New York,Colomb,américain
Pôle Nord|froid,glace,ours,Père Noël,Arctique
Pingouin|banquise,noir,blanc,oiseau,froid
Igloo|glace,Inuit,maison,froid,neige
Bonhomme de neige|neige,carotte,hiver,boules,écharpe
Écharpe|cou,froid,laine,hiver,tricoter
Gants|mains,froid,doigts,hiver,porter
Calendrier|jours,mois,année,date,semaine
Horloge|heure,aiguilles,temps,mur,tic-tac
Anniversaire de mariage|couple,années,noces,fêter,époux
Grand-mère|mamie,âgée,famille,petits-enfants,mère
Jumeaux|deux,pareils,frères,identiques,naissance
Famille|parents,enfants,frère,sœur,maison
Voisin|habiter,à côté,immeuble,palier,maison
Ami|copain,amitié,proche,confiance,pote
Ennemi|adversaire,détester,contre,rival,guerre
Guerre|soldat,armée,bataille,paix,combat
Paix|guerre,calme,colombe,entente,tranquille
Soldat|armée,militaire,uniforme,guerre,fusil
Rêve américain|États-Unis,réussir,riche,Amérique,succès
Loto|numéros,gagner,millions,tirage,jouer
Casino|jouer,argent,roulette,jetons,machine à sous
Jackpot|gagner,argent,machine,casino,gros lot`.trim().split('\n').map(l => { const [mot, i] = l.split('|'); return { mot: mot.trim(), interdits: i.split(',').map(x => x.trim()) }; });
if (typeof window !== 'undefined') window.CARTES = CARTES;
if (typeof module !== 'undefined') module.exports = CARTES;
