"use strict";
/* =====================================================================
   AU BOUT DU FIL — jouer avec plusieurs téléphones
   Le téléphone principal (l'hôte) décide de tout et compte les points.
   Les autres (les invités) envoient des demandes
   (« je vote pour », « voici mon code secret ») et affichent ce que le téléphone principal leur dit.
   Les messages sont chiffrés avec une clé fabriquée à partir du code de la partie.
   ===================================================================== */
var VERSION=1,CFG=window.CONFIG||{},MODE_TEST=!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY,client=null;
var NET={actif:false,hote:false,code:'',id:'',canal:null,cle:null,battement:null,
 invites:{},        // côté téléphone principal : {identifiant:{nom,eq,vu,ack}}
 vu:0,num:0,file:[],nom:'',eq:-1,vue:null,prive:null}; // côté invité
function lire(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function ecrire(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function hasard(n){return Array.from(crypto.getRandomValues(new Uint8Array(n)))}
function nouveauCode(){return hasard(6).map(function(o){return 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[o%31]}).join('')}

/* ----- chiffrement ----- */
function enOctets(t){return new TextEncoder().encode(t)}
async function fabriquerCle(code){
 var base=await crypto.subtle.importKey('raw',enOctets(code),'PBKDF2',false,['deriveBits']);
 var bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enOctets('bout-du-fil-salon'),iterations:150000},base,384));
 return {cle:await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),
  salon:'bdf-'+Array.from(bits.slice(32),function(o){return o.toString(16).padStart(2,'0')}).join('')};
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
  var m;try{m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:deB64(p.iv)},cle,deB64(p.c))))}catch(e){return} // message illisible : ignoré
  recevoir(m);
 }).catch(function(e){console.error(e)});
}
function ouvrirCanal(nom){
 if(MODE_TEST){var bc=new BroadcastChannel(nom);bc.onmessage=function(e){recevoirBrut(e.data)};NET.canal={envoyer:function(m){bc.postMessage(m)},fermer:function(){bc.close()}};return}
 client=client||window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY);
 var ch=client.channel(nom,{config:{broadcast:{self:false}}});
 ch.on('broadcast',{event:'m'},function(x){recevoirBrut(x.payload)});
 ch.subscribe(function(st){if(st==='SUBSCRIBED')battre()});
 NET.canal={envoyer:function(m){ch.send({type:'broadcast',event:'m',payload:m}).catch(function(){})},fermer:function(){client.removeChannel(ch)}};
}

