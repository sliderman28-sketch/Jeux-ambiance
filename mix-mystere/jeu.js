"use strict";
/* =====================================================================
   MIX MYSTÈRE — le jeu
   1. outils   2. modes et catalogue   3. préparation   4. partie en équipes
   5. solo     6. la bande-son         7. téléphones    8. écran d'un invité
   9. nos thèmes   10. règles et démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
function show(id){document.querySelectorAll(".screen").forEach(function(s){s.classList.remove("on")});if(!$(id).classList.contains("on")){$(id).classList.add("on")}if(show.der!==id){show.der=id;window.scrollTo(0,0)}}
var minuteurToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("show");clearTimeout(minuteurToast);minuteurToast=setTimeout(function(){$("toast").classList.remove("show")},ms||2600)}
function fenetre(h,sansFermer){$("fen").innerHTML=h+(sansFermer?"":'<button class="bigbtn ghost mt" onclick="fermerFen()">Fermer</button>');$("voile").classList.add("on");$("fen").scrollTop=0}
function fermerFen(){$("voile").classList.remove("on");fermerFen.tel=false}
$("voile").addEventListener("click",function(e){if(e.target===this)fermerFen()});
function confirmer(titre,texte,oui,suite){fenetre('<h3>'+esc(titre)+'</h3><p style="text-align:center">'+esc(texte)+'</p><button class="bigbtn pink mt" id="conf-oui">'+esc(oui)+'</button><button class="bigbtn ghost mt" onclick="fermerFen()">Annuler</button>',true);$("conf-oui").onclick=function(){fermerFen();suite()}}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
var timers=[];
function later(fn,ms){var t=setTimeout(fn,ms);timers.push(t);return t}
function every(fn,ms){var t=setInterval(fn,ms);timers.push(t);return t}
function clearTimers(){timers.forEach(function(t){clearTimeout(t);clearInterval(t)});timers=[]}
/* « sans l'article » : La panthère → panthère */
function sansArticle(s){return String(s).replace(/^(les |le |la |l['’]|un |une |des |du )/i,"")}
/* Deux mots se ressemblent-ils assez ? (une petite faute de frappe est pardonnée) */
function ecart(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var d=p[0];p[0]=i;for(j=1;j<=b.length;j++){var t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,d+(a[i-1]===b[j-1]?0:1));d=t}}return p[b.length]}
function memeReponse(x,attendu){
 var a=sansArticle(norm(x)),b=sansArticle(norm(attendu));if(!a||!b)return false;
 return a===b||(" "+a+" ").indexOf(" "+b+" ")>=0||ecart(a,b)<=(b.length>=9?2:b.length>=5?1:0);
}
/* L'écran ne s'éteint pas pendant une partie (si le téléphone le permet) */
var veille=null;async function resterAllume(){try{if(navigator.wakeLock)veille=await navigator.wakeLock.request("screen")}catch(e){}}

/* =================== 2. LES MODES ET LE CATALOGUE =================== */
var COLORS=["c-cyan","c-pink","c-yellow","c-green","c-violet","c-orange"],COLHEX=["#25c7f2","#ff5d8f","#ffc93c","#3ddc84","#8b6cff","#ff8a3d"];
var DECADE_LBL={"80":"des années 80","90":"des années 90","2000":"des années 2000","recent":"récent","old":"d'avant 1980"},UNIV_LBL={fr:"chanson française",int:"international",screen:"film, série ou dessin animé"};
var MODES=[
{id:"classic",ic:"🎧",c:"c-cyan",t:"Mix classique",d:"5 thèmes au choix, 7 chansons : criez le mot caché. Premier à 2 sets !",who:"2 à 16 joueurs · équipes ou chacun pour soi"},
{id:"monte",ic:"🔊",c:"c-pink",t:"Volume à fond !",d:"Une surprise à chaque chanson : mimer, fredonner, finir les paroles, extrait éclair, anecdote…",who:"2 à 16 joueurs"},
{id:"soundtrack",ic:"🎬",c:"c-violet",t:"La bande-son",d:"Le DJ lance sa musique, les autres notent leur carte Situation de 1 à 10. Au DJ de deviner à qui est chaque carte !",who:"3 à 7 joueurs"},
{id:"solo",ic:"⏱️",c:"c-yellow",t:"Solo entraînement",d:"Contre la montre : 10 extraits, 4 propositions, séries et bonus de vitesse.",who:"1 joueur"},
{id:"coop",ic:"🤝",c:"c-green",t:"Coopératif",d:"Toute la table contre le jeu : 12 points en 14 chansons maximum.",who:"2 à 16 joueurs · ensemble"},
{id:"chrono",ic:"⚡",c:"c-orange",t:"Chrono éclair",d:"Extraits de 5 secondes, buzz ultra-rapide, points selon ta vitesse.",who:"2 à 16 joueurs · réflexes"},
{id:"family",ic:"🧸",c:"c-yellow",t:"Famille & enfants",d:"Comptines, dessins animés et thèmes doux, sans pénalité. Pour jouer avec les petits.",who:"Dès 4 ans"},
{id:"blind",ic:"🎤",c:"c-cyan",t:"Titre + artiste",d:"Le retour aux sources : un point pour le titre, un point pour l'artiste.",who:"2 à 16 joueurs"},
{id:"lyrics",ic:"🎵",c:"c-pink",t:"Paroles à compléter",d:"L'extrait s'arrête… à vous de finir le refrain en chantant !",who:"2 à 16 joueurs · chanteurs"},
{id:"mime",ic:"🎭",c:"c-violet",t:"Mimer & fredonner",d:"Pas d'extrait : un joueur mime ou fredonne la chanson, les autres devinent le mot caché.",who:"2 à 16 joueurs · fous rires"}
];
var modeById={};MODES.forEach(function(m){modeById[m.id]=m});
/* Les réglages gardés d'une fois sur l'autre */
var R=Object.assign({mode:"classic",players:6,teamCount:2,st:4,seul:false,djRep:false,ep:"",un:"",eq:["Les Lapins DJ","Les Panthères","Les Dragons","Les Étoiles"],so:["Joueur 1","Joueur 2","Joueur 3","Joueur 4","Joueur 5","Joueur 6","Joueur 7"],table:"La Table",solo:"DJ Solo"},lire("mix_reglages",{}));
function garderReglages(){ecrire("mix_reglages",R)}
var PERSO=lire("mix_themes",[]);               // les thèmes créés par les joueurs
var JOUES=Object.assign({t:{},c:{}},lire("mix_joues",{})); // combien de fois chaque thème et chaque chanson est passé
function songObj(theme,s){return{theme:theme.n,themeEmoji:theme.e,themeColor:theme.c,title:s[0],artist:s[1],hidden:s[2],anec:s[3],decade:s[4],univ:s[5]}}
function themesPerso(){return PERSO.map(function(t,i){return{n:t.n,e:t.e||"⭐",c:COLORS[i%6],perso:true,songs:t.songs.map(function(s){return{theme:t.n,themeEmoji:t.e||"⭐",themeColor:COLORS[i%6],title:s.title,artist:s.artist,hidden:s.hidden,anec:"",preview:s.preview||null}})}}).filter(function(t){return t.songs.length>=3})}
/* Les thèmes qui respectent les filtres. S'il en reste moins de 5, on complète par des
   « grands mélanges » (toujours avec les bonnes époques) au lieu de tricher en silence. */
function catalogue(enfants){
 var gardes=[],toutes=[];
 THEMES.forEach(function(t){
  if(enfants&&!t.kids&&["Animaux","Couleurs","Danse","Fêtes","Météo","Transports"].indexOf(t.n)<0)return;
  var c=t.songs.filter(function(s){return(!R.ep||s[4]===R.ep)&&(!R.un||s[5]===R.un)}).map(function(s){return songObj(t,s)});
  toutes=toutes.concat(c);if(c.length>=4)gardes.push({n:t.n,e:t.e,c:t.c,songs:c});
 });
 var manque=5-gardes.length,vide=toutes.length<4;
 if(manque>0&&!vide){var pioche=shuffle(toutes);for(var i=0;i<manque&&pioche.length>=4;i++)gardes.push({n:"Grand mélange "+(i+1),e:"🎲",c:COLORS[i],melange:true,songs:pioche.splice(0,7)})}
 return{themes:gardes,songs:toutes,vide:vide};
}
function catalogueSur(enfants){var c=catalogue(enfants);if(c.vide){R.ep=R.un="";c=catalogue(enfants)}return c}
function moinsJoues(liste,compte){return shuffle(liste).sort(function(a,b){return compte(a)-compte(b)})}
function foisTheme(t){return JOUES.t[t.n]||0}
function foisChanson(s){return JOUES.c[songKey(s)]||0}
function infoFiltres(){
 var c=catalogue(false),el=$("filtre-info");$("f-epoch").value=R.ep;$("f-univ").value=R.un;
 if(!R.ep&&!R.un){el.textContent="";return}
 var vrais=c.themes.filter(function(t){return !t.melange}).length;
 el.textContent=c.vide?"Aucune chanson avec ces deux filtres : le jeu prendra tout le catalogue.":c.songs.length+" chanson"+(c.songs.length>1?"s":"")+" avec ces filtres"+(vrais<5?" · complétées par des « grands mélanges »":" · "+vrais+" thèmes");
}
$("f-epoch").onchange=$("f-univ").onchange=function(){R.ep=$("f-epoch").value;R.un=$("f-univ").value;garderReglages();infoFiltres()};
$("mode-list").innerHTML=MODES.map(function(m){return '<button class="mode '+m.c+'" data-mode="'+m.id+'"><span class="ic">'+m.ic+'</span><span><h3>'+m.t+'</h3><p>'+m.d+'</p><span class="who">'+m.who+'</span></span></button>'}).join("");
document.querySelectorAll("[data-mode]").forEach(function(b){b.onclick=function(){openSetup(b.dataset.mode)}});
$("stat-themes").textContent=THEMES.length+" thèmes";$("stat-songs").textContent=THEMES.reduce(function(a,t){return a+t.songs.length},0)+" chansons";

/* ----- garder la partie sur le téléphone ----- */
var G=null,SOLO=null,ST=null,salon=false;
function garder(){if(G||ST)ecrire("mix_partie",{G:G,ST:ST,maj:Date.now(),net:NET.actif&&NET.hote?{code:NET.code,id:NET.id,invites:NET.invites,loin:NET.loin}:null})}
function change(){garder();diffuser()}
function accueil(){
 clearTimers();stopAudio();salon=false;var p=lire("mix_partie",null);
 $("reprise").innerHTML=p&&Date.now()-p.maj<864e5?'<div class="panel center"><h3 style="font-size:1.5rem;margin-bottom:10px">Une partie est en cours</h3><button class="bigbtn green" onclick="reprendre()">▶ Reprendre : '+esc(modeById[p.G?p.G.mode:"soundtrack"].t)+'</button><button class="autre" onclick="ecrire(\'mix_partie\',null);accueil()">Oublier cette partie</button></div>':"";
 infoFiltres();show("scr-home");
}
async function reprendre(){
 var p=lire("mix_partie",null);if(!p)return accueil();
 if(p.net&&!NET.actif){NET.loin=p.net.loin;await entrer(p.net.code,true,p.net)}
 G=p.G;ST=p.ST;SOLO=null;resterAllume();
 if(ST){stOuvert=false;rendreST();return}
 if(G.ec==="themes")ecranThemes();else if(G.ec==="finset")ecranFinSet();else if(G.ec==="fin"){finir()}
 else{if(G.mode==="mime"&&!G.revealed&&G.mimePhase!=="lire")G.mimePhase="lire";poserChanson();if(G.mode==="mime"&&!G.revealed)passerMime()}
 diffuser();
}
document.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){if(NET.actif&&NET.hote&&!G&&!ST)fermerCanal("ferme");accueil()}});
document.querySelectorAll("[data-quitter]").forEach(function(b){b.onclick=function(){
 if(SOLO)return accueil();
 confirmer("Quitter ?",NET.actif?"Les autres téléphones seront déconnectés. La partie reste gardée ici : tu pourras la reprendre.":"La partie est gardée : tu pourras la reprendre depuis l'accueil.","Quitter",function(){garder();if(NET.actif)fermerCanal("ferme");G=ST=null;accueil()});
}});

