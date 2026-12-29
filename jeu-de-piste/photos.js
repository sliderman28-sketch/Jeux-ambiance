"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — tes photos
   1. les images fournies et ta galerie     2. ajouter et cadrer une photo
   3. la fenêtre de choix                   4. le coffre (photos et invitation chiffrées)
   5. l'envoi direct d'un téléphone à l'autre
   Une photo à toi porte un nom qui commence par « p: ». Elle est réduite puis
   gardée sur ton téléphone ; elle ne part que chiffrée, avec ton invitation.
   ===================================================================== */

/* ================= 1. les images ================= */
var PHOTOS={
  enveloppe:{src:"images/enveloppe.jpg",label:"Enveloppe scellée"},
  petitdej:{src:"images/petitdej.jpg",label:"Petit-déjeuner"},
  paris:{src:"images/paris.jpg",label:"Paris à l'aube"},
  cle:{src:"images/cle.jpg",label:"Clé & bougie"},
  loveroom:{src:"images/loveroom.jpg",label:"Love room"},
  chambre:{src:"images/chambre.webp",label:"Chambre aux pétales"},
  spa:{src:"images/spa.webp",label:"Spa aux pétales"},
  diner:{src:"images/diner.jpg",label:"Dîner aux chandelles"}
};
var IMG={}; // les photos chargées en mémoire : nom → image
var perso=function(k){return /^p:/.test(k||"")};
/* La fiche d'une photo : dans ta galerie (toi) ou dans la mission reçue (l'autre) */
function fiche(k){var id=String(k).slice(2);return (mission&&mission.photos&&mode==="player"&&mission.photos[id])||(createur&&(createur.galerie||[]).find(function(p){return p.id===id}))||(mission&&mission.photos&&mission.photos[id])||null}
function srcPhoto(k,secours){
  if(perso(k)){var id=k.slice(2),f=fiche(k);return IMG[id]||f&&f.v||PHOTOS[secours||"enveloppe"].src}
  return (PHOTOS[k]||PHOTOS[secours||"enveloppe"]).src;
}
/* Une balise image, cadrée sur l'endroit que tu as touché. Pas encore arrivée : version floue en attendant. */
function balise(k,classe,alt,secours){
  var f=perso(k)&&fiche(k),attend=f&&!IMG[k.slice(2)];
  return '<img class="'+(classe||"")+(attend?" attend":"")+'"'+(perso(k)?' data-ph="'+esc(k.slice(2))+'"':"")+' src="'+esc(srcPhoto(k,secours))+'" alt="'+esc(alt||"")+'"'+(f?' style="object-position:'+(+f.x||50)+'% '+(+f.y||50)+'%"':"")+'>';
}
/* Une photo vient d'arriver : on remplace sa version floue partout à l'écran */
function montrerPhoto(id){document.querySelectorAll('img[data-ph="'+id+'"]').forEach(function(e){e.src=IMG[id];e.classList.remove("attend")})}
/* Les photos à toi vraiment utilisées dans une mission */
function photosDe(m){var o={};[m.photo,m.photoAccueil,m.photoJournal].concat(m.steps.map(function(s){return s.photo})).forEach(function(k){if(perso(k))o[k.slice(2)]=1});return Object.keys(o)}

/* La réserve du téléphone (plus grande que la mémoire habituelle du navigateur) */
var base=null;
function reserve(){return base||(base=new Promise(function(ok,non){var r=indexedDB.open("jeu-de-piste",1);r.onupgradeneeded=function(){r.result.createObjectStore("photos")};r.onsuccess=function(){ok(r.result)};r.onerror=function(){non(r.error)}}))}
async function ranger(id,v){IMG[id]=v;try{var b=await reserve();await new Promise(function(ok,non){var t=b.transaction("photos","readwrite");v==null?t.objectStore("photos").delete(id):t.objectStore("photos").put(v,id);t.oncomplete=ok;t.onerror=t.onabort=non});return true}catch(e){return false}}
async function sortir(id){if(IMG[id])return IMG[id];try{var b=await reserve(),v=await new Promise(function(ok,non){var r=b.transaction("photos").objectStore("photos").get(id);r.onsuccess=function(){ok(r.result)};r.onerror=non});if(v)IMG[id]=v;return v}catch(e){return null}}
async function chargerPhotos(ids){for(var i=0;i<ids.length;i++)if(await sortir(ids[i]))montrerPhoto(ids[i])}

