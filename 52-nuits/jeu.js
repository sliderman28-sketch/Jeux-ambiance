/* =====================================================================
   52 NUITS & KAMASUTRA — le fonctionnement du jeu

   - « moi » : ce qui est propre à CE téléphone (prénoms, limites, favoris, souvenirs) ;
   - « S »   : ce qui est partagé (la carte en cours, la nuit en cours, le minuteur…).
   Seul, on modifie S directement. À deux téléphones, celui qui a créé la partie
   (« l'hôte ») garde S : l'autre lui envoie ses actions, l'hôte les applique et
   renvoie S. Les deux écrans affichent donc toujours la même chose.

   Sommaire : 1. outils  2. liaison  3. les actions  4. les cartes
              5. les nuits  6. les positions et les envies  7. bonus et réglages
              8. fenêtres  9. affichage et démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
function $(id){return document.getElementById(id)}
/* rend un texte sûr à afficher, et colle « : ; ? ! » au mot d'avant */
function esc(s){return String(s==null?'':s).replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lire(cle,d){try{var v=JSON.parse(localStorage.getItem(cle));return v==null?d:v}catch(e){return d}}
function ecrire(cle,v){try{localStorage.setItem(cle,JSON.stringify(v))}catch(e){}}
function melanger(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
var toastT=null;
function toast(m,d){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show')},d||2800)}
function vibrer(m){try{navigator.vibrate&&navigator.vibrate(m)}catch(e){}}
var AC=null;
function reveillerSon(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
document.addEventListener('pointerdown',reveillerSon,{passive:true});
function tinte(notes){if(!AC||AC.state!=='running')return;notes.forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.16;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+1.6)})}

/* Ce que ce téléphone retient d'une fois sur l'autre */
var moi=Object.assign({noms:['Toi','Elle'],genres:['m','f'],lim:{max:3,ex:{}},favs:[],nuits:{},pos:{},hist:[],communes:null},lire('nuits_moi',{}));
function garder(){ecrire('nuits_moi',moi)}
function souvenir(x){moi.hist.unshift({x:x,d:Date.now()});moi.hist=moi.hist.slice(0,80);garder()}
function dateFr(d){return new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}

/* Les prénoms, et l'accord des cartes : [elle|il] suit la personne à qui la carte est destinée */
function deux(){return NET.actif&&S.noms&&S.noms[1]}
function nomDe(j){return (deux()?S.noms:moi.noms)[j==='A'?0:1]}
function genreDe(j){return (deux()?S.genres:moi.genres)[j==='A'?0:1]}
function autre(j){return j==='A'?'B':'A'}
function de(n){return (/^([aeiouàâäéèêëîïôöùûüœæ]|y[^aeiouéèê])/i.test(n)?'d’':'de ')+n}
function accorder(t,pour){
 var m=genreDe(pour)==='m';
 return t.replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,function(_,f,h){return m?h:f}).replace(/\b([Ss])i il\b/g,"$1'il").replace(/\bqu'lui\b/g,'que lui').replace(/\bd'lui\b/g,'de lui');
}
/* Les limites : à deux téléphones, on garde toujours la plus prudente des deux */
function limites(){
 if(!deux()||!S.lim)return moi.lim;
 var a=S.lim.A||moi.lim,b=S.lim.B||a;return {max:Math.min(a.max,b.max),ex:Object.assign({},a.ex,b.ex)};
}
function limPropre(l){l=l||{};var ex={};CATS.forEach(function(c){if(l.ex&&l.ex[c])ex[c]=true});return {max:[1,2,3].indexOf(+l.max)<0?3:+l.max,ex:ex}}
var CATS=[];PRELIM.forEach(function(c){if(CATS.indexOf(c[0])<0)CATS.push(c[0])});ACTION.forEach(function(c){if(CATS.indexOf(c[1])<0)CATS.push(c[1])});
var NIV=['','Tiède','Chaud','Brûlant'];
function feu(n){return '🔥'.repeat(n)}

/* =================== 2. LA LIAISON ENTRE LES DEUX TÉLÉPHONES ===================
   Le code de la partie fabrique une clé : tout ce qui passe entre les téléphones
   est chiffré, et le code lui-même n'est jamais envoyé. */
var VERSION=1;
function neuf(){return {v:0,noms:null,genres:null,lim:null,loin:false,tour:'A',niv:1,ouvert:1,voulu:0,ok:{},act:null,pile:[],k:0,nuit:null,fin:null,min:null,enq:{i:0,v:{},vu:false,passe:false},env:null,pause:''}}
var S=neuf();
var NET={actif:false,hote:false,j:'A',code:'',id:'',canal:null,cle:null,vu:0,ack:0,num:0,file:[],battement:0,etatRecu:false,invite:''};
var CFG=window.CONFIG||{},MODE_TEST=!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY,client=null;
function enOctets(t){return new TextEncoder().encode(t)}
async function fabriquerCle(code){
 var base=await crypto.subtle.importKey('raw',enOctets(code),'PBKDF2',false,['deriveBits']);
 var bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enOctets('52-nuits-salon'),iterations:150000},base,384));
 return {cle:await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),
  salon:'nuits-'+Array.from(bits.slice(32),function(o){return o.toString(16).padStart(2,'0')}).join('')};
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
function relie(){return !!deux()&&Date.now()-NET.vu<9000}
/* Toutes les 2 secondes : l'hôte renvoie l'état, l'invité dit qu'il est là et répète ce qui n'est pas arrivé */
function battre(){
 if(!NET.actif)return;
 if(NET.hote)diffuser();
 else{envoyer({t:'bonjour',nom:moi.noms[1],g:moi.genres[1],lim:moi.lim});NET.file.forEach(function(x){envoyer({t:'action',n:x.n,a:x.a})})}
 majLien();
}
/* L'invité ne reçoit jamais les réponses encore secrètes de l'autre */
function copie(){var e=JSON.parse(JSON.stringify(S));if(e.min)e.min.reste=resteMin();return e}
function diffuser(){
 if(!NET.actif||!NET.hote)return;var e=copie();
 if(!e.enq.vu&&e.enq.v.A!=null)e.enq.v.A='secret';
 if(e.env)e.env.rep={A:e.env.rep.A?1:null,B:e.env.rep.B?1:null};
 if(e.ok.A&&!e.ok.B)e.ok={A:'secret'};
 envoyer({t:'etat',e:e,ack:NET.ack,avec:NET.invite});sauver();
}
function sauver(){if(NET.actif)ecrire('nuits_partie',{code:NET.code,hote:NET.hote,id:NET.id,maj:Date.now(),S:NET.hote?copie():null,ack:NET.ack,invite:NET.invite})}
function recevoir(m){
 if(!NET.actif||!m||m.id===NET.id)return;
 if(m.ver!==VERSION)return toast('Vos deux téléphones n’ont pas la même version : rechargez la page des deux côtés',5000);
 if(NET.hote){
  // une seule autre personne peut entrer ; si elle change de navigateur, on l'accepte dès que l'ancienne n'est plus là
  if(NET.invite&&NET.invite!==m.id){if(m.t!=='bonjour')return;if(Date.now()-NET.vu<9000)return envoyer({t:'complet',pour:m.id});NET.invite='';NET.ack=0}
  if(m.t==='bonjour'){
   var nouveau=!NET.invite,lb=limPropre(m.lim);NET.vu=Date.now();
   if(nouveau){NET.invite=m.id;NET.ack=0;S.noms=[moi.noms[0],String(m.nom||'').slice(0,20)||'Toi'];S.genres=[moi.genres[0],m.g==='m'?'m':'f'];tinte([523,659,784]);toast(S.noms[1]+' vous a rejoint ♥');fermerFen()}
   if(nouveau||JSON.stringify(S.lim&&S.lim.B)!==JSON.stringify(lb)||JSON.stringify(S.lim.A)!==JSON.stringify(moi.lim)){S.lim={A:moi.lim,B:lb};bornerNiveau();S.v++;diffuser();rendre(nouveau)}
   return;
  }
  if(NET.invite!==m.id)return;NET.vu=Date.now();
  if(m.t==='action'){if(m.n<=NET.ack)return diffuser();if(m.n!==NET.ack+1)return;NET.ack=m.n;appliquer(m.a,'B')}
 }else{
  if(m.t==='complet'&&m.pour===NET.id){quitter(true);return toast('Il y a déjà deux téléphones dans cette partie',4500)}
  if(m.t==='etat'){
   NET.vu=Date.now();if(m.avec!==NET.id)return;
   NET.file=NET.file.filter(function(x){return x.n>m.ack});
   if(NET.etatRecu&&m.e.v<S.v)return;
   var avant=S,premier=!NET.etatRecu;S=m.e;NET.etatRecu=true;if(S.min)S.min.ech=Date.now()+S.min.reste*1000;
   if(premier){NET.num=m.ack;NET.file=[];finVue=S.fin?S.fin.n:0;tinte([523,659,784]);toast('Vous êtes reliés, '+S.noms[1]+' ♥');fermerFen();rendre(true)}
   else if(S.v!==avant.v)rendre();
   return;
  }
 }
 var elle=nomDe(autre(NET.j));
 if(m.t==='baiser'){pluieCoeurs();tinte([880,1175]);vibrer([60,80,60]);toast('💋 '+elle+' vous envoie un baiser')}
 if(m.t==='mot'){tinte([659,880]);vibrer(80);fenetre('<h3>💌 Un mot '+esc(de(elle))+'</h3><p class="grandmot">'+esc(String(m.x).slice(0,300))+'</p>'+gros('fermerFen()','♥','','red'))}
 if(m.t==='idee'&&KAMA[m.i]){tinte([659,880]);var i=+m.i;fenetre('<h3>'+esc(elle)+' te propose…</h3><p class="grandmot">'+esc(KAMA[i][0])+'</p><p style="text-align:center">'+esc(KAMA[i][3])+'</p>'+gros('repondreIdee('+i+',1)','J’en ai envie ♥','','red')+gros('fermerFen();openPos('+i+')','Voir la fiche')+gros('repondreIdee('+i+',0)','Pas ce soir'))}
 if(m.t==='reponse'&&KAMA[m.i]){tinte([784,988]);toast(m.oui?elle+' en a envie aussi ♥ — '+KAMA[m.i][0]:elle+' préfère une autre idée ce soir. Tout va bien ♥',4500)}
 if(m.t==='aurevoir'){toast(elle+' a quitté la partie',4000);if(!NET.hote)quitter(true);else{NET.vu=0;majLien()}}
}
function repondreIdee(i,oui){envoyer({t:'reponse',i:i,oui:!!oui});fermerFen();if(oui)openPos(i)}
async function entrerPartie(code,hote,rep){
 if(!window.crypto||!crypto.subtle)return toast('Ce navigateur ne permet pas la partie à deux téléphones',4000);
 var k=await fabriquerCle(code);if(NET.canal)NET.canal.fermer();
 NET=Object.assign(NET,{actif:true,hote:hote,j:hote?'A':'B',code:code,cle:k.cle,vu:0,ack:0,num:0,file:[],etatRecu:false,invite:'',id:rep?rep.id:Array.from(crypto.getRandomValues(new Uint8Array(8)),function(o){return o.toString(16).padStart(2,'0')}).join('')});
 var loin=S.loin;S=neuf();
 if(hote){
  if(rep&&rep.S){S=Object.assign(neuf(),rep.S);NET.ack=rep.ack;NET.invite=rep.invite;if(S.min)S.min.marche=false}
  else{S.noms=[moi.noms[0],''];S.genres=moi.genres.slice();S.loin=loin;S.lim={A:moi.lim,B:null}}
  S.v+=2;finVue=S.fin?S.fin.n:0; // l'état du nouvel hôte doit toujours passer devant
 }
 ouvrirCanal(k.salon);clearInterval(NET.battement);NET.battement=setInterval(battre,2000);battre();sauver();majLien();
}
function quitter(silence){
 if(!NET.actif)return;if(!silence)envoyer({t:'aurevoir'});
 var c=NET.canal,s=S;clearInterval(NET.battement);NET.actif=false;NET.j='A';NET.canal=null;setTimeout(function(){if(c)c.fermer()},400);
 try{localStorage.removeItem('nuits_partie')}catch(e){}
 if(s.noms&&s.noms[1]){moi.noms=s.noms.slice();moi.genres=s.genres.slice();garder()}
 S=neuf();finVue=0;fermerFen();rendre(true);if(vue==='nuit')go('prog');
}

