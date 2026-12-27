/* =====================================================================
   DOUCE BRAISE — le fonctionnement du jeu

   L'idée générale :
   - « moi » : ce qui est propre à CE téléphone (prénoms, favoris, souvenirs, voix) ;
   - « S »   : ce qui est partagé (l'expérience en cours, le jeu en cours).
   Seul, on modifie S directement. À deux téléphones, celui qui a créé la partie
   (« l'hôte ») garde S : l'autre lui envoie ses actions, l'hôte les applique
   et renvoie S. Les deux écrans affichent donc toujours la même chose.

   Sommaire : 1. outils  2. voix et sons  3. liaison entre téléphones
              4. les règles (ce que chaque action change)  5. les pages
              6. le lecteur guidé  7. les jeux  8. le démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
function $(id){return document.getElementById(id)}
/* rend un texte sûr à afficher, et colle « : ; ? ! » au mot d'avant pour qu'ils ne passent pas seuls à la ligne */
function esc(s){return String(s==null?'':s).replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lire(cle,defaut){try{var v=JSON.parse(localStorage.getItem(cle));return v==null?defaut:v}catch(e){return defaut}}
function ecrire(cle,v){try{localStorage.setItem(cle,JSON.stringify(v))}catch(e){}}
function melange(n){var a=[],i,j,x;for(i=0;i<n;i++)a.push(i);for(i=n-1;i>0;i--){j=Math.floor(Math.random()*(i+1));x=a[i];a[i]=a[j];a[j]=x}return a}
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
var toastT=null;
function toast(msg,duree){var t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show')},duree||2800)}

/* Ce que ce téléphone retient d'une fois sur l'autre */
var moi=Object.assign({names:['Alex','Camille'],favs:{},done:{},history:[],minutes:0,mood:'Romantique',voix:'',rythme:.92},lire('braise_moi',{}));
function garder(){ecrire('braise_moi',moi)}
var filtres={mood:'Toutes',int:'Toutes',dur:'Toutes',cat:'Toutes',lieu:'Partout',q:''};

/* Les prénoms : ceux de la partie à deux téléphones si elle existe, sinon ceux enregistrés */
function prenoms(){return NET.actif&&S.noms&&S.noms[1]?S.noms:moi.names}
/* Remplace {A} et {B} par les prénoms, avec l'élision : « d'Alex », « qu'Alex » */
function names(txt,inverse){
 var n=prenoms(),a=inverse?n[1]:n[0],b=inverse?n[0]:n[1];
 return txt.replace(/\b([Dd]|[Qq]u)e \{([AB])\}/g,function(m,p,q){var x=q==='A'?a:b;return /^([aeiouàâäéèêëîïôöùûüœæ]|y[^aeiouéèê])/i.test(x)?p+'’'+x:p+'e '+x})
  .replace(/\{A\}/g,function(){return a}).replace(/\{B\}/g,function(){return b});
}
function nomDe(j){return prenoms()[j==='A'?0:1]}
function autre(j){return j==='A'?'B':'A'}
function expById(id){return EXP.find(function(e){return e.id===id})||null}

/* Les images : trois noms utilisent la photo d'origine, cadrée différemment */
function urlImage(nom){return nom==='hero'||nom==='mains'||nom==='danse'?'images/couple.jpg':'images/'+nom+'.jpg'}
function photo(nom,alt){return '<img class="ph-'+nom+'" src="'+urlImage(nom)+'" alt="'+esc(alt)+'" loading="lazy">'}

/* =================== 2. VOIX ET SONS =================== */
function voixFr(){return 'speechSynthesis' in window?speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf('fr')===0}):[]}
var voixActive=true;
function speak(texte,force){
 if((!voixActive&&!force)||!('speechSynthesis' in window))return;
 try{
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(texte);u.lang='fr-FR';u.rate=moi.rythme;u.pitch=.95;
  var vs=voixFr(),v=vs.find(function(x){return x.name===moi.voix})||vs.find(function(x){return /enhanced|premium|améliorée/i.test(x.name)})||vs[0];
  if(v)u.voice=v;
  speechSynthesis.speak(u);
 }catch(e){}
}
function stopSpeak(){try{speechSynthesis.cancel()}catch(e){}}
/* L'iPhone n'autorise la voix et le son qu'après un toucher : on les « réveille » au premier bouton */
function reveillerSon(){audio();try{var u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
var AC=null;
function audio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
/* Un petit tintement (changement d'étape, baiser reçu…) */
function tinte(notes){var a=audio();if(!a)return;notes.forEach(function(f,i){var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.16;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);o.connect(g).connect(a.destination);o.start(t);o.stop(t+1.6)})}
function vibrer(m){try{navigator.vibrate&&navigator.vibrate(m)}catch(e){}}

/* Quatre ambiances : silence, nappes musicales, pluie, feu de cheminée */
var AMBIANCES=[['','♪','Silence'],['nappes','♪','Musique douce'],['pluie','☂','Pluie sur la fenêtre'],['feu','🔥','Feu de cheminée']];
var ambiance=0,sonsAmbiance=null;
function arreterAmbiance(){if(!sonsAmbiance)return;var s=sonsAmbiance;sonsAmbiance=null;clearInterval(s.minuteur);try{s.volume.gain.cancelScheduledValues(0);s.volume.gain.setTargetAtTime(0,AC.currentTime,.3)}catch(e){}setTimeout(function(){s.sources.forEach(function(o){try{o.stop()}catch(e){}});s.volume.disconnect()},1500)}
function bruit(a,sec){var b=a.createBuffer(1,a.sampleRate*sec,a.sampleRate),d=b.getChannelData(0),p=0;for(var i=0;i<d.length;i++){var w=Math.random()*2-1;p=(p+.02*w)/1.02;d[i]=p*3.2*.55+w*.12}return b}
function lancerAmbiance(){
 arreterAmbiance();var nom=AMBIANCES[ambiance][0],a=audio();if(!nom||!a)return;
 var vol=a.createGain();vol.gain.value=0;vol.gain.linearRampToValueAtTime(nom==='nappes'?.1:.3,a.currentTime+2);vol.connect(a.destination);
 var s=sonsAmbiance={volume:vol,sources:[],minuteur:0};
 if(nom==='nappes'){
  // les accords d'origine, qui se fondent les uns dans les autres
  var accords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,261.6]],n=0;
  var nappe=function(){accords[n++%4].forEach(function(f){var o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.33,t+2.5);g.gain.linearRampToValueAtTime(0,t+8);o.connect(g).connect(vol);o.start();o.stop(t+8.2);s.sources.push(o)});s.sources=s.sources.slice(-9)};
  nappe();s.minuteur=setInterval(nappe,6500);
 }else{
  var src=a.createBufferSource(),fil=a.createBiquadFilter();src.buffer=bruit(a,4);src.loop=true;
  fil.type=nom==='pluie'?'highpass':'lowpass';fil.frequency.value=nom==='pluie'?900:420;src.connect(fil).connect(vol);src.start();s.sources.push(src);
  // les gouttes, ou les craquements du bois
  s.minuteur=setInterval(function(){var o=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter(),t=a.currentTime+Math.random()*.2;o.buffer=src.buffer;f.type='bandpass';f.frequency.value=nom==='pluie'?2500+Math.random()*2500:900+Math.random()*2200;f.Q.value=nom==='pluie'?9:3;g.gain.setValueAtTime(Math.random()*(nom==='pluie'?.8:2.4),t);g.gain.exponentialRampToValueAtTime(.001,t+(nom==='pluie'?.05:.03+Math.random()*.05));o.connect(f).connect(g).connect(vol);o.start(t,Math.random()*3);o.stop(t+.12)},nom==='pluie'?90:210);
 }
}
/* Empêche l'écran de s'éteindre pendant une expérience */
var verrou=null;
function garderAllume(){if('wakeLock' in navigator&&!verrou)navigator.wakeLock.request('screen').then(function(v){verrou=v;v.addEventListener('release',function(){verrou=null})}).catch(function(){})}
function laisserEteindre(){if(verrou){verrou.release().catch(function(){});verrou=null}}
document.addEventListener('visibilitychange',function(){if(!document.hidden){if($('player').classList.contains('open'))garderAllume();if(AC&&AC.state==='suspended')AC.resume()}});

/* =================== 3. LIAISON ENTRE LES DEUX TÉLÉPHONES ===================
   Le code de la partie sert à fabriquer une clé de chiffrement : tout ce qui passe
   entre les deux téléphones est chiffré, et le code lui-même n'est jamais envoyé. */