/* ================= 2. ajouter et cadrer ================= */
function dessinerSur(img,cote,q){var k=Math.min(1,cote/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",q)}
async function preparerPhoto(fichier){
  var u=URL.createObjectURL(fichier),img=new Image();
  try{await new Promise(function(ok,non){img.onload=ok;img.onerror=non;img.src=u});
    var cote=1500,q=.84,v=dessinerSur(img,cote,q);while(v.length>430000&&cote>700){cote-=150;q-=.03;v=dessinerSur(img,cote,q)} // assez légère pour voyager
    return{v:v,mini:dessinerSur(img,18,.4)};
  }finally{URL.revokeObjectURL(u)}
}
function nouvelId(){var l="abcdefghijkmnpqrstuvwxyz23456789";return Array.from(crypto.getRandomValues(new Uint32Array(10)),function(x){return l[x%l.length]}).join("")}
async function ajouterPhotos(fichiers){
  var ids=[],rate=0;fichiers=Array.from(fichiers).slice(0,20);if(!fichiers.length)return ids;toast("Je prépare "+(fichiers.length>1?"tes photos":"ta photo")+"…",9000);
  for(var i=0;i<fichiers.length;i++)try{
    var p=await preparerPhoto(fichiers[i]),id=nouvelId();if(!await ranger(id,p.v))toast("Navigation privée : ta photo ne sera pas gardée si tu fermes la page",5000);
    createur.galerie=(createur.galerie||[]).concat({id:id,v:p.mini,x:50,y:42});ids.push(id);
  }catch(e){rate++}
  garderCreateur();toast(rate?(rate>1?rate+" fichiers n'ont pas pu être lus":"Ce fichier n'a pas pu être lu : choisis une photo"):ids.length>1?ids.length+" photos ajoutées":"Photo ajoutée",rate?4500:2200);return ids;
}
/* Le cadrage : on touche ce qui doit toujours rester visible (un visage, par exemple) */
function cadrer(id,apres){
  var f=createur.galerie.find(function(p){return p.id===id});if(!f)return apres&&apres();
  fenetre('<h3>Cadrer la photo</h3><p style="text-align:center">Touche ce qui doit rester visible, un visage par exemple.</p><div class="cadreur"><div class="zone" id="zone"><img src="'+IMG[id]+'" alt="Ta photo entière"><i id="mire"></i></div><div class="rendu"><img id="rendu" src="'+IMG[id]+'" alt="Ce que l\'on verra sur son téléphone"></div></div><button class="btn btn-gold plein" id="cadre-ok">C\'est bon</button>');
  var maj=function(){$("#mire").style.left=f.x+"%";$("#mire").style.top=f.y+"%";$("#rendu").style.objectPosition=f.x+"% "+f.y+"%"};maj();
  $("#zone").onclick=function(e){var r=this.getBoundingClientRect();f.x=Math.round(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)));f.y=Math.round(Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100)));maj()};
  $("#cadre-ok").onclick=function(){garderCreateur();fermerFen();if(apres)apres()};
}

