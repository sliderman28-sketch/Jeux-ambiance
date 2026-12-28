"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — la liaison entre les deux téléphones
   - la personne qui invite suit la journée en direct, ouvre une enveloppe
     en avance, envoie un mot ou un baiser ;
   - la personne invitée reçoit tout cela et peut répondre.
   Le jeu marche aussi sans cette liaison : la mission entière est dans le lien.
   Si l'autre téléphone n'est pas là, les messages attendent et partent
   dès que les deux pages sont ouvertes en même temps.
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
  ecrireM("piste_jeu_"+(mission.code||"sans"),{m:mission,done:play.done,quand:play.quand,avance:play.avance,entree:play.entree,current:play.current,attempts:play.attempts,hintLevel:play.hintLevel,essais:play.essais,fin:play.fin||play.screen==="reveal",fil:filJoueur,maj:Date.now()});
  if(play.screen==="reveal")play.fin=true;
  battre();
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
/* Toutes les 3 secondes : chacun dit où il en est, et renvoie ce qui n'est pas encore arrivé */
function battre(){
  if(!NET.canal)return;
  if(mode==="player"){
    if(!play)envoyer({t:"mission?"});
    else envoyer({t:"etat",e:{quand:play.quand.map(function(q,i){return play.done[i]?(q||1):0}),cours:play.screen==="step"?play.current:-1,aide:play.hintLevel,essais:play.essais,entree:!!play.entree,fin:!!play.fin,ver:mission.ver||0,ph:mission.photos?Object.keys(mission.photos).length-manquantes().length:0}});
  }else if(createur.envoi)envoyer({t:"la",ver:createur.envoi.m.ver,avance:createur.envoi.avance});
  if(enLigne())monFil().forEach(function(x){if(x.moi&&!x.ok)envoyer({t:"msg",x:{mid:x.mid,type:x.type,x:x.x,etape:x.etape,h:x.h}})});
  majPresence();reclamer();
}
/* Mettre un message en route : il part tout de suite, ou dès que l'autre sera là */
function poster(type,x,etape){
  if(!mission.code&&mode==="player")return;
  monFil().push({mid:Math.random().toString(36).slice(2),moi:true,type:type,x:String(x||"").slice(0,300),etape:etape==null?-1:etape,h:Date.now(),ok:false});
  garderFil();battre();majFil();
}
function recevoir(m){
  if(!m||m.id===NET.id||m.role===(mode==="player"?"J":"C"))return;
  var avant=enLigne();NET.vu=Date.now();
  if(!avant){majPresence();setTimeout(battre,50)}
  if(m.t==="ok"){monFil().forEach(function(x){if(x.mid===m.mid)x.ok=true});garderFil2();majFil();return}
  if(m.t==="msg"&&m.x&&m.x.mid){
    envoyer({t:"ok",mid:m.x.mid});var f=monFil();if(f.some(function(x){return x.mid===m.x.mid}))return; // déjà reçu
    f.push({mid:String(m.x.mid),moi:false,type:m.x.type==="baiser"?"baiser":"mot",x:String(m.x.x||"").slice(0,300),etape:+m.x.etape,h:+m.x.h||Date.now()});
    garderFil2();annoncer(f[f.length-1]);majFil();return;
  }
  if(mode==="player"){
    if(m.t==="la"){
      if(play&&Array.isArray(m.avance)){var neuves=m.avance.filter(function(i){return play.avance.indexOf(i)<0});
        if(neuves.length){play.avance=m.avance.slice();garderFil2();if(neuves.some(function(i){return !play.done[i]})){tinte([659,784,988]);toast("💌 "+(mission.from||"On")+" t'ouvre une enveloppe en avance !",4500);if(play.screen==="journey")renderPlayer()}}}
      if(!play||m.ver>(mission.ver||0))envoyer({t:"mission?"});
    }
    if(m.t==="photo")return morceauRecu(m);
    if(m.t==="mission"&&m.m&&Array.isArray(m.m.steps)&&m.m.steps.length&&(!play||m.m.ver>(mission.ver||0)))nouvelleMission(m.m);
  }else if(createur.envoi){
    if(m.t==="mission?")envoyer({t:"mission",m:createur.envoi.m});
    if(m.t==="photo?")return servirPhoto(m);
    if(m.t==="etat"&&m.e&&Array.isArray(m.e.quand)){
      var E=createur.envoi,a=E.etat,n=m.e;
      // on ne perd jamais une étape déjà réussie, même si l'autre a rouvert le lien ailleurs
      E.etat={quand:E.m.steps.map(function(_,i){return +n.quand[i]||(a&&a.quand[i])||0}),cours:+n.cours,aide:+n.aide||0,essais:(n.essais||[]).slice(0,5).map(String),entree:!!n.entree,fin:!!n.fin||!!(a&&a.fin),ph:+n.ph||0,vu:Date.now()};
      var g=E.etat.quand.filter(Boolean).length,av=a?a.quand.filter(Boolean).length:0;
      if(JSON.stringify([a&&a.quand,a&&a.cours,a&&a.aide,a&&a.essais,a&&a.entree,a&&a.fin,a&&a.ph])!==JSON.stringify([E.etat.quand,E.etat.cours,E.etat.aide,E.etat.essais,E.etat.entree,E.etat.fin,E.etat.ph])){
        garderCreateur();if(mode==="suivi")majSuivi();if($("#etat-ph"))$("#etat-ph").innerHTML=etatPhotos(E);
        if(g>av){tinte([523,659,784]);toast((E.m.to||"L'autre")+" a ouvert l'enveloppe "+g+" sur "+E.m.steps.length+" ♥",4000)}
        else if(E.etat.fin&&!(a&&a.fin))toast((E.m.to||"L'autre")+" vient de découvrir le secret ♥",5000);
        else if(E.etat.aide>(a?a.aide:0))toast((E.m.to||"L'autre")+" demande de l'aide",4000);
      }
    }
  }
}
function garderFil2(){if(mode==="player"&&play){var j=lireM("piste_jeu_"+(mission.code||"sans"))||{};j.fil=filJoueur;j.avance=play.avance;ecrireM("piste_jeu_"+(mission.code||"sans"),Object.assign({m:mission,done:play.done,quand:play.quand},j))}else if(mode!=="player")garderCreateur()}
function autreNom(){return mode==="player"?(mission.from||"Ton amour"):(createur.envoi.m.to||"Ton amour")}
/* Un message arrive : on le montre en grand, sauf si on est en train d'écrire */
function annoncer(x){
  tinte([784,1047]);try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
  if(x.type==="baiser"){baisers();toast("💋 "+autreNom()+" t'envoie un baiser",3500);return}
  if(mode==="suivi"){toast("💌 "+autreNom()+" t'a écrit");return}
  var a=document.activeElement;
  if(mode!=="player"||(a&&/INPUT|TEXTAREA/.test(a.tagName))||$("#voile").classList.contains("on")){toast("💌 Un mot de "+autreNom());$("#flottant").classList.add("neuf");return}
  fenetre('<h3>💌 Un mot de '+esc(autreNom())+'</h3><p class="grand-mot">'+esc(x.x)+'</p><button class="btn btn-gold plein" onclick="ouvrirFil()">Répondre</button><button class="btn plein" onclick="fermerFen()">Fermer</button>');
}
/* « d'Inès », « de Camille » */
function deNom(n){return (/^([aeiouàâäéèêëîïôöùûüœæ]|y[^aeiouéèê])/i.test(n)?"d'":"de ")+esc(n)}
function heure(h){return new Date(h).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function filHtml(){
  var l=monFil().slice(-40);if(!l.length)return '<p class="hint-text">Pas encore de message.</p>';
  var st=(mode==="player"?mission:createur.envoi.m).steps;
  return '<div class="fil">'+l.map(function(x){return '<div class="bulle'+(x.moi?" moi":"")+'">'+(x.type==="baiser"?"💋 Un baiser":esc(x.x))+'<small>'+(st[x.etape]?"Enveloppe « "+txt(st[x.etape].title)+" » · ":"")+heure(x.h)+(x.moi?(x.ok?" · reçu ✓":" · partira dès que vous serez tous les deux sur le jeu"):"")+'</small></div>'}).join("")+'</div>';
}
function majFil(){var z=document.querySelectorAll("[data-fil]");z.forEach(function(e){var h=filHtml();if(e._h!==h){e._h=h;e.innerHTML=h}})}
function composeur(){return '<div class="ecrire"><textarea id="mot-a-ecrire" rows="1" maxlength="300" placeholder="Un mot doux…" aria-label="Ton message"></textarea><button class="btn btn-gold" onclick="envoyerMot()">Envoyer</button></div><div class="btn-row"><button class="btn btn-wine btn-sm" onclick="envoyerBaiser()">💋 Envoyer un baiser</button></div>'}
function envoyerMot(){var t=$("#mot-a-ecrire"),x=t.value.trim();if(!x)return;t.value="";poster("mot",x);toast(enLigne()?"Envoyé ♥":"Il partira dès que vous serez tous les deux sur le jeu",3200)}
function envoyerBaiser(){poster("baiser");baisers(5);toast(enLigne()?"Baiser envoyé 💋":"Il partira dès que vous serez tous les deux sur le jeu",3200)}
function ouvrirFil(){$("#flottant").classList.remove("neuf");fenetre('<h3>Nos messages</h3><p style="text-align:center">'+presenceHtml()+'</p><div data-fil>'+filHtml()+'</div>'+composeur()+'<button class="btn btn-ghost plein" onclick="fermerFen()">Fermer</button>')}
function presenceHtml(){var la=enLigne();return '<span class="etat'+(la?" la":"")+'" data-presence><i></i>'+esc(autreNom())+(la?" est là en ce moment":" n'est pas sur le jeu")+'</span>'}
function majPresence(){document.querySelectorAll("[data-presence]").forEach(function(e){e.outerHTML=presenceHtml()})}

/* ================= 3. côté invité(e) ================= */
function nouvelleMission(m){
  var premiere=!play;mission=ancienne(m);
  if(premiere){entrerJeu();return}
  // la mission a été corrigée : on garde la progression, enveloppe par enveloppe
  ["done","quand"].forEach(function(k){play[k]=m.steps.map(function(_,i){return play[k][i]||(k==="done"?false:0)})});
  majAdresse();garderJeu();toast(esc(mission.from||"On")+" a modifié ton jeu",3500);recuperer();if(play.screen!=="step"){play.screen=play.entree?"journey":"welcome";renderPlayer()}else renderPlayer();
}
function majAdresse(){if(/[#&]c=/.test(location.hash))return;encodeMission(mission).then(function(c){try{history.replaceState(null,"","#"+c)}catch(e){}})}
function entrerJeu(){
  var j=lireM("piste_jeu_"+(mission.code||"sans"));
  if(j&&j.m&&!mission.code&&JSON.stringify(j.m)!==JSON.stringify(mission))j=null; // autre mission, ancien format
  if(j&&j.m&&(j.m.ver||0)>(mission.ver||0))mission=j.m;
  ancienne(mission);play=freshPlay(false);
  if(j){mission.steps.forEach(function(_,i){play.done[i]=!!(j.done||[])[i];play.quand[i]=(j.quand||[])[i]||0});
    ["avance","entree","current","attempts","hintLevel","essais","fin"].forEach(function(k){if(j[k]!=null)play[k]=j[k]});filJoueur=j.fil||[];
    if(play.entree||play.done.some(Boolean))play.screen="journey"}
  majAdresse();garderJeu();renderPlayer();
  if(mission.code){relier(mission.code);var f=$("#flottant");f.classList.add("on");f.onclick=ouvrirFil}
  recuperer();chercherCorrection();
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
  var E=createur.envoi;mode="suivi";decalage=0;mission=E.m;relier(mission.code);$("#flottant").classList.remove("on");
  ECRAN.h='<div class="stage"><img class="bg" src="'+PHOTOS.cle.src+'" alt=""><div class="veil"></div><div class="content top"><p class="eyebrow">En direct</p><h2>Le jeu '+deNom(mission.to)+'</h2><p style="margin:12px 0 0">'+presenceHtml()+'</p>'
  +'<div id="suivi-dyn"></div><h3 style="font-size:1.6rem;margin-top:26px">Nos messages</h3><div data-fil>'+filHtml()+'</div>'+composeur()
  +'<div class="btn-row" style="margin-top:28px"><button class="btn btn-sm" onclick="retourEditeur()">Retour à l\'éditeur</button><button class="btn btn-sm" onclick="repartager()">Renvoyer l\'invitation</button>'+(E.sur?'<button class="btn btn-sm btn-ghost" id="btn-vider">Effacer du coffre</button>':"")+'</div></div></div>';
  majSuivi();window.scrollTo(0,0);
  if($("#btn-vider"))$("#btn-vider").onclick=async function(){if(!this._sur){this._sur=1;return toast("Son lien ne marchera plus sur un nouveau téléphone. Touche encore pour effacer.",4500)}if(await viderCoffre(E)){E.sur=false;E.pose={};garderCreateur();toast("Le coffre est vide");renderSuivi()}else toast("Je n'ai pas pu l'effacer. Réessaie.")};
}
function majSuivi(){
  var z=$("#suivi-dyn");if(!z)return;var E=createur.envoi,e=E.etat,st=E.m.steps,q=e?e.quand:[],n=q.filter(Boolean).length,suiv=st.findIndex(function(_,i){return !q[i]});
  var peut=suiv>=0&&ouvreA(E.m,suiv)>new Date()&&E.avance.indexOf(suiv)<0;
  z.innerHTML=ac('<div class="progress"><i style="width:'+Math.round(n/st.length*100)+'%"></i></div><p style="color:var(--muted);margin:0">'
  +(!e?"[Elle|Il] n'a pas encore ouvert son invitation.":e.fin?"[Elle|Il] a découvert le secret ♥":n===st.length?"Toutes les enveloppes sont ouvertes !":n+" / "+st.length+" enveloppes ouvertes"+(e.entree?"":" · invitation reçue"))+' · rendez-vous '+esc(heureRel(rdv(E.m),new Date()))+'</p>'+etatPhotos(E)+'<div class="env-list">'
  +st.map(function(s,i){
    var fait=!!q[i],la=!fait&&e&&e.cours===i&&enLigne(),ouv=!fait&&i===suiv&&!peut,sub=fait?"Réussie"+(q[i]>1?" à "+heure(q[i]):""):la?"[Elle|Il] est dessus en ce moment…":ouv?"Ouverte, en attente":"S'ouvre "+heureRel(ouvreA(E.m,i),new Date());
    if(la||ouv&&e&&e.cours===i){if(e.essais.length)sub+="<br>A essayé : "+e.essais.map(function(x){return "« "+esc(x)+" »"}).join(", ");if(e.aide)sub+="<br>"+(e.aide>1?"A demandé la réponse":"A demandé un coup de pouce")}
    if(!fait&&s.type!=="defi"&&s.type!=="mot")sub+="<br>Réponse : "+txt(String(s.answer).split(";")[0]);
    return '<div class="env suivi-env '+(fait?"done":la||ouv?"avail":"locked")+'"><span class="seal">'+(fait?"✓":i+1)+'</span><span class="what"><b>'+txt(s.title)+'</b><small>'+sub+'</small></span>'+(s.fragment?'<span class="frag">'+txt(s.fragment)+'</span>':"")+'</div>'}).join("")+'</div>'
  +(peut?'<button class="btn btn-wine" onclick="ouvrirEnAvance('+suiv+')">Ouvrir l\'enveloppe '+(suiv+1)+' maintenant</button>':""));
}
function ouvrirEnAvance(i){createur.envoi.avance.push(i);garderCreateur();battre();majSuivi();toast(enLigne()?"C'est ouvert ♥":"Elle s'ouvrira dès que l'autre sera sur le jeu",3500)}
function retourEditeur(){mission=reprendreBrouillon(createur.brouillon||JSON.parse(JSON.stringify(createur.envoi.m)));renderEditor();window.scrollTo(0,0)}
async function repartager(){var E=createur.envoi,l=location.origin+location.pathname+"#"+(E.sur?"salon="+E.m.code+"&c="+E.m.coffre:await encodeMission(E.m));var t=createur.envoi.m.to+", ton invitation t'attend ♥\n\n"+l;if(navigator.share)navigator.share({text:t}).catch(function(){});else copyText(t,"Invitation copiée")}

/* ================= 5. l'envoi ================= */
function pageEditeur(){$("#flottant").classList.remove("on");if(createur&&createur.envoi)relier(createur.envoi.m.code)}
function carteEnvoyee(){var E=createur.envoi;if(!E||rdv(E.m)<new Date(Date.now()-864e5))return "";return '<div class="partie-lancee"><b>Le jeu '+deNom(E.m.to)+' est en route</b><p>'+E.m.steps.length+' enveloppes, rendez-vous '+esc(heureRel(rdv(E.m),new Date()))+'.</p><button class="btn btn-gold btn-sm" onclick="renderSuivi()">Suivre en direct</button></div>'}
/* Avant d'envoyer : un code pour relier les téléphones, un secret pour le coffre,
   les photos utilisées, et un numéro de version pour les corrections */
async function preparerEnvoi(){
  var E=envoyee();
  if(!mission.code||!E){var l="ABCDEFGHJKLMNPQRSTUVWXYZ";mission.code=Array.from(crypto.getRandomValues(new Uint32Array(8)),function(x){return l[x%24]}).join("");mission.ver=0;E=null}
  if(!mission.coffre)mission.coffre=enBase64(crypto.getRandomValues(new Uint8Array(18)));
  if(!mission.parti){mission.parti=+depart(mission);if(mission.debut==="envoi")planifier()} // le départ est maintenant fixé
  mission.photos={};photosDe(mission).forEach(function(id){var p=(createur.galerie||[]).find(function(x){return x.id===id});if(p)mission.photos[id]={x:p.x,y:p.y,v:p.v}});
  var sans=function(m){return JSON.stringify(Object.assign({},m,{ver:0}))};if(!E||sans(E.m)!==sans(mission))mission.ver=(mission.ver||0)+1;
  var copie=JSON.parse(JSON.stringify(mission));if(E)E.m=copie;else createur.envoi={m:copie,etat:null,avance:[],fil:[],pose:{}};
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
  +'<h4>Tu suis en direct</h4><p>Quand vos deux pages sont ouvertes, tu vois où en est la partie. Tu peux ouvrir une enveloppe en avance, envoyer un mot ou un baiser.</p>'
  +'<h4>La révélation</h4><p>Une fois tout trouvé, l\'adresse ou l\'appel apparaît. S\'il manque des réponses, le secret se dévoile quand même un peu avant l\'heure : personne ne rate le rendez-vous.</p><button class="btn btn-gold plein" onclick="fermerFen()">Compris !</button>');
}

/* ================= 6. le démarrage ================= */
async function demarrer(){
  lireCreateur();
  $("#voile").addEventListener("click",function(e){if(e.target===this)fermerFen()});
  addEventListener("hashchange",function(){location.reload()});
  document.addEventListener("visibilitychange",function(){if(!document.hidden){battre();if(mode==="suivi")majSuivi();if(mode==="player"&&play){if(play.screen==="journey")renderPlayer();recuperer();chercherCorrection()}}});
  setInterval(function(){majPresence();if(mode==="suivi")majSuivi()},2500);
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
  renderEditor();
}