var VERSION=1;
var S={v:0,noms:null,exp:null,fin:null,jeu:null,loin:false};
var NET={actif:false,hote:false,j:'A',code:'',id:'',canal:null,cle:null,vu:0,ack:0,num:0,file:[],battement:0,etatRecu:false};
var CFG=window.CONFIG||{},MODE_TEST=!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY,client=null;
function enOctets(t){return new TextEncoder().encode(t)}
async function fabriquerCle(code){
 var base=await crypto.subtle.importKey('raw',enOctets(code),'PBKDF2',false,['deriveBits']);
 var bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enOctets('douce-braise-salon'),iterations:150000},base,384));
 return {cle:await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),
  salon:'braise-'+Array.from(bits.slice(32),function(o){return o.toString(16).padStart(2,'0')}).join('')};
}
function b64(o){var s='';new Uint8Array(o).forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}
function deB64(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})}
var filEnvoi=Promise.resolve(),filLecture=Promise.resolve(); // un message à la fois, dans l'ordre
function envoyer(m){
 var canal=NET.canal,cle=NET.cle;if(!canal)return;
 m.ver=VERSION;m.id=NET.id;var texte=JSON.stringify(m);
 filEnvoi=filEnvoi.then(async function(){var iv=crypto.getRandomValues(new Uint8Array(12));var c=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},cle,enOctets(texte));canal.envoyer({iv:b64(iv),c:b64(c)})}).catch(function(){});
}
function recevoirBrut(p){
 var cle=NET.cle;
 filLecture=filLecture.then(async function(){
  if(!p||!p.iv||cle!==NET.cle)return;
  var clair=await crypto.subtle.decrypt({name:'AES-GCM',iv:deB64(p.iv)},cle,deB64(p.c));
  recevoir(JSON.parse(new TextDecoder().decode(clair)));
 }).catch(function(){}); // message illisible : on l'ignore
}
function ouvrirCanal(nom){
 if(MODE_TEST){var bc=new BroadcastChannel(nom);bc.onmessage=function(e){recevoirBrut(e.data)};NET.canal={envoyer:function(m){bc.postMessage(m)},fermer:function(){bc.close()}};return}
 client=client||window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY);
 var ch=client.channel(nom,{config:{broadcast:{self:false}}});
 ch.on('broadcast',{event:'m'},function(x){recevoirBrut(x.payload)});
 ch.subscribe(function(st){if(st==='SUBSCRIBED')battre()});
 NET.canal={envoyer:function(m){ch.send({type:'broadcast',event:'m',payload:m}).catch(function(){})},fermer:function(){client.removeChannel(ch)}};
}
function relie(){return NET.actif&&!!(S.noms&&S.noms[1])&&Date.now()-NET.vu<9000}
/* Toutes les 2 secondes : l'hôte renvoie l'état, l'invité dit qu'il est là et répète ce qui n'est pas arrivé */
function battre(){
 if(!NET.actif)return;
 if(NET.hote)diffuser();
 else{envoyer({t:'bonjour',nom:moi.names[1]});NET.file.forEach(function(x){envoyer({t:'action',n:x.n,a:x.a})})}
 majLien();
}
/* L'invité ne reçoit jamais les réponses encore secrètes de l'autre */
function etatPublic(){
 var e=JSON.parse(JSON.stringify(S));
 if(e.exp)e.exp.reste=resteExp();
 if(e.jeu&&e.jeu.votes&&!e.jeu.revele&&e.jeu.votes.A!=null)e.jeu.votes.A='secret';
 if(e.jeu&&e.jeu.rep)e.jeu.rep={A:e.jeu.rep.A?1:null,B:e.jeu.rep.B?1:null};
 return e;
}
function diffuser(){if(NET.actif&&NET.hote){envoyer({t:'etat',e:etatPublic(),ack:NET.ack,avec:NET.invite||''});sauverPartie()}}
function sauverPartie(){if(!NET.actif)return;var c=null;if(NET.hote){c=JSON.parse(JSON.stringify(S));if(c.exp)c.exp.reste=resteExp()}ecrire('braise_partie',{code:NET.code,hote:NET.hote,id:NET.id,maj:Date.now(),S:c,ack:NET.ack,num:NET.num,invite:NET.invite||''})}
function recevoir(m){
 if(!NET.actif||!m||m.id===NET.id)return;
 if(m.ver!==VERSION)return toast('Vos deux téléphones n’ont pas la même version : rechargez la page des deux côtés',5000);
 if(NET.hote){
  // une seule autre personne peut entrer ; si elle change de navigateur, on l'accepte dès que l'ancienne n'est plus là
  if(NET.invite&&NET.invite!==m.id){if(m.t==='bonjour'){if(Date.now()-NET.vu<9000)return envoyer({t:'complet',pour:m.id});NET.invite='';NET.ack=0}else return}
  if(m.t==='bonjour'){
   var nouveau=!NET.invite;NET.vu=Date.now();
   if(nouveau){NET.invite=m.id;NET.ack=0;S.noms=[moi.names[0],String(m.nom||'').slice(0,24)||'Camille'];S.v++;tinte([523,659,784]);toast(S.noms[1]+' vous a rejoint ♥');if($('voile').classList.contains('on'))fermerFen();diffuser();rendre(true)}
   return;
  }
  if(NET.invite!==m.id)return;NET.vu=Date.now();
  if(m.t==='action'){
   if(m.n<=NET.ack)return diffuser(); // déjà faite : on confirme seulement
   if(m.n!==NET.ack+1)return;
   NET.ack=m.n;appliquer(m.a,'B');
  }
 }else{
  if(m.t==='complet'&&m.pour===NET.id){quitterPartie(true);return toast('Il y a déjà deux téléphones dans cette partie',4500)}
  if(m.t==='etat'){
   NET.hoteId=m.id;NET.vu=Date.now();
   if(m.avec!==NET.id)return;
   NET.file=NET.file.filter(function(x){return x.n>m.ack});
   if(NET.etatRecu&&m.e.v<S.v)return;
   var avant=S,premier=!NET.etatRecu;S=m.e;NET.etatRecu=true;
   if(S.exp)S.exp.echeance=Date.now()+S.exp.reste*1000;
   if(premier){NET.num=m.ack;NET.file=[];finVue=S.fin?S.fin.n:0;tinte([523,659,784]);toast('Vous êtes reliés, '+S.noms[1]+' ♥');fermerFen();rendre(true)}
   else if(S.v!==avant.v)rendre();
   return;
  }
 }
 if(m.t==='baiser'){pluieCoeurs();tinte([880,1175]);vibrer([60,80,60]);toast('💋 '+nomDe(autre(NET.j))+' vous envoie un baiser')}
 if(m.t==='mot'){tinte([659,880]);vibrer(80);fenetre('<h3>💌 Un mot de '+esc(nomDe(autre(NET.j)))+'</h3><p style="font-family:Cormorant Garamond,serif;font-size:25px;text-align:center;line-height:1.35">'+esc(String(m.x).slice(0,200))+'</p><button class="btn" onclick="fermerFen()">♥</button>')}
 if(m.t==='aurevoir'){toast(nomDe(autre(NET.j))+' a quitté la partie',4000);if(!NET.hote)quitterPartie(true);else{NET.vu=0;majLien()}}
}
var voixAuto=true; // à deux dans la même pièce, une seule voix suffit
async function entrerPartie(code,hote,reprise){
 if(!window.crypto||!crypto.subtle)return toast('Ce navigateur ne permet pas la partie à deux téléphones',4000);
 var k=await fabriquerCle(code);
 if(NET.canal)NET.canal.fermer();
 NET=Object.assign(NET,{actif:true,hote:hote,j:hote?'A':'B',code:code,cle:k.cle,vu:0,ack:0,num:0,file:[],etatRecu:false,invite:'',
  id:reprise?reprise.id:Array.from(crypto.getRandomValues(new Uint8Array(8)),function(o){return o.toString(16).padStart(2,'0')}).join('')});
 if(hote){
  if(reprise&&reprise.S){S=reprise.S;NET.ack=reprise.ack;NET.invite=reprise.invite;finVue=S.fin?S.fin.n:0;if(S.exp){S.exp.lecture=false}}
  else S={v:1,noms:[moi.names[0],''],exp:null,fin:null,jeu:null,loin:S.loin};
  S.v+=2; // l'état du nouvel hôte doit toujours passer devant
 }else{S={v:0,noms:null,exp:null,fin:null,jeu:null,loin:false};if(reprise)NET.num=reprise.num||0}
 ouvrirCanal(k.salon);clearInterval(NET.battement);NET.battement=setInterval(battre,2000);battre();sauverPartie();majLien();
}
function quitterPartie(silence){
 if(!NET.actif)return;if(!silence)envoyer({t:'aurevoir'});
 var c=NET.canal,noms=S.noms;clearInterval(NET.battement);NET.actif=false;NET.j='A';NET.canal=null;voixAuto=true;setTimeout(function(){if(c)c.fermer()},400);
 try{localStorage.removeItem('braise_partie')}catch(e){}
 if(noms&&noms[1]){moi.names=noms.slice();garder()}
 S={v:0,noms:null,exp:null,fin:null,jeu:null,loin:false};voixActive=true;fermerFen();rendre(true);
}

/* =================== 4. LES RÈGLES : ce que chaque action change ===================
   « qui » vaut 'A' ou 'B'. Seul sur un téléphone, l'action dit pour qui on joue (a.pour). */