/* =================== 3. LES ACTIONS : ce que chacune change ===================
   « qui » vaut 'A' ou 'B'. Seul sur un téléphone, l'action dit pour qui on joue (a.pour).
   « k » est le numéro de la carte affichée : si vous touchez tous les deux en même temps,
   la deuxième touche est ignorée au lieu de sauter une carte. */
function agir(a){
 if(NET.actif&&!NET.hote){if(!NET.etatRecu)return toast('On attend l’autre téléphone…');NET.num++;NET.file.push({n:NET.num,a:a});envoyer({t:'action',n:NET.num,a:a});return}
 appliquer(a,NET.actif?'A':(a.pour||'A'));
}
function appliquer(a,qui){if(reduire(a,qui)===false){diffuser();return}S.v++;S.par=qui;diffuser();rendre()}
function resteMin(){var m=S.min;return m?(m.marche?Math.max(0,(m.ech-Date.now())/1000):m.reste):0}
function poserMin(pour,tot){S.min=tot?{pour:pour,tot:tot,reste:tot,marche:false,ech:0}:null}
/* le paquet Action : celui d'origine, ou celui des couples à distance */
function paquet(){return S.loin?LOIN:ACTION}
function autorisees(niv){var ex=limites().ex,p=paquet(),r=[];p.forEach(function(c,i){if(c[0]===niv&&!ex[c[1]])r.push(i)});return r}
function piocherAct(){
 var ok=autorisees(S.niv);S.pile=S.pile.filter(function(i){return ok.indexOf(i)>=0});
 if(!S.pile.length)S.pile=melanger(ok.filter(function(i){return ok.length<2||i!==S.act}));
 S.k++;S.act=S.pile.length?S.pile.pop():null;poserMin('act',S.act==null?0:paquet()[S.act][4]);
}
function bornerNiveau(){var m=limites().max;if(S.niv>m){S.niv=m;S.act=null;S.pile=[]}if(S.ouvert>m)S.ouvert=m;if(S.voulu>m)S.voulu=0;if(S.act!=null&&autorisees(S.niv).indexOf(S.act)<0)S.act=null}
function reduire(a,qui){
 var x,m=S.min,n=S.nuit;
 switch(a.t){
  // --- les cartes Action ---
  case 'piocher':if(a.k!==S.k)return false;piocherAct();return;
  case 'fait':case 'passer':if(a.k!==S.k||S.act==null)return false;S.tour=autre(S.tour);piocherAct();return;
  case 'niveau':
   if(!(a.v>=1&&a.v<=3)||a.v>limites().max||a.v===S.niv&&!S.voulu)return false;
   if(a.v<=S.ouvert){S.niv=a.v;S.voulu=0;S.pile=[];piocherAct();return}
   S.voulu=a.v;S.ok={};if(NET.actif)S.ok[qui]=true;return;
  case 'accord':
   if(!S.voulu||a.v!==S.voulu)return false;
   if(!a.oui){S.voulu=0;S.ok={};S.refus=(S.refus||0)+1;return}
   if(S.ok[qui])return false;S.ok[qui]=true;
   if(S.ok.A&&S.ok.B){S.niv=S.ouvert=S.voulu;S.voulu=0;S.ok={};S.pile=[];piocherAct()}
   return;
  case 'loin':if(S.loin===!!a.on)return false;S.loin=!!a.on;S.act=null;S.pile=[];S.nuit=null;S.min=null;return;
  case 'borner':bornerNiveau();return;
  // --- le minuteur ---
  case 'min':if(!m||m.pour!==a.pour)return false;
   if(a.f==='go'){if(m.reste<=0&&!m.marche)m.reste=m.tot;if(m.marche)return false;m.ech=Date.now()+m.reste*1000;m.marche=true}
   else if(a.f==='pause'){if(!m.marche)return false;m.reste=resteMin();m.marche=false}
   else{m.reste=m.tot;m.marche=false}
   return;
  case 'minfin':if(!m||!m.marche)return false;m.marche=false;m.reste=0;S.sonne=(S.sonne||0)+1;return;
  case 'essai':poserMin('pos'+(+a.i),180);return;
  // --- ralentir, s'arrêter : les deux téléphones l'affichent aussitôt ---
  case 'pause':S.pause=a.v==='stop'?'stop':'ralentir';if(m&&m.marche){m.reste=resteMin();m.marche=false}return;
  case 'reprendre':if(!S.pause)return false;if(S.pause==='stop'){S.nuit=null;S.min=null;S.niv=S.ouvert=1;S.voulu=0;S.act=null;S.pile=[]}S.pause='';return;
  // --- la nuit guidée ---
  case 'nuit':if(!NIGHT_THEMES[a.n])return false;S.nuit={n:a.n,e:0,l:composer(a.n)};preparerEtape();return;
  case 'suite':if(!n||a.e!==n.e)return false;x=n.e+(a.d<0?-1:1);if(x<0)return false;
   if(x>=n.l.length){S.fin={i:n.n,n:Date.now()};S.nuit=null;S.min=null;return}
   n.e=x;preparerEtape();return;
  case 'changer':if(!n||a.e!==n.e)return false;x=n.l[n.e];
   if(x.t==='act'){var l=autorisees(paquet()[x.i][0]).filter(function(i){return !n.l.some(function(y){return y.t==='act'&&y.i===i})});if(!l.length)return false;x.i=l[Math.floor(Math.random()*l.length)]}
   else if(x.t==='pre'){var p=[];PRELIM.forEach(function(c,i){if(!limites().ex[c[0]]&&i!==x.i)p.push(i)});if(!p.length)return false;x.i=p[Math.floor(Math.random()*p.length)]}
   else if(x.t==='pos')x.i=(x.i+1+Math.floor(Math.random()*(KAMA.length-1)))%KAMA.length;
   else if(x.t==='fin')x.i=(x.i+1+Math.floor(Math.random()*(FIN.length-1)))%FIN.length;
   else return false;
   preparerEtape();return;
  case 'arreternuit':if(!n)return false;S.nuit=null;S.min=null;return;
  // --- la mini-enquête ---
  case 'vote':x=S.enq;if(x.vu||a.i!==x.i)return false;if(!NET.actif)qui=x.v.A==null?'A':'B';if(x.v[qui]!=null||!NET.actif&&x.passe)return false;
   x.v[qui]=a.v;if(!NET.actif&&qui==='A')x.passe=true;x.vu=x.v.A!=null&&x.v.B!=null;return;
  case 'passe':if(!S.enq.passe)return false;S.enq.passe=false;return;
  case 'question':if(a.i!==S.enq.i)return false;S.enq={i:(a.i+1)%SURVEY.length,v:{},vu:false,passe:false};return;
  // --- les envies communes ---
  case 'envdebut':S.env={cle:Math.random().toString(36).slice(2),f:+a.f||0,rep:{A:null,B:null},oui:null,pe:null};return;
  case 'env':x=S.env;if(!x||x.oui||!Array.isArray(a.r)||a.r.length!==KAMA.length||x.rep[qui])return false;x.rep[qui]=a.r;
   if(x.rep.A&&x.rep.B){x.oui=[];x.pe=[];KAMA.forEach(function(_,i){var u=+x.rep.A[i],w=+x.rep.B[i];if(u&&w)(u+w===4?x.oui:x.pe).push(i)})}
   return;
 }
 return false;
}