/* =================== 3. LA PRÉPARATION =================== */
function openSetup(id){if(NET.actif&&NET.hote&&(G||ST))fermerCanal("ferme");G=ST=SOLO=null;R.mode=id;salon=true;if(id!=="coop"&&R.players<2)R.players=2;renderSetup();show("scr-setup")}
/* Entre 2 et 4 joueurs par équipe : le nombre d'équipes possible dépend du nombre de joueurs */
function borneEquipes(){return[Math.max(2,Math.ceil(R.players/4)),Math.min(4,Math.floor(R.players/2))]}
function chacunPourSoi(){return R.mode!=="coop"&&(R.players<4||(R.seul&&R.players<=6))}
function places(){ // les équipes (ou les joueurs) telles qu'elles sont réglées
 if(R.mode==="coop")return[R.table];
 if(R.mode==="soundtrack")return R.so.slice(0,R.st);
 return chacunPourSoi()?R.so.slice(0,R.players):R.eq.slice(0,R.teamCount);
}
function pas(m,p,cle,min,max){$(m).onclick=function(){R[cle]=Math.max(min,R[cle]-1);renderSetup()};$(p).onclick=function(){R[cle]=Math.min(max,R[cle]+1);renderSetup()}}
pas("pl-minus","pl-plus","players",2,16);pas("st-minus","st-plus","st",3,7);
$("tm-minus").onclick=function(){R.teamCount--;renderSetup()};$("tm-plus").onclick=function(){R.teamCount++;renderSetup()};
function ligneNom(i,liste,maxi,extra){return '<div class="teamrow"><span class="dot" style="background:'+COLHEX[i%6]+'"></span><input type="text" data-nom="'+liste+':'+i+'" aria-label="Nom" value="'+esc(liste==="table"?R.table:R[liste][i])+'" maxlength="'+maxi+'">'+(extra||"")+'</div>'}
function renderSetup(){
 var id=R.mode,m=modeById[id],b=borneEquipes();R.teamCount=Math.min(Math.max(R.teamCount,b[0]),Math.max(b[0],b[1]));garderReglages();
 $("setup-title").textContent=m.ic+" "+m.t;$("setup-desc").textContent=m.d;
 $("setup-teams-zone").classList.toggle("hidden",id==="solo"||id==="soundtrack");$("setup-solo-zone").classList.toggle("hidden",id!=="solo");$("setup-st-zone").classList.toggle("hidden",id!=="soundtrack");
 $("pl-val").textContent=R.players;$("tm-val").textContent=R.teamCount;$("st-val").textContent=R.st;$("solo-name").value=R.solo;
 var seul=chacunPourSoi(),coop=id==="coop";
 $("zone-format").classList.toggle("hidden",coop||R.players<4||R.players>6);
 $("fmt-eq").classList.toggle("on",!seul);$("fmt-so").classList.toggle("on",seul);
 $("zone-equipes").classList.toggle("hidden",coop||seul);
 $("zone-dj").classList.toggle("hidden",!(seul&&R.players>2&&id!=="mime"));$("dj-non").classList.toggle("on",!R.djRep);$("dj-oui").classList.toggle("on",R.djRep);
 if(coop){$("setup-hint").textContent="Une seule équipe : toute la table joue ensemble contre le jeu. Objectif : 12 points en 14 chansons maximum.";$("team-inputs").innerHTML=ligneNom(3,"table",24)}
 else if(seul){$("setup-hint").textContent="Chacun joue pour soi : "+R.players+" joueurs, "+R.players+" scores.";$("team-inputs").innerHTML=R.so.slice(0,R.players).map(function(_,i){return ligneNom(i,"so",16)}).join("")}
 else{
  var tailles=[],i;for(i=0;i<R.teamCount;i++)tailles.push(Math.floor(R.players/R.teamCount)+(i<R.players%R.teamCount?1:0));
  $("setup-hint").textContent="Équipes de "+tailles.join(" / ")+" joueurs.";
  $("team-inputs").innerHTML=tailles.map(function(s,i){return ligneNom(i,"eq",24,"<b>"+s+" j.</b>")}).join("");
 }
 $("st-inputs").innerHTML=R.so.slice(0,R.st).map(function(_,i){return ligneNom(i,"so",16)}).join("");
 document.querySelectorAll("[data-nom]").forEach(function(c){c.oninput=function(){var x=c.dataset.nom.split(":");if(x[0]==="table")R.table=c.value;else R[x[0]][+x[1]]=c.value;garderReglages();clearTimeout(renderSetup.t);renderSetup.t=setTimeout(diffuser,400)}});
 var rec=lire("mix_record",0);$("solo-record").textContent=rec?"🏆 Ton record : "+rec+" points":"";
 majTel();diffuser();
}
$("fmt-eq").onclick=function(){R.seul=false;renderSetup()};$("fmt-so").onclick=function(){R.seul=true;renderSetup()};
$("dj-non").onclick=function(){R.djRep=false;renderSetup()};$("dj-oui").onclick=function(){R.djRep=true;renderSetup()};
$("solo-name").oninput=function(){R.solo=this.value;garderReglages()};
function nomsPropres(){var d=R.mode==="coop"?["La Table"]:chacunPourSoi()||R.mode==="soundtrack"?["Joueur 1","Joueur 2","Joueur 3","Joueur 4","Joueur 5","Joueur 6","Joueur 7"]:["Les Lapins DJ","Les Panthères","Les Dragons","Les Étoiles"];return places().map(function(n,i){return String(n).trim()||d[i]})}
$("setup-start").onclick=function(){
 ensureScratchAudio();resterAllume();salon=false;
 if(R.mode==="solo")startSolo();else if(R.mode==="soundtrack")startSoundTrack(nomsPropres());else startTeamGame(R.mode,nomsPropres(),chacunPourSoi());
};

/* =================== 4. LA PARTIE EN ÉQUIPES =================== */
function startTeamGame(mode,noms,seul){
 clearTimers();stopAudio();SOLO=ST=null;
 G={mode:mode,ec:"themes",solo:!!seul,djRep:R.djRep,teams:noms.map(function(n,i){return{name:n,color:COLORS[mode==="coop"?3:i],sets:0,score:0,cards:[],trophies:[]}}),
  dj:0,chooser:Math.floor(Math.random()*noms.length),setNum:1,theme:null,songs:[],idx:0,revealed:false,pen:{},buzz:null,fini:null,avant:null,hints:0,coopJoues:0,used:[],cinq:[],or:0};
 G.dj=G.chooser;tirerThemes();
}
/* Qui n'a pas le droit de répondre ? Le DJ quand chacun joue pour soi (à plus de deux), et celui qui mime */
function bloque(i){return G.solo&&i===G.dj&&(G.mode==="mime"||(!G.djRep&&G.teams.length>2))}
function aBuzz(){return G.mode==="chrono"||NET.actif}
function scorebarHTML(){
 return G.teams.map(function(t,i){
  var coop=G.mode==="coop",dj=!coop&&G.dj===i;
  var sub=coop?"Objectif 12 pts · chanson "+Math.min(14,G.coopJoues+1)+" / 14":"Sets : "+t.sets+" / 2"+(t.trophies.length?" · 🏅 "+t.trophies.join(", "):"")+(t.cards.length?" · cartes "+t.cards.join("-"):"");
  return '<div class="score '+t.color+(dj?" dj":"")+'"><div class="nm">'+(dj?(G.mode==="mime"?"🎭 ":"🎧 "):"")+esc(t.name)+'</div><div class="pts">'+t.score+' pt'+(t.score>1?"s":"")+'</div><div class="sub">'+esc(sub)+'</div></div>';
 }).join("");
}
function renderScorebars(){$("scorebar-themes").innerHTML=$("scorebar-game").innerHTML=scorebarHTML()}

/* ----- le choix du thème ----- */
function tirerThemes(){
 var enfants=G.mode==="family",tous=catalogueSur(enfants).themes,pool=tous.filter(function(t){return G.used.indexOf(t.n)<0});
 if(pool.length<Math.min(5,tous.length)&&pool.length<2){G.used=[];pool=tous}
 var perso=shuffle(themesPerso().filter(function(t){return G.used.indexOf(t.n)<0})).slice(0,2); // vos thèmes sont toujours proposés
 G.cinq=shuffle(perso.concat(moinsJoues(pool,foisTheme).slice(0,5-perso.length)));
 G.ec="themes";ecranThemes();change();
}
function ecranThemes(){
 clearTimers();stopAudio();renderScorebars();var qui=G.teams[G.chooser].name;
 $("themes-title").textContent="Set "+G.setNum+" — choisissez un thème";
 $("themes-sub").textContent=G.mode==="coop"?"Toute la table choisit le thème !":G.setNum===1?"🎧 Tirage au sort : à "+qui+" de choisir !":"À "+qui+" de désigner le thème !";
 $("theme-grid").innerHTML=G.cinq.map(function(t,i){return '<button class="themecard '+t.c+'" data-theme="'+i+'"><div class="th">'+(t.perso?"NOTRE THÈME":"THÈME")+'</div><div class="te">'+esc(t.e)+'</div><div class="tn">'+esc(t.n)+'</div><div class="tc">'+Math.min(7,t.songs.length)+' chansons'+(foisTheme(t)?" · déjà joué":"")+'</div></button>'}).join("");
 $("theme-grid").querySelectorAll("[data-theme]").forEach(function(b){b.onclick=function(){startSet(+b.dataset.theme)}});
 majTel();show("scr-themes");
}
$("themes-redraw").onclick=function(){if(G)tirerThemes()};

var TWISTS=[
 {k:"mime",t:"🎭 Surprise Mime",d:"Le DJ regarde la réponse en cachette et la mime, sans un son. L'extrait ne sert qu'à vérifier !"},
 {k:"air",t:"🎵 Surprise Fredonner",d:"Le DJ écoute l'extrait à l'oreille, puis fredonne l'air bouche fermée."},
 {k:"paroles",t:"🎤 Surprise Paroles",d:"Mets pause au refrain : la première équipe qui finit les paroles gagne."},
 {k:"indices",t:"💡 Surprise Indices",d:"Un indice automatique toutes les 10 secondes si personne ne trouve."},
 {k:"anecdote",t:"📖 Surprise Anecdote",d:""},
 {k:"eclair",t:"⚡ Surprise Éclair",d:"10 secondes d'extrait seulement, puis silence : à vous de crier !"},
 {k:"muet",t:"🙊 Surprise Silence",d:"On donne le mot caché avec la bouche, sans voix. Le DJ lit sur les lèvres et valide."}
];
function currentTwist(){return G.mode==="monte"&&!G.or?TWISTS[(G.setNum*3+G.idx+G.graine)%TWISTS.length]:null}
function startSet(i){
 if(!G||G.ec!=="themes"||!G.cinq[i])return;var t=G.cinq[i];
 G.theme={n:t.n,e:t.e,c:t.c};G.used.push(t.n);G.graine=Math.floor(Math.random()*7);G.or=0;
 G.teams.forEach(function(x){if(G.mode!=="coop")x.score=0;x.cards=[]});
 G.songs=moinsJoues(t.songs,foisChanson).slice(0,7);G.songs=shuffle(G.songs);G.idx=0;
 if(!t.melange)JOUES.t[t.n]=foisTheme(t)+1;ecrire("mix_joues",JOUES);
 nextSong();
}
function nextSong(){
 clearTimers();stopAudio();
 if(G.idx>=G.songs.length)return endSet();
 Object.assign(G,{ec:"chanson",revealed:false,buzz:null,fini:null,avant:null,hints:0,pen:{},ecoule:0,mimePhase:"lire"});depuis=0;
 $("g-timer").classList.add("hidden");$("g-timer").textContent="";var s=G.songs[G.idx];JOUES.c[songKey(s)]=foisChanson(s)+1;ecrire("mix_joues",JOUES);
 poserChanson();if(G.mode==="mime")passerMime();
 change();
}
/* Met la chanson en place sur la platine et dessine l'écran */
function poserChanson(){
 prepareSong(G.songs[G.idx],"g",{limitSec:limite(),nextSong:G.songs[G.idx+1]||null});
 $("g-audiostate").textContent=G.mode==="mime"?"":G.mode==="blind"?"Titre + artiste : un point pour chacun !":G.mode==="lyrics"?"Écoute, puis finis le refrain en chantant quand ça s'arrête !":G.mode==="chrono"?"5 secondes d'extrait : le plus rapide marque le plus !":"Ni le titre, ni l'artiste : le mot caché lié au thème !";
 renderSong();show("scr-game");
}
function limite(){var tw=currentTwist();return G.revealed?null:G.mode==="chrono"?5:G.mode==="lyrics"?12:tw&&tw.k==="eclair"?10:null}
function kind(){return G.idx%2?"fredonner 🎵":"mimer 🎭"}