function agir(a){
 if(NET.actif&&!NET.hote){if(!NET.etatRecu)return;NET.num++;NET.file.push({n:NET.num,a:a});envoyer({t:'action',n:NET.num,a:a});sauverPartie();return}
 appliquer(a,NET.actif?'A':(a.pour||'A'));
}
function appliquer(a,qui){if(reduire(a,qui)===false){diffuser();return}S.v++;S.par=qui;diffuser();rendre()}
function resteExp(){var e=S.exp;return e?(e.lecture?Math.max(0,(e.echeance-Date.now())/1000):e.reste):0}
function poserEtape(n){var e=S.exp;e.pas=n;e.reste=expById(e.id).steps[n][2]*60;e.echeance=Date.now()+e.reste*1000}
var JEUX=[['qui','Qui de nous deux ?'],['pref','Tu préfères ?'],['connais','Tu me connais ?'],['envies','Nos envies'],['des','Les dés'],['questions','Confidences'],['vf','Vrai ou faux'],['defis','Défis doux']];
var LISTES={qui:function(){return QUI},pref:function(){return PREF},vf:function(){return VF},connais:function(){return CONNAIS}};
function nouveauJeu(nom){
 var g={nom:nom,cle:Math.random().toString(36).slice(2)};
 if(LISTES[nom])Object.assign(g,{ordre:melange(LISTES[nom]().length),i:0,votes:{},revele:false,score:{A:0,B:0,ens:0},sujet:'A',passe:false});
 if(nom==='connais')g.ordre=g.ordre.slice(0,10);
 if(nom==='envies')g.rep={A:null,B:null};
 if(nom==='des')Object.assign(g,{niveau:'Doux',tour:'A',f:[0,0],n:0,duree:20});
 if(nom==='questions')Object.assign(g,{niveau:'Léger',ordre:melange(10),i:0,tour:'A'});
 if(nom==='defis')Object.assign(g,{ordre:melange(12),i:-1});
 return g;
}
function reduire(a,qui){
 var e=S.exp,g=S.jeu,x;
 switch(a.t){
  // --- l'expérience guidée ---
  case 'exp':if(!expById(a.id))return false;S.exp={id:a.id,inv:!!a.inv,pas:0,lecture:false,reste:0};poserEtape(0);return;
  case 'lecture':if(!e||e.lecture===!!a.on)return false;if(a.on)e.echeance=Date.now()+e.reste*1000;else e.reste=resteExp();e.lecture=!!a.on;return;
  case 'etape':if(!e||a.de!==e.pas)return false; // « de » évite de passer deux étapes si vous touchez en même temps
   x=e.pas+(a.d>0?1:-1);if(x<0)return false;
   if(x>=expById(e.id).steps.length){S.fin={id:e.id,n:Date.now()};S.exp=null;return}
   poserEtape(x);return;
  case 'stop':if(!e)return false;S.exp=null;return;
  case 'loin':S.loin=!!a.on;return;
  // --- les jeux ---
  case 'jeu':if(!JEUX.some(function(j){return j[0]===a.nom}))return false;if(g&&g.nom===a.nom&&!a.neuf)return false;S.jeu=nouveauJeu(a.nom);return;
  case 'vote':
   if(!g||!g.votes||g.revele||a.i!==g.i||g.i>=g.ordre.length)return false;
   if(g.nom==='connais'){
    if(!NET.actif)qui=g.passe?autre(g.sujet):g.sujet;
    if(g.votes[qui]!=null)return false;g.votes[qui]=a.v;if(!NET.actif&&qui===g.sujet)g.passe='attente';
   }else if(!NET.actif){ // un seul téléphone : on tape la réponse donnée ensemble
    g.votes={A:a.v,B:a.v==='non'?'x':a.v};
   }else{if(g.votes[qui]!=null)return false;g.votes[qui]=a.v}
   if(g.votes.A!=null&&g.votes.B!=null)compter(g);
   return;
  case 'passe':if(!g||g.passe!=='attente')return false;g.passe=true;return;
  case 'suivant':
   if(!g||a.i!==g.i)return false;
   if(g.votes){if(!g.revele)return false;g.votes={};g.revele=false;g.passe=false;g.sujet=autre(g.sujet);g.i++;return}
   if(g.nom==='questions'){g.i=(g.i+1)%10;g.tour=autre(g.tour);return}
   if(g.nom==='defis'){g.i++;if(g.i>=g.ordre.length){g.i=0;g.ordre=melange(12)}return}
   return false;
  case 'niveau':if(!g||!g.niveau||g.niveau===a.v||!(DES.lieux[a.v]||QUESTIONS[a.v]))return false;g.niveau=a.v;if(g.nom==='questions'){g.ordre=melange(10);g.i=0}else g.n=0;return;
  case 'des':if(!g||g.nom!=='des'||a.n!==g.n)return false;if(g.n)g.tour=autre(g.tour);g.n++;g.f=[Math.floor(Math.random()*6),Math.floor(Math.random()*6)];g.duree=DES.durees[Math.floor(Math.random()*4)];return;
  case 'envies':
   if(!g||g.nom!=='envies'||!Array.isArray(a.r)||a.r.length!==ENVIES.length||g.rep[qui])return false;
   g.rep[qui]=a.r;
   if(g.rep.A&&g.rep.B){g.ens=[];g.pe=[];ENVIES.forEach(function(_,i){var s=g.rep.A[i]+g.rep.B[i];if(!g.rep.A[i]||!g.rep.B[i])return;(s===4?g.ens:g.pe).push(i)})}
   return;
 }
 return false;
}
/* On compte les points quand les deux réponses sont là */
function compter(g){
 g.revele=true;var n=g.ordre[g.i],v=g.votes;
 if(g.nom==='vf'){var bon=VF[n][1]?'vrai':'faux';if(v.A===bon)g.score.A++;if(v.B===bon)g.score.B++;if(v.A===bon&&v.B===bon)g.score.ens++}
 else if(g.nom==='connais'){if(v.A===v.B){g.score[autre(g.sujet)]++;g.score.ens++}}
 else{if(v.A===v.B){g.score.ens++;if(g.nom==='qui')g.score[v.A]++}}
}

