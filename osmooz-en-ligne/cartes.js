/* =====================================================================
   LES CARTES D'OSMOOZ (en français), rangées par boîte et par catégorie
   Une ligne = une carte. Pour en ajouter, ajoutez simplement des lignes.
   Les téléphones réglés dans une autre langue les traduisent automatiquement.
   Cartes écrites pour ce jeu (ce ne sont pas celles des boîtes officielles).
   Une ligne qui commence par « Bon pour : » est un bon à garder.
   ===================================================================== */
const lignesC = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean);

const CARTES = {
  /* ----- Osmooz Couples : des conversations pour se (re)découvrir ----- */
  couples: {
    moi: lignesC(`
Quel souvenir d'enfance te fait encore sourire ?
Quelle qualité aimerais-tu que je remarque davantage chez toi ?
De quoi es-tu le plus fier ou la plus fière cette année ?
Quelle est ta plus grande peur, même un peu ridicule ?
Qu'est-ce qui te ressource vraiment après une longue journée ?
Quel rêve d'enfant n'as-tu jamais abandonné ?
Quelle chanson raconte le mieux qui tu es ?
Quelle habitude aimerais-tu changer chez toi ?
Quel compliment t'a le plus marqué dans ta vie ?
Quel moment de ta vie revivrais-tu exactement pareil ?
Qu'est-ce qui te met instantanément de bonne humeur ?
Quelle est la chose la plus courageuse que tu aies faite ?
Dans quel domaine aimerais-tu progresser cette année ?
Qu'est-ce que tu n'oses pas toujours me demander ?
Quel est ton plus grand plaisir simple ?
Qu'est-ce qui te rend triste sans que tu le montres ?
Quelle personne t'a le plus inspiré, et pourquoi ?
Quel petit secret sur toi presque personne ne connaît ?
Comment te décrirais-tu en trois mots ?
Qu'aimerais-tu qu'on dise de toi dans dix ans ?
`),
    nous: lignesC(`
Quel est ton souvenir préféré de nous deux ?
À quel moment as-tu su que tu tenais vraiment à moi ?
Qu'est-ce que j'ai fait récemment qui t'a touché ?
Quel petit geste de ma part te fait le plus plaisir ?
Quelle est notre chanson, et pourquoi ?
Quelle est la chose la plus drôle qu'on ait vécue ensemble ?
Qu'as-tu pensé de moi la toute première fois ?
Dans quelle situation je te rends le plus fier ou la plus fière ?
Quel surnom préfères-tu que je te donne ?
Quelle habitude de couple aimerais-tu qu'on garde toute la vie ?
Qu'est-ce qui nous rend différents des autres couples ?
Quel est ton moment préféré de la journée avec moi ?
Si on tournait un film sur nous, quel serait son titre ?
Qu'est-ce que je fais mieux que personne ?
Quel est le plus beau cadeau que je t'aie fait ?
Qu'aimes-tu le plus dans notre façon de nous réconcilier ?
Quelle dispute te fait rire aujourd'hui ?
Quelle tradition aimerais-tu qu'on crée ensemble ?
Qu'est-ce que je devrais faire plus souvent ?
Dis trois choses que tu aimes chez moi, sans réfléchir.
`),
    projets: lignesC(`
Où aimerais-tu qu'on soit dans cinq ans ?
Quel voyage rêves-tu de faire avec moi ?
À quoi ressemblerait notre maison idéale ?
Quel projet un peu fou pourrait-on réaliser à deux ?
Qu'aimerais-tu qu'on apprenne ensemble ?
Comment imagines-tu nos dimanches dans dix ans ?
Quelle aventure veux-tu vivre avec moi avant 50 ans ?
Quel animal aimerais-tu qu'on adopte un jour ?
Dans quelle ville pourrait-on vivre un jour ?
Quel défi sportif pourrait-on relever ensemble ?
Que pourrait-on changer pour avoir plus de temps à deux ?
Comment aimerais-tu fêter nos dix ans ?
Quel week-end surprise aimerais-tu que je t'organise ?
Quelle bonne habitude pourrait-on prendre ensemble ?
Que devrait-on faire au moins une fois par an, rien que nous deux ?
À quoi ressemblerait notre retraite idéale ?
Quelle cause aimerais-tu qu'on soutienne ensemble ?
Quel restaurant aimerais-tu qu'on essaie bientôt ?
Quelle nouvelle activité pourrait-on tester ce mois-ci ?
Qu'est-ce qu'on devrait arrêter de remettre à plus tard ?
`),
    ole: lignesC(`
Quelle tenue de moi te fait le plus d'effet ?
Quel est ton souvenir le plus romantique avec moi ?
Quel endroit inattendu t'a déjà donné envie de m'embrasser ?
Quel compliment aimerais-tu entendre plus souvent ?
Qu'est-ce que tu préfères dans mon physique ?
Quel est ton fantasme le plus avouable ?
Quel film t'a déjà donné des idées ?
Quel parfum te fait craquer ?
Quelle est la chose la plus audacieuse que tu aimerais essayer avec moi ?
Quel est ton moment préféré pour un câlin ?
Plutôt bougies ou lumière tamisée ?
Quelle chanson créerait l'ambiance parfaite pour nous ?
De quel baiser te souviens-tu le mieux ?
Qu'est-ce qui te fait craquer quand je te regarde ?
Tu préfères qu'on prenne notre temps ou la spontanéité ?
Quel message coquin aimerais-tu recevoir de moi ?
Où aimerais-tu partir en week-end en amoureux ?
Quel est ton geste tendre préféré ?
Qu'est-ce qui te met dans l'ambiance en un instant ?
Raconte la première fois que tu m'as trouvé irrésistible.
`),
    defis: lignesC(`
Fais-moi un compliment en chantant.
Imite ma façon de parler quand je suis fatigué.
Regarde-moi dans les yeux 30 secondes sans rire.
Écris-moi un poème de quatre lignes.
Fais-moi un massage des épaules de 2 minutes.
Décris notre premier rendez-vous comme un commentateur sportif.
Danse un slow avec moi, même sans musique.
Envoie-moi un message d'amour comme si on venait de se rencontrer.
Mime ce que j'ai fait ce matin.
Dis « je t'aime » dans trois langues.
Prépare-moi une boisson surprise.
Fais-moi trois bisous à trois endroits différents du visage.
Raconte notre histoire en une minute.
Propose-moi une sortie pour ce week-end, maintenant.
Fais-moi rire en moins de 30 secondes.
Chante-moi le refrain d'une chanson d'amour.
Dessine mon portrait en une minute.
Fais-moi une déclaration d'amour digne d'un film.
Dis trois choses que tu as apprises grâce à moi.
Fais-moi un câlin d'au moins 20 secondes.
`)
  },

  /* ----- Osmooz Hot : 3 niveaux pour faire monter la température (18 ans et +) ----- */
  hot: {
    n1: lignesC(`
Quel regard de ma part te donne des frissons ?
Murmure-moi à l'oreille ce que tu préfères chez moi.
Embrasse-moi comme lors de notre premier baiser.
Quel vêtement aimerais-tu me voir porter ce soir ?
Raconte le moment où tu m'as trouvé le plus séduisant.
Caresse ma main pendant une minute, sans parler.
Où préfères-tu m'embrasser dans le cou ?
Décris un rendez-vous parfait qui finirait tard.
Envoie-moi un message coquin alors que je suis à côté de toi.
Danse lentement contre moi le temps d'une chanson.
Quel parfum aimerais-tu sentir sur moi ?
Fais-moi un compliment osé.
Choisis la musique qui va mettre l'ambiance.
Ferme les yeux : je t'embrasse où je veux sur le visage.
Quel souvenir de nous deux te fait encore rougir ?
Bon pour : un dîner aux chandelles préparé par moi
Bon pour : un massage des pieds de 10 minutes
Bon pour : un baiser où et quand tu veux
`),
    n2: lignesC(`
Fais-moi un massage du dos de 3 minutes.
Bande-moi les yeux et fais-moi deviner trois saveurs.
Embrasse-moi dans le cou pendant 30 secondes.
Quel fantasme n'as-tu jamais osé me dire ?
Décris-moi ce dont tu as envie ce soir, sans gros mots.
Retire un vêtement de ton choix.
Quel est l'endroit le plus fou où tu aimerais qu'on s'embrasse ?
Caresse-moi le dos du bout des doigts pendant une minute.
Dis-moi trois choses que tu aimes quand on est seuls.
Pendant 2 minutes, tu n'as pas le droit de me toucher… mais moi oui.
Quelle tenue te fait le plus d'effet sur moi ?
Donne-moi un baiser d'au moins 20 secondes.
Chuchote-moi ce que tu as pensé de moi aujourd'hui.
Mets la musique de ton choix et fais-moi un petit show.
Bon pour : un massage complet de 20 minutes
Bon pour : une soirée où je décide de tout
Bon pour : un bain ou une douche à deux
`),
    n3: lignesC(`
Choisis un fantasme que tu aimerais qu'on réalise bientôt.
Retirez chacun un vêtement, à tour de rôle.
Pendant 3 minutes, c'est toi qui guides mes mains.
Dis-moi exactement où tu aimes être embrassé.
Les yeux bandés, laisse-toi faire pendant 2 minutes.
Quel est ton moment d'intimité préféré avec moi ?
Propose une nouveauté que tu aimerais essayer avec moi.
Embrasse-moi partout sauf sur la bouche pendant une minute.
Raconte ton plus beau souvenir intime avec moi.
Pendant une chanson, c'est toi qui décides de tout.
Choisis la pièce de la maison où finir la soirée.
Murmure-moi ton envie du moment.
Bon pour : une nuit où tous tes désirs sont des ordres
Bon pour : un réveil très câlin
Bon pour : réaliser un de tes fantasmes
`)
  },

  /* ----- Défis à 2 : activités, défis et idées de sorties (cartes à gratter) ----- */
  defis2: {
    maison: lignesC(`
Cuisinez ensemble un plat d'un pays où vous n'êtes jamais allés.
Organisez un pique-nique dans le salon.
Faites une soirée sans écrans : jeux et discussions uniquement.
Construisez une cabane de couvertures et regardez un film dedans.
Concours de dessin : chacun dessine le portrait de l'autre.
Préparez un petit-déjeuner au lit pour l'autre.
Créez ensemble la playlist de votre couple.
Faites une séance photo déguisée à la maison.
Écrivez-vous chacun une lettre à ouvrir dans un an.
Faites un karaoké à deux.
Rangez une pièce ensemble en musique, en dansant.
Inventez un cocktail (avec ou sans alcool) et donnez-lui un nom.
Regardez ensemble les photos de vos débuts.
Faites un spa maison : masques, bougies et musique douce.
Jouez à un jeu de société que vous n'avez jamais essayé.
`),
    sortie: lignesC(`
Allez voir un lever ou un coucher de soleil.
Faites une balade d'une heure sans téléphone.
Essayez un restaurant d'une cuisine que vous ne connaissez pas.
Allez au cinéma voir un film choisi au hasard.
Faites le marché et cuisinez ce que vous y avez trouvé.
Visitez un musée ou une expo près de chez vous.
Prenez un train pour une ville voisine et improvisez.
Faites une sortie à vélo.
Allez danser, ou prenez un cours de danse ensemble.
Faites une randonnée et pique-niquez au sommet.
Allez à un concert ou un spectacle de rue.
Bowling ou mini-golf : le perdant offre le dessert.
Allez regarder les étoiles loin des lumières de la ville.
Faites un atelier ensemble : poterie, cuisine ou peinture.
Retournez sur le lieu de votre premier rendez-vous.
`),
    surprise: lignesC(`
Cache un petit mot doux dans la poche de l'autre.
Organise un rendez-vous mystère : l'autre ne sait rien jusqu'au départ.
Offre une fleur sans aucune raison.
Prépare un jeu de piste qui mène à un petit cadeau.
Envoie un message vocal d'amour au milieu de la journée.
Réserve une soirée et annonce seulement l'heure du départ.
Prépare le dessert préféré de l'autre.
Écris 10 raisons pour lesquelles tu l'aimes et laisse la liste sur son oreiller.
Rejoue votre tout premier rendez-vous.
Glisse une photo souvenir dans son portefeuille.
`),
    complicite: lignesC(`
Racontez-vous un secret que l'autre ne connaît pas.
Fixez-vous trois objectifs de couple pour ce mois-ci.
Répondez chacun : qu'est-ce qui nous rendrait encore plus heureux ?
Lancez-vous un défi sportif à deux pendant une semaine.
Échangez vos rôles pour une soirée : qui cuisine, qui choisit…
Apprenez ensemble 10 mots d'une nouvelle langue.
Faites la liste de vos 10 plus beaux souvenirs à deux.
Dites-vous merci pour trois choses de la semaine.
Préparez votre prochain voyage en une heure chrono.
Faites une journée « oui » : chacun accepte les propositions de l'autre.
`)
  },

  /* ----- Love Battle : on se lance des défis, gages et coups spéciaux ----- */
  battle: {
    defis: lignesC(`
Fais-moi rire en moins de 20 secondes.
Imite-moi quand je suis de mauvaise humeur.
Fais 10 pompes ou 15 squats.
Chante le refrain d'une chanson d'amour.
Fais-moi un compliment vraiment original.
Mime ton plat préféré, je dois deviner.
Danse 30 secondes sur la musique que je choisis.
Raconte notre rencontre avec un accent.
Fais-moi un bisou surprise.
Cite 5 de mes qualités en 15 secondes.
Garde un glaçon dans la main pendant 20 secondes.
Parle comme un robot jusqu'au prochain tour.
Fais-moi un massage des mains d'une minute.
Réponds à mes questions uniquement par des questions pendant une minute.
Dessine un cœur les yeux fermés.
Fais la meilleure déclaration d'amour possible en 10 secondes.
Tiens la position de la chaise contre un mur pendant 30 secondes.
Devine mon dessert préféré.
Reste sérieux pendant 20 secondes pendant que je fais des grimaces.
Envoie maintenant un message gentil à un de tes proches.
Dis-moi ce que je porte sans me regarder.
Fais une danse de la victoire bien ridicule.
Raconte une anecdote gênante sur toi.
Imite un animal que je choisis.
Récite l'alphabet à l'envers le plus loin possible.
Fais-moi un câlin d'ours de 15 secondes.
Chuchote-moi un secret.
Joue un serveur très chic et prends ma commande.
Devine ma couleur préférée du moment.
Fais-moi un compliment sans utiliser la lettre E.
`),
    gages: lignesC(`
Tu fais la vaisselle ce soir.
Tu me prépares le petit-déjeuner demain.
Tu me masses les pieds pendant 5 minutes.
C'est moi qui choisis le film ce soir.
Tu m'appelles « mon héros » ou « mon héroïne » jusqu'à demain.
Tu chantes une chanson à tue-tête.
Tu fais 20 squats.
Tu me dois un bisou, quand je veux.
Tu ranges ce que je te demande.
Tu postes une photo de nous avec la légende que je choisis.
Tu me fais un compliment toutes les heures jusqu'au coucher.
Tu es à mon service pendant 10 minutes.
`)
  }
};

/* Les boîtes : leurs catégories (avec une couleur chacune) et leur couleur principale */
const BOITES = {
  couples: { categories: ['moi', 'nous', 'projets', 'ole', 'defis'], couleur: '#C2185B' },
  hot:     { categories: ['n1', 'n2', 'n3'], couleur: '#B3122E', majeur: true },
  defis2:  { categories: ['maison', 'sortie', 'surprise', 'complicite'], couleur: '#E07A1F' },
  battle:  { categories: ['defis'], couleur: '#7B2FBE' }
};
const COULEURS_CAT = { moi: '#E91E63', nous: '#C2185B', projets: '#1E88E5', ole: '#D81B60', defis: '#F57C00', n1: '#E57373', n2: '#D32F2F', n3: '#8E0000',
                       maison: '#43A047', sortie: '#1E88E5', surprise: '#F57C00', complicite: '#C2185B' };
/* Les coups spéciaux de Love Battle (environ 1 défi sur 5 en reçoit un) */
const COUPS = ['double', 'vol', 'joker', 'contre', 'bouclier', 'commun'];