/* ----- le va-et-vient ----- */
function presents(eq){return Object.keys(NET.invites).filter(function(k){var i=NET.invites[k];return Date.now()-i.vu<12000&&(eq==null||i.eq===eq)})}
/* Toutes les 2 secondes : le téléphone principal renvoie l'état, l'invité dit qu'il est là et répète ce qui n'est pas arrivé */
function battre(){
 if(!NET.actif)return;
 if(NET.hote){diffuser();var n=presents().length;if(n!==NET.nb){NET.nb=n;majTel()}}
 else{envoyer({t:'bonjour',nom:NET.nom,eq:NET.eq,neuf:!NET.vue});NET.file.forEach(function(x){envoyer({t:'act',n:x.n,a:x.a})});liaison()}
}
function diffuser(){
 if(!NET.actif||!NET.hote)return;
 var acks={},prive={};Object.keys(NET.invites).forEach(function(k){acks[k]=NET.invites[k].ack;var p=secretPour(k);if(p)prive[k]=p});
 envoyer({t:'vue',vue:vuePublique(),acks:acks,prive:prive});
}
/* L'invité envoie une demande numérotée : elle est répétée jusqu'à ce que le téléphone principal l'ait reçue */
function demander(a){NET.num++;var x={n:NET.num,a:a};NET.file.push(x);envoyer({t:'act',n:x.n,a:a})}
function recevoir(m){
 if(!NET.actif||!m||m.id===NET.id)return;
 if(m.ver!==VERSION)return toast('Les téléphones n’ont pas la même version du jeu : rechargez la page partout',5000);
 if(NET.hote){
  var inv=NET.invites[m.id];
  if(m.t==='bonjour'){
   var nom=String(m.nom||'').trim().slice(0,16)||'Invité',eq=Number.isInteger(m.eq)?m.eq:-1,neuf=!inv;
   if(neuf){if(Object.keys(NET.invites).length>=24)return;inv=NET.invites[m.id]={ack:0};toast('📱 '+nom+' est là !');bruit('bon')}
   var change=neuf||inv.nom!==nom||inv.eq!==eq;inv.vu=Date.now();inv.nom=nom;inv.eq=eq;
   if(change){placeChoisie(inv);majTel();garder();diffuser()}
   else if(m.neuf)diffuser(); // il vient de recharger sa page : on lui renvoie la partie tout de suite
   return;
  }
  if(!inv)return;inv.vu=Date.now();
  if(m.t==='act'){if(m.n===inv.ack+1){inv.ack=m.n;demandeRecue(m.id,m.a||{});garder()}diffuser()}
  if(m.t==='aurevoir'){delete NET.invites[m.id];majTel();garder();diffuser()}
 }else if(m.t==='vue'){
  NET.vu=Date.now();
  // le téléphone principal ne nous connaît pas (encore, ou plus) : on se présente et on repart de zéro
  if(m.acks[NET.id]==null){envoyer({t:'bonjour',nom:NET.nom,eq:NET.eq});if(NET.cale){NET.cale=false;NET.num=0;NET.file=[]}}
  else{if(!NET.cale){NET.cale=true;NET.num=Math.max(NET.num,m.acks[NET.id])}NET.file=NET.file.filter(function(x){return x.n>m.acks[NET.id]})}
  NET.vue=m.vue;NET.prive=m.prive[NET.id]||null;rendreInvite();
 }else if(m.t==='ferme'){quitterInvite(true);toast('La partie est terminée. Merci d’avoir joué !',4500)}
}
async function entrer(code,hote,rep){
 if(!window.crypto||!crypto.subtle){toast('Ce navigateur ne permet pas de relier les téléphones',4000);return false}
 var k=await fabriquerCle(code);if(NET.canal)NET.canal.fermer();
 Object.assign(NET,{actif:true,hote:hote,code:code,cle:k.cle,vu:0,num:0,file:[],vue:null,prive:null,cale:false,nb:0,
  invites:(rep&&rep.invites)||{},id:(rep&&rep.id)||hasard(8).map(function(o){return o.toString(16).padStart(2,'0')}).join('')});
 ouvrirCanal(k.salon);clearInterval(NET.battement);NET.battement=setInterval(battre,2000);battre();
 return true;
}
function fermerCanal(message){
 if(!NET.actif)return;envoyer({t:message});var c=NET.canal;
 clearInterval(NET.battement);NET.actif=false;NET.hote=false;NET.canal=null;NET.invites={};
 setTimeout(function(){c.fermer()},700); // on laisse partir le dernier message
}
function lien(){return location.href.split('#')[0]+'#partie='+NET.code}
function qr(){try{var q=qrcode(0,'M');q.addData(lien());q.make();return '<div class="qr">'+q.createSvgTag({cellSize:4,margin:0,scalable:true})+'</div>'}catch(e){return ''}}
async function partager(){
 var d={title:'Au bout du fil',text:'Rejoins la partie. Et ne fais confiance à personne…',url:lien()};
 try{if(navigator.share){await navigator.share(d);return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(lien());toast('Lien copié : envoie-le à tes amis')}catch(e){fenetre('<h3>Le lien à envoyer</h3><p style="overflow-wrap:anywhere;user-select:all;-webkit-user-select:all">'+esc(lien())+'</p>')}
}
