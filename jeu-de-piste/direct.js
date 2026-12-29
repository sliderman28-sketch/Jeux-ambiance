"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — la liaison entre les deux téléphones
   - la personne qui invite suit la journée en direct, ouvre une enveloppe
     en avance, envoie un mot ou un baiser ;
   - la personne invitée reçoit tout cela et peut répondre.
   Si l'autre téléphone n'est pas là, les réponses et les messages l'attendent
   dans le coffre (photos.js, partie 4). Sans coffre, ils partent dès que les
   deux pages sont ouvertes en même temps.
   Sommaire : 1. mémoire  2. liaison  3. côté invité(e)  4. suivi en direct
              5. l'envoi  6. démarrage
   ===================================================================== */

/* ================= 1. la mémoire du téléphone ================= */
function lireM(cle){try{return JSON.parse(localStorage.getItem(cle))}catch(e){return null}}
function ecrireM(cle,v){try{localStorage.setItem(cle,JSON.stringify(v))}catch(e){}}
/* ce que garde la personne qui invite : son brouillon, et le jeu envoyé avec son suivi */
var createur=null;
function lireCreateur(){if(!createur){createur=lireM("piste_createur")||{};if(createur.brouillon&&!Array.isArray(createur.brouillon.steps))createur={};if(createur.envoi)ancienne(createur.envoi.m)}return createur}
function garderCreateur(){ecrireM("piste_createur",createur)} // les photos entières sont ailleurs, dans la réserve (photos.js)
function garderBrouillon(){if(mode!=="editor")return;createur.brouillon=mission;garderCreateur()}
/* ce que garde la personne invitée : la mission, sa progression, les messages */
var filJoueur=[];
function garderJeu(){
  if(mode!=="player"||!mission.code&&!mission.steps)return;
  ecrireM("piste_jeu_"+(mission.code||"sans"),{m:mission,done:play.done,quand:play.quand,avance:play.avance,entree:play.entree,current:play.current,attempts:play.attempts,hintLevel:play.hintLevel,essais:play.essais,rep:play.rep,fin:play.fin||play.screen==="reveal",fil:filJoueur,maj:Date.now()});
  if(play.screen==="reveal")play.fin=true;
  battre();deposerBientot();
}

/* un petit tintement */
var sonAC=null;
function reveilSon(){try{sonAC=sonAC||new (window.AudioContext||window.webkitAudioContext)();if(sonAC.state==="suspended")sonAC.resume()}catch(e){}}
document.addEventListener("pointerdown",reveilSon,{passive:true});
function tinte(notes){if(!sonAC||sonAC.state!=="running")return;notes.forEach(function(f,i){var o=sonAC.createOscillator(),g=sonAC.createGain(),t=sonAC.currentTime+i*.13;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.1,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);o.connect(g).connect(sonAC.destination);o.start(t);o.stop(t+1.4)})}
function baisers(n){for(var i=0;i<(n||18);i++)(function(i){setTimeout(function(){var d=document.createElement("div");d.className="coeur";d.textContent=["💋","❤️","🌹"][i%3];d.style.cssText="left:"+(4+Math.random()*88)+"%;font-size:"+(20+Math.random()*24)+"px;--dx:"+(Math.random()*80-40)+"px";document.body.appendChild(d);setTimeout(function(){d.remove()},3700)},i*80)})(i)}
function fenetre(h){$("#fen").innerHTML=ac(h);$("#fen").scrollTop=0;$("#voile").classList.add("on")}
function fermerFen(){$("#voile").classList.remove("on")}

/* ================= 2. la liaison =================
   Le code du jeu fabrique une clé : ce qui passe entre les téléphones est chiffré,
   et le code lui-même n'est jamais envoyé. */