/* =================== 5. LES PAGES =================== */
var vue='accueil';
var NAV=[['accueil','Accueil','⌂'],['explorer','Explorer','✦'],['programmes','Séries','☾'],['jeux','Jeux','♡'],['lire','Lire','❧'],['nous','Nous','♥']];
function buildNav(){
 $('topnav').innerHTML=NAV.map(function(n){return '<button data-nav="'+n[0]+'" onclick="go(\''+n[0]+'\')">'+n[1]+'</button>'}).join('');
 $('bottomnav').innerHTML=NAV.map(function(n){return '<button data-nav="'+n[0]+'" onclick="go(\''+n[0]+'\')"><span class="ic">'+n[2]+'</span>'+n[1]+'</button>'}).join('');
}
function go(v){
 vue=v;NAV.forEach(function(n){$('view-'+n[0]).classList.toggle('on',n[0]===v)});
 document.querySelectorAll('[data-nav]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-nav')===v)});
 window.scrollTo(0,0);if(v==='nous')renderNous();
 if(v==='jeux'&&!S.jeu)agir({t:'jeu',nom:'qui'});
}
function intPill(i){return i==='Pimenté'?'<span class="pill hot">🌶 Pimenté</span>':(i==='Sensuel'?'<span class="pill hot">Sensuel</span>':'<span class="pill gold">Doux</span>')}
function cardHTML(e){
 var f=moi.favs[e.id];
 return '<div class="card" role="button" tabindex="0" onclick="openExp(\''+e.id+'\')" onkeydown="if(event.key===\'Enter\')openExp(\''+e.id+'\')">'
 +'<div class="ph">'+photo(e.img,e.t)+'<button class="fav'+(f?' on':'')+'" aria-label="Favori" onclick="event.stopPropagation();toggleFav(\''+e.id+'\')">'+(f?'♥':'♡')+'</button>'
 +'<div class="meta"><span class="pill">◷ '+e.dur+' min</span>'+intPill(e.int)+(e.loin?'<span class="pill">✆ À distance</span>':'')+'</div></div>'
 +'<div class="bd"><div class="cat">'+esc(e.cat)+'</div><h3>'+esc(e.t)+'</h3><p>'+esc(names(e.d))+'</p>'+(moi.done[e.id]?'<div class="done-tag">✓ Déjà vécue ensemble</div>':'')+'</div></div>';
}
function toggleFav(id){if(moi.favs[id])delete moi.favs[id];else moi.favs[id]=true;garder();toast(moi.favs[id]?'Ajoutée à vos favoris ♥':'Retirée des favoris');renderPages()}
/* l'idée du jour : la même toute la journée, en évitant ce qui a déjà été vécu */
function idee(){
 var l=EXP.filter(function(e){return S.loin&&NET.actif?e.loin:e.cat!=='À distance'}),n=l.filter(function(e){return !moi.done[e.id]});if(n.length)l=n;
 var d=new Date();return l[(d.getFullYear()*372+d.getMonth()*31+d.getDate())%l.length];
}
function renderHome(){
 $('jourGrid').innerHTML=cardHTML(idee());
 $('moodChips').innerHTML=MOODS.map(function(m){return '<button class="chip'+(moi.mood===m?' on':'')+'" onclick="setMood(\''+m+'\')">'+m+'</button>'}).join('');
 var l=EXP.filter(function(e){return e.mood.indexOf(moi.mood)>=0});l=l.filter(function(e){return !moi.done[e.id]}).concat(l.filter(function(e){return moi.done[e.id]}));
 $('moodGrid').innerHTML=l.slice(0,3).map(cardHTML).join('');
 $('nbUnivers').textContent=CATS.length+' univers, '+EXP.length+' expériences';
 $('catGrid').innerHTML=CATS.map(function(c,i){var n=EXP.filter(function(e){return e.cat===c[0]}).length;
  return '<button class="catcard" onclick="openCat('+i+')">'+photo(c[1],c[0])+'<span>'+esc(c[0])+'<br><small style="color:var(--gold);font-family:Outfit;font-size:12px">'+n+' expérience'+(n>1?'s':'')+'</small></span></button>'}).join('');
 $('favGrid').innerHTML=['seducer-encore','spa-maison','premier-rendez-vous'].map(function(id){return cardHTML(expById(id))}).join('');
}
function setMood(m){moi.mood=m;garder();renderHome()}
function openCat(i){filtres={mood:'Toutes',int:'Toutes',dur:'Toutes',cat:CATS[i][0],lieu:'Partout',q:''};$('fSearch').value='';renderExplorer();go('explorer')}
function rangeeFiltre(el,cle,vals,suffixe){$(el).innerHTML=vals.map(function(v,i){return '<button class="chip'+(filtres[cle]===v?' on':'')+'" data-f="'+cle+'" data-v="'+esc(v)+'">'+esc(v)+(suffixe&&i?suffixe:'')+'</button>'}).join('')}
document.addEventListener('click',function(ev){var b=ev.target.closest('[data-f]');if(b){filtres[b.dataset.f]=b.dataset.v;renderExplorer()}});
/* recherche sans tenir compte des accents ni des majuscules */
function plat(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'")}
function renderExplorer(){
 rangeeFiltre('fMood','mood',['Toutes'].concat(MOODS));rangeeFiltre('fInten','int',['Toutes','Doux','Sensuel','Pimenté']);rangeeFiltre('fDur','dur',['Toutes','10','20','30'],' min');
 rangeeFiltre('fLieu','lieu',['Partout','Ensemble','À distance']);rangeeFiltre('fCat','cat',['Toutes'].concat(CATS.map(function(c){return c[0]})));
 var f=filtres,q=plat(f.q.trim()),l=EXP.filter(function(e){return (f.mood==='Toutes'||e.mood.indexOf(f.mood)>=0)&&(f.int==='Toutes'||e.int===f.int)&&(f.dur==='Toutes'||e.dur===+f.dur)&&(f.cat==='Toutes'||e.cat===f.cat)
  &&(f.lieu==='Partout'||(f.lieu==='À distance'?e.loin:e.cat!=='À distance'))&&(!q||plat(e.t+' '+e.cat+' '+e.d+' '+e.prep.join(' ')).indexOf(q)>=0)});
 $('expGrid').innerHTML=l.map(cardHTML).join('');$('expEmpty').style.display=l.length?'none':'block';
 $('expCount').textContent=l.length+' expérience'+(l.length>1?'s':'')+' guidée'+(l.length>1?'s':'')+' par la voix';
}
function renderProgrammes(){
 $('progList').innerHTML=PROGRAMMES.map(function(p){
  var n=p.eps.filter(function(id){return moi.done[id]}).length,suite=p.eps.find(function(id){return !moi.done[id]})||p.eps[0];
  return '<div class="prog">'+photo(p.img,p.t)+'<div class="veil"></div><div class="in"><div class="kicker">Programme · '+p.eps.length+' épisodes · '+n+'/'+p.eps.length+' vécus</div><h3>'+esc(p.t)+'</h3><p>'+esc(p.d)+'</p>'
  +'<div class="eps">'+p.eps.map(function(id,i){return '<span class="'+(moi.done[id]?'done':'')+'" role="button" onclick="openExp(\''+id+'\')">'+(i+1)+'. '+esc(expById(id).t)+(moi.done[id]?' ✓':'')+'</span>'}).join('')+'</div>'
  +'<button class="btn small gold" onclick="openExp(\''+suite+'\')">'+(n===p.eps.length?'Recommencer le programme':'Épisode suivant : '+esc(expById(suite).t))+'</button></div></div>'}).join('');
}
function renderArticles(){
 $('artList').innerHTML=ARTICLES.map(function(a){return '<button class="art" onclick="openArticle(\''+a.id+'\')"><span style="width:104px;height:104px;overflow:hidden;border-radius:14px;flex:none">'+photo(a.img,a.t)+'</span><span><span class="cat">'+esc(a.cat)+' · '+a.min+' min de lecture</span><h3>'+esc(a.t)+'</h3><p>'+esc(a.d)+'</p></span></button>'}).join('');
}
function renderNous(){
 if(document.activeElement!==$('nameA')&&document.activeElement!==$('nameB')){$('nameA').value=moi.names[0];$('nameB').value=moi.names[1]}
 $('stDone').textContent=moi.history.length;$('stMin').textContent=moi.minutes;
 var favs=Object.keys(moi.favs).filter(expById);$('stFav').textContent=favs.length;
 $('myFavs').innerHTML=favs.map(function(id){return cardHTML(expById(id))}).join('');$('myFavsEmpty').style.display=favs.length?'none':'block';
 $('history').innerHTML=moi.history.slice().reverse().map(function(h){return '<div class="hist-item"><b style="font-weight:500">'+esc(h.t)+'</b><span>'+esc(h.when)+(h.stars?' · '+'♥'.repeat(h.stars):'')+'</span>'+(h.note?'<em>« '+esc(h.note)+' »</em>':'')+'</div>'}).join('');
 $('historyEmpty').style.display=moi.history.length?'none':'block';
 var vs=voixFr();$('choixVoix').innerHTML='<option value="">Choix automatique</option>'+vs.map(function(v){return '<option value="'+esc(v.name)+'"'+(v.name===moi.voix?' selected':'')+'>'+esc(v.name)+'</option>'}).join('');
 $('choixRythme').innerHTML=[[.8,'Très lente'],[.92,'Lente'],[1.03,'Normale']].map(function(r){return '<button class="chip'+(moi.rythme===r[0]?' on':'')+'" onclick="moi.rythme='+r[0]+';garder();renderNous()">'+r[1]+'</button>'}).join('');
}
function essaiVoix(){speak(names('Bonsoir {A}, bonsoir {B}. Installez-vous, respirez doucement. Cette soirée est à vous.'),true)}
function saveNames(){
 var a=$('nameA').value.trim(),b=$('nameB').value.trim();if(NET.actif)return toast('Quittez d’abord la partie à deux téléphones pour changer les prénoms',3800);
 if(a)moi.names[0]=a;if(b)moi.names[1]=b;garder();document.activeElement&&document.activeElement.blur();rendre(true);toast('Bonsoir '+moi.names[0]+' et '+moi.names[1]+' ♥');
}
var effacerSur=0;
function effacerTout(){
 if(Date.now()-effacerSur>4000){effacerSur=Date.now();$('btEffacer').textContent='Touchez encore pour confirmer';setTimeout(function(){$('btEffacer').textContent='Tout effacer de ce téléphone'},4000);return}
 quitterPartie();try{localStorage.removeItem('braise_moi');localStorage.removeItem('braise_partie')}catch(e){}location.reload();
}
function renderPages(){renderHome();renderExplorer();renderProgrammes();renderArticles();renderNous()}

/* ----- la fiche d'une expérience ----- */
var ficheId=null,inverse=false;
function openExp(id){
 var e=expById(id);if(ficheId!==id)inverse=false;ficheId=id;var n=prenoms();
 $('sheet').innerHTML='<div class="hero2">'+photo(e.img,e.t)+'</div><button class="close" onclick="closeSheet()" aria-label="Retour">←</button>'
 +'<button class="favb'+(moi.favs[id]?' on':'')+'" onclick="toggleFav(\''+id+'\');openExp(\''+id+'\')" aria-label="Favori">'+(moi.favs[id]?'♥':'♡')+'</button>'
 +'<div class="body"><div class="kicker">'+esc(e.cat)+'</div><h2>'+esc(e.t)+'</h2><div class="chips" style="margin-bottom:12px"><span class="pill">◷ '+e.dur+' minutes</span>'+intPill(e.int)+(e.loin?'<span class="pill">✆ Possible à distance</span>':'')+e.mood.map(function(m){return '<span class="pill">'+m+'</span>'}).join('')+'</div>'
 +'<p class="desc">'+esc(names(e.d))+'</p>'
 +(NET.actif&&S.loin&&!e.loin?'<div class="consent-note">✆ Vous jouez à distance : cette expérience est pensée pour être vécue dans la même pièce. Gardez-la pour vos retrouvailles, ou adaptez-la.</div>':'')
 +'<h3 style="font-size:27px;margin:24px 0 10px">Qui commence ?</h3><div class="chips" id="whoChips">'+[false,true].map(function(v){return '<button class="chip'+(inverse===v?' on':'')+'" onclick="inverse='+v+';openExp(\''+id+'\')">'+esc(n[v?1:0])+' d’abord</button>'}).join('')+'</div>'
 +'<button class="btn" style="width:100%;margin-top:18px" id="btCommencer" onclick="agir({t:\'exp\',id:\''+id+'\',inv:inverse})">▶ Commencer l’expérience guidée</button>'
 +'<h3 style="font-size:27px;margin:26px 0 4px">Préparez l’expérience</h3><div class="prep">'+['Lieu','Ambiance','Accessoires','Tenue'].map(function(t,i){return '<div><b>'+t+'</b><span>'+esc(e.prep[i])+'</span></div>'}).join('')+'</div>'
 +'<div class="consent-note">♥ Chaque étape est une invitation, jamais une obligation. Pendant l’expérience, les boutons <b>Passer</b> et <b>Arrêter</b> restent toujours visibles. Un « non », un « pas ce soir » ou un simple geste suffisent pour adapter ou interrompre, sans justification.</div>'
 +'<h3 style="font-size:27px;margin:28px 0 6px">Le déroulé</h3><div class="steps-preview">'+e.steps.map(function(s,i){return '<div><b class="n">'+(i+1)+'</b>'+esc(names(s[0],inverse))+'<span>'+s[2]+' min</span></div>'}).join('')
 +'</div><p style="color:var(--mut);font-size:13.5px">Montez le son ou branchez une enceinte, puis laissez la voix vous guider. L’écran reste allumé pendant l’expérience.</p></div>';
 var deja=$('sheet').classList.contains('open');$('sheet').classList.add('open');if(!deja)$('sheet').scrollTop=0;
}
function closeSheet(){$('sheet').classList.remove('open');ficheId=null}
function openArticle(id){
 var a=ARTICLES.find(function(x){return x.id===id});ficheId=null;
 $('sheet').innerHTML='<div class="hero2">'+photo(a.img,a.t)+'</div><button class="close" onclick="closeSheet()" aria-label="Retour">←</button><div class="body"><div class="kicker">'+esc(a.cat)+' · '+a.min+' min de lecture</div><h2>'+esc(a.t)+'</h2><p class="desc">'+esc(a.d)+'</p><div class="article-body">'+a.body.map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'</div>'
 +'<button class="btn ghost" style="width:100%;margin-top:18px" onclick="closeSheet();go(\'explorer\')">Découvrir une expérience guidée</button></div>';
 $('sheet').classList.add('open');$('sheet').scrollTop=0;
}
function surprise(){var l=EXP.filter(function(e){return NET.actif&&S.loin?e.loin:e.cat!=='À distance'}),n=l.filter(function(e){return !moi.done[e.id]});if(n.length)l=n;closeSheet();openExp(l[Math.floor(Math.random()*l.length)].id)}

/* ----- les fenêtres : partie à deux téléphones, mot doux, règles ----- */
function fenetre(h){$('fen').innerHTML=h;$('fen').scrollTop=0;$('voile').classList.add('on')}
function fermerFen(){$('voile').classList.remove('on')}
$('voile').onclick=function(e){if(e.target===this)fermerFen()};
function lienPartie(){return location.origin+location.pathname+'#partie='+NET.code}
function ouvrirDuo(){
 if(!NET.actif)return fenetre('<h3>À deux téléphones</h3><p>Chacun garde son téléphone : vos réponses restent secrètes jusqu’au bon moment, et l’expérience avance en même temps sur les deux écrans.</p>'
  +'<h4>Où êtes-vous ?</h4><div class="chips"><button class="chip'+(!S.loin?' on':'')+'" onclick="S.loin=false;ouvrirDuo()">Dans la même pièce</button><button class="chip'+(S.loin?' on':'')+'" onclick="S.loin=true;ouvrirDuo()">À distance</button></div>'
  +'<div class="bloc-champ"><input class="search" id="monNom" maxlength="24" placeholder="Votre prénom" value="'+esc(moi.names[0]==='Alex'?'':moi.names[0])+'"></div><button class="btn" onclick="creerPartie()">Créer la partie</button>'
  +'<h4 style="margin-top:24px">Votre moitié a déjà créé la partie ?</h4><div class="bloc-champ"><input class="search code" id="leCode" maxlength="9" placeholder="CODE" autocapitalize="characters" autocomplete="off"></div><button class="btn ghost" onclick="rejoindre($(\'leCode\').value)">Rejoindre</button><button class="lien-regles" onclick="fermerFen()">Fermer</button>');
 if(relie())return fenetre('<h3>♥ '+esc(S.noms[0])+' &amp; '+esc(S.noms[1])+'</h3><p style="text-align:center">Vos deux téléphones sont reliés.</p><div class="chips" style="justify-content:center"><button class="chip'+(!S.loin?' on':'')+'" onclick="agir({t:\'loin\',on:false});fermerFen()">Même pièce</button><button class="chip'+(S.loin?' on':'')+'" onclick="agir({t:\'loin\',on:true});fermerFen()">À distance</button></div><button class="btn" onclick="fermerFen()">Continuer</button><button class="btn ghost" onclick="quitterPartie()">Quitter la partie à deux téléphones</button>');
 if(!NET.hote)return fenetre('<h3>On vous relie…</h3><p style="text-align:center">Gardez cette page ouverte des deux côtés. Code : <b>'+codeLisible()+'</b></p><button class="btn ghost" onclick="quitterPartie()">Annuler</button>');
 var qr='';try{var q=qrcode(0,'M');q.addData(lienPartie());q.make();qr=q.createSvgTag({cellSize:6,margin:1,scalable:true})}catch(e){}
 fenetre('<h3>Invitez votre moitié</h3><p style="text-align:center">'+(S.noms&&S.noms[1]?'La liaison est coupée. Rouvrez la partie sur l’autre téléphone, ou scannez à nouveau.':'Scannez ce QR code avec l’appareil photo de l’autre téléphone, ou envoyez le lien.')+'</p><div class="qr">'+qr+'</div><div class="code-partie">'+codeLisible()+'</div><p style="text-align:center;font-size:14px;color:var(--mut)">En attente…</p>'
 +'<button class="btn" onclick="partager()">Envoyer le lien</button><button class="btn ghost" onclick="fermerFen()">Regarder en attendant</button><button class="lien-regles" onclick="quitterPartie()">Annuler la partie</button>');
}
function codeLisible(){return NET.code.slice(0,4)+' '+NET.code.slice(4)}
function creerPartie(){
 reveillerSon();var n=$('monNom').value.trim();if(!n){$('monNom').focus();return toast('Écrivez d’abord votre prénom')}
 moi.names[0]=n;garder();var l='ABCDEFGHJKLMNPQRSTUVWXYZ',c=Array.from(crypto.getRandomValues(new Uint32Array(8)),function(x){return l[x%24]}).join('');
 entrerPartie(c,true).then(function(){rendre(true);ouvrirDuo()});
}
function rejoindre(code){
 reveillerSon();code=String(code).toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==8)return toast('Le code fait 8 lettres');
 fenetre('<h3>Votre moitié vous attend ♥</h3><p style="text-align:center">Écrivez votre prénom pour la rejoindre.</p><div class="bloc-champ"><input class="search" id="monNom" maxlength="24" placeholder="Votre prénom"></div><button class="btn" id="btRejoindre">Rejoindre</button><button class="lien-regles" onclick="fermerFen()">Annuler</button>');
 $('btRejoindre').onclick=function(){reveillerSon();var n=$('monNom').value.trim();if(!n)return toast('Écrivez d’abord votre prénom');moi.names[1]=n;garder();entrerPartie(code,false).then(ouvrirDuo)};
}
function partager(){
 var t='Une soirée rien que pour nous deux ♥\n'+lienPartie();
 if(navigator.share)navigator.share({text:t}).catch(function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Lien copié')}).catch(function(){toast('Code : '+codeLisible(),5000)});
}
function envoyerBaiser(){if(!relie())return toast('L’autre téléphone n’est pas là pour le moment');envoyer({t:'baiser'});pluieCoeurs(6);toast('💋 Baiser envoyé')}
function ecrireMot(){fenetre('<h3>💌 Un mot doux</h3><textarea class="note-fin" id="leMot" maxlength="200" placeholder="Juste pour toi…"></textarea><button class="btn" onclick="envoyerMot()">Envoyer</button><button class="lien-regles" onclick="fermerFen()">Annuler</button>');$('leMot').focus()}
function envoyerMot(){var x=$('leMot').value.trim();if(!x)return;if(!relie())return toast('L’autre téléphone n’est pas là pour le moment');envoyer({t:'mot',x:x});fermerFen();toast('💌 Envoyé')}
function pluieCoeurs(n){for(var i=0;i<(n||22);i++)(function(i){setTimeout(function(){var d=document.createElement('div');d.className='coeur-vol';d.textContent=['♥','💋','💗','❤️'][i%4];d.style.cssText='left:'+(4+Math.random()*90)+'%;font-size:'+(20+Math.random()*26)+'px;color:#ff8fab;--dx:'+(Math.random()*90-45)+'px;--rot:'+(Math.random()*60-30)+'deg';document.body.appendChild(d);setTimeout(function(){d.remove()},3500)},i*70)})(i)}
function regles(){
 fenetre('<h3>Comment jouer ?</h3><h4>Les expériences guidées</h4><p>Choisissez une expérience, préparez le décor, touchez ▶. La voix lit chaque étape, le minuteur passe à la suivante tout seul. Vous pouvez mettre en pause, passer ou arrêter à tout moment.</p>'
 +'<h4>Qui de nous deux ?</h4><p>À trois, montrez du doigt la même personne ! Si vous êtes d’accord, touchez son prénom : 1 point de complicité. À deux téléphones, chacun vote en secret.</p>'
 +'<h4>Tu préfères ?</h4><p>Deux propositions. À trois, dites votre choix ensemble. Même réponse : 1 point de complicité.</p>'
 +'<h4>Tu me connais ?</h4><p>L’un répond pour lui en secret, l’autre devine. 1 point par bonne réponse, on échange les rôles à chaque question. 10 questions.</p>'
 +'<h4>Nos envies</h4><p>Chacun répond en secret « oui », « peut-être » ou « non » à 24 envies. À la fin, on ne montre que ce que vous partagez. Un « non » n’est jamais affiché, il fait simplement disparaître l’envie.</p>'
 +'<h4>Les dés</h4><p>Un dé choisit le geste, l’autre l’endroit. Trois intensités. Un lancer ne plaît pas ? On relance, sans explication.</p>'
 +'<h4>Confidences</h4><p>Une carte, une question, chacun répond. Trois niveaux : léger, profond, intime. On peut toujours passer.</p>'
 +'<h4>Vrai ou faux</h4><p>12 idées reçues sur le couple. La réponse est expliquée à chaque fois.</p><h4>Défis doux</h4><p>Tirez une carte et relevez le défi tout de suite. À distance, les défis changent pour se faire au téléphone.</p>'
 +'<h4>À deux téléphones</h4><p>Touchez le bouton en haut à droite, créez la partie, puis faites scanner le QR code ou envoyez le lien. Vous pouvez être côte à côte ou très loin. 💋 envoie un baiser, 💌 un mot doux.</p>'
 +'<h4>La seule vraie règle</h4><p>Tout est une invitation. « Non » ou « pas ce soir » suffit toujours.</p><button class="btn" onclick="fermerFen()">Compris !</button>');
}

/* =================== 6. LE LECTEUR GUIDÉ =================== */
var montre='',finVue=0,bilan=null,cinq=false;
$('pPlay').onclick=function(){if(S.exp){reveillerSonLeger();agir({t:'lecture',on:!S.exp.lecture})}};
function reveillerSonLeger(){audio()}
$('pNext').onclick=function(){if(S.exp)agir({t:'etape',d:1,de:S.exp.pas})};
$('pSkip').onclick=function(){if(S.exp){agir({t:'etape',d:1,de:S.exp.pas});toast('Étape passée, sans souci ♥')}};
$('pPrev').onclick=function(){if(S.exp&&S.exp.pas>0)agir({t:'etape',d:-1,de:S.exp.pas})};
$('pStop').onclick=function(){if(S.exp)agir({t:'stop'});else fermerBilan(false)};
$('pVoice').onclick=function(){voixActive=!voixActive;voixAuto=false;if(!voixActive)stopSpeak();else if(S.exp&&S.exp.lecture)direEtape();majVoix();toast(voixActive?'Voix du guidage activée':'Voix coupée sur ce téléphone')};
$('pMusic').onclick=function(){ambiance=(ambiance+1)%AMBIANCES.length;lancerAmbiance();majVoix();toast(AMBIANCES[ambiance][2])};
function majVoix(){$('pVoice').textContent=voixActive?'🔊':'🔇';$('pVoice').classList.toggle('on',!voixActive);$('pMusic').textContent=AMBIANCES[ambiance][1];$('pMusic').classList.toggle('on',ambiance>0)}
function direEtape(){var e=S.exp;if(!e)return;var s=expById(e.id).steps[e.pas];speak(names(s[0],e.inv)+'. '+names(s[1],e.inv))}
/* À deux téléphones : ce texte s'adresse-t-il à moi ? (le premier prénom suivi d'une virgule) */
function aMoi(e,s){if(!NET.actif)return '';var m=s[1].match(/\{([AB])\},/);if(!m||s[1].match(/^(Chacun|À tour)/))return '';var j=m[1];if(e.inv)j=autre(j);return j===NET.j?'<div><span class="a-toi">C’est à toi, '+esc(nomDe(j))+'</span></div>':'<div><span class="a-toi recoit">'+esc(nomDe(j))+' commence</span></div>'}
function rendreLecteur(){
 var e=S.exp,pl=$('player');
 if(S.fin&&S.fin.n!==finVue){finVue=S.fin.n;montrerBilan(S.fin.id);return}
 if(!e){if(bilan)return;if(pl.classList.contains('open')){fermerLecteur();if(NET.actif&&S.par&&S.par!==NET.j)toast(nomDe(S.par)+' a préféré arrêter là. Tout va bien ♥',3600)}montre='';return}
 var x=expById(e.id),s=x.steps[e.pas],cle=e.id+e.inv+e.pas,neuf=cle!==montre;
 if(!pl.classList.contains('open')){
  pl.classList.add('open');bilan=null;garderAllume();closeSheet();fermerFen();$('pTitle').textContent=x.t;$('pBg').src=urlImage(x.img);$('pBg').className='bg ph-'+x.img;majVoix();
  if(NET.actif&&S.par!==NET.j)toast(nomDe(autre(NET.j))+' lance « '+x.t+' »');else toast('Touchez ▶ quand vous êtes prêts');
 }
 if(neuf||bilan){
  bilan=null;$('pTitle').textContent=x.t;$('pBg').src=urlImage(x.img);
  document.querySelector('.p-controls').style.display='';$('pSkip').parentNode.style.display='';
  $('pDots').innerHTML=x.steps.map(function(_,i){return '<i class="'+(i<e.pas?'done':i===e.pas?'cur':'')+'"></i>'}).join('');
  var souffle=x.cat==='Respiration & lenteur'&&x.id==='respirer-ensemble'||/[Rr]espir(ez|ations?)|souffle/.test(s[1])&&/ensemble|lente|rythme/.test(s[1]);
  $('pMid').innerHTML=aMoi(e,s)+'<div class="p-step-k">Étape '+(e.pas+1)+' sur '+x.steps.length+'</div><h2>'+esc(names(s[0],e.inv))+'</h2><p class="p-text">'+esc(names(s[1],e.inv))+'</p>'
  +(souffle?'<div class="souffle" style="animation-delay:-'+((s[2]*60-resteExp())%10).toFixed(1)+'s"><span>Inspirez</span><span>Expirez</span></div>':'')
  +'<div class="p-timer" id="pTimer"></div><div class="p-bar"><i id="pBar"></i></div>';
  $('pMid').scrollTop=0;$('pPrev').style.opacity=e.pas?'1':'.35';
 }
 if(e.lecture&&(neuf||!lisait)){if(neuf&&e.pas)tinte([587,784]);cinq=false;setTimeout(direEtape,neuf&&e.pas?700:0)}
 if(!e.lecture&&lisait)stopSpeak();
 lisait=e.lecture;montre=cle;$('pPlay').textContent=e.lecture?'⏸':'▶';majTemps();
}
var lisait=false;
function majTemps(){
 var e=S.exp;if(!e||!$('pTimer'))return;var tot=expById(e.id).steps[e.pas][2]*60,r=resteExp();
 $('pTimer').textContent=fmt(r);$('pBar').style.width=((tot-r)/tot*100)+'%';
 // seul l'hôte (ou le téléphone unique) fait avancer les étapes
 if(e.lecture&&r<=0&&(!NET.actif||NET.hote))appliquer({t:'etape',d:1,de:e.pas},'A');
}
setInterval(majTemps,250);
function montrerBilan(id){
 var x=expById(id);bilan={id:id,stars:0};montre='';lisait=false;$('player').classList.add('open');
 speak('Merci à vous deux. Prenez un moment pour savourer, avant de revenir doucement.');tinte([523,659,784]);
 $('pTitle').textContent=x.t;$('pDots').innerHTML=x.steps.map(function(){return '<i class="done"></i>'}).join('');document.querySelector('.p-controls').style.display='none';$('pSkip').parentNode.style.display='none';
 var n=prenoms();
 $('pMid').innerHTML='<div class="p-step-k">Expérience terminée</div><h2>Merci, '+esc(n[0])+' &amp; '+esc(n[1])+'</h2><p class="p-text">Restez encore un instant l’un avec l’autre. Comment avez-vous vécu « '+esc(x.t)+' » ?</p>'
 +'<div class="hearts" id="hearts">'+[1,2,3,4,5].map(function(k){return '<button data-star="'+k+'" onclick="rate('+k+')" aria-label="'+k+' cœurs">♥</button>'}).join('')+'</div>'
 +'<textarea class="note-fin" id="noteFin" maxlength="240" placeholder="Un mot pour s’en souvenir (si vous voulez)"></textarea>'
 +'<div class="p-actions"><button id="favFin" onclick="toggleFav(\''+id+'\');majFavFin()"></button><button onclick="fermerBilan(true)" style="background:var(--rose);color:#2b0f1a">Terminer</button></div>';majFavFin();
}
function majFavFin(){$('favFin').textContent=moi.favs[bilan.id]?'♥ Dans vos favoris':'♡ Ajouter aux favoris'}
function rate(k){bilan.stars=k;document.querySelectorAll('#hearts button').forEach(function(b){b.classList.toggle('on',+b.dataset.star<=k)});if(k===5)pluieCoeurs(10)}
function fermerBilan(garde){
 if(bilan&&garde){var x=expById(bilan.id),d=new Date();moi.done[x.id]=true;moi.minutes+=x.dur;
  moi.history.push({t:x.t,stars:bilan.stars,note:$('noteFin').value.trim(),when:d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})});moi.history=moi.history.slice(-200);garder();toast('Ajoutée à votre parcours ♥')}
 bilan=null;fermerLecteur();
}
function fermerLecteur(){stopSpeak();ambiance=0;arreterAmbiance();laisserEteindre();lisait=false;$('player').classList.remove('open');closeSheet();renderPages();majLien()}