/* ================= 3. la fenêtre de choix ================= */
function choisirPhoto(actuelle,vide,suite){
  var g=(createur.galerie||[]).slice().reverse(),v=function(k,nom){return '<div class="vig'+(k===actuelle?" sel":"")+'"><button type="button" data-k="'+esc(k)+'" aria-label="'+esc(nom)+'">'+balise(k,"",nom)+'<span>'+esc(nom)+'</span></button>'+(perso(k)?'<div class="outils"><button type="button" data-cadre="'+esc(k.slice(2))+'">Cadrer</button><button type="button" data-sup="'+esc(k.slice(2))+'" aria-label="Supprimer cette photo">✕</button></div>':"")+'</div>'};
  fenetre('<h3>Choisir une photo</h3><label class="btn btn-gold plein ajout">＋ Prendre dans mes photos<input type="file" accept="image/*" multiple id="fichiers"></label><p class="hint-text" style="text-align:center;margin:8px 0 0">Elles restent sur ton téléphone et ne partent que chiffrées, avec ton invitation.</p>'
  +(g.length?'<h4>Mes photos</h4><div class="vigs">'+g.map(function(p){return v("p:"+p.id,"Ma photo")}).join("")+'</div>':"")
  +'<h4>Photos fournies</h4><div class="vigs">'+Object.keys(PHOTOS).map(function(k){return v(k,PHOTOS[k].label)}).join("")+'</div>'
  +(vide?'<button type="button" class="btn plein" data-k="">Aucune photo</button>':"")+'<button type="button" class="btn btn-ghost plein" onclick="fermerFen()">Fermer</button>');
  chargerPhotos(g.map(function(p){return p.id}));
  $("#fichiers").onchange=async function(){var ids=await ajouterPhotos(this.files);if(!ids.length)return;if(ids.length>1)return choisirPhoto(actuelle,vide,suite);cadrer(ids[0],function(){suite("p:"+ids[0])})};
  var sur="";$("#fen").onclick=function(e){
    var k=e.target.closest("[data-k]"),c=e.target.closest("[data-cadre]"),s=e.target.closest("[data-sup]");
    if(c)return cadrer(c.dataset.cadre,function(){choisirPhoto(actuelle,vide,suite)});
    if(s){var id=s.dataset.sup;if(sur!==id){sur=id;return toast("Touche encore ✕ pour supprimer cette photo")}
      createur.galerie=createur.galerie.filter(function(p){return p.id!==id});ranger(id,null);delete IMG[id];
      if(mission.photo==="p:"+id)mission.photo="loveroom";["photoAccueil","photoJournal"].forEach(function(x){if(mission[x]==="p:"+id)mission[x]="enveloppe"});mission.steps.forEach(function(x){if(x.photo==="p:"+id)x.photo="cle"});
      garderBrouillon();garderCreateur();redessiner();return choisirPhoto(actuelle==="p:"+id?"":actuelle,vide,suite)}
    if(k){fermerFen();suite(k.dataset.k)}
  };
}

/* ================= 4. le coffre =================
   Il garde l'invitation et les photos chez Supabase, chiffrées, pour qu'elles
   attendent l'autre même si ton téléphone est éteint. Il faut l'avoir activé
   une fois avec coffre.sql ; sinon, tout passe en direct (partie 5). */