var NET={code:"",canal:null,cle:null,id:Math.random().toString(36).slice(2),vu:0,minuteur:0};
var CFG=window.CONFIG||{},MODE_TEST=!CFG.SUPABASE_URL||!CFG.SUPABASE_KEY,client=null;
function octets(t){return new TextEncoder().encode(t)}
function versB64(o){var s="";new Uint8Array(o).forEach(function(x){s+=String.fromCharCode(x)});return btoa(s)}
function depuisB64(t){return Uint8Array.from(atob(t),function(c){return c.charCodeAt(0)})}
async function relier(code){
  if(!code||NET.code===code||!window.crypto||!crypto.subtle)return;
  couper();NET.code=code;
  var base=await crypto.subtle.importKey("raw",octets(code),"PBKDF2",false,["deriveBits"]);
  var bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:octets("jeu-de-piste-salon"),iterations:150000},base,384));
  if(NET.code!==code)return; // on a changé de jeu entre-temps
  NET.cle=await crypto.subtle.importKey("raw",bits.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]);
  var salon="piste-"+Array.from(bits.slice(32),function(o){return o.toString(16).padStart(2,"0")}).join("");
  if(MODE_TEST){var bc=new BroadcastChannel(salon);bc.onmessage=function(e){dechiffrer(e.data)};NET.canal={envoyer:function(m){bc.postMessage(m)},fermer:function(){bc.close()}}}
  else{
    client=client||window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY);
    var ch=client.channel(salon,{config:{broadcast:{self:false}}});
    ch.on("broadcast",{event:"m"},function(x){dechiffrer(x.payload)});ch.subscribe(function(s){if(s==="SUBSCRIBED")battre()});
    NET.canal={envoyer:function(m){ch.send({type:"broadcast",event:"m",payload:m}).catch(function(){})},fermer:function(){client.removeChannel(ch)}};
  }
  NET.minuteur=setInterval(battre,3000);battre();
}
function couper(){clearInterval(NET.minuteur);if(NET.canal)NET.canal.fermer();NET.canal=null;NET.cle=null;NET.code="";NET.vu=0}
var fileE=Promise.resolve(),fileL=Promise.resolve(); // un message à la fois, dans l'ordre
function envoyer(m){
  var canal=NET.canal,cle=NET.cle;if(!canal)return;m.id=NET.id;m.role=mode==="player"?"J":"C";var texte=JSON.stringify(m);
  fileE=fileE.then(async function(){var iv=crypto.getRandomValues(new Uint8Array(12));canal.envoyer({iv:versB64(iv),c:versB64(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},cle,octets(texte)))})}).catch(function(){});
}
function dechiffrer(p){var cle=NET.cle;fileL=fileL.then(async function(){if(!p||!p.iv||!cle||cle!==NET.cle)return;recevoir(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:depuisB64(p.iv)},cle,depuisB64(p.c)))))}).catch(function(){})}
function enLigne(){return Date.now()-NET.vu<9500}
function monFil(){return mode==="player"?filJoueur:(createur.envoi?createur.envoi.fil:[])}
function garderFil(){mode==="player"?garderJeu():garderCreateur()}
/* Où en est la personne invitée, avec ce qu'elle a répondu */
function monEtat(){return{quand:play.quand.map(function(q,i){return play.done[i]?(q||1):0}),rep:play.rep,cours:play.screen==="step"?play.current:-1,aide:play.hintLevel,essais:play.essais,entree:!!play.entree,fin:!!play.fin,ver:mission.ver||0,ph:mission.photos?Object.keys(mission.photos).length-manquantes().length:0}}
/* Toutes les 3 secondes : chacun dit où il en est, et renvoie ce qui n'est pas encore arrivé */
function battre(){
  if(!NET.canal)return;
  if(mode==="player"){
    if(!play)envoyer({t:"mission?"});
    else envoyer({t:"etat",e:monEtat()});
  }else if(createur.envoi)envoyer({t:"la",ver:createur.envoi.m.ver,avance:createur.envoi.avance});
  if(enLigne())monFil().forEach(function(x){if(x.moi&&!x.ok)envoyer({t:"msg",x:{mid:x.mid,type:x.type,x:x.x,etape:x.etape,h:x.h}})});
  majPresence();reclamer();
}
/* Mettre un message en route : il part tout de suite, ou dès que l'autre sera là */
function poster(type,x,etape){
  if(!mission.code&&mode==="player")return;
  monFil().push({mid:Math.random().toString(36).slice(2),moi:true,type:type,x:String(x||"").slice(0,300),etape:etape==null?-1:etape,h:Date.now(),ok:false});
  garderFil();battre();majFil();deposerBientot();
}
function recevoir(m){
  if(!m||m.id===NET.id||m.role===(mode==="player"?"J":"C"))return;
  var avant=enLigne();NET.vu=Date.now();
  if(!avant){majPresence();setTimeout(battre,50)}
  if(m.t==="ok"){monFil().forEach(function(x){if(x.mid===m.mid)x.ok=true});garderFil2();majFil();return}
  if(m.t==="msg"&&m.x&&m.x.mid){
    envoyer({t:"ok",mid:m.x.mid});if(noterMot(m.x)){var f=monFil();annoncer(f[f.length-1]);deposerBientot()}return;
  }
  if(mode==="player"){
    if(m.t==="la"){
      noterAvance(m.avance);
      if(!play||m.ver>(mission.ver||0))envoyer({t:"mission?"});
    }
    if(m.t==="photo")return morceauRecu(m);
    if(m.t==="mission"&&m.m&&Array.isArray(m.m.steps)&&m.m.steps.length&&(!play||m.m.ver>(mission.ver||0)))nouvelleMission(m.m);
  }else if(createur.envoi){
    if(m.t==="mission?")envoyer({t:"mission",m:createur.envoi.m});
    if(m.t==="photo?")return servirPhoto(m);
    if(m.t==="etat")noterEtat(m.e,Date.now());
  }
}
/* Ranger un message reçu. Rend vrai s'il est nouveau. */
function noterMot(x){
  var f=monFil();if(!x||!x.mid||f.some(function(y){return y.mid===x.mid}))return false;
  f.push({mid:String(x.mid),moi:false,type:x.type==="baiser"?"baiser":"mot",x:String(x.x||"").slice(0,300),etape:+x.etape,h:+x.h||Date.now()});
  f.sort(function(a,b){return a.h-b.h});garderFil2();majFil();if(mode==="suivi")majSuivi();return true;
}
/* La personne qui invite a ouvert des enveloppes en avance */
function noterAvance(l){
  if(!play||!Array.isArray(l))return;var neuves=l.filter(function(i){return play.avance.indexOf(i)<0});if(!neuves.length)return;
  play.avance=l.slice();garderFil2();if(neuves.some(function(i){return !play.done[i]})){tinte([659,784,988]);toast("💌 "+(mission.from||"On")+" t'ouvre une enveloppe en avance !",4500);if(play.screen==="journey")renderPlayer()}
}
/* Ranger une réponse reçue, en n'acceptant que ce qu'on attend */
function propreRep(r){return r?{x:String(r.x||"").slice(0,300),e:(Array.isArray(r.e)?r.e:[]).slice(0,12).map(function(t){return String(t).slice(0,60)}),a:+r.a||0}:null}
/* Où en est l'autre : reçu en direct, ou lu dans le coffre. « vu » : l'heure de ces nouvelles. */
function noterEtat(n,vu){
  if(!n||!Array.isArray(n.quand)||!createur.envoi)return;
  var E=createur.envoi,a=E.etat,cle=function(x){return x&&JSON.stringify([x.quand,x.rep,x.cours,x.aide,x.essais,x.entree,x.fin,x.ph])},ar=a&&a.rep||[],nr=Array.isArray(n.rep)?n.rep:[];
  // on ne perd jamais une étape déjà réussie, même si l'autre a rouvert le lien ailleurs
  E.etat={quand:E.m.steps.map(function(_,i){return +n.quand[i]||(a&&a.quand[i])||0}),rep:E.m.steps.map(function(_,i){return propreRep(nr[i])||ar[i]||null}),cours:+n.cours,aide:+n.aide||0,essais:(n.essais||[]).slice(0,5).map(String),entree:!!n.entree,fin:!!n.fin||!!(a&&a.fin),ph:Math.max(+n.ph||0,a&&a.ph||0),vu:Math.max(vu,a&&a.vu||0)};
  if(cle(a)===cle(E.etat))return;
  garderCreateur();if(mode==="suivi")majSuivi();if($("#etat-ph"))$("#etat-ph").innerHTML=etatPhotos(E);if($("#carte-envoi"))$("#carte-envoi").innerHTML=carteEnvoyee();
  var g=E.etat.quand.filter(Boolean).length,av=a?a.quand.filter(Boolean).length:0,nom=E.m.to||"L'autre";
  if(g>av){tinte([523,659,784]);toast(nom+" a ouvert "+(g-av>1?(g-av)+" enveloppes":"l'enveloppe "+g+" sur "+E.m.steps.length)+" ♥",4000)}
  else if(E.etat.fin&&!(a&&a.fin))toast(nom+" vient de découvrir le secret ♥",5000);
  else if(E.etat.aide>(a?a.aide:0))toast(nom+" demande de l'aide",4000);
}