/* ----- mimer ou fredonner : la chanson est montrée à une seule personne ----- */
function passerMime(){
 var eq=G.teams[G.dj],tel=presents(G.dj);
 G.mimeur=tel.length?tel[(G.setNum+G.idx)%tel.length]:null;
 if(G.mimeur){renderSong();return}
 passScreen("Au tour de "+eq.name,G.solo?"Passe le téléphone à "+eq.name+", qui va "+kind()+" la chanson. Les autres ne regardent pas !":"Passe le téléphone à un joueur de l'équipe "+eq.name+", qui va "+kind()+" la chanson. Les autres ne regardent pas !",function(){show("scr-game");renderSong()});
}
function demarrerMime(){G.mimePhase="jeu";G.finMime=Date.now()+60000;renderSong();change();chronoMime()}
function chronoMime(){
 var el=$("g-timer");el.classList.remove("hidden");
 var iv=every(function(){if(!G||G.fini||G.revealed||G.mimePhase!=="jeu"){clearInterval(iv);return}if(G.buzz){G.finMime+=250;return}
  var s=Math.ceil((G.finMime-Date.now())/1000);el.textContent=s>0?"⏱ "+s:"⏰ Temps écoulé !";if(s<=0){clearInterval(iv);bruitage("faux");vibrer(200)}},250);
}
function passScreen(titre,texte,cb){$("pass-title").textContent=titre;$("pass-text").textContent=texte;$("pass-btn").onclick=cb;show("scr-pass")}