/* =================== 4. LES CARTES =================== */
var IMG={chambre:'chambre.webp',cafe:'cafe.webp',glacons:'glacons.webp',complices:'complices.webp',roses:'roses.webp',massage:'massage.jpg',trinquer:'trinquer.webp',petales:'petales.webp',etreinte:'etreinte.webp',coeur:'coeur.webp',danse:'danse.jpg'};
var ORDRE=['chambre','roses','petales','etreinte','coeur','complices','trinquer','danse','massage','glacons','cafe'];
var CATPHOTO={'Message':['cafe','petales'],'Regard':['trinquer','danse'],'Ordre en suspens':['roses','glacons'],'Provocation':['petales','roses'],'Aveugle':['complices','chambre'],'Contact':['etreinte','danse'],'Aveu':['trinquer','roses'],'Sens':['glacons','massage'],'Jeu':['danse','complices'],'Chrono':['glacons','coeur'],'Pouvoir':['roses','chambre']};
function src(n){return 'images/'+IMG[n]}
function gros(clic,titre,sous,cl,fleche){return '<button class="bigbtn '+(cl||'')+'" onclick="'+esc2(clic)+'"><span>'+titre+(sous?'<small>'+sous+'</small>':'')+'</span><span class="arr">'+(fleche||'→')+'</span></button>'}
function esc2(s){return s.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}
function ag(a){return 'agir('+JSON.stringify(a)+')'}
function carte(image,etiquette,titre,texte,pied,min){return '<div class="playcard reveal"><div class="photo"><img src="'+src(image)+'" alt="Ambiance romantique"><span class="cat">'+esc(etiquette)+'</span></div><div class="body"><h3>'+esc(titre)+'</h3><p class="txt">'+esc(texte)+'</p>'+(min?minuteur(min):'')+'<div class="foot">'+esc(pied)+'</div></div></div>'}
function minuteur(pour){return '<div class="timer" data-min="'+pour+'"><div class="clock">◷ Minuteur</div><b data-t>0:00</b><div class="bar"><i data-bar></i></div><div class="trow"><button class="go" data-go2 onclick="toucherMin(\''+pour+'\')">Lancer</button><button onclick="agir({t:\'min\',pour:\''+pour+'\',f:\'zero\'})">Réinitialiser</button></div></div>'}
function toucherMin(p){agir({t:'min',pour:p,f:S.min&&S.min.marche?'pause':'go'})}
function boutonsPause(){return '<div class="pause"><button onclick="agir({t:\'pause\',v:\'ralentir\'})">On ralentit</button><button onclick="agir({t:\'pause\',v:\'stop\'})">On s’arrête</button></div>'}