/* ----- la boîte aux lettres : quand l'autre n'est pas là, tout l'attend dans le coffre ----- */
var depotM=0,depotEnCours=false,dejaPose={},releveEnCours=false,releveA=0;
function secretJeu(){return mode==="player"?play&&mission.coffre:createur&&createur.envoi&&createur.envoi.m.coffre}
function deposerBientot(){clearTimeout(depotM);depotM=setTimeout(deposer,900)}
/* Déposer mes réponses et mes mots (seulement s'il y a du nouveau) */
async function deposer(){
  var s=secretJeu();if(!s||coffreLa===false)return;if(depotEnCours)return deposerBientot();
  var moi=mode==="player",fil=monFil(),miens=fil.filter(function(x){return x.moi}).slice(-60),d={fil:miens.map(function(x){return{mid:x.mid,type:x.type,x:x.x,etape:x.etape,h:x.h}}),recus:fil.filter(function(x){return !x.moi}).slice(-60).map(function(x){return x.mid})};
  if(moi){d.e=monEtat();if(!play.entree&&!play.done.some(Boolean)&&!miens.length)return} // rien à dire encore : on n'efface pas ce qu'un autre téléphone a déposé
  else{d.avance=createur.envoi.avance;if(!d.avance.length&&!miens.length&&!d.recus.length)return}
  var cle=s+(moi?"j":"c"),t=JSON.stringify(d);if(dejaPose[cle]===t)return;
  depotEnCours=true;d.h=Date.now();var ok=await poserRetour(s,moi?"j":"c",JSON.stringify(d));depotEnCours=false;
  if(ok){dejaPose[cle]=t;var neuf=miens.filter(function(x){return !x.pose});if(neuf.length){neuf.forEach(function(x){x.pose=true});moi?garderFil2():garderCreateur();majFil()}}
}
/* Relever ce que l'autre a déposé */
async function relever(){
  var s=secretJeu(),moi=mode==="player";if(!s||coffreLa===false||releveEnCours)return;releveEnCours=true;releveA=Date.now();
  try{
    var t=await prendreRetour(s,moi?"c":"j");if(!t||s!==secretJeu()||moi!==(mode==="player"))return;var d=JSON.parse(t),neufs=[];
    (d.fil||[]).forEach(function(x){if(noterMot(x))neufs.push(x)});
    var lus=0;monFil().forEach(function(x){if(x.moi&&!x.ok&&(d.recus||[]).indexOf(x.mid)>=0){x.ok=true;lus++}});if(lus){garderFil2();majFil()}
    if(moi)noterAvance(d.avance);else noterEtat(d.e,+d.h||0);
    if(neufs.length){annoncer(neufs[neufs.length-1]);deposerBientot()}
  }catch(e){}finally{releveEnCours=false}
}
function garderFil2(){if(mode==="player"&&play){var j=lireM("piste_jeu_"+(mission.code||"sans"))||{};j.fil=filJoueur;j.avance=play.avance;ecrireM("piste_jeu_"+(mission.code||"sans"),Object.assign({m:mission,done:play.done,quand:play.quand},j))}else if(mode!=="player")garderCreateur()}
function autreNom(){return mode==="player"?(mission.from||"Ton amour"):(createur.envoi.m.to||"Ton amour")}
/* Un message arrive : on le montre en grand, sauf si on est en train d'écrire */
function annoncer(x){
  tinte([784,1047]);try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
  if(x.type==="baiser"){baisers();toast("💋 "+autreNom()+" t'envoie un baiser",3500);return}
  if(mode==="suivi"){toast("💌 "+autreNom()+" t'a écrit");return}
  var a=document.activeElement;
  if(mode!=="player"||(a&&/INPUT|TEXTAREA/.test(a.tagName))||$("#voile").classList.contains("on")){toast("💌 Un mot "+deNom(autreNom()).replace(/&#39;/g,"'"));$("#flottant").classList.add("neuf");return}
  fenetre('<h3>💌 Un mot '+deNom(autreNom())+'</h3><p class="grand-mot">'+esc(x.x)+'</p><button class="btn btn-gold plein" onclick="ouvrirFil()">Répondre</button><button class="btn plein" onclick="fermerFen()">Fermer</button>');
}
/* « d'Inès », « de Camille » */
function deNom(n){return (/^([aeiouàâäéèêëîïôöùûüœæ]|y[^aeiouéèê])/i.test(n)?"d'":"de ")+esc(n)}
function heure(h){return new Date(h).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function filHtml(){
  var l=monFil().slice(-40);if(!l.length)return '<p class="hint-text">Pas encore de message.</p>';
  var st=(mode==="player"?mission:createur.envoi.m).steps;
  return '<div class="fil">'+l.map(function(x){return '<div class="bulle'+(x.moi?" moi":"")+'">'+(x.type==="baiser"?"💋 Un baiser":esc(x.x))+'<small>'+(st[x.etape]?"Enveloppe « "+txt(st[x.etape].title)+" » · ":"")+heure(x.h)+(x.moi?(x.ok?" · reçu ✓":x.pose?" · l'attend dans son jeu":" · partira dès que vous serez tous les deux sur le jeu"):"")+'</small></div>'}).join("")+'</div>';
}
function majFil(){var z=document.querySelectorAll("[data-fil]");z.forEach(function(e){var h=filHtml();if(e._h!==h){e._h=h;e.innerHTML=h}})}
function composeur(){return '<div class="ecrire"><textarea id="mot-a-ecrire" rows="1" maxlength="300" placeholder="Un mot doux…" aria-label="Ton message"></textarea><button class="btn btn-gold" onclick="envoyerMot()">Envoyer</button></div><div class="btn-row"><button class="btn btn-wine btn-sm" onclick="envoyerBaiser()">💋 Envoyer un baiser</button></div>'}
function quandLu(){return secretJeu()&&coffreLa?"C'est parti : "+autreNom()+" le verra en ouvrant le jeu":"Il partira dès que vous serez tous les deux sur le jeu"}
function envoyerMot(){var t=$("#mot-a-ecrire"),x=t.value.trim();if(!x)return;t.value="";poster("mot",x);toast(enLigne()?"Envoyé ♥":quandLu(),3200)}
function envoyerBaiser(){poster("baiser");baisers(5);toast(enLigne()?"Baiser envoyé 💋":quandLu(),3200)}
function ouvrirFil(){$("#flottant").classList.remove("neuf");fenetre('<h3>Nos messages</h3><p style="text-align:center">'+presenceHtml()+'</p><div data-fil>'+filHtml()+'</div>'+composeur()+'<button class="btn btn-ghost plein" onclick="fermerFen()">Fermer</button>')}
function presenceHtml(){var la=enLigne();return '<span class="etat'+(la?" la":"")+'" data-presence><i></i>'+esc(autreNom())+(la?" est là en ce moment":" n'est pas sur le jeu")+'</span>'}
function majPresence(){document.querySelectorAll("[data-presence]").forEach(function(e){e.outerHTML=presenceHtml()})}

/* ================= 3. côté invité(e) ================= */
function nouvelleMission(m){
  var premiere=!play;mission=ancienne(m);
  if(premiere){entrerJeu();return}
  // la mission a été corrigée : on garde la progression, enveloppe par enveloppe
  ["done","quand","rep"].forEach(function(k){play[k]=m.steps.map(function(_,i){return play[k][i]||(k==="done"?false:k==="rep"?null:0)})});
  majAdresse();garderJeu();toast(esc(mission.from||"On")+" a modifié ton jeu",3500);recuperer();if(play.screen!=="step"){play.screen=play.entree?"journey":"welcome";renderPlayer()}else renderPlayer();
}
function majAdresse(){if(/[#&]c=/.test(location.hash))return;encodeMission(mission).then(function(c){try{history.replaceState(null,"","#"+c)}catch(e){}})}
function entrerJeu(){
  var j=lireM("piste_jeu_"+(mission.code||"sans"));
  if(j&&j.m&&!mission.code&&JSON.stringify(j.m)!==JSON.stringify(mission))j=null; // autre mission, ancien format
  if(j&&j.m&&(j.m.ver||0)>(mission.ver||0))mission=j.m;
  ancienne(mission);play=freshPlay(false);
  if(j){mission.steps.forEach(function(_,i){play.done[i]=!!(j.done||[])[i];play.quand[i]=(j.quand||[])[i]||0;play.rep[i]=(j.rep||[])[i]||null});
    ["avance","entree","current","attempts","hintLevel","essais","fin"].forEach(function(k){if(j[k]!=null)play[k]=j[k]});filJoueur=j.fil||[];
    if(play.entree||play.done.some(Boolean))play.screen="journey"}
  majAdresse();garderJeu();renderPlayer();
  if(mission.code){relier(mission.code);var f=$("#flottant");f.classList.add("on");f.onclick=ouvrirFil}
  recuperer();chercherCorrection();relever();if(!j)reprendreDepot();
}
/* L'invitation est rouverte sur un autre téléphone : on y retrouve la progression déposée */
async function reprendreDepot(){
  var s=mission.coffre;if(!s)return;var t=await prendreRetour(s,"j");if(!t||mission.coffre!==s||play.entree||play.done.some(Boolean))return;
  try{var d=JSON.parse(t),e=d.e;if(!e||!Array.isArray(e.quand)||!e.entree)return;
    mission.steps.forEach(function(_,i){play.quand[i]=+e.quand[i]||0;play.done[i]=!!play.quand[i];play.rep[i]=propreRep((e.rep||[])[i])});play.entree=true;play.fin=!!e.fin;play.screen="journey";
    (d.fil||[]).forEach(function(x){if(!filJoueur.some(function(y){return y.mid===x.mid}))filJoueur.push(Object.assign({},x,{moi:true,ok:false,pose:true}))});
    garderJeu();renderPlayer();toast("Je t'ai remis là où tu en étais",3500)}catch(x){}
}
/* L'invitation a peut-être été corrigée depuis : on regarde dans le coffre */
async function chercherCorrection(){
  if(!mission.coffre)return;var t=await prendreCoffre(mission.coffre,"m");if(!t)return;
  try{var m=JSON.parse(t);if(Array.isArray(m.steps)&&m.steps.length&&(m.ver||0)>(mission.ver||0))nouvelleMission(m)}catch(e){}
}
/* Les rappels : un fichier de calendrier avec une alerte à chaque ouverture encore à venir */
function boutonRappels(){return mode==="player"&&mission.steps.some(function(s,i){return ouvreA(mission,i)>new Date()})?'<button type="button" class="btn btn-sm" id="btn-rappels" style="align-self:flex-start;margin-top:12px">🔔 Me prévenir aux bons moments</button>':""}
function brancherRappels(){var b=$("#btn-rappels");if(b)b.onclick=function(){calendrier(mission,"💌 Une enveloppe s'ouvre pour toi","Rouvre ton invitation.","mes-enveloppes.ics")}}
function calendrier(m,titre,note,fichier){
  var f=function(d){return d.toISOString().replace(/[-:]|\.\d+/g,"")},l=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Jeu de piste a deux//FR"],p=function(t){return String(t).replace(/[\\;,]/g,"\\$&").replace(/\n/g," ")};
  m.steps.forEach(function(s,i){var d=ouvreA(m,i);if(d<new Date())return;
    l.push("BEGIN:VEVENT","UID:piste-"+(m.code||"x")+"-"+fichier+"-"+i+"@jeux","SEQUENCE:"+(m.ver||0),"DTSTAMP:"+f(new Date()),"DTSTART:"+f(d),"DTEND:"+f(new Date(+d+9e5)),"SUMMARY:"+p(titre),"DESCRIPTION:"+p(note),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+p(titre),"TRIGGER:PT0M","END:VALARM","END:VEVENT")});
  l.push("END:VCALENDAR");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([l.join("\r\n")+"\r\n"],{type:"text/calendar"}));a.download=fichier;document.body.appendChild(a);a.click();a.remove();toast("Ouvre le fichier, puis touche « Ajouter tout »",4500);
}
/* La fin à distance : on n'accepte qu'une vraie adresse web ou un numéro de téléphone */
function boutonAppel(x){
  x=String(x||"").trim();var st=' style="font-size:1.05rem;padding:15px 30px"';
  if(/^(facetime|meet|zoom|wa|call|teams|discord)\.[\w.-]+\//i.test(x))x="https://"+x;
  if(/^https:\/\//i.test(x))return '<a class="btn btn-gold" href="'+esc(x)+'" target="_blank" rel="noopener"'+st+'>✆ Rejoindre l\'appel</a>';
  if(/^\+?[\d .()-]{6,20}$/.test(x))return '<a class="btn btn-gold" href="tel:'+x.replace(/[^\d+]/g,"")+'"'+st+'>✆ M\'appeler</a>';
  return '<span class="note">✆ Garde ton téléphone près de toi : je t\'appelle à l\'heure dite.</span>';
}

/* ================= 4. le suivi en direct (la personne qui invite) ================= */
function renderSuivi(){
  var E=createur.envoi;mode="suivi";decalage=0;mission=E.m;relier(mission.code);relever();$("#flottant").classList.remove("on");
  ECRAN.h='<div class="stage"><img class="bg" src="'+PHOTOS.cle.src+'" alt=""><div class="veil"></div><div class="content top"><p class="eyebrow">Suivi et réponses</p><h2>Le jeu '+deNom(mission.to)+'</h2><p style="margin:12px 0 0">'+presenceHtml()+'</p>'
  +'<div id="suivi-dyn"></div><h3 style="font-size:1.6rem;margin-top:26px">Nos messages</h3><div data-fil>'+filHtml()+'</div>'+composeur()
  +'<div class="btn-row" style="margin-top:28px"><button class="btn btn-sm" onclick="retourEditeur()">Retour à l\'éditeur</button><button class="btn btn-sm" id="btn-relever">Actualiser</button><button class="btn btn-sm" onclick="repartager()">Renvoyer l\'invitation</button>'+(E.sur?'<button class="btn btn-sm btn-ghost" id="btn-vider">Effacer du coffre</button>':"")+'</div></div></div>';
  majSuivi();window.scrollTo(0,0);$("#btn-relever").onclick=async function(){this.disabled=true;await relever();this.disabled=false;toast(coffreLa?"C'est à jour":"Pas de connexion au coffre. Réessaie.")};
  if($("#btn-vider"))$("#btn-vider").onclick=async function(){if(!this._sur){this._sur=1;return toast("Son lien ne marchera plus sur un nouveau téléphone. Touche encore pour effacer.",4500)}if(await viderCoffre(E)){E.sur=false;E.pose={};garderCreateur();toast("Le coffre est vide");renderSuivi()}else toast("Je n'ai pas pu l'effacer. Réessaie.")};
}
function majSuivi(){
  var z=$("#suivi-dyn");if(!z)return;var E=createur.envoi,e=E.etat,st=E.m.steps,q=e?e.quand:[],n=q.filter(Boolean).length,suiv=st.findIndex(function(_,i){return !q[i]});
  var peut=suiv>=0&&ouvreA(E.m,suiv)>new Date()&&E.avance.indexOf(suiv)<0;
  z.innerHTML=ac('<div class="progress"><i style="width:'+Math.round(n/st.length*100)+'%"></i></div><p style="color:var(--muted);margin:0">'
  +(!e?"Pas encore de nouvelles. Ses réponses s'afficheront ici dès qu'[elle|il] ouvrira son invitation.":e.fin?"[Elle|Il] a découvert le secret ♥":n===st.length?"Toutes les enveloppes sont ouvertes !":n+" / "+st.length+" enveloppes ouvertes"+(e.entree?"":" · invitation reçue"))+' · rendez-vous '+esc(heureRel(rdv(E.m),new Date()))+(e&&e.vu&&!enLigne()?'<br><small>Dernières nouvelles '+esc(heureRel(new Date(e.vu),new Date()))+'</small>':"")+'</p>'+etatPhotos(E)+'<h3 style="font-size:1.6rem;margin-top:22px">Ses réponses</h3><div class="env-list">'
  +st.map(function(s,i){
    var fait=!!q[i],la=!fait&&e&&e.cours===i&&enLigne(),ouv=!fait&&i===suiv&&!peut,sub=fait?"Réussie"+(q[i]>1?" à "+heure(q[i]):""):la?"[Elle|Il] est dessus en ce moment…":ouv?"Ouverte, en attente":ouvreA(E.m,i)<=new Date()?"Pas encore ouverte":"S'ouvre "+heureRel(ouvreA(E.m,i),new Date());
    var r=e&&e.rep&&e.rep[i]||{},q2=s.type!=="defi"&&s.type!=="mot",bonne=txt(String(s.answer).split(";")[0]),ess=r.e&&r.e.length?r.e:la||ouv&&e&&e.cours===i?e.essais:[],aide=r.a||(!fait&&e&&e.cours===i?e.aide:0);
    var mots=E.fil.filter(function(x){return !x.moi&&x.type==="mot"&&x.etape===i}).map(function(x){return esc(x.x)}).join("<br>")||(!q2&&r.x?esc(r.x):"");
    if(q2&&s.question)sub+='<br><i>'+txt(s.question)+'</i>';
    if(fait&&q2)sub+='<span class="rep">'+(r.x?"« "+esc(r.x)+" »":aide>1?"[Elle|Il] a demandé la réponse : « "+bonne+" »":"[Elle|Il] a trouvé : « "+bonne+" »")+'</span>';
    else if(mots)sub+='<span class="rep">« '+mots+' »</span>';
    else if(fait&&s.type==="defi")sub+="<br>[Elle|Il] n'a pas laissé de mot";
    if(ess.length)sub+="<br>"+(fait?"Avant, [elle|il] a essayé : ":"A essayé : ")+ess.map(function(x){return "« "+esc(x)+" »"}).join(", ");
    if(aide&&!(fait&&aide>1&&!r.x))sub+="<br>"+(aide>1?"A demandé la réponse":"A demandé un coup de pouce");
    if(!fait&&q2)sub+="<br>Réponse attendue : "+bonne;
    return '<div class="env suivi-env '+(fait?"done":la||ouv?"avail":"locked")+'"><span class="seal">'+(fait?"✓":i+1)+'</span><span class="what"><b>'+txt(s.title)+'</b><small>'+sub.replace("</span><br>","</span>")+'</small></span>'+(s.fragment?'<span class="frag">'+txt(s.fragment)+'</span>':"")+'</div>'}).join("")+'</div>'
  +(peut?'<button class="btn btn-wine" onclick="ouvrirEnAvance('+suiv+')">Ouvrir l\'enveloppe '+(suiv+1)+' maintenant</button>':""));
}
function ouvrirEnAvance(i){createur.envoi.avance.push(i);garderCreateur();battre();deposerBientot();majSuivi();toast(enLigne()?"C'est ouvert ♥":"Elle s'ouvrira dès que l'autre sera sur le jeu",3500)}
function retourEditeur(){
  // le brouillon correspond à un autre jeu envoyé : on le remet au premier plan
  var b=createur.brouillon,E=b&&b.code&&(createur.anciens||[]).find(function(x){return x.m.code===b.code});if(E)activer(E);
  mission=reprendreBrouillon(createur.brouillon||JSON.parse(JSON.stringify(createur.envoi.m)));renderEditor();window.scrollTo(0,0)}
async function repartager(){var E=createur.envoi,l=location.origin+location.pathname+"#"+(E.sur?"salon="+E.m.code+"&c="+E.m.coffre:await encodeMission(E.m));var t=createur.envoi.m.to+", ton invitation t'attend ♥\n\n"+l;if(navigator.share)navigator.share({text:t}).catch(function(){});else copyText(t,"Invitation copiée")}

/* ================= 5. l'envoi ================= */
function pageEditeur(){$("#flottant").classList.remove("on");if(createur&&createur.envoi)relier(createur.envoi.m.code)}
/* La carte du premier onglet : elle reste là, même après le rendez-vous, pour relire les réponses */
function carteEnvoyee(){
  var E=createur.envoi;if(!E)return retrouver();var n=E.etat?E.etat.quand.filter(Boolean).length:0,passe=rdv(E.m)<new Date();
  return '<div class="partie-lancee"><b>Le jeu '+deNom(E.m.to)+(passe?"":" est en route")+'</b><p>'+n+' / '+E.m.steps.length+' enveloppes ouvertes, '+(passe?"rendez-vous passé":"rendez-vous "+esc(heureRel(rdv(E.m),new Date())))+'.</p><button class="btn btn-gold btn-sm" onclick="renderSuivi()">Voir ses réponses</button></div>'+retrouver();
}
function retrouver(){return '<p class="retrouver"><button type="button" onclick="demanderLien()">Retrouver un jeu déjà envoyé</button></p>'}
/* Autre navigateur, autre téléphone, ou jeu remplacé : le lien de l'invitation suffit pour revoir les réponses */
function demanderLien(){
  var l=createur.anciens||[];
  fenetre('<h3>Retrouver un jeu</h3>'+(l.length?'<h4>Tes jeux précédents</h4>'+l.map(function(E,i){return '<button class="btn plein" data-ancien="'+i+'">'+esc(E.m.to)+', '+esc(jourFr(rdv(E.m),true))+'</button>'}).join(""):"")+'<h4>Avec le lien</h4><p>Colle le lien de l\'invitation que tu as envoyée (il est dans votre conversation).</p><textarea id="lien-jeu" rows="3" aria-label="Le lien de l\'invitation" placeholder="https://…"></textarea><button class="btn btn-gold plein" id="btn-lien">Voir ses réponses</button><button class="btn btn-ghost plein" onclick="fermerFen()">Fermer</button>');
  document.querySelectorAll("[data-ancien]").forEach(function(b){b.onclick=function(){activer(createur.anciens[+b.dataset.ancien]);fermerFen();renderSuivi()}});
  $("#btn-lien").onclick=async function(){
    this.disabled=true;var E=await jeuDuLien($("#lien-jeu").value);if($("#btn-lien"))$("#btn-lien").disabled=false;
    if(!E)return toast("Je ne trouve pas ce jeu. Colle le lien entier, sans le couper.",4500);activer(E);fermerFen();renderSuivi();
  };
}
async function jeuDuLien(t){
  var c=t.match(/[#&]c=([A-Za-z0-9\-_]{24})/),l=t.match(/#([zm])=([A-Za-z0-9\-_]+)/),m=null;
  try{if(l)m=await decodeMission(l[1],l[2]);else if(c)m=JSON.parse(await prendreCoffre(c[1],"m"))}catch(e){}
  if(!m||!Array.isArray(m.steps)||!m.steps.length)return null;ancienne(m);
  var connu=[createur.envoi].concat(createur.anciens||[]).find(function(E){return E&&m.code&&E.m.code===m.code});
  return connu||{m:m,etat:null,avance:[],fil:[],pose:{},sur:!!c};
}
/* Mettre un jeu envoyé au premier plan ; l'autre rejoint les jeux précédents */
function activer(E){
  if(!E||E===createur.envoi)return;var l=(createur.anciens||[]).filter(function(x){return x!==E});
  if(createur.envoi)l.unshift(createur.envoi);createur.anciens=l.slice(0,6);createur.envoi=E;garderCreateur();
}
/* Avant d'envoyer : un code pour relier les téléphones, un secret pour le coffre,
   les photos utilisées, et un numéro de version pour les corrections */
async function preparerEnvoi(){
  var E=envoyee();
  if(!mission.code||!E){var l="ABCDEFGHJKLMNPQRSTUVWXYZ";mission.code=Array.from(crypto.getRandomValues(new Uint32Array(8)),function(x){return l[x%24]}).join("");mission.ver=0;E=null}
  if(!mission.coffre)mission.coffre=enBase64(crypto.getRandomValues(new Uint8Array(18)));
  if(!mission.parti){mission.parti=+depart(mission);if(mission.debut==="envoi")planifier()} // le départ est maintenant fixé
  mission.photos={};photosDe(mission).forEach(function(id){var p=(createur.galerie||[]).find(function(x){return x.id===id});if(p)mission.photos[id]={x:p.x,y:p.y,v:p.v}});
  var sans=function(m){return JSON.stringify(Object.assign({},m,{ver:0}))};if(!E||sans(E.m)!==sans(mission))mission.ver=(mission.ver||0)+1;
  var copie=JSON.parse(JSON.stringify(mission));if(E)E.m=copie;else activer({m:copie,etat:null,avance:[],fil:[],pose:{}});
  createur.brouillon=mission;garderCreateur();await relier(mission.code);battre();
}
function afficherQr(E){
  try{var q=qrcode(0,"M");q.addData(location.origin+location.pathname+"#salon="+mission.code+"&c="+mission.coffre);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:6,margin:1,scalable:true})}catch(e){$("#qr").innerHTML=""}
  $("#le-code").textContent=mission.code.slice(0,4)+" "+mission.code.slice(4);
}
function regles(){
  fenetre('<h3>Comment jouer ?</h3><h4>1. Le rendez-vous</h4><p>Choisis le lieu (ou un appel à distance), le jour et l\'heure. Les enveloppes se répartissent toutes seules entre ton envoi et le rendez-vous, avec une pause la nuit. Exemple : tu envoies le 28 à 20 h pour le 29 à 10 h, la moitié s\'ouvre le soir et le reste au matin.</p>'
  +'<h4>2. Les enveloppes</h4><p>Une question, un choix, un mot de passe, un défi, une photo floue qui se précise à chaque erreur, ou un simple message. Tu peux fixer l\'heure de l\'une d\'elles : les autres se replacent autour.</p>'
  +'<h4>3. Le style</h4><p>Mets tes propres photos et change tous les textes. Les mots comme {quand} s\'adaptent : « ce soir », « demain matin »…</p>'
  +'<h4>4. L\'envoi</h4><p>Vérifie avec l\'aperçu, où tu peux avancer l\'heure. Puis envoie le lien, ou fais scanner le QR code.</p>'
  +'<h4>L\'autre joue</h4><p>Chaque enveloppe s\'ouvre à son heure. Bloqué ? Un appui donne un coup de pouce, un deuxième donne la réponse. Chaque réussite rapporte un fragment du secret.</p>'
  +'<h4>Tu vois ses réponses</h4><p>Dans l\'onglet « Rendez-vous », touche « Voir ses réponses » : ce que l\'autre a répondu, ses essais et ses mots t\'attendent là, même si vous n\'êtes jamais connectés en même temps. Tu peux aussi ouvrir une enveloppe en avance, envoyer un mot ou un baiser.</p>'
  +'<h4>La révélation</h4><p>Une fois tout trouvé, l\'adresse ou l\'appel apparaît. S\'il manque des réponses, le secret se dévoile quand même un peu avant l\'heure : personne ne rate le rendez-vous.</p><button class="btn btn-gold plein" onclick="fermerFen()">Compris !</button>');
}

/* ================= 6. le démarrage ================= */
async function demarrer(){
  lireCreateur();
  $("#voile").addEventListener("click",function(e){if(e.target===this)fermerFen()});
  addEventListener("hashchange",function(){location.reload()});
  document.addEventListener("visibilitychange",function(){if(document.hidden)deposer();else{battre();relever();if(mode==="suivi")majSuivi();if(mode==="player"&&play){if(play.screen==="journey")renderPlayer();recuperer();chercherCorrection()}}});
  setInterval(function(){majPresence();if(mode==="suivi")majSuivi()},2500);
  // on relève la boîte aux lettres : souvent pendant le suivi, plus rarement ailleurs ; inutile quand l'autre est là en direct
  setInterval(function(){if(document.hidden||mode==="preview")return;deposer();if(!enLigne()&&Date.now()-releveA>(mode==="suivi"?14000:40000))relever()},5000);
  var h=location.hash,c=h.match(/[#&]c=([A-Za-z0-9\-_]{24})/),l=h.match(/[#&]([zm])=([A-Za-z0-9\-_]+)/),s=h.match(/[#&]salon=([A-Za-z]{8})/);
  if(l){
    try{
      var m=await decodeMission(l[1],l[2]);if(!m||!Array.isArray(m.steps)||!m.steps.length)throw new Error("vide");
      mission=ancienne(m);mode="player";play=null;entrerJeu();
      var p=h.match(/[#&]p=([0-9,]+)/); // progression notée dans un lien de l'ancienne version
      if(p){p[1].split(",").forEach(function(n){if(play.done[+n]!==undefined)play.done[+n]=true});play.screen="journey";garderJeu();renderPlayer()}
    }catch(e){renderBrokenLink()}
    return;
  }
  if(s){
    var code=s[1].toUpperCase(),j=lireM("piste_jeu_"+code);mode="player";play=null;
    if(j&&j.m){mission=j.m;entrerJeu();return}
    if(c){var t=await prendreCoffre(c[1],"m");if(t)try{mission=ancienne(JSON.parse(t));entrerJeu();return}catch(e){}}
    ECRAN.h='<div class="stage"><img class="bg" src="'+PHOTOS.enveloppe.src+'" alt=""><div class="veil"></div><div class="content"><p class="eyebrow">Jeu de piste à deux</p><h1>Ton invitation<br>arrive…</h1><p class="lede">Garde cette page ouverte. Celle de la personne qui t\'invite doit l\'être aussi.</p></div></div>';
    relier(code);return;
  }
  renderEditor();relever();
}
