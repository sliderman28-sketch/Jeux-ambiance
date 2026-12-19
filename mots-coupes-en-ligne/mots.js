/* =====================================================================
   MOTS COUPÉS — la réserve de mots
   Chaque thème contient des mots (en majuscules, sans accents, comme dans
   les grilles de magazines) et leur définition, écrites pour ce jeu.
   Format d'une ligne : "MOT|définition".
   ===================================================================== */
window.THEMES = [
  { nom: 'Animaux', ico: '🦊', mots: [
    'ELEPHANT|Pachyderme qui a une trompe', 'GIRAFE|Elle a le plus long cou', 'KANGOUROU|Il saute et garde son petit dans une poche',
    'CROCODILE|Reptile aux larmes célèbres', 'PAPILLON|Avant, il était chenille', 'ECUREUIL|Roux, il cache ses noisettes',
    'HERISSON|Petite boule piquante', 'DAUPHIN|Mammifère marin très joueur', 'PINGOUIN|Oiseau en habit noir et blanc',
    'TORTUE|Elle porte sa maison sur son dos', 'HIBOU|Il hulule la nuit', 'RENARD|Le rusé des fables',
    'GRENOUILLE|Elle coasse dans la mare', 'ESCARGOT|Il sort ses cornes après la pluie'] },
  { nom: 'En cuisine', ico: '🍳', mots: [
    'CROISSANT|Viennoiserie en forme de lune', 'RATATOUILLE|Mijoté de légumes du Midi', 'RACLETTE|Fromage fondu des soirs d’hiver',
    'BAGUETTE|Pain long et croustillant', 'OMELETTE|On ne la fait pas sans casser des œufs', 'CHOCOLAT|Douceur tirée du cacao',
    'FROMAGE|La France en compte des centaines', 'CREPE|Fine galette de la Chandeleur', 'MOUTARDE|Condiment qui monte au nez',
    'VINAIGRETTE|Sauce de la salade', 'POTIRON|Grosse courge orange', 'CASSEROLE|Ustensile à manche pour cuire'] },
  { nom: 'Les métiers', ico: '👷', mots: [
    'BOULANGER|Il se lève tôt pour pétrir', 'POMPIER|Il éteint les incendies', 'FACTEUR|Il distribue le courrier',
    'JARDINIER|Il soigne les plantes', 'MECANICIEN|Il répare les moteurs', 'PLOMBIER|Il débouche les tuyaux',
    'INFIRMIER|Il soigne à l’hôpital', 'ARCHITECTE|Il dessine les maisons', 'JOURNALISTE|Il raconte l’actualité',
    'BOUCHER|Il vend la viande', 'COIFFEUR|Il coupe les cheveux', 'PILOTE|Il est aux commandes de l’avion'] },
  { nom: 'Le sport', ico: '⚽', mots: [
    'FOOTBALL|Onze contre onze et un ballon rond', 'NATATION|Le sport de la piscine', 'ESCRIME|Combat au fleuret',
    'TENNIS|Raquette, filet et balle jaune', 'CYCLISME|Le sport du Tour de France', 'HANDBALL|On y marque avec la main',
    'MARATHON|Course de 42 kilomètres', 'PATINAGE|On glisse sur la glace', 'ESCALADE|On grimpe sur la paroi',
    'BADMINTON|On y frappe un volant', 'EQUITATION|Le sport à cheval', 'PLONGEON|Saut dans l’eau depuis le tremplin', 'RUGBY|Ballon ovale et mêlée'] },
  { nom: 'À la maison', ico: '🏠', mots: [
    'FENETRE|On l’ouvre pour aérer', 'ESCALIER|Il mène à l’étage', 'CHEMINEE|On y fait du feu',
    'ARMOIRE|Meuble pour ranger les habits', 'CANAPE|On s’y installe devant la télé', 'OREILLER|Pour poser la tête',
    'BAIGNOIRE|Pour un bain moussant', 'TIROIR|Il s’ouvre en glissant', 'GRENIER|Pièce sous le toit',
    'CUISINE|Pièce où l’on prépare les repas', 'PLACARD|Rangement dans le mur', 'RIDEAU|On le tire devant la fenêtre'] },
  { nom: 'La nature', ico: '🏔️', mots: [
    'MONTAGNE|Haut relief aux sommets enneigés', 'CASCADE|Chute d’eau', 'VOLCAN|Il crache de la lave',
    'RIVIERE|Cours d’eau qui rejoint un fleuve', 'FORET|Grand ensemble d’arbres', 'DESERT|Étendue de sable aride',
    'GLACIER|Fleuve de glace', 'ARCENCIEL|Il apparaît quand le soleil perce la pluie', 'TONNERRE|Il gronde pendant l’orage',
    'NUAGE|Il flotte dans le ciel', 'TEMPETE|Vent très violent', 'OCEAN|Vaste étendue d’eau salée'] },
  { nom: 'Les transports', ico: '🚀', mots: [
    'VOITURE|Quatre roues et un volant', 'BICYCLETTE|Autre nom du vélo', 'HELICOPTERE|Il vole grâce à ses pales',
    'SOUSMARIN|Navire qui plonge', 'TROTTINETTE|Planche à roulettes avec un guidon', 'MONTGOLFIERE|Ballon à air chaud',
    'TRACTEUR|Il tire la charrue', 'AMBULANCE|Elle transporte les blessés', 'TRAMWAY|Il roule sur des rails en ville',
    'PAQUEBOT|Grand navire de croisière', 'FUSEE|Elle part vers l’espace', 'CAMION|Gros véhicule de marchandises'] },
  { nom: 'La musique', ico: '🎸', mots: [
    'GUITARE|Six cordes et une caisse', 'PIANO|Touches noires et blanches', 'VIOLON|On en joue avec un archet',
    'BATTERIE|Fûts et cymbales', 'TROMPETTE|Cuivre à trois pistons', 'ACCORDEON|Le piano à bretelles',
    'HARMONICA|Petit instrument à souffle qui tient dans la poche', 'CHORALE|Groupe qui chante ensemble', 'ORCHESTRE|Musiciens menés par un chef',
    'SAXOPHONE|Instrument roi du jazz', 'FLUTE|Instrument à vent du berger', 'CONCERT|Spectacle musical'] },
  { nom: 'Le corps', ico: '💪', mots: [
    'EPAULE|Le bras s’y attache', 'GENOU|Articulation au milieu de la jambe', 'CERVEAU|Il pense',
    'ESTOMAC|Il digère', 'POUMON|On en a deux pour respirer', 'SOURCIL|Poils au-dessus de l’œil',
    'CHEVILLE|Articulation du pied', 'POIGNET|On y porte la montre', 'NOMBRIL|Petit creux au milieu du ventre',
    'MOUSTACHE|Poils sous le nez', 'SQUELETTE|L’ensemble des os', 'COUDE|Articulation du bras'] },
  { nom: 'Autour du monde', ico: '🌍', mots: [
    'ESPAGNE|Pays du flamenco', 'ITALIE|Pays en forme de botte', 'JAPON|Pays du soleil levant',
    'CANADA|Pays de la feuille d’érable', 'BRESIL|Pays de la samba', 'EGYPTE|Pays des pyramides',
    'AUSTRALIE|Pays des kangourous', 'MEXIQUE|Pays des sombreros', 'PORTUGAL|Pays du fado',
    'ALLEMAGNE|Pays dont Berlin est la capitale', 'MAROC|Pays de Marrakech', 'GRECE|Pays de l’Acropole', 'NORVEGE|Pays des fjords'] },
  { nom: 'Les vêtements', ico: '👕', mots: [
    'CHAUSSETTE|On la perd dans la machine', 'ECHARPE|Autour du cou en hiver', 'CHAPEAU|Il se porte sur la tête',
    'PANTALON|Il a deux jambes', 'CEINTURE|Elle tient le pantalon', 'MANTEAU|Vêtement chaud d’hiver',
    'CRAVATE|Nœud autour du cou', 'PYJAMA|Tenue pour dormir', 'SANDALE|Chaussure ouverte d’été',
    'BLOUSON|Veste courte', 'CASQUETTE|Chapeau à visière', 'GILET|Tricot qui se boutonne'] },
  { nom: 'Fruits et légumes', ico: '🍓', mots: [
    'FRAMBOISE|Petit fruit rouge et velouté', 'ANANAS|Fruit tropical à couronne', 'CERISE|Elle va souvent par deux',
    'MYRTILLE|Petite baie bleue', 'ABRICOT|Fruit orange à noyau', 'CAROTTE|Légume orange des lapins',
    'AUBERGINE|Légume violet', 'COURGETTE|Cousine verte du concombre', 'POIREAU|Légume de la soupe, vert et blanc',
    'CONCOMBRE|Légume frais de la salade', 'PASTEQUE|Gros fruit rouge à pépins noirs', 'CITRON|Fruit jaune et acide'] },
  { nom: 'À l’école', ico: '🎒', mots: [
    'CARTABLE|Sac d’écolier', 'CRAYON|On le taille', 'CAHIER|On y écrit ses leçons',
    'TROUSSE|Elle range les stylos', 'RECREATION|Pause dans la cour', 'MAITRESSE|Elle fait la classe',
    'DICTEE|Exercice d’orthographe', 'GOMME|Elle efface', 'CALCULATRICE|Machine à compter',
    'COMPAS|Il trace des cercles', 'TABLEAU|On y écrit à la craie', 'DIPLOME|Il récompense les études'] },
  { nom: 'C’est la fête', ico: '🎉', mots: [
    'ANNIVERSAIRE|On le souhaite une fois par an', 'GUIRLANDE|Décoration suspendue', 'CONFETTI|Petits ronds de papier qu’on lance',
    'BOUGIE|On la souffle sur le gâteau', 'CADEAU|On le déballe', 'DEGUISEMENT|Costume pour se transformer',
    'BALLON|Il se gonfle', 'MANEGE|Il tourne à la fête foraine', 'CIRQUE|Spectacle sous un chapiteau',
    'CLOWN|Il a un nez rouge', 'KARAOKE|On chante sur la musique', 'PIQUENIQUE|Repas sur l’herbe'] },
  { nom: 'Contes et légendes', ico: '🐉', mots: [
    'DRAGON|Il crache du feu', 'SORCIERE|Elle vole sur un balai', 'CHATEAU|Demeure du roi',
    'PRINCESSE|Fille du roi', 'LICORNE|Cheval à une corne', 'FANTOME|Il hante les vieilles demeures',
    'CHEVALIER|Il porte une armure', 'TRESOR|Il est caché dans un coffre', 'PIRATE|Il a souvent un bandeau sur l’œil',
    'GEANT|Personnage immense', 'GRIMOIRE|Livre de formules magiques', 'LUTIN|Petit être farceur'] },
  { nom: 'L’espace', ico: '🪐', mots: [
    'PLANETE|Elle tourne autour d’une étoile', 'ETOILE|Elle brille la nuit', 'GALAXIE|Immense amas d’étoiles',
    'ASTRONAUTE|Voyageur de l’espace', 'COMETE|Astre à longue queue', 'SATELLITE|Il tourne autour de la Terre',
    'TELESCOPE|Il observe le ciel', 'METEORITE|Caillou tombé du ciel', 'SOLEIL|Notre étoile',
    'JUPITER|La plus grande planète', 'ORBITE|Trajectoire autour d’un astre', 'ECLIPSE|Quand un astre en cache un autre'] },
  { nom: 'Au bord de la mer', ico: '🐚', mots: [
    'COQUILLAGE|On le ramasse sur la plage', 'MEDUSE|Elle pique dans l’eau', 'REQUIN|Grand poisson aux dents pointues',
    'BALEINE|Le plus gros des animaux', 'CREVETTE|Petit crustacé rose', 'HOMARD|Crustacé à grosses pinces',
    'PHARE|Il guide les bateaux la nuit', 'MOUETTE|Oiseau blanc qui crie au port', 'MAREE|La mer monte puis descend',
    'PARASOL|Il fait de l’ombre sur la plage', 'PIEUVRE|Elle a huit bras', 'CORAIL|Récif coloré des mers chaudes'] },
  { nom: 'Le bricolage', ico: '🔨', mots: [
    'MARTEAU|Il enfonce les clous', 'TOURNEVIS|Il serre les vis', 'PERCEUSE|Elle fait des trous',
    'TENAILLE|Pince pour arracher les clous', 'RABOT|Il rend le bois lisse', 'ECHELLE|On y monte barreau par barreau',
    'PINCEAU|Il étale la peinture', 'ETABLI|Table de travail de l’atelier', 'NIVEAU|Sa bulle dit si c’est droit',
    'SCOTCH|Ruban qui colle', 'BROUETTE|Chariot à une roue', 'TRUELLE|Outil du maçon'] }
];