/* ----- l'écran de la chanson, dessiné d'après l'état de la partie ----- */
function renderSong(){
 var s=G.songs[G.idx],tw=currentTwist(),mime=G.mode==="mime",n=Math.min(7,G.songs.length-G.or);
 renderScorebars();
 $("g-theme").textContent="THÈME · "+(G.or?"CHANSON EN OR":G.theme.n.toUpperCase()+" "+G.theme.e)+(s.theme!==G.theme.n?" · "+s.theme+" "+s.themeEmoji:"");
 $("g-prog").textContent=G.mode==="coop"?"Chanson "+Math.min(14,G.coopJoues+(G.fini?0:1))+" / 14":G.or?"Égalité ! La première bonne réponse gagne le set":"Set "+G.setNum+" · Chanson "+(G.idx+1)+" / "+n+(G.mode==="chrono"||G.mode==="blind"?"":" · carte n°"+(G.idx+1));
 setDeckLabel("g",s,G.idx+1);$("g-deck-mount").classList.toggle("hidden",mime&&!G.revealed);
 $("g-fallback").innerHTML=fallbackLinks(s);$("g-fallback").classList.toggle("libre",G.revealed); // les liens montrent le titre : pas avant la réponse, sauf panne
 var t="";
 if(tw&&!G.revealed)t=tw.t+"<br><span style='font-size:1.05rem'>"+esc(tw.k==="anecdote"?(s.anec?"« "+s.anec+" »":"Le DJ raconte un souvenir lié au thème avant de lancer l'extrait."):tw.d)+"</span>"+(tw.k==="mime"?'<button class="bigbtn ghost mt" style="color:inherit" onclick="voirEnCachette()">👁 Voir en cachette (DJ seul)</button>':"");
 if(mime&&!G.revealed){
  if(G.mimePhase==="lire"&&G.mimeur)t="📱 "+esc((NET.invites[G.mimeur]||{}).nom||G.teams[G.dj].name)+" a la chanson à "+kind()+" sur son téléphone.<br><span style='font-size:1.05rem'>Le chrono part quand il ou elle est prêt(e).</span>"+'<button class="bigbtn green mt" onclick="demarrerMime()">▶ Démarrer les 60 secondes</button>';
  else if(G.mimePhase==="lire")t="🙈 Pour tes yeux seulement<br>À "+kind()+" : « "+esc(s.title)+" »<br><span style='font-size:1.1rem'>"+esc(s.artist)+"</span><br>Mot caché : <b>"+esc(s.hidden.toUpperCase())+"</b>"+'<button class="bigbtn green mt" onclick="demarrerMime()">J\'ai retenu : cacher et démarrer</button>';
  else t="🎭 "+esc(G.teams[G.dj].name)+" est en train de "+kind()+" !";
 }
 $("g-twist").innerHTML=t;$("g-twist").classList.toggle("hidden",!t);
 var h="",i;if(G.mode==="lyrics")h='<div class="hint">🎤 À compléter en chantant : '+esc(lyricPrompt(s))+'</div>';
 for(i=0;i<G.hints;i++)h+='<div class="hint">'+esc(hintText(i,s))+'</div>';$("g-hints").innerHTML=h;
 $("g-answer").innerHTML=reponseHTML(s);$("g-answer").classList.toggle("hidden",!G.revealed);
 var enJeu=!G.revealed&&!G.buzz&&!(mime&&G.mimePhase==="lire");
 $("g-reveal").classList.toggle("hidden",!enJeu);$("g-hintbtn").classList.toggle("hidden",!enJeu||G.hints>=3);
 if(G.mode!=="chrono"&&!mime||G.revealed&&mime)$("g-timer").classList.add("hidden");
 renderAward();
}
function reponseHTML(s){return '<div style="font-weight:900;letter-spacing:.15em;color:#8a6d00">LE MOT CACHÉ ÉTAIT</div><div class="hidden-word">'+esc(s.hidden.toUpperCase())+' !</div><div class="song">« '+esc(s.title)+' »</div><div class="artist">'+esc(s.artist)+'</div>'+(s.anec?'<div class="anec">📖 '+esc(s.anec)+'</div>':"")}
function voirEnCachette(){var s=G.songs[G.idx];fenetre('<h3>🙈 Pour le DJ seulement</h3><div class="secret">« '+esc(s.title)+' »<br>'+esc(s.artist)+'<b>'+esc(s.hidden)+'</b></div>')}
function lyricPrompt(s){var hw=sansArticle(s.hidden),re=new RegExp(hw.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");return re.test(s.title)?"« "+s.title.replace(re,"______")+" … »":"la suite du refrain, au moment où la musique s'arrête"}
function hintText(n,s){
 var m=sansArticle(s.hidden);
 if(n===0)return "💡 Le mot caché commence par « "+m.charAt(0).toUpperCase()+" »";
 if(n===1)return "💡 Il a "+m.replace(/[^a-zà-ÿœæ0-9]/gi,"").length+" lettres"+(s.decade?" · un titre "+DECADE_LBL[s.decade]+", "+UNIV_LBL[s.univ]:"")+".";
 return "💡 L'artiste commence par « "+s.artist.charAt(0).toUpperCase()+" » · le titre par « "+s.title.charAt(0).toUpperCase()+" »";
}
function indice(){if(!G||G.revealed||G.fini||G.hints>=3)return;G.hints++;renderSong();change()}
$("g-hintbtn").onclick=indice;

/* ----- la musique et le chrono de vitesse (arrêté pendant qu'une équipe répond) ----- */
var depuis=0;
function secondes(){return(G.ecoule||0)+(depuis?(Date.now()-depuis)/1000:0)}
function arretChrono(){if(depuis){G.ecoule=secondes();depuis=0}}
function lancerChrono(){if(G.mode!=="chrono"||depuis||G.revealed)return;depuis=Date.now();var el=$("g-timer");el.classList.remove("hidden");var iv=every(function(){if(!depuis){clearInterval(iv);return}el.textContent="⏱ "+secondes().toFixed(1)+" s";if(secondes()>40)clearInterval(iv)},100)}
function playCurrent(recommencer){
 if(!G||G.buzz)return;var tw=currentTwist();
 playSong(G.songs[G.idx],{prefix:"g",limitSec:limite(),restart:!!recommencer,state:$("g-audiostate"),onStart:function(){
  if(!G||G.revealed)return;lancerChrono();
  if(tw&&tw.k==="indices"&&!G.auto){G.auto=true;[10,20,28].forEach(function(s){later(function(){if(!G.buzz)indice()},s*1000)})}
 }});
}
$("g-play").onclick=function(){playCurrent(false)};$("g-replay").onclick=function(){playCurrent(true)};
/* Après la réponse, la chanson continue : c'est le moment de chanter ! */
function laisserJouer(){clearLimit();currentOpts.limitSec=null;if(playStarted&&audio.paused&&!audio.ended)tryPlay()}

/* ----- répondre, buzzer, juger ----- */
function buzzer(eq,nom,id){
 if(!G||G.ec!=="chanson"||G.buzz||G.revealed||G.fini||!G.teams[eq]||bloque(eq)||(G.pen[eq]||0)>Date.now()||(G.mode==="mime"&&G.mimePhase!=="jeu"))return;
 arretChrono();var s=G.mode==="chrono"?(G.ecoule||0):0;
 G.buzz={eq:eq,nom:nom||"",id:id||"",secs:s,pts:G.mode==="chrono"?Math.max(1,Math.round(11-s)):1,texte:"",vu:false};
 pauserSon();bruitage("buzz");vibrer([80,40,80]);renderSong();change();$("g-buzz").scrollIntoView({block:"center",behavior:REDUCED?"auto":"smooth"});
}
function reponseEcrite(id,x){
 if(!G||!G.buzz||G.buzz.id!==id)return;var s=G.songs[G.idx];x=String(x||"").trim().slice(0,60);if(!x)return;G.buzz.texte=x;
 if(G.mode!=="blind"&&G.mode!=="lyrics"&&memeReponse(x,s.hidden))return juger(true);
 if(G.mode==="blind"){var a=" "+norm(x)+" ",t=a.indexOf(" "+norm(s.title)+" ")>=0,r=a.indexOf(" "+norm(s.artist)+" ")>=0;if(t&&r)return juger(true,2)}
 renderAward();change();
}
function juger(ok,pts){
 if(!G||!G.buzz)return;var b=G.buzz;
 if(ok){if(G.mode==="coop")return trouveCoop(true);return gagner(b.eq,pts||b.pts)}
 G.buzz=null;bruitage("faux");if(G.mode!=="family"&&G.mode!=="coop")G.pen[b.eq]=Date.now()+5000;
 renderSong();finPenalite();change();
 if(playStarted&&!audio.ended&&!finExtrait)tryPlay();if(G.mode==="chrono"&&playStarted)lancerChrono();
}
function finPenalite(){var iv=every(function(){if(!G||G.buzz||G.fini||G.revealed){clearInterval(iv);return}renderAward();if(!Object.keys(G.pen).some(function(k){return G.pen[k]>Date.now()})){clearInterval(iv);diffuser()}},500)}
function penaliser(i){G.pen[i]=Date.now()+5000;renderAward();finPenalite();change()}
function photo(){G.avant=JSON.stringify({teams:G.teams,coopJoues:G.coopJoues})}
function reveler(){arretChrono();G.revealed=true;G.buzz=null;laisserJouer()}
function gagner(i,pts){
 if(G.fini||!G.teams[i])return;photo();var t=G.teams[i],dj=G.teams[G.dj],msg;
 if(G.mode==="chrono"||G.mode==="blind"){t.score+=pts;msg="🎉 +"+pts+" point"+(pts>1?"s":"")+" pour "+t.name+" !"}
 else{t.score++;t.cards.push(G.idx+1);msg="🎉 Carte n°"+(G.idx+1)+" pour "+t.name+" !"}
 if(G.mode==="mime"&&G.solo&&G.teams.length>2&&i!==G.dj){dj.score++;msg+=" +1 point aussi pour "+dj.name+", qui a si bien joué."}
 reveler();G.fini={qui:i,msg:msg};bruitage("bon");renderSong();change();
}
function trouveCoop(ok){
 if(G.fini)return;photo();G.coopJoues++;var p=ok?(G.hints?1:2):0;G.teams[0].score+=p;
 reveler();G.fini={qui:ok?0:null,msg:ok?"🎉 +"+p+" point"+(p>1?"s":"")+" pour la table ! "+G.teams[0].score+" / 12":"Raté ! La table est à "+G.teams[0].score+" / 12."};bruitage(ok?"bon":"faux");renderSong();change();
}
function personne(){if(G.mode==="coop")return trouveCoop(false);if(G.fini)return;photo();reveler();G.fini={qui:null,msg:"Personne n'a trouvé cette fois."};renderSong();change()}
function corriger(){if(!G||!G.fini)return;var a=JSON.parse(G.avant);G.teams=a.teams;G.coopJoues=a.coopJoues;G.fini=null;renderSong();change()}
$("g-reveal").onclick=function(){if(!G||G.revealed)return;reveler();renderSong();change()};
function suivante(){
 if(!G||!G.fini)return;var q=G.fini.qui;
 if(G.mode==="mime")G.dj=(G.dj+1)%G.teams.length;else if(q!=null)G.dj=q; // celui qui trouve devient DJ
 G.idx++;G.auto=false;
 if(G.mode==="coop"){
  if(G.teams[0].score>=12)return victoire(G.teams[0].name,"Objectif atteint en "+G.coopJoues+" chansons : la table bat le jeu ! 🤝");
  if(G.coopJoues>=14)return finSet("Le jeu gagne cette fois…","La table termine à "+G.teams[0].score+" / 12 points. Revanche ?","rejouer");
  if(G.idx>=G.songs.length){G.setNum++;return tirerThemes()}
 }
 nextSong();
}
function renderAward(){
 var zone=$("g-award"),titre=$("g-award-title"),jz=$("g-buzz"),s=G.songs[G.idx],now=Date.now(),b=G.buzz;
 jz.innerHTML="";
 if(G.fini){
  titre.textContent=G.fini.msg;
  zone.innerHTML='<button class="bigbtn green" onclick="suivante()">Chanson suivante →</button><button class="bigbtn ghost" onclick="corriger()">↩ Corriger le résultat</button>';return;
 }
 if(b){ // quelqu'un a buzzé : on juge sa réponse
  titre.textContent="";zone.innerHTML="";var qui=b.nom&&b.nom!==G.teams[b.eq].name?b.nom+" ("+G.teams[b.eq].name+")":G.teams[b.eq].name;
  jz.innerHTML='<div class="jugement"><h3>⚡ '+esc(qui)+'</h3><p>'+(G.mode==="chrono"?"Buzz en "+b.secs.toFixed(1)+" s : "+b.pts+" point"+(b.pts>1?"s":"")+" en jeu !<br>":"")+(b.texte?"A écrit : « "+esc(b.texte)+" »":G.mode==="lyrics"?"Chantez la suite !":"Donnez votre réponse !")+'</p>'+
   (b.vu?'<div class="secret" style="background:#fff7dc;margin-bottom:12px">'+(G.mode==="blind"?'<b style="color:#b36b00">'+esc(s.title)+'</b>'+esc(s.artist):'<b style="color:#b36b00">'+esc(s.hidden)+'</b>« '+esc(s.title)+' » — '+esc(s.artist))+'</div>':'<button class="bigbtn yellow" style="margin-bottom:12px" onclick="G.buzz.vu=true;renderAward()">👁 Vérifier sans le dire</button>')+
   (G.mode==="blind"?'<div class="deux"><button class="bigbtn green" onclick="juger(true,1)">✅ +1</button><button class="bigbtn green" onclick="juger(true,2)">✅ Les deux · +2</button></div><button class="bigbtn ghost mt" onclick="juger(false)">❌ Faux</button>':'<div class="deux"><button class="bigbtn green" onclick="juger(true)">✅ Juste</button><button class="bigbtn ghost" onclick="juger(false)">❌ Faux</button></div>')+'</div>';
  return;
 }
 if(G.mode==="mime"&&!G.revealed&&G.mimePhase==="lire"){titre.textContent="";zone.innerHTML="";return}
 var rien='<button class="bigbtn ghost" onclick="personne()">Personne n\'a trouvé</button>';
 if(G.mode==="coop"){titre.textContent="La table a trouvé le mot caché ?";zone.innerHTML='<button class="bigbtn green" onclick="trouveCoop(true)">✅ Trouvé ! (+'+(G.hints?1:2)+')</button>'+rien;return}
 var bz=aBuzz()&&!G.revealed;
 titre.textContent=bz?(NET.actif?"⚡ On buzze sur son téléphone, ou ici":"⚡ Le premier qui touche parle !"):G.mode==="blind"?"Qui a trouvé le titre ou l'artiste ?":"Qui a donné la bonne réponse en premier ?";
 zone.innerHTML=G.teams.map(function(t,i){
  var stop=bloque(i),p=Math.max(0,Math.ceil(((G.pen[i]||0)-now)/1000)),off=stop||p?"disabled":"",note=stop?(G.mode==="mime"?" (joue la chanson)":" (DJ)"):p?" · silence "+p+" s":"";
  if(bz)return '<button class="bigbtn '+t.color+'" '+off+' onclick="buzzer('+i+')">⚡ '+esc(t.name)+note+'</button>';
  if(G.mode==="blind")return '<div class="row"><button class="bigbtn '+t.color+'" '+off+' onclick="gagner('+i+',1)">'+esc(t.name)+note+' · +1</button><button class="bigbtn '+t.color+'" '+off+' onclick="gagner('+i+',2)">Les deux · +2</button></div>';
  return '<div class="row"><button class="bigbtn '+t.color+'" '+off+' onclick="gagner('+i+')">🏅 '+esc(t.name)+note+'</button>'+(G.mode!=="family"&&!G.revealed&&!stop?'<button class="bigbtn pen" '+(p?"disabled":"")+' onclick="penaliser('+i+')">🤐 Faux<br>5 s</button>':"")+'</div>';
 }).join("")+rien;
}

/* ----- la fin d'un set ----- */
function carteMax(t){return Math.max.apply(null,t.cards.concat([0]))}
function endSet(){
 clearTimers();stopAudio();
 var r=G.teams.map(function(t,i){return{t:t,i:i}}).sort(function(a,b){return b.t.score-a.t.score||carteMax(b.t)-carteMax(a.t)}),a=r[0],b=r[1],note="";
 var egal=b&&a.t.score===b.t.score&&carteMax(a.t)===carteMax(b.t);
 if(egal&&G.or<3){ // égalité parfaite : une chanson en or, prise dans un autre thème
  var deja=G.songs.map(songKey),p=moinsJoues(catalogueSur(G.mode==="family").songs.filter(function(s){return deja.indexOf(songKey(s))<0}),foisChanson);
  if(p.length){G.or++;G.songs.push(p[0]);toast("Égalité ! Place à une chanson en or 🥇",3500);return nextSong()}
 }
 G.chooser=r[r.length-1].i;G.setNum++;
 if(egal)return finSet("Set nul !","Impossible de vous départager : personne ne garde le thème « "+esc(G.theme.n)+" ».","themes");
 if(b&&a.t.score===b.t.score)note=" Égalité à "+a.t.score+", départagée par la carte la plus haute : "+carteMax(a.t)+" contre "+carteMax(b.t)+".";
 a.t.sets++;a.t.trophies.push(G.theme.n);
 if(a.t.sets>=2)return victoire(a.t.name,"2 sets gagnés : "+a.t.trophies.join(" + ")+"."+note);
 finSet("Set "+(G.setNum-1)+" pour "+a.t.name+" !","Le thème « "+esc(G.theme.n)+" » est gardé en trophée."+esc(note)+"<br>Il faut 2 sets pour gagner. "+"Prochain thème choisi par : "+esc(G.teams[G.chooser].name)+".","themes");
}
function finSet(titre,html,suite){clearTimers();stopAudio();G.ec="finset";G.finset={titre:titre,html:html,suite:suite};ecranFinSet();change()}
function ecranFinSet(){
 $("setend-title").textContent=G.finset.titre;$("setend-text").innerHTML=G.finset.html;$("setend-scores").innerHTML='<div class="scorebar" style="position:static">'+scorebarHTML()+'</div>';
 $("setend-next").textContent=G.finset.suite==="themes"?"Set suivant →":"Rejouer";
 $("setend-next").onclick=function(){if(G.finset.suite==="themes")tirerThemes();else rejouer()};show("scr-setend");
}
function victoire(nom,sous){clearTimers();stopAudio();G.ec="fin";G.finset={titre:nom,html:sous};change();finir()}
function finir(){showVictory(G.finset.titre,G.finset.html);ecrire("mix_partie",null)}
function rejouer(){if(G)startTeamGame(G.mode,G.teams.map(function(t){return t.name}),G.solo);else if(SOLO)startSolo();else if(ST)startSoundTrack(ST.players.map(function(p){return p.name}));else accueil()}
function showVictory(nom,sous){
 $("victory-name").textContent=nom;$("victory-sub").textContent=sous||"";var v=$("victory");v.classList.add("on");bruitage("bon");
 v.querySelectorAll(".confetti").forEach(function(c){c.remove()});if(REDUCED)return;
 for(var i=0;i<90;i++){var c=document.createElement("div");c.className="confetti";c.style.left=Math.random()*100+"%";c.style.background=COLHEX[i%5];c.style.animationDuration=(2.4+Math.random()*2.4)+"s";c.style.animationDelay=(Math.random()*.9)+"s";v.appendChild(c)}
}
$("victory-home").onclick=function(){$("victory").classList.remove("on");if(NET.actif)fermerCanal("ferme");ecrire("mix_partie",null);G=ST=SOLO=null;accueil()};
$("victory-again").onclick=function(){$("victory").classList.remove("on");rejouer()};

/* =================== 5. SOLO =================== */
function startSolo(){
 clearTimers();stopAudio();G=ST=null;var c=catalogueSur(false);
 SOLO={songs:moinsJoues(c.songs,foisChanson).slice(0,10),idx:0,score:0,streak:0,best:0,answered:false,t0:0};
 $("solo-nm").textContent="🎧 "+(R.solo.trim()||"DJ Solo");renderSolo();
}
function renderSolo(){
 clearTimers();stopAudio();var S=SOLO,n=S.songs.length;
 if(S.idx>=n){
  var rec=lire("mix_record",0),neuf=S.score>rec;if(neuf)ecrire("mix_record",S.score);
  return showVictory(R.solo.trim()||"DJ Solo",S.score+" points · meilleure série : "+S.best+" · "+(neuf?"Nouveau record ! 🏆":(S.score>=650?"Excellent, la piste est à toi !":S.score>=400?"Beau set !":"Le public demande un rappel…")+" (record : "+rec+")"));
 }
 S.answered=false;S.t0=0;var s=S.songs[S.idx];JOUES.c[songKey(s)]=foisChanson(s)+1;ecrire("mix_joues",JOUES);
 $("solo-pts").textContent=S.score+" pts";$("solo-sub").textContent="Chanson "+(S.idx+1)+" / "+n+" · série ×"+S.streak;
 $("solo-theme").textContent="THÈME · "+s.theme.toUpperCase()+" "+s.themeEmoji;setDeckLabel("solo",s,S.idx+1);
 $("solo-audiostate").textContent="Lance l'extrait : le chrono part avec la musique.";$("solo-fallback").innerHTML=fallbackLinks(s);$("solo-fallback").classList.remove("libre");
 $("solo-answer").classList.add("hidden");$("solo-next").classList.add("hidden");$("solo-timer").textContent="20";
 // les mauvaises réponses viennent du même thème, sinon la bonne sauterait aux yeux
 var deja={};deja[norm(s.hidden)]=1;var t=THEMES.filter(function(x){return x.n===s.theme})[0];
 var faux=shuffle(t.songs.map(function(x){return x[2]})).concat(shuffle(THEMES.reduce(function(a,x){return a.concat(x.songs)},[]).map(function(x){return x[2]}))).filter(function(m){if(deja[norm(m)])return false;deja[norm(m)]=1;return true}).slice(0,3);
 $("solo-choices").innerHTML=shuffle(faux.concat([s.hidden])).map(function(c,i){return '<button class="choice '+COLORS[i%4]+'" data-choice="'+esc(c)+'">'+esc(c)+'</button>'}).join("");
 $("solo-choices").querySelectorAll("[data-choice]").forEach(function(b){b.onclick=function(){answerSolo(b,s)}});
 prepareSong(s,"solo",{state:$("solo-audiostate"),nextSong:S.songs[S.idx+1]||null,onStart:departSolo});show("scr-solo");
}
function departSolo(){var S=SOLO;if(!S||S.answered||S.t0)return;S.t0=Date.now();$("solo-choices").scrollIntoView({block:"end",behavior:REDUCED?"auto":"smooth"});var iv=every(function(){if(S.answered){clearInterval(iv);return}var r=20-(Date.now()-S.t0)/1000;$("solo-timer").textContent=Math.max(0,Math.ceil(r));if(r<=0){clearInterval(iv);answerSolo(null,S.songs[S.idx])}},200)}
function answerSolo(btn,s){
 var S=SOLO;if(S.answered)return;S.answered=true;var secs=S.t0?(Date.now()-S.t0)/1000:10,bon=btn&&btn.dataset.choice===s.hidden,pts=0;
 $("solo-choices").querySelectorAll("[data-choice]").forEach(function(b){if(b.dataset.choice===s.hidden)b.classList.add("good");else if(b===btn)b.classList.add("bad");b.disabled=true});
 if(bon){S.streak++;S.best=Math.max(S.best,S.streak);pts=50+Math.max(0,Math.round((20-secs)*2.5))+(S.streak>=3?25:0);S.score+=pts}else S.streak=0;bruitage(bon?"bon":"faux");
 $("solo-pts").textContent=S.score+" pts";$("solo-fallback").classList.add("libre");
 $("solo-answer").innerHTML='<div class="hidden-word">'+esc(s.hidden.toUpperCase())+' !</div><div class="song">« '+esc(s.title)+' » — '+esc(s.artist)+'</div><div class="anec">'+(bon?"✅ +"+pts+" pts"+(S.streak>=3?" (bonus série !)":""):btn?"❌ Raté cette fois":"⏰ Temps écoulé")+" · "+esc(s.anec)+'</div>';
 $("solo-answer").classList.remove("hidden");$("solo-next").textContent=S.idx>=S.songs.length-1?"Voir mon score 🏆":"Chanson suivante →";$("solo-next").classList.remove("hidden");$("solo-next").scrollIntoView({block:"nearest"});
}
$("solo-play").onclick=function(){if(SOLO)playSong(SOLO.songs[SOLO.idx],{prefix:"solo",state:$("solo-audiostate"),onStart:departSolo})};
$("solo-replay").onclick=function(){if(SOLO)playSong(SOLO.songs[SOLO.idx],{prefix:"solo",restart:true,state:$("solo-audiostate"),onStart:departSolo})};
$("solo-next").onclick=function(){SOLO.idx++;renderSolo()};

/* =================== 6. LA BANDE-SON ===================
   Étapes d'une manche : choix de la musique → écoute → notes secrètes → le DJ devine → bilan */
var stOuvert=false; // vrai quand un joueur est en train de noter sur ce téléphone : on ne redessine pas sous ses doigts
function startSoundTrack(noms){
 clearTimers();stopAudio();G=SOLO=null;stOuvert=false;
 ST={players:noms.map(function(n,i){return{name:n,color:COLORS[i%6],score:0}}),dj:Math.floor(Math.random()*noms.length),round:1,ph:"choix",song:null,entries:[],ordre:[],assign:{},sits:shuffle(SITUATIONS.map(function(_,i){return i})),si:0,ici:false};
 rendreST();change();
}
function stBarre(){return ST.players.map(function(p,i){return '<div class="score '+p.color+(ST.dj===i?" dj":"")+'"><div class="nm">'+(ST.dj===i?"🎧 ":"")+esc(p.name)+'</div><div class="pts">'+p.score+' pt'+(p.score>1?"s":"")+'</div><div class="sub">Manche '+ST.round+' / '+ST.players.length+'</div></div>'}).join("")}
function telDe(i){return presents(i).length>0}
function stPhase(p){ST.ph=p;ST.ici=false;stOuvert=false;rendreST();change()}
function rendreST(){
 if(stOuvert)return;$("st-scorebar").innerHTML=stBarre();var dj=ST.players[ST.dj],B=$("st-body");
 if(ST.ph==="choix"){
  B.innerHTML='<div class="panel center"><div style="font-size:3.4rem">🎧</div><h2>'+esc(dj.name)+', tu es le DJ !</h2><p style="font-size:1.15rem">Lance la musique de ton choix. Les autres reçoivent une carte Situation secrète et notent de <b>1 à 10</b> si ta musique lui va. À toi ensuite de deviner à qui est chaque carte !'+(telDe(ST.dj)?"<br><b>Tu peux aussi choisir depuis ton téléphone.</b>":"")+'</p><div id="st-choix"></div></div>';
  choixMusique("st-choix",stMusique);show("scr-st");
 }else if(ST.ph==="ecoute"){
  var s=ST.song;
  B.innerHTML='<div class="songmeta"><div class="theme">🎧 '+esc(dj.name.toUpperCase())+' LANCE…</div><div class="prog" style="font-size:1.5rem;color:#fff">« '+esc(s.title)+' »</div><div class="prog">'+esc(s.artist)+'</div></div>'+deckHTML("st","♪")+'<p class="center" style="font-weight:800;color:var(--mut)">'+(s.own?"Lance ta musique maintenant, assez fort pour que tout le monde l'entende.":"Écoutez bien : chacun va noter si cette musique va à sa carte secrète.")+'</p><button class="bigbtn green mt" onclick="stDistribuer()">🃏 Distribuer les cartes Situation</button><button class="bigbtn ghost mt" onclick="stPhase(\'choix\')">← Changer de musique</button>';
  show("scr-st");attachVinyl("st");setDeckLabel("st",s,"♪");
  if(s.own){
   stopAudio();currentSong=null;currentPrefix="st";currentOpts={};$("st-status").textContent="📱 Musique du DJ";$("st-play").textContent="▶ Animer la platine";document.querySelector("#st-deck .autre").classList.add("hidden");
   $("st-play").onclick=function(){var on=visualDeck!=="st";visualDeck=on?"st":null;syncAudioUI();$("st-play").textContent=on?"⏸ Arrêter l'animation":"▶ Animer la platine";if(on)ensureSpin()};$("st-replay").classList.add("hidden");
  }else{$("st-fallback").innerHTML=fallbackLinks(s);$("st-fallback").classList.add("libre");prepareSong(s,"st",{});$("st-play").onclick=function(){playSong(s,{prefix:"st"})};$("st-replay").onclick=function(){playSong(s,{prefix:"st",restart:true})}}
 }else if(ST.ph==="note"){
  var reste=ST.entries.filter(function(e){return e.rating==null});if(!reste.length)return stPhase("devine");
  var ici=reste.filter(function(e){return e.ici||!telDe(e.player)});
  if(ici.length){
   var e=ici[0],p=ST.players[e.player];stOuvert=true;
   passScreen("À "+p.name+" de noter","Passe le téléphone à "+p.name+". Le DJ ("+dj.name+") ne doit rien voir !",function(){
    B.innerHTML=htmlNote(p.name,SITUATIONS[e.sit]);show("scr-st");brancherNote(function(n){e.rating=n;stOuvert=false;rendreST();change()});
   });return;
  }
  B.innerHTML='<div class="panel center"><div style="font-size:3.4rem">🤫</div><h2>Chacun note en secret</h2><p style="font-size:1.15rem">La carte Situation est sur le téléphone de chaque joueur. On attend :</p>'+reste.map(function(e){return '<button class="bigbtn ghost mt" onclick="stNoterIci('+e.player+')">⏳ '+esc(ST.players[e.player].name)+' — noter plutôt ici</button>'}).join("")+'</div>';show("scr-st");
 }else if(ST.ph==="devine"){
  stopAudio();
  if(telDe(ST.dj)&&!ST.ici){B.innerHTML='<h2 class="center" style="font-size:2rem">🎧 '+esc(dj.name)+' devine sur son téléphone</h2>'+stCartes().map(function(c){return '<div class="sitcard"><div class="sit" style="font-size:1.4rem">'+esc(c.sit)+'</div><div class="note">Note : '+c.note+' / 10</div></div>'}).join("")+'<button class="bigbtn ghost mt" onclick="ST.ici=true;rendreST()">Deviner plutôt ici</button>';show("scr-st");return}
  var fait=function(){devinettes(B,stCartes(),stNoms(),ST.assign,dj.name,stReveler);show("scr-st")};
  if(ST.ici||ST.round<0)fait();else passScreen("Au DJ de deviner !","Tout le monde a noté. Passe le téléphone à "+dj.name+", le DJ.",fait);
 }else if(ST.ph==="bilan"){
  var bons=ST.entries.filter(function(e){return e.dit===e.player}).length,n=ST.entries.length,der=ST.round>=ST.players.length;
  B.innerHTML='<h2 class="center" style="font-size:2.1rem">'+(bons===n?"🎯 Sans faute, DJ !":bons?"🎧 "+bons+" bonne"+(bons>1?"s":"")+" réponse"+(bons>1?"s":"")+" sur "+n:"🙈 Aucune bonne réponse, DJ !")+'</h2><p class="center" style="font-weight:800;color:var(--mut)">+1 point pour le DJ et +1 pour le joueur démasqué, à chaque carte trouvée.</p>'+stBilan().map(htmlBilan).join("")+
   (der?'<button class="bigbtn green mt" onclick="stFinal()">🏆 Résultat final</button>':'<button class="bigbtn green mt" onclick="stSuivant()">'+esc(ST.players[(ST.dj+1)%ST.players.length].name)+' devient DJ →</button><button class="bigbtn ghost mt" onclick="stFinal()">Terminer maintenant</button>');show("scr-st");
 }else if(ST.ph==="fin")stFinal();
}
function stNoterIci(i){ST.entries.forEach(function(e){if(e.player===i)e.ici=true});rendreST()}
function stMusique(s){if(!ST||ST.ph!=="choix")return;ST.song=s;stPhase("ecoute")}
function stDistribuer(){stopAudio();ST.entries=[];ST.players.forEach(function(_,i){if(i!==ST.dj)ST.entries.push({player:i,sit:ST.sits[ST.si++%ST.sits.length],rating:null})});ST.ordre=shuffle(ST.entries.map(function(_,i){return i}));ST.assign={};stPhase("note")}
function stCartes(){return ST.ordre.map(function(k){return{sit:SITUATIONS[ST.entries[k].sit],note:ST.entries[k].rating}})}
function stNoms(){return ST.players.map(function(p,i){return i===ST.dj?null:p.name})}
function stReveler(a){if(!ST||ST.ph!=="devine")return;ST.ordre.forEach(function(k,pos){var e=ST.entries[k];e.dit=a[pos];if(e.dit===e.player){ST.players[ST.dj].score++;ST.players[e.player].score++}});stPhase("bilan")}
function stBilan(){return ST.ordre.map(function(k){var e=ST.entries[k];return{sit:SITUATIONS[e.sit],note:e.rating,vrai:ST.players[e.player].name,dit:ST.players[e.dit].name}})}
function htmlBilan(b){var ok=b.vrai===b.dit;return '<div class="sitcard" style="padding:18px"><div class="sit" style="font-size:1.35rem">'+esc(b.sit)+'</div><div class="note">'+b.note+' / 10 · C\'était '+esc(b.vrai)+(ok?" ✅":" ❌ (réponse du DJ : "+esc(b.dit)+")")+'</div></div>'}
function stSuivant(){ST.dj=(ST.dj+1)%ST.players.length;ST.round++;stPhase("choix")}
function stFinal(){var r=ST.players.slice().sort(function(a,b){return b.score-a.score}),ex=r.filter(function(p){return p.score===r[0].score});ST.ph="fin";ST.fin={titre:ex.map(function(p){return p.name}).join(" & "),html:r.map(function(p){return p.name+" "+p.score}).join(" · ")};change();showVictory(ST.fin.titre,ST.fin.html);ecrire("mix_partie",null)}
/* Trois morceaux d'écran communs à la platine et aux téléphones des invités */
function choixMusique(id,cb){
 $(id).innerHTML='<button class="bigbtn green mt" id="mu-hasard">🎲 Chanson surprise du catalogue</button><div class="mt"><div class="lbl">Ou cherche ta propre chanson :</div><form class="ligne" id="mu-form"><input type="text" id="mu-mot" placeholder="Titre, artiste…" enterkeyhint="search"><button class="bigbtn cyan">Chercher</button></form><div id="mu-res" class="award"></div></div><button class="bigbtn ghost mt" id="mu-own">📱 Je lance ma musique moi-même</button>';
 $("mu-hasard").onclick=function(){var s=moinsJoues(catalogueSur(false).songs,foisChanson)[0];cb({title:s.title,artist:s.artist,preview:knownPreview(s)})};
 $("mu-own").onclick=function(){cb({title:"La musique du DJ",artist:"À écouter maintenant",own:true})};
 $("mu-form").onsubmit=function(ev){ev.preventDefault();chercherChanson($("mu-mot").value,"mu-res",cb)};
}
function chercherChanson(q,zone,cb){
 q=q.trim();if(!q)return;$(zone).innerHTML='<p class="center">Recherche…</p>';
 itunesSearch(q,function(d){
  if(!$(zone))return;var res=((d&&d.results)||[]).filter(function(r){return r.previewUrl}).slice(0,6);
  if(!res.length){$(zone).innerHTML='<p class="center">'+(d?"Rien trouvé : essaie un autre titre.":"La recherche ne répond pas. Vérifie la connexion et réessaie.")+'</p>';return}
  $(zone).innerHTML=res.map(function(r,i){return '<button type="button" class="bigbtn '+COLORS[i%4]+'" data-res="'+i+'">🎵 '+esc(r.trackName)+' — '+esc(r.artistName)+'</button>'}).join("");
  $(zone).querySelectorAll("[data-res]").forEach(function(b){b.onclick=function(){var r=res[+b.dataset.res];cb({title:r.trackName,artist:r.artistName,preview:r.previewUrl})}});
 },"FR");
}
function htmlNote(nom,sit){return '<p class="center" style="font-weight:900;color:var(--mut);font-size:1.1rem">'+esc(nom)+', ta carte Situation secrète :</p><div class="sitcard"><div class="sit">'+esc(sit)+'</div><div class="note">La musique du DJ va à cette situation ?</div></div><div class="rate" id="nt-rate">'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<button data-rate="'+n+'" style="background:'+(n<=3?"#ff8fa3":n<=6?"#ffd95e":"#6bf0a5")+'">'+n+'</button>'}).join("")+'</div><p class="center" id="nt-lbl" style="font-weight:900;font-size:1.2rem;min-height:1.5em">1 = pas du tout · 10 = carrément !</p><button class="bigbtn green mt" id="nt-ok" disabled>Valider ma note en secret</button>'}
function brancherNote(cb){var v=0;document.querySelectorAll("#nt-rate button").forEach(function(b){b.onclick=function(){v=+b.dataset.rate;document.querySelectorAll("#nt-rate button").forEach(function(x){x.classList.toggle("sel",x===b)});$("nt-lbl").textContent=v+" / 10 — "+(v<=2?"Pas du tout":v<=4?"Bof…":v<=6?"Peut-être":v<=8?"Plutôt oui":"Carrément !");$("nt-ok").disabled=false}});$("nt-ok").onclick=function(){if(v)cb(v)}}
function devinettes(B,cartes,noms,a,dj,cb){
 (function dessiner(){
  B.innerHTML='<h2 class="center" style="font-size:2rem">🎧 '+esc(dj)+', à toi de deviner !</h2><p class="center" style="font-weight:800;color:var(--mut)">À qui appartient chaque carte ?</p>'+cartes.map(function(c,k){return '<div class="sitcard"><div class="sit" style="font-size:1.5rem">'+esc(c.sit)+'</div><div class="note">Note donnée : '+c.note+' / 10</div><div class="assign">'+noms.map(function(n,i){if(n==null)return "";var pris=Object.keys(a).some(function(x){return +x!==k&&a[x]===i});return '<button data-a="'+k+':'+i+'" class="'+(a[k]===i?"sel":"")+'"'+(pris?' style="opacity:.4"':"")+'>'+esc(n)+'</button>'}).join("")+'</div></div>'}).join("")+'<button class="bigbtn green mt" id="dv-ok" '+(cartes.every(function(_,k){return a[k]!=null})?"":"disabled")+'>Révéler les réponses</button>';
  B.querySelectorAll("[data-a]").forEach(function(b){b.onclick=function(){var x=b.dataset.a.split(":").map(Number);Object.keys(a).forEach(function(k){if(a[k]===x[1])delete a[k]});a[x[0]]=x[1];dessiner()}}); // un joueur déjà placé ailleurs est déplacé
  $("dv-ok").onclick=function(){cb(a)};
 })();
}

/* =================== 7. LES TÉLÉPHONES, CÔTÉ PLATINE =================== */
function listeTel(){
 var noms=G?G.teams.map(function(t){return t.name}):ST?ST.players.map(function(p){return p.name}):nomsPropres();
 var ids=Object.keys(NET.invites);if(!ids.length)return "<p>Aucun téléphone pour l'instant.</p>";
 return '<div class="puces-j">'+ids.map(function(k){var i=NET.invites[k];return '<span class="'+(Date.now()-i.vu>12000?"off":"")+'" style="background:'+(noms[i.eq]!=null?COLHEX[i.eq%6]:"#c7d4f2")+'">'+esc(i.nom)+(noms[i.eq]!=null&&noms[i.eq]!==i.nom?" · "+esc(noms[i.eq]):noms[i.eq]==null?" · choisit…":"")+'</span>'}).join("")+'</div>';
}
function htmlTel(){
 return '<h3>Un buzzer sur chaque téléphone</h3>'+qr()+'<div class="code">'+NET.code+'</div><p>Scannez ce code avec l\'appareil photo, ou envoyez le lien.</p><button class="bigbtn cyan" onclick="partager()">Envoyer le lien</button>'+
 '<p style="font-weight:900;margin-top:16px">D\'où sort la musique ?</p><div class="deuxb"><button class="'+(NET.loin?"":"on")+'" onclick="sonOu(false)">🔊 D\'ici<br><small>on est ensemble</small></button><button class="'+(NET.loin?"on":"")+'" onclick="sonOu(true)">🎧 De chaque téléphone<br><small>on est à distance</small></button></div>'+listeTel();
}
function sonOu(x){NET.loin=x;majTel();garder();diffuser()}
function majTel(){
 var z=$("bloc-tel");z.classList.toggle("hidden",R.mode==="solo");
 if(!z.classList.contains("hidden"))z.innerHTML=NET.actif?htmlTel()+'<button class="autre" onclick="fermerCanal(\'ferme\');majTel()">Jouer finalement avec un seul téléphone</button>':'<h3>📱 Chacun son téléphone ?</h3><p>Autour de la table ou à distance : chaque joueur a son buzzer'+(R.mode==="soundtrack"?" et sa carte secrète":"")+'. Sinon, un seul téléphone suffit.</p><button class="bigbtn cyan" onclick="ouvrirSalon()">Relier les téléphones</button>';
 $("tel-themes").innerHTML=(G||ST)?'<button class="bigbtn ghost mt" onclick="fenTel()">📱 '+(NET.actif?presents().length+" téléphone"+(presents().length>1?"s reliés":" relié")+" · QR code":"Relier les téléphones de chacun")+'</button>':"";
 if(fermerFen.tel&&NET.actif)fenTel();
}
async function ouvrirSalon(){if(await entrer(nouveauCode(),true))majTel()}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;fenetre('<div style="text-align:center">'+htmlTel()+'</div>');if(!fermerFen.tel){fermerFen.tel=true;majTel();garder()}}
/* Un invité vient de choisir sa place : quand chacun joue pour soi, la place prend son prénom */
function placeChoisie(inv){
 var i=inv.eq;if(i<0)return;
 if(G&&G.solo&&G.teams[i]&&/^Joueur \d$/.test(G.teams[i].name))G.teams[i].name=inv.nom;
 if(ST&&ST.players[i]&&/^Joueur \d$/.test(ST.players[i].name))ST.players[i].name=inv.nom;
 if(!G&&!ST&&(R.mode==="soundtrack"||chacunPourSoi())&&i<places().length&&R.so[i]!==inv.nom){R.so[i]=inv.nom;garderReglages();var c=document.querySelectorAll('[data-nom="so:'+i+'"]');c.forEach(function(x){x.value=inv.nom})}
 if(G&&G.ec==="themes")ecranThemes();if(ST&&!stOuvert&&(ST.ph==="note"||ST.ph==="choix")&&!$("mu-mot"))rendreST();
}
/* Ce que tous les téléphones reçoivent : jamais la réponse avant qu'elle soit révélée */
function vuePublique(){
 var v={loin:NET.loin,ec:"attente",eqs:[]},url=null;
 if(G){
  var s=G.songs[G.idx],now=Date.now();
  v.mode=G.mode;v.ec=G.ec;v.set=G.setNum;v.eqs=G.teams.map(function(t,i){return{n:t.name,c:t.color,s:t.score,w:t.sets,dj:G.mode!=="coop"&&i===G.dj,non:G.ec==="chanson"&&bloque(i)}});
  if(G.ec==="themes"){v.choix=G.chooser;v.themes=G.cinq.map(function(t){return{n:t.n,e:t.e,c:t.c}})}
  if(G.ec==="chanson"&&s){
   v.cle=G.setNum+"-"+G.idx;v.theme=s.theme+" "+s.themeEmoji;v.prog=$("g-prog").textContent;v.pret=G.mode!=="mime"||G.mimePhase==="jeu";v.mimeur=G.mimeur&&G.mode==="mime"?G.mimeur:"";v.kind=kind();
   v.indices=[];for(var i=0;i<G.hints;i++)v.indices.push(hintText(i,s));if(G.mode==="lyrics")v.indices.unshift("🎤 "+lyricPrompt(s));
   var tw=currentTwist();if(tw)v.twist=[tw.t,tw.k==="anecdote"&&s.anec?"« "+s.anec+" »":tw.d];
   if(G.buzz)v.buzz={eq:G.buzz.eq,nom:G.buzz.nom,id:G.buzz.id,texte:G.buzz.texte};
   if(G.revealed)v.rep={title:s.title,artist:s.artist,hidden:s.hidden,anec:s.anec};if(G.fini)v.msg=G.fini.msg;
   v.pen=G.teams.map(function(_,i){return Math.max(0,(G.pen[i]||0)-now)});url=knownPreview(s);
  }
  if(G.ec==="finset"||G.ec==="fin")v.fin={titre:G.finset.titre,html:String(G.finset.html).replace(/<br>/g," ").replace(/&#39;/g,"'").replace(/&amp;/g,"&").replace(/&quot;/g,'"')};
 }else if(ST){
  v.ec="st-"+ST.ph;v.mode="soundtrack";v.dj=ST.dj;v.cle="st"+ST.round;v.eqs=ST.players.map(function(p,i){return{n:p.name,c:p.color,s:p.score,dj:i===ST.dj}});
  if(ST.song&&ST.ph==="ecoute"){v.chanson={title:ST.song.title,artist:ST.song.artist,own:!!ST.song.own};if(!ST.song.own)url=knownPreview(ST.song)}
  if(ST.ph==="devine")v.cartes=stCartes();if(ST.ph==="bilan")v.bilan=stBilan();if(ST.ph==="fin")v.fin=ST.fin;
 }else if(salon){v.ec="salon";v.mode=R.mode;v.eqs=nomsPropres().map(function(n,i){return{n:n,c:COLORS[R.mode==="coop"?3:i%6],s:0}})}
 if(NET.loin&&url)v.son={url:url,joue:!audio.paused&&!audio.ended,pos:audio.currentTime||0};
 return v;
}
/* Ce qu'un seul téléphone reçoit : la chanson à mimer, ou sa carte Situation */
function secretPour(id){
 var inv=NET.invites[id];
 if(G&&G.ec==="chanson"&&G.mode==="mime"&&G.mimeur===id&&!G.revealed){var s=G.songs[G.idx];return{mime:{title:s.title,artist:s.artist,hidden:s.hidden}}}
 if(ST&&ST.ph==="note"){var e=ST.entries.filter(function(x){return x.player===inv.eq&&!x.ici})[0];if(e)return{sit:SITUATIONS[e.sit],note:e.rating}}
 return null;
}
/* Une demande arrive d'un invité : on vérifie qu'elle est permise avant de l'appliquer */
function demandeRecue(id,a){
 var inv=NET.invites[id],eq=inv.eq;
 if(G){
  var cle=G.setNum+"-"+G.idx;
  if(a.k==="buzz"&&a.cle===cle)buzzer(eq,inv.nom,id);
  if(a.k==="ecrit"&&a.cle===cle)reponseEcrite(id,a.x);
  if(a.k==="theme"&&G.ec==="themes"&&a.set===G.setNum&&(eq===G.chooser||G.mode==="coop"))startSet(+a.i);
  if(a.k==="mimer"&&a.cle===cle&&G.mimeur===id&&G.ec==="chanson"&&G.mimePhase==="lire"&&!G.revealed)demarrerMime();
 }else if(ST&&a.cle==="st"+ST.round){
  if(a.k==="note"&&ST.ph==="note"){var e=ST.entries.filter(function(x){return x.player===eq&&!x.ici})[0],n=+a.n;if(e&&e.rating==null&&n>=1&&n<=10&&n%1===0){e.rating=n;rendreST();change()}}
  if(a.k==="musique"&&ST.ph==="choix"&&eq===ST.dj&&a.s){var p=String(a.s.preview||"");stMusique({title:String(a.s.title||"").slice(0,90),artist:String(a.s.artist||"").slice(0,90),own:!!a.s.own,preview:/^https:\/\/[^\s"'<>]+$/.test(p)?p:null})}
  if(a.k==="devine"&&ST.ph==="devine"&&eq===ST.dj&&!ST.ici&&a.a){var vus={},ok=ST.ordre.every(function(_,k){var j=a.a[k];if(!Number.isInteger(j)||j===ST.dj||!ST.players[j]||vus[j])return false;vus[j]=1;return true});if(ok)stReveler(a.a)}
 }
}
/* La platine vient de jouer ou de se mettre en pause : les téléphones suivent */
function sonChange(){if(NET.actif&&NET.hote&&NET.loin)diffuser();if(G&&G.mode==="chrono"&&!audio.paused&&!G.buzz)lancerChrono()}

/* =================== 8. L'ÉCRAN D'UN INVITÉ =================== */
var sigInv="",debloque=false,brouillonDev={},cleDev="";
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre('<h3>Rejoindre la partie</h3><form id="form-nom"><p style="text-align:center">Ton prénom :</p><input type="text" id="inv-nom" maxlength="16" autocomplete="given-name" value="'+esc(lire("mix_nom",""))+'"><button class="bigbtn green mt">Rejoindre</button></form><button class="bigbtn ghost mt" onclick="fermerFen()">Annuler</button>',true);
 $("form-nom").onsubmit=function(e){e.preventDefault();var n=$("inv-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("mix_nom",n);fermerFen();rejoindre(code,n,null)};
}
async function rejoindre(code,nom,rep){
 clearTimers();stopAudio();G=ST=SOLO=null;salon=false;sigInv="";NET.nom=nom;NET.eq=rep?rep.eq:-1;
 if(!await entrer(code,false,rep))return;
 ecrire("mix_invite",{code:code,id:NET.id,nom:nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();
 currentSong=null;currentPrefix=null;$("inv-son").innerHTML="";$("inv-corps").innerHTML='<h2 class="inv-t mt">Connexion à la platine…</h2><p class="inv-p">Le téléphone qui a créé la partie doit rester allumé, sur le jeu.</p>';show("scr-invite");
}
function quitterInvite(silence){if(!silence)envoyer({t:"aurevoir"});fermerCanal("aurevoir");ecrire("mix_invite",null);history.replaceState(null,"",location.pathname);audio.pause();audio.removeAttribute("src");debloque=false;accueil()}
function liaison(){var perdu=NET.vu&&Date.now()-NET.vu>9000;if(perdu&&!liaison.p)toast("La platine ne répond plus… on réessaie",4000);liaison.p=perdu}
function prendrePlace(i){NET.eq=i;var m=lire("mix_invite",{});m.eq=i;ecrire("mix_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i});ensureScratchAudio();if(NET.vue&&NET.vue.loin)activerSon();sigInv="";rendreInvite()}
/* Sur iPhone, un toucher est nécessaire pour autoriser le son ; ensuite la platine pilote la musique */
var SILENCE="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
function activerSon(){debloque=true;audio.muted=false;audio.volume=1;var s=NET.vue&&NET.vue.son;if(!(s&&s.joue)){if(!audio.getAttribute("src"))audio.src=s?s.url:SILENCE;var p=audio.play();if(p)p.then(function(){var x=NET.vue&&NET.vue.son;if(!(x&&x.joue))audio.pause()}).catch(function(){})}else suivreSon(s);sigSon();}
function sigSon(){$("inv-son").innerHTML=NET.vue&&NET.vue.loin?(debloque?'<p class="inv-k" style="margin-bottom:8px">🔊 Le son arrive sur ce téléphone</p>':'<button class="bigbtn yellow" onclick="activerSon()">🔊 Activer le son sur mon téléphone</button>'):""}
function suivreSon(s){
 if(!debloque||!s||!/^https:\/\//.test(s.url)){if(!audio.paused&&!s)audio.pause();return}
 if(audio.getAttribute("src")!==s.url){audio.src=s.url;audio.load()}
 if(s.joue){
  if(Math.abs((audio.currentTime||0)-s.pos)>1.5)try{audio.currentTime=s.pos}catch(e){}
  if(audio.paused){var p=audio.play();if(p)p.catch(function(e){if(e.name==="NotAllowedError"){debloque=false;sigSon()}})}
 }else if(!audio.paused)audio.pause();
}
function rendreInvite(){
 var v=NET.vue;if(!v||!NET.actif||NET.hote)return;suivreSon(v.son);
 var moiEq=v.eqs[NET.eq]?NET.eq:-1,pen=v.pen&&moiEq>=0?v.pen[moiEq]:0;
 var sig=JSON.stringify([Object.assign({},v,{son:0,pen:pen>0,loin:v.loin}),NET.prive,moiEq]);if(sig===sigInv)return;
 var avant=sigInv;sigInv=sig;sigSon();if(!$("scr-invite").classList.contains("on"))show("scr-invite");
 var h="",B=$("inv-corps"),me=v.eqs[moiEq],apres=null;
 if(me)h='<div class="score '+me.c+(me.dj?" dj":"")+'"><div class="nm">'+(me.dj?(v.mode==="mime"?"🎭 ":"🎧 "):"")+esc(me.n)+(me.n!==NET.nom?" · "+esc(NET.nom):"")+'</div><div class="pts">'+me.s+' pt'+(me.s>1?"s":"")+(me.w?" · "+me.w+" set":"")+'</div></div><div class="puces-j">'+v.eqs.map(function(e,i){return i===moiEq?"":'<span style="background:'+COLHEX[COLORS.indexOf(e.c)]+'">'+esc(e.n)+" "+e.s+'</span>'}).join("")+'</div>';
 if(!me&&v.eqs.length){
  h+='<h2 class="inv-t">'+(v.mode==="coop"||v.eqs.length===1?"On joue tous ensemble":"Qui es-tu, "+esc(NET.nom)+" ?")+'</h2><p class="inv-p">Touche ton équipe ou ta place.</p>'+v.eqs.map(function(e,i){return '<button class="bigbtn '+e.c+' mt" onclick="prendrePlace('+i+')">'+esc(e.n)+'</button>'}).join("");
 }else if(v.ec==="salon"||v.ec==="attente"){
  h+='<h2 class="inv-t">Tu es dans la partie !</h2><p class="inv-p">La platine va lancer le jeu. Garde ce téléphone en main : ton buzzer apparaîtra ici.</p><button class="bigbtn ghost mt" onclick="prendrePlace(-1)">Changer de place</button>';
 }else if(v.ec==="themes"){
  var peut=v.mode==="coop"||moiEq===v.choix;
  h+='<h2 class="inv-t">'+(peut?"À toi de choisir le thème !":"Thème choisi par "+esc(v.eqs[v.choix].n)+"…")+'</h2><div class="themegrid">'+v.themes.map(function(t,i){return '<button class="themecard '+esc(t.c)+'" '+(peut?'onclick="demander({k:\'theme\',i:'+i+',set:'+v.set+'})"':"disabled")+'><div class="te">'+esc(t.e)+'</div><div class="tn">'+esc(t.n)+'</div></button>'}).join("")+'</div>';
 }else if(v.ec==="chanson"){
  h+='<p class="inv-k">THÈME · '+esc(v.theme.toUpperCase())+'</p><p class="inv-p">'+esc(v.prog)+'</p>';
  if(v.rep)h+='<div class="answer">'+reponseHTML(v.rep)+'</div>'+(v.msg?'<h2 class="inv-t" style="font-size:1.6rem">'+esc(v.msg)+'</h2>':"");
  else{
   if(v.twist)h+='<div class="twist">'+esc(v.twist[0])+'<br><span style="font-size:1.05rem">'+esc(v.twist[1])+'</span></div>';
   if(NET.prive&&NET.prive.mime){var m=NET.prive.mime;h+='<div class="secret">🤫 À '+v.kind+' sans rien dire :<b>'+esc(m.hidden)+'</b>« '+esc(m.title)+' » — '+esc(m.artist)+'</div>'+(v.pret?'<p class="inv-p">C\'est à toi : 60 secondes !</p>':'<button class="bigbtn green mt" onclick="demander({k:\'mimer\',cle:\''+v.cle+'\'})">Je suis prêt, chrono !</button>')}
   else if(v.buzz&&v.buzz.id===NET.id)h+='<div class="jugement"><h3>⚡ À toi !</h3><p>'+(v.buzz.texte?"Tu as écrit « "+esc(v.buzz.texte)+" ». La platine vérifie…":v.mode==="lyrics"?"Chante la suite !":v.mode==="blind"?"Donne le titre et l'artiste à voix haute, ou écris-les :":"Dis le mot caché à voix haute, ou écris-le :")+'</p>'+(v.mode==="lyrics"?"":'<form class="ligne" id="inv-form"><input type="text" id="inv-rep" maxlength="60" autocomplete="off" autocorrect="off" enterkeyhint="send" placeholder="Ta réponse"><button class="bigbtn green">OK</button></form>')+'</div>';
   else if(v.buzz)h+='<div class="jugement"><h3>⚡ '+esc(v.buzz.nom||v.eqs[v.buzz.eq].n)+'</h3><p>répond…</p></div>';
   else{var non=me.non?(v.mode==="mime"?"Tu fais deviner !":"Tu es le DJ : tu ne réponds pas à celle-ci"):!v.pret?"Attends le départ…":pen>0?"Mauvaise réponse : 5 secondes de silence":"";h+='<button class="buzzer" id="inv-buzz" '+(non?"disabled":"")+'>'+(non||"BUZZ !")+'</button>'}
   h+='<div class="hints">'+v.indices.map(function(x){return '<div class="hint">'+esc(x)+'</div>'}).join("")+'</div>';
  }
  apres=function(){
   var b=$("inv-buzz");if(b)b.onpointerdown=function(e){e.preventDefault();if(b.disabled)return;b.disabled=true;vibrer(60);demander({k:"buzz",cle:v.cle});setTimeout(function(){if(b.isConnected)b.disabled=false},1500)};
   var f=$("inv-form");if(f)f.onsubmit=function(e){e.preventDefault();var x=$("inv-rep").value.trim();if(x)demander({k:"ecrit",x:x,cle:v.cle})};
  };
 }else if(v.ec==="finset"||v.ec==="fin"||v.ec==="st-fin")h+='<div class="panel center mt"><div style="font-size:3.4rem">'+(v.ec==="finset"?"💿":"🏆")+'</div><h2>'+esc(v.fin.titre)+'</h2><p style="font-size:1.15rem">'+esc(v.fin.html)+'</p></div><p class="inv-p">La suite se lance depuis la platine.</p>';
 else{ // la bande-son
  var dj=v.dj===moiEq,nomDj=v.eqs[v.dj].n;
  if(v.ec==="st-choix"){h+=dj?'<div class="panel center mt"><h2>🎧 Tu es le DJ !</h2><p>Choisis la musique que tout le monde va noter.</p><div id="inv-mu"></div></div>':'<h2 class="inv-t">'+esc(nomDj)+' choisit sa musique…</h2>';if(dj)apres=function(){choixMusique("inv-mu",function(s){demander({k:"musique",cle:v.cle,s:s});$("inv-mu").innerHTML='<p class="center">C\'est envoyé !</p>'})}}
  else if(v.ec==="st-ecoute")h+='<div class="panel center mt"><div style="font-size:3.4rem">🎶</div><h2>« '+esc(v.chanson.title)+' »</h2><p>'+esc(v.chanson.artist)+'</p></div><p class="inv-p">Écoute bien : tu vas recevoir une carte secrète.</p>';
  else if(v.ec==="st-note"){
   if(NET.prive&&NET.prive.note==null){h+=htmlNote(NET.nom,NET.prive.sit);apres=function(){brancherNote(function(n){demander({k:"note",n:n,cle:v.cle});$("nt-ok").disabled=true;$("nt-ok").textContent="Envoyé…"})}}
   else h+='<h2 class="inv-t">'+(dj?"Les autres notent ta musique…":"C'est noté ! On attend les autres…")+'</h2>';
  }else if(v.ec==="st-devine"){
   if(dj){h+='<div id="inv-dev"></div>';if(cleDev!==v.cle){cleDev=v.cle;brouillonDev={}}apres=function(){devinettes($("inv-dev"),v.cartes,v.eqs.map(function(e,i){return i===moiEq?null:e.n}),brouillonDev,NET.nom,function(a){demander({k:"devine",a:a,cle:v.cle});$("dv-ok").disabled=true})}}
   else h+='<h2 class="inv-t">'+esc(nomDj)+' essaie de vous démasquer…</h2>'+v.cartes.map(function(c){return '<div class="sitcard"><div class="sit" style="font-size:1.35rem">'+esc(c.sit)+'</div><div class="note">Note : '+c.note+' / 10</div></div>'}).join("");
  }else if(v.ec==="st-bilan")h+='<h2 class="inv-t">Le bilan</h2>'+v.bilan.map(htmlBilan).join("");
 }
 B.innerHTML=h;if(apres)apres();
}

/* =================== 9. NOS THÈMES =================== */
var themeOuvert=-1,choisie=null;
function garderPerso(){ecrire("mix_themes",PERSO)}
function ouvrirThemes(){themeOuvert=-1;ecranPerso();show("scr-perso")}
function ecranPerso(){
 var B=$("perso-corps"),t=PERSO[themeOuvert];
 if(!t){
  B.innerHTML='<div class="panel"><p class="center" style="font-size:1.15rem">Crée un thème avec vos chansons à vous : vacances, mariage, prénoms des copains… Il sera proposé dans toutes les parties en équipes dès qu\'il a 3 chansons (7 pour un set complet).</p><form id="pt-form"><label class="lbl">Nom du thème</label><input type="text" id="pt-nom" maxlength="24" placeholder="Nos vacances"><label class="lbl mt">Un emoji</label><input type="text" id="pt-emo" maxlength="8" placeholder="🏖️"><button class="bigbtn green mt">Créer ce thème</button></form></div>'+PERSO.map(function(x,i){return '<div class="chanson-p"><div onclick="themeOuvert='+i+';ecranPerso()"><b>'+esc(x.e||"⭐")+" "+esc(x.n)+'</b><br>'+x.songs.length+' chanson'+(x.songs.length>1?"s":"")+' · toucher pour modifier</div><button aria-label="Supprimer le thème" onclick="oterTheme('+i+')">✕</button></div>'}).join("");
  $("pt-form").onsubmit=function(e){e.preventDefault();var n=$("pt-nom").value.trim();if(!n)return toast("Donne un nom au thème");if(PERSO.concat(THEMES).some(function(x){return norm(x.n)===norm(n)}))return toast("Ce thème existe déjà");PERSO.push({n:n,e:$("pt-emo").value.trim()||"⭐",songs:[]});garderPerso();themeOuvert=PERSO.length-1;choisie=null;ecranPerso()};return;
 }
 B.innerHTML='<div class="panel"><h3 class="center" style="font-size:1.8rem">'+esc(t.e)+" "+esc(t.n)+'</h3>'+(choisie?'<p class="center" style="font-weight:900">« '+esc(choisie.title)+' » — '+esc(choisie.artist)+'</p><form id="pm-form"><label class="lbl">Le mot caché à deviner</label><input type="text" id="pm-mot" maxlength="40" placeholder="La plage"><button class="bigbtn green mt">Ajouter la chanson</button></form><button class="autre" onclick="choisie=null;ecranPerso()">Choisir une autre chanson</button>':'<form class="ligne mt" id="pc-form"><input type="text" id="pc-mot" placeholder="Titre, artiste…" enterkeyhint="search"><button class="bigbtn cyan">Chercher</button></form><div class="award" id="pc-res"></div>')+'</div>'+t.songs.map(function(s,i){return '<div class="chanson-p"><div><b>'+esc(s.hidden)+'</b><br>« '+esc(s.title)+' » — '+esc(s.artist)+'</div><button aria-label="Retirer la chanson" onclick="PERSO[themeOuvert].songs.splice('+i+',1);garderPerso();ecranPerso()">✕</button></div>'}).join("")+'<button class="bigbtn ghost mt" onclick="ouvrirThemes()">← Tous nos thèmes ('+t.songs.length+' chanson'+(t.songs.length>1?"s":"")+' ici)</button>';
 if(choisie)$("pm-form").onsubmit=function(e){e.preventDefault();var m=$("pm-mot").value.trim();if(!m)return toast("Écris le mot caché");t.songs.push({title:choisie.title,artist:choisie.artist,preview:choisie.preview,hidden:m});choisie=null;garderPerso();ecranPerso()};
 else $("pc-form").onsubmit=function(e){e.preventDefault();chercherChanson($("pc-mot").value,"pc-res",function(s){choisie=s;ecranPerso()})};
}
function oterTheme(i){confirmer("Supprimer ce thème ?","« "+PERSO[i].n+" » et ses chansons seront effacés de ce téléphone.","Supprimer",function(){PERSO.splice(i,1);garderPerso();ouvrirThemes()})}

/* =================== 10. LES RÈGLES ET LE DÉMARRAGE =================== */
function regles(){fenetre('<h3>📖 Comment on joue ?</h3>'+
'<h4>Le but</h4><p>On ne cherche ni le titre, ni l\'artiste, mais le <b>mot caché</b> qui relie la chanson au thème. Thème « Animaux », la musique de la Panthère rose : on crie « La panthère ! ».</p>'+
'<h4>Un set</h4><p>Le DJ choisit un thème parmi 5. On écoute 7 chansons. La première bonne réponse gagne la carte de la chanson (1 à 7) et devient DJ pour la suivante. Une mauvaise réponse coûte 5 secondes de silence.</p>'+
'<h4>Gagner</h4><p>Le plus de points gagne le set. En cas d\'égalité, la carte la plus haute l\'emporte ; si l\'égalité continue, on joue une « chanson en or ». L\'équipe perdante choisit le thème suivant. Il faut <b>2 sets</b> pour gagner.</p>'+
'<h4>Équipes ou chacun pour soi</h4><p>Équipes de 2 à 4 joueurs, à partir de 4 joueurs. Le DJ lance la musique et ses coéquipiers peuvent répondre. Chacun pour soi (2 à 6 joueurs), le DJ ne répond pas pendant sa chanson, sauf à deux ou si vous l\'autorisez au départ.</p>'+
'<h4>Plusieurs téléphones</h4><p>À la préparation, touchez « Relier les téléphones » : un QR code apparaît. Chaque joueur le scanne, choisit sa place et obtient un <b>buzzer</b>. Le premier buzz reçu parle, la musique s\'arrête. Il répond à voix haute ou écrit sa réponse, que le jeu vérifie. À distance, choisissez « De chaque téléphone » pour que tout le monde entende la musique.</p>'+
'<h4>Les modes</h4>'+MODES.filter(function(m){return m.id!=="classic"}).map(function(m){return '<p><b>'+m.ic+" "+m.t+'.</b> '+({monte:"Mix classique avec une surprise différente à chaque chanson.",soundtrack:"Le DJ passe une musique. Chacun note de 1 à 10 si elle va à sa carte Situation secrète. Le DJ voit les cartes et les notes, et devine à qui elles sont : +1 pour lui et +1 pour le joueur démasqué. Chacun est DJ une fois.",solo:"10 extraits, 20 secondes, 4 mots possibles du même thème. De 50 à 100 points selon la vitesse, +25 à partir de 3 bonnes réponses de suite.",coop:"2 points par mot trouvé, 1 seul avec un indice. Il faut 12 points en 14 chansons.",chrono:"5 secondes de musique. On buzze, puis on répond : de 10 points à 1 selon la vitesse.",family:"Thèmes pour enfants, sans pénalité.",blind:"1 point pour le titre, 1 pour l'artiste.",lyrics:"La musique s'arrête après 12 secondes : le premier qui chante la suite gagne.",mime:"Un joueur voit la chanson et la mime ou la fredonne pendant 60 secondes. Toutes les équipes devinent, la sienne aussi. Chacun pour soi, le mimeur gagne 1 point si quelqu'un trouve (à partir de 3 joueurs)."})[m.id]+'</p>'}).join("")+
'<h4>La platine</h4><p>Touchez le vinyle pour écouter ou mettre en pause, faites-le tourner pour scratcher. Si un extrait ne répond pas, le jeu en cherche un autre, puis propose YouTube ou Spotify.</p>')}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&(G||ST||SOLO||NET.actif)){resterAllume();if(NET.actif)battre()}});
(function demarrer(){
 accueil();var m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("mix_invite",null);if(!m)return;var c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
