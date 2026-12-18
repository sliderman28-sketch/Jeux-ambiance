/* =====================================================================
   LES MORCEAUX DU BLIND TEST, rangés par thème
   Une ligne = « Artiste | Titre ». On ne stocke que ces deux informations :
   l'extrait de 30 secondes est cherché au moment de jouer sur Deezer
   (ou Apple Music en secours). Pour ajouter un morceau, ajoutez une ligne.
   ===================================================================== */
const lignesM = t => t.trim().split('\n').map(s => s.trim()).filter(Boolean).map(s => { const [a, ti] = s.split('|').map(x => x.trim()); return { artiste: a, titre: ti }; });

const THEMES_MUSIQUE = {
  annees80: { emoji: '📼', couleur: '#FF3CAC', morceaux: lignesM(`
Michael Jackson | Billie Jean
Madonna | Like a Virgin
a-ha | Take On Me
Queen | Another One Bites the Dust
Cyndi Lauper | Girls Just Want to Have Fun
Europe | The Final Countdown
Dire Straits | Money for Nothing
Toto | Africa
Bon Jovi | Livin' on a Prayer
Whitney Houston | I Wanna Dance with Somebody
Rick Astley | Never Gonna Give You Up
Bonnie Tyler | Total Eclipse of the Heart
Kim Wilde | Cambodia
Indochine | L'aventurier
Daniel Balavoine | L'Aziza
Jean-Jacques Goldman | Quand la musique est bonne
Desireless | Voyage voyage
Images | Les démons de minuit
Gold | Capitaine abandonné
Téléphone | Un autre monde
Étienne Daho | Week-end à Rome
Mylène Farmer | Libertine
David Bowie | Let's Dance
Prince | Purple Rain
Wham! | Wake Me Up Before You Go-Go
Survivor | Eye of the Tiger
Tears for Fears | Everybody Wants to Rule the World
The Police | Every Breath You Take
Kool & the Gang | Celebration
Lionel Richie | All Night Long
`) },
  annees90: { emoji: '💿', couleur: '#784BA0', morceaux: lignesM(`
Nirvana | Smells Like Teen Spirit
Spice Girls | Wannabe
Backstreet Boys | I Want It That Way
Britney Spears | ...Baby One More Time
Oasis | Wonderwall
Alanis Morissette | Ironic
Céline Dion | My Heart Will Go On
Eagle-Eye Cherry | Save Tonight
Los del Río | Macarena
Haddaway | What Is Love
The Cranberries | Zombie
R.E.M. | Losing My Religion
Coolio | Gangsta's Paradise
TLC | No Scrubs
Ricky Martin | Livin' la Vida Loca
Lou Bega | Mambo No. 5
Eiffel 65 | Blue (Da Ba Dee)
Aqua | Barbie Girl
Vengaboys | Boom, Boom, Boom, Boom!!
Mylène Farmer | Désenchantée
Pascal Obispo | Lucie
Larusso | Tu m'oublieras
Lââm | Chanter pour ceux qui sont loin de chez eux
Zebda | Tomber la chemise
IAM | Je danse le mia
MC Solaar | Caroline
2Be3 | Partir un jour
Manau | La tribu de Dana
Ophélie Winter | Dieu m'a donné la foi
Mariah Carey | All I Want for Christmas Is You
`) },
  annees2000: { emoji: '📱', couleur: '#2B86C5', morceaux: lignesM(`
Shakira | Hips Don't Lie
Beyoncé | Crazy in Love
Eminem | Without Me
OutKast | Hey Ya!
Black Eyed Peas | I Gotta Feeling
Lady Gaga | Poker Face
Rihanna | Umbrella
Amy Winehouse | Rehab
Coldplay | Viva la Vida
Gnarls Barkley | Crazy
Daft Punk | One More Time
Modjo | Lady (Hear Me Tonight)
Las Ketchup | Aserejé
Nelly Furtado | Maneater
Kylie Minogue | Can't Get You Out of My Head
Justin Timberlake | SexyBack
Avril Lavigne | Complicated
The Killers | Mr. Brightside
Christophe Maé | On s'attache
Corneille | Parce qu'on vient de loin
Diam's | La boulette
Superbus | Lola
Kyo | Le chemin
Jenifer | Au soleil
Lorie | Près de moi
Bob Sinclar | Love Generation
Alizée | Moi... Lolita
Mika | Relax, Take It Easy
Sean Paul | Get Busy
Corneille | Seul au monde
`) },
  annees2010: { emoji: '🎧', couleur: '#00C9A7', morceaux: lignesM(`
Pharrell Williams | Happy
Adele | Rolling in the Deep
Mark Ronson | Uptown Funk
Ed Sheeran | Shape of You
Luis Fonsi | Despacito
PSY | Gangnam Style
Gotye | Somebody That I Used to Know
Daft Punk | Get Lucky
Stromae | Alors on danse
Stromae | Papaoutai
Maître Gims | Bella
Kendji Girac | Andalouse
Louane | Jour 1
Indila | Dernière danse
Zaz | Je veux
Christine and the Queens | Christine
Avicii | Wake Me Up
Katy Perry | Roar
Bruno Mars | Just the Way You Are
LMFAO | Party Rock Anthem
Carly Rae Jepsen | Call Me Maybe
Imagine Dragons | Believer
Major Lazer | Lean On
Lilly Wood and The Prick | Prayer in C
Kungs | This Girl
Black M | Sur ma route
Soprano | Cosmo
Vianney | Pas là
Clean Bandit | Rather Be
Dua Lipa | New Rules
`) },
  chanson: { emoji: '🇫🇷', couleur: '#3A6FF7', morceaux: lignesM(`
Édith Piaf | La vie en rose
Jacques Brel | Ne me quitte pas
Charles Aznavour | La bohème
Joe Dassin | Les Champs-Élysées
Claude François | Alexandrie Alexandra
Johnny Hallyday | Allumer le feu
Michel Sardou | Les lacs du Connemara
Serge Gainsbourg | La javanaise
Dalida | Gigi l'amoroso
France Gall | Ella, elle l'a
Francis Cabrel | Je l'aime à mourir
Renaud | Mistral gagnant
Jean-Jacques Goldman | Je te donne
Céline Dion | Pour que tu m'aimes encore
Patrick Bruel | Casser la voix
Alain Souchon | Foule sentimentale
Indochine | J'ai demandé à la lune
Michel Polnareff | On ira tous au paradis
Jacques Dutronc | Il est cinq heures, Paris s'éveille
Nino Ferrer | Le Sud
Sheila | L'école est finie
Julien Clerc | Ma préférence
Véronique Sanson | Amoureuse
Gilbert Bécaud | Et maintenant
Christophe | Aline
Vianney | Je m'en vais
Angèle | Balance ton quoi
Louane | Avenir
Joe Dassin | L'été indien
Michel Fugain | Une belle histoire
`) },
  rap: { emoji: '🎤', couleur: '#F7B32B', morceaux: lignesM(`
IAM | Demain, c'est loin
Suprême NTM | Ma Benz
MC Solaar | Bouge de là
Booba | DKR
PNL | Au DD
Nekfeu | On verra
Orelsan | La terre est ronde
Orelsan | Basique
Jul | Tchikita
Ninho | Lettre à une femme
Aya Nakamura | Djadja
Damso | Macarena
Niska | Réseaux
Diam's | DJ
Sexion d'Assaut | Désolé
Maître Gims | Sapés comme jamais
Bigflo & Oli | Dommage
Lomepal | Trop beau
Tiakola | Meuda
Fonky Family | Art de rue
Oxmo Puccino | Toucher l'horizon
Kaaris | Tchoin
Vald | Désaccordé
Soolking | Dalida
Naps | La kiffance
Soprano | Fresh Prince
Big Flo & Oli | Je suis
Alonzo | Binta?
Gazo | Die
`) },
  rock: { emoji: '🎸', couleur: '#E63946', morceaux: lignesM(`
Queen | Bohemian Rhapsody
AC/DC | Highway to Hell
Guns N' Roses | Sweet Child O' Mine
The Rolling Stones | Satisfaction
Led Zeppelin | Stairway to Heaven
Deep Purple | Smoke on the Water
The White Stripes | Seven Nation Army
Red Hot Chili Peppers | Californication
Metallica | Enter Sandman
Muse | Supermassive Black Hole
Arctic Monkeys | Do I Wanna Know?
The Beatles | Hey Jude
Eagles | Hotel California
Bon Jovi | It's My Life
Linkin Park | In the End
Green Day | Boulevard of Broken Dreams
U2 | With or Without You
The Clash | Should I Stay or Should I Go
Lynyrd Skynyrd | Sweet Home Alabama
Pink Floyd | Another Brick in the Wall
Kiss | I Was Made for Lovin' You
Scorpions | Wind of Change
Noir Désir | Le vent nous portera
Téléphone | Ça (c'est vraiment toi)
Louise Attaque | J't'emmène au vent
Queen | We Will Rock You
The Cure | Boys Don't Cry
Franz Ferdinand | Take Me Out
Nirvana | Come as You Are
Oasis | Don't Look Back in Anger
`) },
  fete: { emoji: '🪩', couleur: '#FF6B35', morceaux: lignesM(`
Kaoma | Lambada
Las Ketchup | Aserejé
Los del Río | Macarena
Magic System | Premier gaou
Patrick Sébastien | Les sardines
Gilbert Montagné | Sous le soleil des tropiques
Licence IV | Viens boire un p'tit coup à la maison
Mr. President | Coco Jamboo
Daddy Yankee | Gasolina
Don Omar | Danza Kuduro
Shakira | Waka Waka (This Time for Africa)
Collectif Métissé | Laisse-toi aller bébé
Yannick | Ces soirées-là
Village People | Y.M.C.A.
Boney M. | Rasputin
ABBA | Dancing Queen
Bee Gees | Stayin' Alive
Gloria Gaynor | I Will Survive
Earth, Wind & Fire | September
OMI | Cheerleader
Moussier Tombola | Logobitombo
Lou Bega | Mambo No. 5
Desireless | Voyage voyage
Claude François | Cette année-là
Michel Sardou | Les lacs du Connemara
Patrick Hernandez | Born to Be Alive
Gala | Freed from Desire
Haddaway | What Is Love
Bob Sinclar | World, Hold On
Dalida | Laissez-moi danser
`) },
  films: { emoji: '🎬', couleur: '#9B5DE5', morceaux: lignesM(`
Survivor | Eye of the Tiger
Bill Medley | (I've Had) The Time of My Life
Ray Parker Jr. | Ghostbusters
Kenny Loggins | Footloose
Irene Cara | Flashdance... What a Feeling
Céline Dion | My Heart Will Go On
Whitney Houston | I Will Always Love You
Bryan Adams | (Everything I Do) I Do It for You
Pharrell Williams | Happy
Adele | Skyfall
Simple Minds | Don't You (Forget About Me)
Lady Gaga | Shallow
Idina Menzel | Let It Go
Phil Collins | You'll Be in My Heart
Elton John | Can You Feel the Love Tonight
Huey Lewis & The News | The Power of Love
Simon & Garfunkel | Mrs. Robinson
Vangelis | Chariots of Fire
Dwayne Johnson | You're Welcome
Justin Timberlake | Can't Stop the Feeling!
Wiz Khalifa | See You Again
Eminem | Lose Yourself
Bonnie Tyler | Holding Out for a Hero
Ennio Morricone | The Ecstasy of Gold
Queen | Don't Stop Me Now
Kenny Loggins | Danger Zone
`) }
};