var coffreLa=null; // null : pas encore essayé ; true : il marche ; false : pas activé
async function empreinte(t){return new Uint8Array(await crypto.subtle.digest("SHA-256",octets(t)))}
var enHexa=function(o){return Array.from(o,function(x){return x.toString(16).padStart(2,"0")}).join("")};
/* Du secret glissé dans le lien, on tire l'adresse de la boîte et la clé : l'adresse ne permet pas de retrouver la clé */
async function boite(secret){return{id:enHexa(await empreinte("jeu-de-piste|adresse|"+secret)),cle:await crypto.subtle.importKey("raw",await empreinte("jeu-de-piste|cle|"+secret),"AES-GCM",false,["encrypt","decrypt"])}}
async function appelCoffre(nom,args){
  if(MODE_TEST)return{absent:true};
  client=client||window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY);
  var r=await client.rpc("jeu_piste_"+nom,args);
  if(r.error)return r.error.code==="PGRST202"||r.status===404?{absent:true}:{erreur:true}; // la fonction n'existe pas : coffre non activé
  return{data:r.data};
}
/* de gros morceaux : on convertit par tranches pour ne pas saturer le téléphone */
function grosB64(o){var s="";for(var i=0;i<o.length;i+=8192)s+=String.fromCharCode.apply(null,o.subarray(i,i+8192));return btoa(s)}
async function poserCoffre(secret,jeton,nom,texte){
  var b=await boite(secret),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},b.cle,octets(texte))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);
  var r=await appelCoffre("poser",{p_boite:b.id,p_jeton:jeton,p_nom:nom,p_donnees:grosB64(o)});
  coffreLa=r.absent?false:r.erreur?coffreLa:true;return r.data===true;
}
async function prendreCoffre(secret,nom){
  try{var b=await boite(secret),r=await appelCoffre("prendre",{p_boite:b.id,p_nom:nom});if(r.absent)coffreLa=false;else if(!r.erreur)coffreLa=true;if(!r.data)return null;
    var o=depuisB64(r.data);return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:o.slice(0,12)},b.cle,o.slice(12)))}catch(e){return null}
}
/* Dépose l'invitation et toutes ses photos. Rend vrai si tout y est. */
async function deposerTout(E){
  if(!createur.jeton){createur.jeton=enHexa(crypto.getRandomValues(new Uint8Array(32)));garderCreateur()}
  E.pose=E.pose||{};
  try{
    if(!await poserCoffre(E.m.coffre,createur.jeton,"m",JSON.stringify(E.m)))return false;
    for(var i=0,l=photosDe(E.m);i<l.length;i++){if(E.pose[l[i]])continue;var v=await sortir(l[i]);if(!v)continue;if(!await poserCoffre(E.m.coffre,createur.jeton,l[i],v))return false;E.pose[l[i]]=1;garderCreateur()}
    return true;
  }catch(e){return false}
}
async function viderCoffre(E){var b=await boite(E.m.coffre),r=await appelCoffre("vider",{p_boite:b.id,p_jeton:createur.jeton||""});
  await viderRetour(E.m.coffre);return r.data===true}

/* ----- la boîte aux lettres du jeu : les réponses et les mots attendent l'autre -----
   Une deuxième boîte du coffre, que les deux téléphones savent ouvrir grâce au secret du lien.
   « j » : ce que dépose la personne invitée ; « c » : ce que dépose la personne qui invite. */
var secretRetour=function(s){return s+"|retour"};
async function jetonRetour(s){return enHexa(await empreinte("jeu-de-piste|jeton|"+s))}
async function poserRetour(s,nom,texte){try{return await poserCoffre(secretRetour(s),await jetonRetour(s),nom,texte)}catch(e){return false}}
function prendreRetour(s,nom){return prendreCoffre(secretRetour(s),nom)}
async function viderRetour(s){try{await appelCoffre("vider",{p_boite:(await boite(secretRetour(s))).id,p_jeton:await jetonRetour(s)})}catch(e){}}

/* ================= 5. l'arrivée des photos chez l'autre =================
   D'abord la réserve du téléphone, puis le coffre, puis en direct quand
   les deux pages sont ouvertes : la photo est coupée en petits morceaux. */