/* --- Préliminaires : la carte est secrète, elle reste sur le téléphone de celui qui la pioche --- */
var pre={pile:[],i:null,tour:'A'};
function jeMene(){return NET.actif?NET.j:pre.tour}
function piocherPre(){
 var ex=limites().ex,ok=[];PRELIM.forEach(function(c,i){if(!ex[c[0]])ok.push(i)});
 pre.pile=pre.pile.filter(function(i){return ok.indexOf(i)>=0});if(!pre.pile.length)pre.pile=melanger(ok);
 if(!pre.pile.length){pre.i=null;toast('Toutes les catégories sont exclues : réincluez-en une dans Réglages.');return rendre()}
 pre.i=pre.pile.pop();rendre();
}
function passerPre(){pre.tour=autre(pre.tour);piocherPre();toast('Passée, sans justification.')}
function textePre(){var c=PRELIM[pre.i];return accorder(c[2],autre(jeMene()))}
function renderPre(){
 var m=jeMene(),c=pre.i==null?null:PRELIM[pre.i];
 poser('zPre','<p class="turn">'+(NET.actif?'Tes cartes sont secrètes, '+esc(nomDe(autre(NET.j)))+' ne les voit pas.':'À '+esc(nomDe(m))+' de piocher')+'</p>'
 +(c?carte(CATPHOTO[c[0]][pre.i%2],c[0],c[1],textePre(),'Carte '+(pre.i+1)+' / '+PRELIM.length):carte('chambre','Préliminaires','52 nuits','Touchez Piocher pour tirer votre carte.',PRELIM.length+' cartes · douceur & désir'))
 +(c&&relie()?gros('ecrireMot()','✉&nbsp; Lui écrire','Ton message s’affiche en grand sur son téléphone','red'):'')
 +(c&&!relie()?gros('envoyerPre()','✉&nbsp; Envoyer un message','Par WhatsApp, SMS…','red'):'')
 +gros('piocherPre()','▦&nbsp; Piocher',c?'Tirer une autre carte':'Tirer ma première carte',c?'':'red')+(c?gros('passerPre()','Passer','Sans justification, au suivant'):''));
 etoile('favPre',c&&{k:'p'+pre.i});
}
/* Une carte « Message » contient une phrase entre guillemets : c'est elle qu'on envoie, pas la consigne */
function envoyerPre(){
 var t=textePre(),q=t.match(/« ([^»]+?) ?»/),x=PRELIM[pre.i][0]==='Message'&&q?q[1]:'';
 if(!x)return ecrireMot(true);
 partagerTexte(x);
}
function partagerTexte(x){if(navigator.share)navigator.share({text:x}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(x).then(function(){toast('Copié : collez-le dans votre messagerie')}).catch(function(){toast(x,6000)})}

/* --- Action : trois températures, et l'accord des deux pour monter --- */
function renderAct(){
 var L=limites(),j=NET.j;
 poser('zNiv','<div class="lvl">'+[1,2,3].map(function(l){return '<button class="'+(l===S.niv?'on':'')+'" onclick="monter('+l+')"><span class="fl">'+feu(l)+'</span>Niveau '+l+'<br>'+NIV[l]+(l>L.max?'<br>(exclu)':l>S.ouvert?' 🔒':'')+'</button>'}).join('')+'</div>'
 +(S.voulu?'<div class="agree"><p>Passer au <b>niveau '+S.voulu+' · '+NIV[S.voulu]+'</b> demande l’accord des deux.'+(NET.actif?'':' Chacun valide de son côté :')+'</p>'
  +(NET.actif?(S.ok[j]?'<p class="turn">On attend '+esc(nomDe(autre(j)))+'…</p>':gros(ag({t:'accord',oui:1,v:S.voulu}),'Je suis d’accord','','red','♡'))
   :['A','B'].map(function(p){return S.ok[p]?'<button class="bigbtn yes" disabled><span>'+esc(nomDe(p))+' : d’accord</span><span class="arr">♥</span></button>':gros(ag({t:'accord',oui:1,v:S.voulu,pour:p}),esc(nomDe(p))+' : je suis d’accord','','','♡')}).join(''))
  +gros(ag({t:'accord',oui:0,v:S.voulu}),'Pas ce soir','On reste au niveau actuel, sans justification','','×')+'</div>':''));
 var c=S.act==null?null:paquet()[S.act];
 poser('zAct','<p class="turn">À '+esc(nomDe(S.tour))+' de mener'+(c?' cette carte':'')+'</p>'
 +(c?carte(CATPHOTO[c[1]][S.act%2],c[1],c[2],accorder(c[3],autre(S.tour)),'Niveau '+c[0]+' · '+NIV[c[0]]+' '+feu(c[0]),c[4]?'act':''):carte('chambre',S.loin?'Action · à distance':'Action · Niveau '+S.niv,'52 nuits',autorisees(S.niv).length?'Touchez Piocher pour tirer votre carte.':'Toutes les catégories de ce niveau sont exclues. Réincluez-en une dans Réglages.',paquet().length+' cartes · 3 températures'))
 +(c?gros(ag({t:'fait',k:S.k}),'✓&nbsp; Fait','C’est fait — au suivant de mener','red')+gros(ag({t:'passer',k:S.k}),'Passer','Refuser, sans justification')+gros(ag({t:'piocher',k:S.k}),'⇄&nbsp; Autre carte','Piocher à nouveau')+boutonsPause():gros(ag({t:'piocher',k:S.k}),'▦&nbsp; Piocher','','red')));
 etoile('favAct',c&&{k:(S.loin?'l':'a')+S.act});
}
function monter(l){if(l>limites().max)return toast('Votre limite réglée est le niveau '+limites().max+'. Elle se change dans Réglages, ensemble.',3600);agir({t:'niveau',v:l})}

/* =================== 5. LES NUITS =================== */
/* Même composition que le programme d'origine, mais en respectant vos limites */
function choisir(l,depart,interdit){for(var i=0;i<l.length;i++){var x=l[(depart+i)%l.length];if(!interdit(x))return x}return null}
function tempNuit(n){return Math.min(n<13?1:n<35?2:3,limites().max)}
function composer(n){
 var ex=limites().ex,p=paquet(),l=[{t:'rit'}],i;
 i=choisir(PRELIM.map(function(_,k){return k}),(n*7)%30,function(k){return ex[PRELIM[k][0]]});if(i!=null)l.push({t:'pre',i:i});
 [[1,5],[2,11],[3,3]].forEach(function(q){if(q[0]>tempNuit(n))return;var a=[];p.forEach(function(c,k){if(c[0]===q[0])a.push(k)});i=choisir(a,(n*q[1])%a.length,function(k){return ex[p[k][1]]});if(i!=null)l.push({t:'act',i:i})});
 if(!S.loin){l.push({t:'pos',i:(n*13)%49});l.push({t:'fin',i:n%8})}
 return l;
}
function preparerEtape(){var x=S.nuit.l[S.nuit.e];poserMin('nuit',x.t==='act'?paquet()[x.i][4]:x.t==='pos'?180:0)}
var RITUEL='Bougies, téléphones en silencieux, un verre partagé. Chacun dit une envie pour ce soir, en une phrase, et ce dont il ou elle n’a pas envie.';
function etapeInfo(x){
 if(x.t==='rit')return ['Rituel d’ouverture',S.loin?'Une bougie de chaque côté de l’écran':'Bougies, un verre partagé'];
 if(x.t==='pre')return ['Préliminaire',PRELIM[x.i][1]];if(x.t==='pos')return ['Kamasutra',KAMA[x.i][0]];if(x.t==='fin')return ['La Fin Parfaite',FIN[x.i][0]];
 var c=paquet()[x.i];return ['Action · '+NIV[c[0]]+' '+feu(c[0]),c[2]];
}
var nuitOuverte=null;
function prochaine(){for(var i=0;i<52;i++)if(!moi.nuits[i])return i;return 0}
function renderProg(){
 var n=Object.keys(moi.nuits).length,p=prochaine(),txt=n?n+' nuit'+(n>1?'s':'')+' vécue'+(n>1?'s':'')+' sur 52. '+(n<52?'Prochaine : la nuit '+(p+1)+'.':'Programme complet — recommencez, en mieux.'):'Aucune nuit terminée pour l’instant. La première vous attend.';
 $('progBar').style.width=$('progBar2').style.width=n/52*100+'%';$('progSummary').textContent=$('progSummary2').textContent=txt;
 poser('semaine','<div class="kick">Votre prochaine nuit</div><h3>Nuit '+(p+1)+' — '+esc(NIGHT_THEMES[p])+'</h3>'+gros('go(\'prog\');openNight('+p+')','Découvrir cette nuit','Température '+NIV[tempNuit(p)].toLowerCase()+' '+feu(tempNuit(p)),'red'));
 poser('nights',NIGHT_THEMES.map(function(t,i){var d=moi.nuits[i];return '<button class="night'+(d?' done':'')+'" onclick="openNight('+i+')"><b>'+(i+1)+(d?' ✓':'')+'</b><small>'+esc(t)+(d&&d.c?'<br><span class="hearts">'+'♥'.repeat(d.c)+'</span>':'')+'</small></button>'}).join(''));
 if(nuitOuverte!=null)dessinerNuit();
}
function openNight(i){nuitOuverte=i;dessinerNuit();$('nightPanel').scrollIntoView({behavior:'smooth',block:'start'})}
function dessinerNuit(){
 var i=nuitOuverte,d=moi.nuits[i],l=composer(i);
 poser('nightPanel','<div class="panel"><div class="kick">Semaine '+(i+1)+' · température '+NIV[tempNuit(i)].toLowerCase()+' '+feu(tempNuit(i))+'</div><h3>Nuit '+(i+1)+' — '+esc(NIGHT_THEMES[i])+'</h3>'
 +(d?'<p class="sub">Vécue le '+dateFr(d.d)+(d.c?' · <span class="hearts">'+'♥'.repeat(d.c)+'</span>':'')+(d.note?'<br>« '+esc(d.note)+' »':'')+'</p>':'')
 +'<ol class="seq">'+l.map(function(x){var e=etapeInfo(x);return '<li><b>'+esc(e[0])+'</b> — '+esc(e[1])+'</li>'}).join('')+'</ol>'
 +gros(ag({t:'nuit',n:i}),d?'Revivre cette nuit':'Commencer cette nuit','Le jeu vous guide, étape par étape','red')
 +(d?gros('oublierNuit('+i+')','Retirer des nuits vécues','','','×'):'')+gros('fermerNuit()','Fermer','','','×')+'<p class="note">Chaque étape reste facultative : passer une carte ne casse pas la nuit.</p></div>');
}
function fermerNuit(){nuitOuverte=null;poser('nightPanel','')}
function oublierNuit(i){delete moi.nuits[i];garder();renderProg()}
/* --- la nuit guidée : une étape à la fois, la même sur les deux téléphones --- */
function renderNuit(){
 if(bilan!=null)return;
 var n=S.nuit;if(!n){poser('zNuit','');return}
 var x=n.l[n.e],tour=n.e%2?'A':'B',pied='Étape '+(n.e+1)+' sur '+n.l.length,h='',c;
 if(x.t==='rit')h=carte('chambre','Ouverture','Le rituel',RITUEL,pied);
 if(x.t==='pre'){c=PRELIM[x.i];h=carte(CATPHOTO[c[0]][x.i%2],c[0],c[1],accorder(c[2],autre(tour)),pied)}
 if(x.t==='act'){c=paquet()[x.i];h=carte(CATPHOTO[c[1]][x.i%2],c[1]+' · '+NIV[c[0]],c[2],accorder(c[3],autre(tour)),pied,c[4]?'nuit':'')}
 if(x.t==='pos'){c=KAMA[x.i];h=carte(ORDRE[x.i%11],'Kamasutra',c[0],c[3],pied,'nuit')+'<ol class="steps" style="margin-top:16px">'+c[4].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>'}
 if(x.t==='fin'){c=FIN[x.i];h=carte('massage','La Fin Parfaite',c[0],accorder(c[1],autre(tour)),pied)}
 poser('zNuit','<div class="topbar"><button class="back" onclick="'+(n.e?esc2(ag({t:'suite',e:n.e,d:-1})):'agir({t:\'arreternuit\'})')+'" aria-label="Étape précédente">‹</button><div class="t">Nuit '+(n.n+1)+'</div><button class="favb" onclick="regles()" aria-label="Règles">?</button></div>'
 +'<div class="etapes">'+n.l.map(function(_,i){return '<i class="'+(i<n.e?'f':i===n.e?'c':'')+'"></i>'}).join('')+'</div>'
 +'<p class="turn">'+(x.t==='pre'||x.t==='act'||x.t==='fin'?'À '+esc(nomDe(tour))+' de mener':esc(NIGHT_THEMES[n.n]))+'</p>'+h
 +gros(ag({t:'suite',e:n.e,d:1}),n.e+1<n.l.length?'✓&nbsp; Étape suivante':'✓&nbsp; Terminer la nuit','','red')
 +(x.t!=='rit'?gros(ag({t:'changer',e:n.e}),'⇄&nbsp; Une autre à la place','')+gros(ag({t:'suite',e:n.e,d:1}),'Passer','Sans justification'):'')+boutonsPause());
}
/* --- la fin d'une nuit : chacun garde son souvenir sur son téléphone --- */
var bilan=null,finVue=0,coeurs=0;
function montrerBilan(i){
 bilan=i;coeurs=0;tinte([523,659,784]);go('nuit');
 poser('zNuit','<div class="playcard reveal" style="margin-top:20px"><div class="photo"><img src="'+src('coeur')+'" alt="Cœur en pétales"><span class="cat">Nuit '+(i+1)+' terminée</span></div><div class="body"><h3>Merci à vous deux</h3><p class="txt">Restez encore un moment l’un contre l’autre. Comment avez-vous vécu cette nuit ?</p><div class="coeurs">'+[1,2,3,4,5].map(function(k){return '<button data-c="'+k+'" onclick="noter('+k+')" aria-label="'+k+' cœurs">♥</button>'}).join('')+'</div><textarea id="noteNuit" maxlength="240" placeholder="Un mot pour vous en souvenir (si vous voulez)"></textarea></div></div>'
 +gros('garderNuit()','✓&nbsp; Garder ce souvenir','','red')+gros('fermerBilan()','Ne rien noter','','','×'));
}
function noter(k){coeurs=k;document.querySelectorAll('.coeurs button').forEach(function(b){b.classList.toggle('on',+b.dataset.c<=k)})}
function garderNuit(){moi.nuits[bilan]={d:Date.now(),c:coeurs,note:$('noteNuit').value.trim()};souvenir('Nuit '+(bilan+1)+' : '+NIGHT_THEMES[bilan]);toast('Plus que '+(52-Object.keys(moi.nuits).length)+' nuits à découvrir ♥',3500);fermerBilan()}
function fermerBilan(){bilan=null;nuitOuverte=null;poser('nightPanel','');poser('zNuit','');go('prog');rendre(true)}

/* =================== 6. LES POSITIONS ET LES ENVIES =================== */
var filtre='0',posIdx=0;
function rond(n){return '●'.repeat(n)+'○'.repeat(3-n)}
function coeur(n){return '♥'.repeat(n)+'♡'.repeat(3-n)}
var DIFF=['','Facile','Intermédiaire','Acrobatique'],INT=['','Douce','Sensuelle','Très forte'];
function plat(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'")}
function renderKama(){
 var F=[['0','Toutes'],['1','Douces'],['2','Sensuelles'],['3','Acrobatiques'],['n','À découvrir'],['v','Déjà essayées']];if(moi.communes&&moi.communes.length)F.push(['c','♥ Nos envies']);
 poser('kamaFilter',F.map(function(f){return '<button class="'+(filtre===f[0]?'on':'')+'" onclick="filtre=\''+f[0]+'\';renderKama()">'+f[1]+'</button>'}).join(''));
 var q=plat($('kamaCherche').value.trim()),l=KAMA.map(function(k,i){return i}).filter(function(i){var k=KAMA[i];return (filtre==='0'||filtre==='n'&&!moi.pos[i]||filtre==='v'&&moi.pos[i]||filtre==='c'&&moi.communes&&moi.communes.indexOf(i)>=0||+filtre===k[1])&&(!q||plat(k[0]+' '+k[3]).indexOf(q)>=0)});
 $('kamaCount').textContent=l.length?l.length+' position'+(l.length>1?'s':''):'Aucune position ici pour le moment.';
 poser('posGrid',l.map(function(i){var k=KAMA[i];return '<button class="pos" onclick="openPos('+i+')"><img src="'+src(ORDRE[i%11])+'" alt="" loading="lazy">'+(moi.pos[i]?'<span class="ok">✓ '+(moi.pos[i].c?'♥'.repeat(moi.pos[i].c):'essayée')+'</span>':'')+'<div><span class="num">Position '+(i+1)+' / 49</span><b>'+esc(k[0])+'</b><small>Difficulté <span class="dots">'+rond(k[1])+'</span><br>Intimité <span class="hearts">'+coeur(k[2])+'</span></small></div></button>'}).join(''));
}
function openPos(i){posIdx=(i+49)%49;renderPos();go('kamaDetail')}
function renderPos(){
 var i=posIdx,k=KAMA[i],v=moi.pos[i],essai=S.min&&S.min.pour==='pos'+i;
 poser('posContent','<div class="photo"><img src="'+src(ORDRE[i%11])+'" alt="Ambiance aux chandelles"><div class="cap"><div class="kick">Position n°'+(i+1)+'</div><h3>'+esc(k[0])+'</h3><div class="heartline">— ♥ —</div></div></div>'
 +'<p class="kdesc">'+esc(k[3])+'</p><div class="rate"><span>Difficulté</span><span class="r"><span class="dots">'+rond(k[1])+'</span><small>'+DIFF[k[1]]+'</small></span></div><div class="rate"><span>Intimité</span><span class="r"><span class="hearts">'+coeur(k[2])+'</span><small>'+INT[k[2]]+'</small></span></div>'
 +'<div class="kh">Pas à pas</div><ol class="steps">'+k[4].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol><div class="kh">Variante</div><ul class="plus"><li>'+esc(k[5])+'</li></ul><div class="kh">Les plus</div><ul class="plus">'+k[6].map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>'
 +'<p class="note"><b style="color:#fff">Confort &amp; consentement :</b> coussins à portée de main, lubrifiant si besoin, on ajuste à voix haute. Une douleur, un vertige, une crampe : on s’arrête tout de suite.</p>'
 +(essai?'<div class="playcard"><div class="body" style="padding-top:22px"><h3>À vous deux…</h3><p class="txt">Installez-vous lentement, étape par étape. Le minuteur est un guide, pas une obligation.</p>'+minuteur('pos'+i)+'</div></div>'+boutonsPause():gros(ag({t:'essai',i:i}),'Essayer cette position','Minuteur doux de 3 minutes, à votre rythme','red'))
 +(relie()?gros('proposer('+i+')','💌&nbsp; Lui proposer','Une invitation arrive sur son téléphone'):'')
 +'<div class="panel" style="text-align:center"><div class="kick">'+(v?'Essayée le '+dateFr(v.d):'Vous l’avez essayée ?')+'</div><div class="coeurs">'+[1,2,3].map(function(c){return '<button class="'+(v&&v.c>=c?'on':'')+'" onclick="noterPos('+i+','+c+')" aria-label="'+c+' cœurs">♥</button>'}).join('')+'</div>'+(v?'<button class="bigbtn" onclick="oublierPos('+i+')"><span>Retirer des essayées</span><span class="arr">×</span></button>':'<p class="note" style="margin-top:0">Touchez un cœur pour la garder en souvenir.</p>')+'</div>'
 +gros('openPos(Math.floor(Math.random()*49))','⇄&nbsp; Une autre au hasard')+'<div class="prevnext"><button onclick="openPos('+(i-1)+')">‹ Précédente</button><button onclick="openPos('+(i+1)+')">Suivante ›</button></div><p class="counter">'+(i+1)+' / 49</p>');
 etoile('posFavTop',{k:'k'+i});
}
function noterPos(i,c){if(!moi.pos[i])souvenir('Position essayée : '+KAMA[i][0]);moi.pos[i]={d:moi.pos[i]?moi.pos[i].d:Date.now(),c:c};garder();renderPos();renderKama();renderFavs()}
function oublierPos(i){delete moi.pos[i];garder();renderPos();renderKama()}
function proposer(i){envoyer({t:'idee',i:i});toast('Invitation envoyée ♥')}

/* --- Nos envies : chacun répond en secret, on n'affiche que ce qui est partagé --- */
var mesRep={},ordreEnv=[],envCle='',envPret=false,envPour='A';
function renderEnv(){
 var x=S.env,duo=NET.actif;
 if(!x){poser('zEnv','<h2 style="text-align:center">Nos envies <em>communes</em></h2><p class="sub">Chacun répond en secret, sans l’autre, à chaque position : oui, peut-être ou non. À la fin, on ne montre que celles que vous partagez. Un « non » n’apparaît jamais, et vous pouvez vous arrêter quand vous voulez.</p>'
  +gros(ag({t:'envdebut',f:1}),'Les douces',KAMA.filter(function(k){return k[1]===1}).length+' positions')+gros(ag({t:'envdebut',f:2}),'Les sensuelles',KAMA.filter(function(k){return k[1]===2}).length+' positions')+gros(ag({t:'envdebut',f:3}),'Les acrobatiques',KAMA.filter(function(k){return k[1]===3}).length+' positions')+gros(ag({t:'envdebut',f:0}),'Toutes','49 positions','red'));return}
 if(x.oui){
  if(moi.vueEnv!==x.cle){moi.vueEnv=x.cle;moi.communes=x.oui.concat(x.pe);garder();souvenir('Envies communes : '+x.oui.length+' oui partagé'+(x.oui.length>1?'s':''));renderKama()}
  var li=function(i){return gros('openPos('+i+')',esc(KAMA[i][0]),DIFF[KAMA[i][1]])};
  poser('zEnv','<h2 style="text-align:center">'+(x.oui.length?x.oui.length+' envie'+(x.oui.length>1?'s':'')+' <em>en commun</em>':'Pas de double oui <em>ce soir</em>')+'</h2>'+x.oui.map(li).join('')+(x.pe.length?'<div class="kh">À en parler, sans pression</div>'+x.pe.map(li).join(''):'')+'<p class="note">Les autres réponses restent secrètes. Vous retrouverez celles-ci dans le filtre « ♥ Nos envies ».</p>'+gros(ag({t:'envdebut',f:x.f}),'Recommencer'));return}
 var j=duo?NET.j:(x.rep.A?'B':'A');
 if(envCle!==x.cle+j){envCle=x.cle+j;envPour=j;mesRep={};envPret=false;ordreEnv=KAMA.map(function(_,i){return i}).filter(function(i){return !x.f||KAMA[i][1]===x.f})}
 if(duo&&x.rep[j]){poser('zEnv','<h2 style="text-align:center">C’est noté <em>♥</em></h2><p class="turn">On attend '+esc(nomDe(autre(j)))+'…</p>');return}
 if(!envPret){poser('zEnv','<h2 style="text-align:center">'+(duo?'Prêt'+(genreDe(j)==='f'?'e':'')+', ':x.rep.A?'Passe le téléphone à ':'On commence avec ')+'<em>'+esc(nomDe(j))+'</em>'+(duo?' ?':'')+'</h2><p class="sub" style="text-align:center">Réponds comme tu le sens vraiment. Un « non » ne sera jamais montré.</p>'+gros('envPret=true;renderEnv()','C’est moi, '+esc(nomDe(j)),'','red'));return}
 var n=Object.keys(mesRep).length;if(n>=ordreEnv.length)return finirEnv();
 var i=ordreEnv[n],k=KAMA[i];
 poser('zEnv','<div class="progress"><i style="width:'+n/ordreEnv.length*100+'%"></i></div>'+carte(ORDRE[i%11],DIFF[k[1]],k[0],k[3],(n+1)+' / '+ordreEnv.length)+'<div class="trois"><button class="o" onclick="repEnv(2)">Oui</button><button class="p" onclick="repEnv(1)">Peut-être</button><button onclick="repEnv(0)">Non</button></div>'+(n?gros('retourEnv()','Revenir à la précédente','','','‹'):'')+(n>2?gros('finirEnv()','J’ai fini','Les positions sans réponse ne seront pas montrées'):''));
}
function repEnv(v){mesRep[ordreEnv[Object.keys(mesRep).length]]=v;renderEnv()}
function retourEnv(){delete mesRep[ordreEnv[Object.keys(mesRep).length-1]];renderEnv()}
function finirEnv(){var r=KAMA.map(function(_,i){return mesRep[i]||0});envPret=false;agir({t:'env',r:r,pour:envPour});window.scrollTo(0,0)}

/* =================== 7. BONUS ET RÉGLAGES =================== */
var bonus=null;
function montrerBonus(t){var l=t==='f'?FIN:ETINCELLE,i;do{i=Math.floor(Math.random()*l.length)}while(bonus&&bonus.t===t&&bonus.i===i);bonus={t:t,i:i};renderBonus();$('bonusPanel').scrollIntoView({behavior:'smooth',block:'center'})}
function renderBonus(){
 if(!bonus)return;var c=(bonus.t==='f'?FIN:ETINCELLE)[bonus.i],k=bonus.t+bonus.i;$('bonusPanel').classList.remove('hidden');
 poser('bonusPanel','<div class="kick">'+(bonus.t==='f'?'La Fin Parfaite':'L’Étincelle')+'</div><h3>'+esc(c[0])+'</h3><p style="font-size:1.2rem;line-height:1.65;color:#ffeedd">'+esc(accorder(c[1],NET.actif?autre(NET.j):'B'))+'</p>'+gros('montrerBonus(\''+bonus.t+'\')','⇄ Une autre','','red')+gros('basculerFav(\''+k+'\')',estFav(k)?'♥ Dans vos favoris':'♡ Garder en favori'));
}
/* Mini-enquête : deux réponses secrètes, révélées ensemble */
function renderEnq(){
 var x=S.enq,q=SURVEY[x.i],duo=NET.actif,j=duo?NET.j:(x.v.A==null?'A':'B'),h='<p class="sub">Chacun répond en secret, puis on découvre les deux réponses en même temps.</p><p class="q">'+esc(q[0])+'</p>';
 if(x.vu){var t=function(p){var r=q[1][x.v[p]];return x.i===3?(x.v[p]===0?nomDe(p):x.v[p]===1?nomDe(autre(p)):r):r},a=t('A'),b=t('B');h+='<div class="fav"><b>'+esc(nomDe('A'))+'</b><br>'+esc(a)+'</div><div class="fav"><b>'+esc(nomDe('B'))+'</b><br>'+esc(b)+'</div><p class="turn">'+(a===b?'♥ D’accord ! C’est le programme de ce soir.':'Deux envies… et si vous faisiez les deux ?')+'</p>'+gros(ag({t:'question',i:x.i}),'Question suivante','','red')}
 else if(x.passe)h+='<p class="turn">Passe le téléphone à '+esc(nomDe('B'))+'</p>'+gros(ag({t:'passe'}),'C’est moi, '+esc(nomDe('B')),'','red');
 else if(duo&&x.v[j]!=null)h+='<p class="turn">On attend '+esc(nomDe(autre(j)))+'…</p>';
 else h+='<p class="turn">'+esc(nomDe(j))+', à toi</p>'+q[1].map(function(o,i){return gros(ag({t:'vote',i:x.i,v:i}),esc(o))}).join('');
 poser('zEnq',h);
}
/* Les favoris : on garde seulement le repère de la carte (p = préliminaire, a = action, l = à distance, k = position, f/e = bonus) */
function estFav(k){return moi.favs.indexOf(k)>=0}
function basculerFav(k){if(estFav(k))moi.favs.splice(moi.favs.indexOf(k),1);else moi.favs.unshift(k);garder();toast(estFav(k)?'Ajoutée aux favoris ♥':'Retirée des favoris');rendre(true)}
function etoile(id,x){var b=$(id);b.textContent=x&&estFav(x.k)?'♥':'♡';b.onclick=function(){x?basculerFav(x.k):toast('Piochez d’abord une carte.')}}
function lireFav(k){var i=+k.slice(1),c;switch(k[0]){case 'p':c=PRELIM[i];return c&&['Préliminaire',c[1],c[2]];case 'a':c=ACTION[i];return c&&['Action · '+NIV[c[0]],c[2],c[3]];case 'l':c=LOIN[i];return c&&['À distance · '+NIV[c[0]],c[2],c[3]];case 'k':c=KAMA[i];return c&&['Kamasutra',c[0],c[3]];case 'f':c=FIN[i];return c&&['La Fin Parfaite',c[0],c[1]];case 'e':c=ETINCELLE[i];return c&&['L’Étincelle',c[0],c[1]]}}
function renderFavs(){
 var l=moi.favs.filter(lireFav);$('favSummary').textContent=l.length?l.length+' carte'+(l.length>1?'s':'')+' en favori, à retrouver dans Réglages & favoris.':'Aucune carte en favori.';
 poser('favList',l.length?l.map(function(k){var f=lireFav(k);return '<div class="fav"><b>'+esc(f[1])+'</b> <span class="pill">'+esc(f[0])+'</span><br>'+esc(accorder(f[2],NET.actif?autre(NET.j):'B'))+(k[0]==='k'?gros('openPos('+k.slice(1)+')','Voir la fiche'):'')+gros('basculerFav(\''+k+'\')','Retirer des favoris','','','×')+'</div>'}).join(''):'<p class="sub">Touchez ♡ sur une carte ou une position pour la garder ici.</p>');
 poser('history',moi.hist.length?moi.hist.slice(0,30).map(function(h){return '<div class="fav">'+esc(h.x)+'<br><small style="color:var(--muted)">'+dateFr(h.d)+'</small></div>'}).join(''):'<p class="sub">Vos nuits et vos découvertes apparaîtront ici.</p>');
}
function renderReg(){
 var L=moi.lim,E=limites(),moiSeul=NET.actif,gen=function(i){return '<div class="filters">'+[['f','Elle'],['m','Lui']].map(function(g){return '<button class="'+((deux()?S.genres:moi.genres)[i]===g[0]?'on':'')+'" onclick="changerGenre('+i+',\''+g[0]+'\')">'+g[1]+'</button>'}).join('')+'</div>'};
 if(sansReg)return; // on vient d'écrire un prénom : redessiner les champs ferait perdre la saisie de l'autre
 poser('zReg',(moiSeul?'<p class="note">Vous êtes à deux téléphones : quittez la partie pour changer les prénoms.</p>':'<label for="nomA">Premier prénom</label><input id="nomA" value="'+esc(moi.noms[0])+'" maxlength="20" onchange="changerNom(0,this.value)">'+gen(0)+'<label for="nomB">Deuxième prénom</label><input id="nomB" value="'+esc(moi.noms[1])+'" maxlength="20" onchange="changerNom(1,this.value)">'+gen(1)+'<label>Où êtes-vous ?</label><div class="filters"><button class="'+(S.loin?'':'on')+'" onclick="agir({t:\'loin\',on:false})">Ensemble</button><button class="'+(S.loin?'on':'')+'" onclick="agir({t:\'loin\',on:true})">À distance</button></div>')
 +'<label>Température maximale autorisée</label><div class="lvl">'+[1,2,3].map(function(l){return '<button class="'+(L.max===l?'on':'')+'" onclick="changerMax('+l+')"><span class="fl">'+feu(l)+'</span>'+l+' · '+NIV[l]+'</button>'}).join('')+'</div>'
 +(deux()&&E.max<L.max?'<p class="note">Ce soir, à deux, la limite est le niveau '+E.max+'.</p>':'')
 +'<label>Catégories exclues (toucher pour exclure ou réinclure)</label><div class="toggle">'+CATS.map(function(c){return '<button class="'+(L.ex[c]?'off':'')+'" onclick="changerCat('+CATS.indexOf(c)+')">'+esc(c)+'</button>'}).join('')+'</div>');
}
function changerNom(i,v){moi.noms[i]=v.trim()||['Toi','Elle'][i];garder();sansReg=true;rendre(true);sansReg=false;toast('Bonsoir '+moi.noms[0]+' et '+moi.noms[1]+' ♥')}
function changerGenre(i,g){moi.genres[i]=g;garder();rendre(true)}
function limChange(){garder();if(NET.actif){if(NET.hote){S.lim.A=moi.lim;agir({t:'borner'})}else battre()}else agir({t:'borner'});rendre(true)}
function changerMax(l){moi.lim.max=l;limChange();toast('Température maximale : '+NIV[l].toLowerCase())}
function changerCat(n){var c=CATS[n];if(moi.lim.ex[c])delete moi.lim.ex[c];else moi.lim.ex[c]=true;limChange();toast('« '+c+' » '+(moi.lim.ex[c]?'ne sera plus piochée':'est de retour'))}
var sansReg=false,effacerSur=0;
function effacerTout(){if(Date.now()-effacerSur>4000){effacerSur=Date.now();return toast('Prénoms, favoris et souvenirs seront effacés. Touchez encore pour confirmer.',4000)}quitter();try{localStorage.removeItem('nuits_moi');localStorage.removeItem('nuits_partie')}catch(e){}location.reload()}

/* =================== 8. LES FENÊTRES =================== */
function fenetre(h){$('fen').innerHTML=h;$('fen').scrollTop=0;$('voile').classList.add('on')}
function fermerFen(){$('voile').classList.remove('on')}
$('voile').onclick=function(e){if(e.target===this&&!S.pause)fermerFen()};
function codeLisible(){return NET.code.slice(0,4)+' '+NET.code.slice(4)}
function lienPartie(){return location.origin+location.pathname+'#partie='+NET.code}
function choixGenre(){return '<div class="filters" id="gFen">'+[['f','Elle'],['m','Lui']].map(function(g){return '<button class="'+(genreFen===g[0]?'on':'')+'" onclick="genreFen=\''+g[0]+'\';document.querySelectorAll(\'#gFen button\').forEach(function(b){b.classList.toggle(\'on\',b===event.currentTarget)})">'+g[1]+'</button>'}).join('')+'</div>'}
var genreFen='m';
function ouvrirDuo(){
 if(!NET.actif){genreFen=moi.genres[0];return fenetre('<h3>À deux téléphones</h3><p>Chacun garde son téléphone : cartes secrètes, réponses secrètes, accords donnés chacun de son côté, et la même nuit sur les deux écrans.</p><div class="filters"><button class="'+(S.loin?'':'on')+'" onclick="S.loin=false;ouvrirDuo()">Ensemble</button><button class="'+(S.loin?'on':'')+'" onclick="S.loin=true;ouvrirDuo()">À distance</button></div><label for="monNom">Votre prénom</label><input id="monNom" maxlength="20" value="'+esc(moi.noms[0]==='Toi'?'':moi.noms[0])+'">'+choixGenre()+gros('creerPartie()','Créer la partie','','red')+'<label for="leCode">Vous avez reçu un code ?</label><input id="leCode" maxlength="9" placeholder="CODE" autocapitalize="characters" autocomplete="off">'+gros('rejoindre($(\'leCode\').value)','Rejoindre')+gros('fermerFen()','Fermer','','','×'))}
 if(relie())return fenetre('<h3>♥ '+esc(S.noms[0])+' &amp; '+esc(S.noms[1])+'</h3><p style="text-align:center">Vos deux téléphones sont reliés.</p><div class="filters"><button class="'+(S.loin?'':'on')+'" onclick="agir({t:\'loin\',on:false});fermerFen()">Ensemble</button><button class="'+(S.loin?'on':'')+'" onclick="agir({t:\'loin\',on:true});fermerFen()">À distance</button></div>'+gros('fermerFen()','Continuer','','red')+gros('quitter()','Quitter la partie à deux','','','×'));
 if(!NET.hote)return fenetre('<h3>On vous relie…</h3><p style="text-align:center">Gardez cette page ouverte des deux côtés.<br>Code : <b>'+codeLisible()+'</b></p>'+gros('quitter()','Annuler','','','×'));
 var qr='';try{var q=qrcode(0,'M');q.addData(lienPartie());q.make();qr=q.createSvgTag({cellSize:6,margin:1,scalable:true})}catch(e){}
 fenetre('<h3>'+(S.noms[1]?'Reconnectez-vous':'Invitez votre moitié')+'</h3><p style="text-align:center">Scannez ce code avec l’autre téléphone, ou envoyez le lien. Le mot de passe de l’espace 🔞 lui sera demandé.</p><div class="qr">'+qr+'</div><div class="code">'+codeLisible()+'</div><p style="text-align:center;color:var(--muted)">En attente…</p>'+gros('partagerTexte(\'Une nuit rien que pour nous deux ♥\\n\'+lienPartie())','Envoyer le lien','','red')+gros('fermerFen()','Regarder en attendant')+gros('quitter()','Annuler la partie','','','×'));
}
function creerPartie(){var n=$('monNom').value.trim();if(!n){$('monNom').focus();return toast('Écrivez d’abord votre prénom')}moi.noms[0]=n;moi.genres[0]=genreFen;garder();var l='ABCDEFGHJKLMNPQRSTUVWXYZ',c=Array.from(crypto.getRandomValues(new Uint32Array(8)),function(x){return l[x%24]}).join('');entrerPartie(c,true).then(function(){rendre(true);ouvrirDuo()})}
function rejoindre(code){
 code=String(code).toUpperCase().replace(/[^A-Z]/g,'');if(code.length!==8)return toast('Le code fait 8 lettres');genreFen=moi.genres[1];
 fenetre('<h3>Votre moitié vous attend ♥</h3><label for="monNom">Votre prénom</label><input id="monNom" maxlength="20">'+choixGenre()+gros('entrerAvec(\''+code+'\')','Rejoindre','','red')+gros('fermerFen()','Annuler','','','×'));
}
function entrerAvec(code){var n=$('monNom').value.trim();if(!n)return toast('Écrivez d’abord votre prénom');moi.noms[1]=n;moi.genres[1]=genreFen;garder();entrerPartie(code,false).then(ouvrirDuo)}
function envoyerBaiser(){if(!relie())return toast('L’autre téléphone n’est pas là pour le moment');envoyer({t:'baiser'});pluieCoeurs(6);toast('💋 Baiser envoyé')}
function ecrireMot(dehors){fenetre('<h3>💌 Un mot pour '+esc(nomDe(autre(NET.actif?NET.j:pre.tour)))+'</h3><textarea id="leMot" maxlength="300" placeholder="Écrivez ici…"></textarea>'+gros('envoyerMot('+(dehors?1:0)+')','Envoyer','','red')+gros('fermerFen()','Annuler','','','×'));$('leMot').focus()}
function envoyerMot(dehors){var x=$('leMot').value.trim();if(!x)return;if(dehors){fermerFen();return partagerTexte(x)}if(!relie())return toast('L’autre téléphone n’est pas là pour le moment');envoyer({t:'mot',x:x});fermerFen();toast('💌 Envoyé')}
function pluieCoeurs(n){for(var i=0;i<(n||22);i++)(function(i){setTimeout(function(){var d=document.createElement('div');d.className='coeur-vol';d.textContent=['♥','💋','🌹','❤️'][i%4];d.style.cssText='left:'+(4+Math.random()*90)+'%;font-size:'+(20+Math.random()*26)+'px;color:#ff5c72;--dx:'+(Math.random()*90-45)+'px';document.body.appendChild(d);setTimeout(function(){d.remove()},3500)},i*70)})(i)}
function regles(){
 fenetre('<h3>Comment jouer ?</h3><h4>Préliminaires</h4><p>30 cartes pour faire monter l’envie dans la journée. À tour de rôle, on pioche et on fait ce que dit la carte. À deux téléphones, tes cartes restent secrètes.</p>'
 +'<h4>Action</h4><p>70 cartes, trois températures. La personne qui mène lit la carte, on la vit, on touche « Fait » et l’autre mène à son tour. Pour monter d’un niveau, il faut l’accord des deux, à chaque soirée. À distance, d’autres cartes sont faites pour l’appel.</p>'
 +'<h4>52 nuits</h4><p>Une soirée par semaine, déjà composée. Le jeu vous guide étape par étape. À la fin, gardez un souvenir : des cœurs et un mot.</p>'
 +'<h4>Kamasutra</h4><p>49 positions expliquées. « Nos envies communes » : chacun répond en secret, seules les envies partagées s’affichent. Notez celles que vous avez essayées.</p>'
 +'<h4>Le consentement</h4><p>Tout est une invitation. Passer ne se justifie jamais. « On ralentit » met tout en pause, « On s’arrête » met fin à la soirée, sur les deux téléphones. Un « oui » d’hier ne vaut pas pour ce soir.</p>'
 +'<h4>Le confort</h4><p>Une douleur n’est jamais normale : on s’arrête. Un ruban se noue sans serrer, on doit pouvoir s’en libérer seul, et on ne laisse jamais la personne attachée sans quelqu’un près d’elle. Les huiles de massage abîment les préservatifs en latex : dans ce cas, un lubrifiant à base d’eau. Glaçon et linge tiède se testent d’abord sur le poignet.</p>'+gros('fermerFen()','Compris !','','red'));
}

/* =================== 9. AFFICHAGE ET DÉMARRAGE =================== */
var entre=false,vue='home',vuPause='',vuSonne=0,vuRefus=0,vuNuit=false,cache={};
/* n'écrit dans la page que si quelque chose a changé : les animations ne repartent pas pour rien */
function poser(id,h){if(cache[id]===h)return false;cache[id]=h;$(id).innerHTML=h;return true}
function go(v){
 vue=v;document.querySelectorAll('main section').forEach(function(s){s.classList.toggle('on',s.id===v)});
 var o={kamaDetail:'kama',envies:'kama',nuit:'prog'}[v]||v;document.querySelectorAll('#bottomNav button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===o)});
 $('hero').style.display=v==='home'?'flex':'none';window.scrollTo(0,0);majLien();
}
function majLien(){
 var ok=relie(),b=$('carteDuo');b.className='bigbtn'+(ok?' relie':NET.actif?' perdu':'');
 poser('carteDuo','<span>'+(ok?'💞&nbsp; '+esc(S.noms[0])+' &amp; '+esc(S.noms[1])+'<small>Vos deux téléphones sont reliés</small>':NET.actif?'📱&nbsp; Code '+codeLisible()+'<small>On attend l’autre téléphone…</small>':'📱&nbsp; À deux téléphones<small>Côte à côte avec un QR code, ou à distance</small>')+'</span><span class="arr">→</span>');
 $('lienDuo').classList.toggle('on',entre&&ok);
}
function rendre(tout){
 if(!entre)return;
 // la fin d'une nuit
 if(S.fin&&S.fin.n!==finVue){finVue=S.fin.n;vuNuit=false;montrerBilan(S.fin.i)}
 // une nuit commence (ou l'autre l'a lancée) : on y va ; elle s'arrête : on revient
 var enNuit=!!S.nuit;if(enNuit&&!vuNuit){bilan=null;vuNuit=true;renderNuit();go('nuit')}else if(!enNuit&&vuNuit){vuNuit=false;if(vue==='nuit'&&bilan==null)go('prog')}
 var e=S.nuit?S.nuit.n+'/'+S.nuit.e:'';if(e!==etapeVue){etapeVue=e;if(vue==='nuit')window.scrollTo(0,0)}
 renderPre();renderAct();renderNuit();renderEnv();renderEnq();renderBonus();renderPos();renderReg();
 if(tout||limVue!==JSON.stringify(limites())){limVue=JSON.stringify(limites());renderProg();renderKama();renderFavs()}
 // ralentir ou s'arrêter : affiché sur les deux téléphones
 if(S.pause!==vuPause){vuPause=S.pause;
  if(S.pause==='ralentir'){tinte([523,392]);fenetre('<h3>On ralentit ♥</h3><p class="grandmot">Respirez ensemble. Dites-vous ce qui fait du bien, et ce que vous voulez changer.</p>'+gros(ag({t:'reprendre'}),'Reprendre doucement','','red')+gros(ag({t:'pause',v:'stop'}),'S’arrêter là','','','×'))}
  else if(S.pause==='stop'){tinte([523,392]);fenetre('<h3>On s’arrête là ♥</h3><p class="grandmot">Merci de l’avoir dit. Restez l’un près de l’autre, un verre d’eau, un plaid, sans rien avoir à expliquer.</p>'+gros(ag({t:'reprendre'}),'D’accord','','red'))}
  else fermerFen()}
 if((S.sonne||0)!==vuSonne){var a=S.sonne>vuSonne;vuSonne=S.sonne||0;if(a){tinte([784,1047,784]);vibrer([200,100,200]);toast('Temps écoulé… à vous de décider de la suite.')}}
 if((S.refus||0)!==vuRefus){var r=S.refus>vuRefus;vuRefus=S.refus||0;if(r)toast('On reste au niveau actuel, et c’est très bien ♥',3500)}
 majTemps();majLien();
}
var limVue='',etapeVue='';
function majTemps(){
 var m=S.min,r=resteMin(),t=Math.ceil(r);
 document.querySelectorAll('[data-min]').forEach(function(d){if(!m||m.pour!==d.dataset.min)return;d.querySelector('[data-t]').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');d.querySelector('[data-bar]').style.width=r/m.tot*100+'%';d.querySelector('[data-go2]').textContent=m.marche?'Pause':r<=0?'Relancer':r<m.tot?'Reprendre':'Lancer'});
 if(m&&m.marche&&r<=0&&(!NET.actif||NET.hote))appliquer({t:'minfin'},'A');
}
setInterval(majTemps,250);
/* L'écran reste allumé pendant une nuit ou un minuteur */
var verrou=null;
setInterval(function(){var b=!document.hidden&&entre&&(S.nuit||S.min&&S.min.marche);if(b&&!verrou&&'wakeLock' in navigator)navigator.wakeLock.request('screen').then(function(v){verrou=v;v.addEventListener('release',function(){verrou=null})}).catch(function(){});if(!b&&verrou){verrou.release().catch(function(){});verrou=null}},2000);

document.querySelectorAll('#bottomNav button').forEach(function(b){b.onclick=function(){go(b.dataset.tab)}});
document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go)}});
$('kamaRandom').onclick=function(){openPos(Math.floor(Math.random()*49))};
$('kamaCherche').addEventListener('input',renderKama);
$('tileFin').onclick=function(){montrerBonus('f')};$('tileEtincelle').onclick=function(){montrerBonus('e')};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!S.pause)fermerFen()});
$('enter').onclick=function(){
 reveillerSon();entre=true;$('gate').classList.add('hidden');document.body.classList.remove('locked');rendre(true);go('home');
 // un lien d'invitation, ou une partie en cours sur ce téléphone (page rechargée)
 var code=(location.hash.match(/partie=([A-Za-z]{8})/)||[])[1],p=lire('nuits_partie',null);if(code)history.replaceState(null,'',location.pathname);
 if(p&&Date.now()-p.maj<6*3600e3&&(!code||code.toUpperCase()===p.code))entrerPartie(p.code,p.hote,p).then(function(){vuSonne=S.sonne||0;vuRefus=S.refus||0;rendre(true);toast('On reprend votre partie…')});
 else if(code)rejoindre(code);else toast('Bonne nuit à vous deux ♥');
};