/* =================== 7. LES JEUX =================== */
var mesEnvies=[],enviesPour='A',enviesPret=false,derniereBoite='',derniersDes=-1,chronoDe=0;
function bt(action,texte,classe){return '<button class="'+(classe||'')+'" onclick=\'agir('+JSON.stringify(action).replace(/'/g,'&#39;')+')\'>'+texte+'</button>'}
function renderGame(){
 var g=S.jeu;$('gameTabs').innerHTML=JEUX.map(function(t){return '<button class="chip'+(g&&g.nom===t[0]?' on':'')+'" onclick="agir({t:\'jeu\',nom:\''+t[0]+'\'})">'+t[1]+'</button>'}).join('');
 var on=$('gameTabs').querySelector('.on');if(on&&g.nom!==ongletVu){ongletVu=g.nom;$('gameTabs').scrollLeft=on.offsetLeft-60}
 if(!g)return;
 var h=({qui:jeuDuel,pref:jeuDuel,vf:jeuDuel,connais:jeuConnais,envies:jeuEnvies,des:jeuDes,questions:jeuQuestions,defis:jeuDefis})[g.nom](g);
 if(h!==derniereBoite){derniereBoite=h;$('gameBox').innerHTML=h;if(g.nom==='des')tournerDes(g)}
}
var ongletVu='';
function finDeJeu(g,texte){return '<div class="kicker">Partie terminée</div>'+texte+'<div style="margin-top:20px">'+bt({t:'jeu',nom:g.nom,neuf:1},'Rejouer','btn')+'</div>'}
function phraseComplicite(p){return p>=80?'Vous lisez dans les pensées l’un de l’autre.':p>=50?'Belle complicité, et encore des choses à découvrir.':'Vos différences vous réservent de belles conversations.'}
/* Qui de nous deux ? / Tu préfères ? / Vrai ou faux : une question, deux réponses */
function jeuDuel(g){
 var L=LISTES[g.nom](),tot=g.ordre.length,duo=NET.actif;
 if(g.i>=tot){
  if(g.nom==='vf')return finDeJeu(g,duo?'<div class="q">'+esc(nomDe('A'))+' : '+g.score.A+' · '+esc(nomDe('B'))+' : '+g.score.B+'</div><p class="hint">sur '+tot+' questions</p>':'<div class="q">'+g.score.ens+' bonnes réponses sur '+tot+'</div>');
  var p=Math.round(g.score.ens/tot*100);return finDeJeu(g,'<div class="q">Complicité : '+p+' %</div><p class="hint">'+phraseComplicite(p)+'</p>'+(g.nom==='qui'?'<p class="hint">Désignations : '+esc(nomDe('A'))+' '+g.score.A+' · '+esc(nomDe('B'))+' '+g.score.B+'</p>':''));
 }
 var n=g.ordre[g.i],it=L[n],q=g.nom==='qui'?it:g.nom==='pref'?'Tu préfères…':'« '+it[0]+' »';
 var ch=g.nom==='qui'?[['A',nomDe('A')],['B',nomDe('B')]]:g.nom==='pref'?[['0',it[0]],['1',it[1]]]:[['vrai','Vrai'],['faux','Faux']];
 var mien=g.votes[NET.j],aide=g.nom==='vf'?(duo?'Répondez chacun de votre côté, sans vous concerter.':'Répondez ensemble, après en avoir débattu quelques secondes.'):duo?'Votez en secret : la réponse s’affiche quand vous avez voté tous les deux.':g.nom==='qui'?'Comptez jusqu’à trois et pointez du doigt en même temps. Même personne ? Touchez son prénom : point de complicité !':'Comptez jusqu’à trois et dites votre choix en même temps. Même réponse ? Touchez-la !';
 var h='<div class="kicker">Question '+(g.i+1)+' sur '+tot+'</div><div class="q">'+esc(q)+'</div><p class="hint">'+aide+'</p><div class="versus">'
 +ch.map(function(c,i){var cl=(i?'alt ':'')+(mien===c[0]||(!duo&&g.revele&&g.votes.A===c[0])?'choisi':g.revele?'ko':'');return g.revele||mien!=null?'<button class="'+cl+'" disabled>'+esc(c[1])+'</button>':bt({t:'vote',v:c[0],i:g.i},esc(c[1]),cl)}).join('')+'</div>';
 if(!duo&&g.nom!=='vf'&&!g.revele)h+='<div style="margin-top:12px">'+bt({t:'vote',v:'non',i:g.i},'Pas d’accord','btn small ghost')+'</div>';
 if(g.revele){
  var pareil=g.votes.A===g.votes.B,lib=function(v){var c=ch.find(function(y){return y[0]===v});return c?c[1]:''};
  if(g.nom==='vf'){var bon=it[1]?'vrai':'faux';h+='<div class="verdict">C’est '+bon+' !</div>'+(duo?'<p class="hint">'+['A','B'].map(function(j){return esc(nomDe(j))+' '+(g.votes[j]===bon?'✓':'✗')}).join(' · ')+'</p>':'')+'<div class="feedback"><b>'+(!duo?(g.votes.A===bon?'Bonne réponse !':'Pas tout à fait…'):'À retenir.')+'</b> '+esc(it[2])+'</div>'}
  else h+='<div class="verdict">'+(pareil?'♥ Complices !':'Pas cette fois')+'</div>'+(duo&&!pareil?'<p class="hint">'+esc(nomDe('A'))+' : '+esc(lib(g.votes.A))+' · '+esc(nomDe('B'))+' : '+esc(lib(g.votes.B))+'</p>':!pareil?'<p class="hint">Racontez-vous pourquoi…</p>':'');
  h+='<div style="margin-top:16px">'+bt({t:'suivant',i:g.i},g.i+1<tot?'Question suivante':'Voir le résultat','btn')+'</div>';
 }else if(duo&&mien!=null)h+='<p class="attente">On attend '+esc(nomDe(autre(NET.j)))+'…</p>';
 return h+'<div class="score">'+(g.nom==='vf'&&duo?esc(nomDe('A'))+' : <b>'+g.score.A+'</b> · '+esc(nomDe('B'))+' : <b>'+g.score.B+'</b>':(g.nom==='vf'?'Score à deux':'Complicité')+' : <b>'+g.score.ens+'</b>')+'</div>';
}
/* Tu me connais ? : l'un répond pour lui, l'autre devine */
function jeuConnais(g){
 var tot=g.ordre.length;
 if(g.i>=tot)return finDeJeu(g,'<div class="q">'+esc(nomDe('A'))+' : '+g.score.A+' · '+esc(nomDe('B'))+' : '+g.score.B+'</div><p class="hint">'+phraseComplicite(g.score.ens/tot*100)+'</p>');
 var it=CONNAIS[g.ordre[g.i]],su=g.sujet,de=autre(su),duo=NET.actif,h='<div class="kicker">Question '+(g.i+1)+' sur '+tot+'</div>';
 if(!duo&&g.passe==='attente')return h+'<div class="q">Passe le téléphone à '+esc(nomDe(de))+'</div><p class="hint">La réponse de '+esc(nomDe(su))+' est bien cachée.</p>'+bt({t:'passe'},'C’est moi, '+esc(nomDe(de)),'btn');
 var joue=duo?NET.j:(g.passe?de:su),mien=g.votes[joue];
 h+='<div class="q">'+esc(it[0])+'</div><p class="hint">'+(g.revele?'':joue===su?'<b>'+esc(nomDe(su))+'</b>, réponds pour toi'+(duo?'.':', sans montrer l’écran.'):'<b>'+esc(nomDe(de))+'</b>, devine la réponse '+esc(names('de {'+su+'}'))+'.')+'</p><div class="quatre">'
 +it[1].map(function(o,k){var cl=g.revele?(g.votes[su]===k?'juste':g.votes[de]===k?'rate':'rate'):mien===k?'choisi':'';return g.revele||mien!=null?'<button class="'+cl+'" disabled>'+esc(o)+'</button>':bt({t:'vote',v:k,i:g.i},esc(o),cl)}).join('')+'</div>';
 if(g.revele){var ok=g.votes.A===g.votes.B;h+='<div class="verdict">'+(ok?'♥ '+esc(nomDe(de))+' te connaît bien, '+esc(nomDe(su)):'Raté !')+'</div>'+(ok?'':'<p class="hint">'+esc(nomDe(de))+' avait dit « '+esc(it[1][g.votes[de]])+' ».</p>')+'<div style="margin-top:14px">'+bt({t:'suivant',i:g.i},g.i+1<tot?'Question suivante':'Voir le résultat','btn')+'</div>'}
 else if(duo&&mien!=null)h+='<p class="attente">On attend '+esc(nomDe(autre(NET.j)))+'…</p>';
 return h+'<div class="score">'+esc(nomDe('A'))+' : <b>'+g.score.A+'</b> · '+esc(nomDe('B'))+' : <b>'+g.score.B+'</b></div>';
}
/* Nos envies : les réponses restent sur le téléphone tant qu'on n'a pas fini */
function jeuEnvies(g){
 var duo=NET.actif,j=duo?NET.j:(g.rep.A?'B':'A');
 if(g.ens)return '<div class="kicker">Vos envies partagées</div><div class="q">'+(g.ens.length?g.ens.length+' envie'+(g.ens.length>1?'s':'')+' en commun ♥':'Pas de double oui ce soir')+'</div>'+(g.ens.length?'<ul class="envies">'+g.ens.map(function(i){return '<li>♥ '+esc(ENVIES[i][1])+'</li>'}).join('')+'</ul>':'')
  +(g.pe.length?'<div class="kicker">À en reparler, sans pression</div><ul class="envies pe">'+g.pe.map(function(i){return '<li>'+esc(ENVIES[i][1])+'</li>'}).join('')+'</ul>':'')+'<p class="hint">Les autres réponses restent secrètes. Choisissez une envie à vivre cette semaine.</p>'+bt({t:'jeu',nom:'envies',neuf:1},'Recommencer','btn small ghost');
 if(enviesJeu!==g.cle+j){enviesJeu=g.cle+j;enviesPour=j;mesEnvies=[];enviesPret=false} // nouvelle partie, ou au tour de l'autre
 if(duo&&g.rep[j])return '<div class="kicker">C’est noté</div><div class="q">On attend '+esc(nomDe(autre(j)))+'…</div><p class="hint">Vos envies communes s’afficheront sur les deux téléphones.</p>';
 if(!enviesPret)return '<div class="kicker">Réponses secrètes</div><div class="q">'+(duo?'Prêt(e), '+esc(nomDe(j))+' ?':(g.rep.A?'Passe le téléphone à ':'On commence avec ')+esc(nomDe(j)))+'</div><p class="hint">24 envies, du doux au pimenté. Répondez vraiment comme vous le sentez : un « non » n’est jamais montré à l’autre.</p><button class="btn" onclick="enviesPret=true;renderGame()">C’est moi, '+esc(nomDe(j))+'</button>';
 var k=mesEnvies.length,e=ENVIES[k];
 return '<div class="sous-barre"><i style="width:'+k/ENVIES.length*100+'%"></i></div><div class="kicker">'+(k+1)+' sur '+ENVIES.length+' · '+e[0]+'</div><div class="q">'+esc(e[1])+'</div><div class="trois"><button class="oui" onclick="repondreEnvie(2)">Oui</button><button class="pe" onclick="repondreEnvie(1)">Peut-être</button><button onclick="repondreEnvie(0)">Non</button></div>'+(k?'<button class="lien-regles" onclick="mesEnvies.pop();renderGame()">← Revenir à la précédente</button>':'');
}
var enviesJeu='';
function repondreEnvie(v){mesEnvies.push(v);if(mesEnvies.length<ENVIES.length)return renderGame();var r=mesEnvies;mesEnvies=[];enviesPret=false;agir({t:'envies',r:r,pour:enviesPour});if(NET.actif&&!NET.hote){derniereBoite='';$('gameBox').innerHTML='<div class="q">C’est envoyé ♥</div>'}}
/* Les dés */
function rangeeNiveau(g,l){return '<div class="chips" style="justify-content:center">'+l.map(function(n){return bt({t:'niveau',v:n},n,'chip'+(g.niveau===n?' on':''))}).join('')+'</div>'}
function jeuDes(g){
 var lieux=DES.lieux[g.niveau],de=function(l,c){return '<div class="de '+c+'">'+l.map(function(x){return '<div>'+esc(x)+'</div>'}).join('')+'</div>'};
 var a=nomDe(g.tour),lieu=lieux[g.f[1]],loin=NET.actif&&S.loin;
 var phrase=a+', '+DES.gestes[g.f[0]].toLowerCase()+' '+lieu+(/choisi par/.test(lieu)?'':' '+names('de {'+autre(g.tour)+'}'));
 if(loin)phrase=a+', raconte à '+nomDe(autre(g.tour))+' : « '+({Embrasse:'j’embrasse',Caresse:'je caresse',Masse:'je masse',Effleure:'j’effleure',Réchauffe:'je réchauffe','Couvre de baisers':'je couvre de baisers'})[DES.gestes[g.f[0]]]+' '+lieu.replace('le creux du bras','le creux de ton bras').replace('le bas du dos','le bas de ton dos').replace(/^la /,'ta ').replace(/^le (?!creux|bas)/,'ton ').replace(/^les /,'tes ').replace(/^l’(épaule|oreille)/,'ton $1').replace('choisi par l’autre','que tu choisis')+'… »';
 return '<div class="kicker">Un geste, un endroit</div>'+rangeeNiveau(g,['Doux','Sensuel','Pimenté'])+'<div class="des">'+de(DES.gestes,'')+de(lieux,'or')+'</div>'
 +(g.n?'<div class="q" id="phraseDes" style="opacity:0;transition:opacity .5s">'+esc(phrase)+'</div><p class="hint">Pendant '+g.duree+' secondes, ou plus si affinités. <button class="btn small ghost" id="btChrono" style="margin-top:12px" onclick="chronoDes('+g.duree+')">⏱ Lancer le minuteur</button></p>':'<div class="q">'+esc(a)+', à toi de lancer</div><p class="hint">Tout reste une invitation : on peut relancer sans se justifier.</p>')
 +bt({t:'des',n:g.n},g.n?'Au tour '+esc(names('de {'+autre(g.tour)+'}')):'Lancer les dés','btn');
}
var FACES=[[0,0],[0,-90],[0,-180],[0,90],[-90,0],[90,0]]; // comment tourner le cube pour voir chaque face
function tournerDes(g){
 clearInterval(chronoDe);var d=document.querySelectorAll('.de'),neuf=g.n&&g.n!==derniersDes;derniersDes=g.n;
 d.forEach(function(x,i){var f=FACES[g.n?g.f[i]:0],fin='rotateX('+(f[0]-0)+'deg) rotateY('+f[1]+'deg)';
  if(!neuf){x.style.transition='none';x.style.transform=g.n?fin:'rotateX(-20deg) rotateY(28deg)';return}
  x.style.transition='none';x.style.transform='rotateX('+(f[0]+720+i*360)+'deg) rotateY('+(f[1]-1080)+'deg)';void x.offsetWidth;x.style.transition='';x.style.transform=fin});
 var p=$('phraseDes');if(p){if(neuf){tinte([392,494]);setTimeout(function(){p.style.opacity=1},1350)}else p.style.opacity=1}
}
function chronoDes(s){var f=Date.now()+s*1000,b=$('btChrono');clearInterval(chronoDe);chronoDe=setInterval(function(){var r=(f-Date.now())/1000;if(!b.isConnected)return clearInterval(chronoDe);b.textContent=r>0?'⏱ '+Math.ceil(r)+' s':'♥ Encore un peu ?';if(r<=0){clearInterval(chronoDe);tinte([784,1047]);vibrer(120)}},200)}
/* Confidences et défis */
function jeuQuestions(g){return '<div class="kicker">'+esc(nomDe(g.tour))+' lit la carte et répond en premier</div>'+rangeeNiveau(g,['Léger','Profond','Intime'])+'<div class="q" style="margin-top:24px">'+esc(QUESTIONS[g.niveau][g.ordre[g.i]])+'</div><p class="hint">Puis l’autre répond à son tour. On écoute sans interrompre, et on a le droit de passer.</p>'+bt({t:'suivant',i:g.i},'Carte suivante','btn')}
function jeuDefis(g){
 var l=NET.actif&&S.loin?DEFIS_LOIN:DEFIS;
 return '<div class="kicker">'+(l===DEFIS?'Un défi doux à relever maintenant':'Un défi à relever à distance')+'</div>'+(g.i<0?'<div class="q">Prêts pour un petit défi complice ?</div><p class="hint">Tirez une carte, relevez le défi ensemble, puis tirez-en une autre si le cœur vous en dit.</p>':'<div class="q">'+esc(l[g.ordre[g.i]])+'</div><p class="hint">Prenez le temps de le faire vraiment avant de tirer la carte suivante.</p>')+bt({t:'suivant',i:g.i},g.i<0?'Tirer un défi':'Défi relevé, un autre !','btn');
}

/* =================== 8. AFFICHAGE GÉNÉRAL ET DÉMARRAGE =================== */
var entre=false,jeuVu='';
function majLien(){
 var c=$('namesChip'),n=prenoms(),ok=relie();
 c.className='names-chip'+(ok?' relie':NET.actif?' perdu':'');c.textContent=ok?'● '+n[0]+' & '+n[1]:NET.actif?'◌ Code '+codeLisible():'📱 À deux';
 $('carteDuo').innerHTML='<i>'+(ok?'💞':'📱')+'</i><span><b>'+(ok?'Vos deux téléphones sont reliés':NET.actif?'En attente de l’autre téléphone…':'Jouer à deux téléphones')+'</b><small>'+(ok?'Tout s’affiche en même temps chez vous deux.':'Côte à côte avec un QR code, ou à distance avec un lien.')+'</small></span>';
 $('lienDuo').classList.toggle('on',entre&&ok);$('lienDuo').classList.toggle('haut',$('player').classList.contains('open'));
}
function rendre(tout){
 if(!entre)return;
 if(tout)renderPages();
 // dans la même pièce, une seule voix suffit : l'invité est en silence, sauf s'il en décide autrement
 if(NET.actif&&!NET.hote&&voixAuto){voixActive=!!S.loin;majVoix()}
 rendreLecteur();renderGame();majLien();
 // l'autre a choisi un jeu : on s'y retrouve
 var nom=S.jeu?S.jeu.nom:'';
 if(NET.actif&&nom&&nom!==jeuVu&&S.par&&S.par!==NET.j&&!S.exp&&!bilan){closeSheet();if(vue!=='jeux')go('jeux');toast(nomDe(S.par)+' ouvre « '+JEUX.find(function(j){return j[0]===nom})[1]+' »')}
 jeuVu=nom;
}
$('fSearch').addEventListener('input',function(){filtres.q=this.value;renderExplorer()});
$('choixVoix').addEventListener('change',function(){moi.voix=this.value;garder();essaiVoix()});
$('gateYes').onclick=function(){
 reveillerSon();entre=true;$('gate').style.display='none';$('topbar').style.display='block';$('app').style.display='block';$('bottomnav').style.display='flex';
 buildNav();renderPages();majLien();go('accueil');S.jeu=null;
 // un lien d'invitation, ou une partie en cours sur ce téléphone (page rechargée)
 var code=(location.hash.match(/partie=([A-Za-z]{8})/)||[])[1],p=lire('braise_partie',null);if(code)history.replaceState(null,'',location.pathname);
 if(p&&Date.now()-p.maj<6*3600e3&&(!code||code.toUpperCase()===p.code)){entrerPartie(p.code,p.hote,p).then(function(){rendre(true);toast('On reprend votre partie…')})}
 else if(code)rejoindre(code);
 else toast('Bienvenue ♥');
};
$('gateNo').onclick=function(){$('gateMsg').style.display='block';$('gateYes').style.display='none';this.style.display='none'};
if('speechSynthesis' in window){speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){if(entre)renderNous()}}
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if($('voile').classList.contains('on'))fermerFen();else if($('player').classList.contains('open'))$('pStop').onclick();else closeSheet()});