var morceaux={},demandeA=0,recupere=false;
function manquantes(){return mission.photos?Object.keys(mission.photos).filter(function(id){return !IMG[id]}):[]}
async function recuperer(){
  if(recupere||mode!=="player"||!mission.photos)return;recupere=true;
  await chargerPhotos(Object.keys(mission.photos));
  if(mission.coffre)for(var i=0,l=manquantes();i<l.length&&coffreLa!==false;i++){var v=await prendreCoffre(mission.coffre,l[i]);if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v||"")){await ranger(l[i],v);montrerPhoto(l[i])}}
  recupere=false;reclamer();
}
/* L'invité(e) réclame les morceaux qui manquent */
function reclamer(){
  if(mode!=="player"||!enLigne()||Date.now()-demandeA<2500)return;var id=manquantes()[0];if(!id)return;demandeA=Date.now();
  var t=morceaux[id],l=t?t.p.map(function(x,i){return x==null?i:-1}).filter(function(i){return i>=0}):[];envoyer({t:"photo?",ph:id,l:l.slice(0,12)});
}
var envoiEnCours=false;
async function servirPhoto(m){
  if(envoiEnCours||!createur.envoi)return;var id=String(m.ph);if(photosDe(createur.envoi.m).indexOf(id)<0)return; // seulement les photos de ce jeu
  envoiEnCours=true;var v=await sortir(id);
  if(v){var T=30000,n=Math.ceil(v.length/T),l=Array.isArray(m.l)&&m.l.length?m.l:Array.from({length:Math.min(n,12)},function(_,i){return i});
    for(var i=0;i<l.length&&i<12;i++){var k=+l[i];if(k>=0&&k<n){envoyer({t:"photo",ph:id,n:n,k:k,d:v.slice(k*T,k*T+T)});await new Promise(function(ok){setTimeout(ok,140)})}}}
  envoiEnCours=false;
}
async function morceauRecu(m){
  var id=String(m.ph);if(!mission.photos||!mission.photos[id]||IMG[id]||!(m.n>0&&m.n<60)||!(m.k>=0&&m.k<m.n))return;
  var t=morceaux[id]=morceaux[id]&&morceaux[id].p.length===m.n?morceaux[id]:{p:Array.from({length:m.n},function(){return null})};t.p[m.k]=String(m.d);demandeA=Date.now()-1200;
  if(t.p.every(function(x){return x!=null})){var v=t.p.join("");delete morceaux[id];if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)){await ranger(id,v);montrerPhoto(id)}demandeA=0;reclamer();battre()}
}
/* Dit à la personne qui invite où en sont ses photos */
function etatPhotos(E){
  var n=photosDe(E.m).length;if(!n)return "";var r=E.etat&&E.etat.ph;
  if(r===n)return '<p class="okmsg">✓ '+(n>1?"Tes "+n+" photos sont":"Ta photo est")+' sur son téléphone.</p>';
  if(E.sur)return '<p class="okmsg">✓ '+(n>1?"Tes photos sont prêtes":"Ta photo est prête")+' : tu peux fermer cette page.</p>';
  return '<div class="note"><b>Tes photos :</b> '+(r||0)+' sur '+n+' arrivées. Elles passent d\'un téléphone à l\'autre quand vos deux pages sont ouvertes en même temps. En attendant, elles apparaissent floues.<br><button type="button" class="btn btn-sm" style="margin-top:10px" onclick="expliquerCoffre()">Les envoyer sans attendre…</button></div>';
}
function expliquerCoffre(){
  fenetre('<h3>Le coffre à photos</h3><p>À faire <b>une seule fois</b>, par le propriétaire du site. Ensuite, tes photos attendent l\'autre toutes seules, même si ton téléphone est éteint.</p><h4>1. Copie le code</h4><button type="button" class="btn btn-gold plein" id="copier-sql">Copier le code</button><h4>2. Ouvre ton projet Supabase</h4><p>Dans le menu, touche « SQL Editor ».</p><h4>3. Colle et lance</h4><p>Colle le code, puis touche « Run ». Un message « Success » doit apparaître.</p><h4>4. Reviens ici</h4><button type="button" class="btn plein" id="verif-coffre">C\'est fait, vérifier</button><p class="hint-text">Les photos y sont chiffrées avant de partir : Supabase ne peut pas les voir. Elles s\'effacent après 60 jours.</p><button type="button" class="btn btn-ghost plein" onclick="fermerFen()">Fermer</button>');
  var sql="";fetch("coffre.sql").then(function(r){return r.text()}).then(function(t){sql=t});
  $("#copier-sql").onclick=function(){sql?copyText(sql,"Code copié"):toast("Une seconde, le code se charge…")};
  $("#verif-coffre").onclick=async function(){coffreLa=null;var E=createur.envoi,ok=E&&await deposerTout(E);if(E){E.sur=ok;garderCreateur()}toast(ok?"Le coffre marche : tes photos sont prêtes ♥":"Le coffre ne répond pas encore. Vérifie le message dans Supabase.",4500);if(ok){fermerFen();if(mode==="suivi")renderSuivi();else if(mode==="editor")generateLink()}};
}
