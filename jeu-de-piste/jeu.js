"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — les écrans
   - « éditeur » : la personne qui invite prépare tout, en 4 onglets ;
   - « joueur »  : la personne invitée ouvre ses enveloppes au bon moment.
   Le calcul des dates est dans horaire.js, les photos dans photos.js,
   la liaison entre les deux téléphones et le suivi dans direct.js.
   Les textes entre crochets s'accordent tout seuls : [elle|il].
   Les mots entre accolades se remplissent tout seuls : {quand}, {heure}…
   ===================================================================== */
function ac(t){return String(t).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,function(x,f,h){return mission.genre==="m"?h:f})}
var ECRAN={set h(v){document.querySelector("#app").innerHTML=ac(v)}};

/* ================= 1. les textes et la mission de départ ================= */
var TYPES={libre:"Question à réponse libre",choix:"Choix multiple",motdepasse:"Mot de passe",defi:"Défi à accomplir",photo:"Photo floue à reconnaître",mot:"Simple message, rien à trouver"};
/* Tous les textes des écrans : chacun peut être changé dans l'onglet Style */
var TEXTES={
  accueilTitre:["Grand titre de l'invitation","Quelqu'un t'a préparé une surprise…"],
  accueilBouton:["Bouton de l'invitation","Ouvrir mon invitation"],
  journalTitre:["Titre de ses enveloppes","Tes enveloppes"],
  attente:["Quand il faut patienter","Je penserai à toi en attendant."],
  faux:["Réponses fausses (une phrase par ligne)","Non… ce n'est pas ça. Réfléchis encore, {mot doux}.\nToujours pas. Tu chauffes, je le sens.\nNon plus. Le bouton « Je suis bloqué[e|] » est là pour toi."],
  bravo:["Bravo, quand il n'y a pas de fragment","Bravo, {mot doux}"],
  suite:["Après une enveloppe réussie","Garde-le précieusement. La suite t'attend dans tes enveloppes."],
  derniere:["Après la dernière enveloppe","C'était la dernière enveloppe. Le secret est à toi…"],
  secret:["Bouton du secret","Découvrir ton secret"],
  revelTitre:["Titre de la révélation","{Quand}, {heure}.\nJe t'attends ici."]
};
function T(k){var t=mission.textes&&mission.textes[k];if(!t)t=k==="revelTitre"&&mission.loin?"{Quand}, {heure}.\nToi et moi.":TEXTES[k][1];return remplir(t,mission)}
function demain(n){var d=new Date();d.setDate(d.getDate()+(n||1));return versJour(d)}
/* Les réglages de base : tout ce qui n'est pas rempli prend ces valeurs */
function completer(m){
  var b={v:2,loin:false,genre:"f",code:"",ver:0,from:"",to:"",doux:"mon amour",place:"",address:"",photo:"loveroom",photoAccueil:"enveloppe",photoJournal:"paris",date:demain(),time:"19:00",
    debut:"envoi",debutJour:"",debutHeure:"",nuit:true,nuitDe:"22:30",nuitA:"08:00",marge:60,filet:30,voir:"jour",enchaine:true,textes:{},intro:"",finalMsg:""};
  Object.keys(b).forEach(function(k){if(m[k]==null)m[k]=b[k]});return m;
}
function env(o){return Object.assign({jour:"",time:"",title:"",photo:"cle",type:"libre",text:"",question:"",answer:"",choices:"",hint:"",rescue:"",fragment:""},o)}
var MODELES={
  invitation:["Invitation",{title:"L'invitation mystère",photo:"petitdej",type:"mot",text:"{Salut} {mot doux}. J'ai préparé quelque chose, rien que pour nous deux. Ton seul travail ? Ouvrir les enveloppes quand elles se dévoilent.",fragment:"L"}],
  souvenir:["Souvenir",{title:"Un souvenir à nous",photo:"paris",type:"libre",text:"On commence par un souvenir. Ferme les yeux… et repense à nous.",question:"Dans quelle ville nous sommes-nous embrassés pour la première fois ?",answer:"Paris",hint:"La ville lumière, évidemment…",rescue:"Paris, bien sûr. Là où tout a commencé.",fragment:"E"}],
  photo:["Photo floue",{title:"La photo floue",photo:"paris",type:"photo",text:"Regarde bien cette photo. Elle se précisera si tu bloques.",question:"Quel fleuve traverse cette ville ?",answer:"La Seine;Seine",hint:"Il coule sous les ponts des amoureux.",rescue:"La Seine. Tu te rapproches…",fragment:"Jardin"}],
  tenue:["Tenue",{title:"Ce que tu porteras",photo:"spa",type:"choix",text:"Un indice pour te préparer. {Quand}, je rêve de te voir dans…",question:"À ton avis, laquelle de ces tenues ai-je en tête ?",answer:"Ta [robe rouge|chemise blanche]",choices:"Ta [robe rouge|chemise blanche]\nUn jean et mon t-shirt\nTa tenue de sport",hint:"Celle qui me fait perdre mes mots.",rescue:"Ta [robe rouge|chemise blanche]. Tu sais très bien l'effet que ça me fait.",fragment:"{heure}"}],
  defi:["Défi doux",{title:"Le défi doux",photo:"cle",type:"defi",text:"Prépare ton sac : ton parfum préféré, et quelque chose de doux à porter. Puis dis-moi que tu es [prête|prêt].",hint:"Le parfum que tu portais la première fois.",fragment:"Rue des Roses"}],
  fin:["Dernière enveloppe",{title:"La dernière enveloppe",photo:"enveloppe",type:"motdepasse",text:"Plus qu'un mot entre toi et moi. Celui que je te murmure quand je te serre dans mes bras.",question:"Le mot de passe ?",answer:"amour",hint:"Cinq lettres, et il dit tout.",rescue:"« Amour ». Évidemment.",fragment:"Secret"}],
  vierge:["Vierge",{title:"Nouvelle enveloppe",photo:"cle",type:"libre"}]
};
function modele(k){return env(JSON.parse(JSON.stringify(MODELES[k][1])))}
function demoMission(){return completer({from:"Yonel",to:"Ma belle",place:"Le Jardin Secret, Love Room",address:"12 rue des Roses, 75004 Paris",
  intro:"Tu n'as rien à décider. Laisse-toi guider, enveloppe après enveloppe… et {quand}, tu sauras.",
  finalMsg:"Tu as suivi chaque indice, et te voilà. {Quand} à {heure}, cette porte s'ouvre pour nous deux. Je t'attends à l'intérieur, les bougies seront allumées.",
  steps:["invitation","souvenir","photo","tenue","defi","fin"].map(modele)})}
/* La même chose quand on est loin l'un de l'autre : à la fin, un appel au lieu d'une adresse */
function demoMissionLoin(){return completer({loin:true,from:"Yonel",to:"Ma belle",place:"Notre dîner aux chandelles, en vidéo",photo:"diner",time:"20:00",
  intro:"Des kilomètres entre nous, mais une surprise rien que pour nous deux. Laisse-toi guider… et {quand}, tu sauras.",
  finalMsg:"Allume ta bougie, installe-toi, et décroche. {Quand}, la distance attendra dehors.",
  steps:[
    env({title:"L'invitation mystère",photo:"petitdej",type:"mot",text:"{Salut} {mot doux}. Imagine que je suis assis en face de toi. J'ai préparé quelque chose pour nous.",fragment:"{quand}"}),
    env({title:"Notre distance",photo:"paris",type:"choix",text:"Il y a des kilomètres entre nous, mais une chose ne change pas, où que tu sois.",question:"Qu'est-ce qui me manque le plus ?",answer:"Ton rire",choices:"Ton rire\nTa cuisine\nTes réveils à 6 heures",hint:"Je l'entends dans tous tes messages vocaux.",rescue:"Ton rire. Toujours lui.",fragment:"{heure}"}),
    env({title:"La photo floue",photo:"diner",type:"photo",text:"Voilà ce qui t'attend. Regarde bien, l'image se précise si tu bloques.",question:"Qu'est-ce qui éclaire la table ?",answer:"bougies;bougie;des bougies;les bougies;chandelles;chandelle;des chandelles",hint:"Ça fond doucement, comme moi.",rescue:"Des bougies. Prépares-en une, tu en auras besoin.",fragment:"une bougie"}),
    env({title:"Le défi doux",photo:"cle",type:"defi",text:"Trouve une bougie et le vêtement qui te rappelle le plus nos soirées. Garde-les près de toi, et dis-moi lequel tu as choisi.",hint:"Celui que tu portais la dernière fois, peut-être ?",fragment:"en vidéo"}),
    env({title:"La dernière enveloppe",photo:"enveloppe",type:"motdepasse",text:"Plus qu'un mot entre toi et moi. Celui que je te dis avant de raccrocher.",question:"Le mot de passe ?",answer:"je t'aime;je t aime;jetaime;amour",hint:"Trois petits mots.",rescue:"« Je t'aime ». Évidemment.",fragment:"toi et moi"})]})}
/* Une invitation de l'ancienne version, déjà envoyée : on garde ses heures telles quelles */
function ancienne(m){if(m.v===2)return m;m.steps.forEach(function(s){s.jour=m.date});m.v=2;m.nuit=false;m.filet=-1;m.voir="heure";return completer(m)}
/* Un brouillon de l'ancienne version : on garde les textes, et les heures se recalculent */
function reprendreBrouillon(m){
  if(!m)return demoMission();if(m.v===2)return completer(m);
  if(/Aujourd'hui, tu n'as rien à décider/.test(m.intro||"")&&m.place==="Le Jardin Secret — Love Room"){var d=demoMission();d.from=m.from||d.from;d.to=m.to||d.to;d.genre=m.genre||"f";return d} // la démo n'avait pas été changée
  m.v=2;m.steps=m.steps.map(function(s){delete s.jour;return env(s)});if(moment(m.date,m.time)<new Date())m.date=demain();return completer(m);
}

/* ================= 2. utilitaires ================= */
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/œ/g,"oe").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
/* Un texte écrit par la personne qui invite, prêt à afficher : mots remplis, puis protégé */
function txt(s){return esc(remplir(s,mission))}
var lignes=function(s){return txt(s).replace(/\n/g,"<br>")};
function toast(msg,duree){var t=$("#toast");t.textContent=ac(msg);t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},duree||2600)}
function copyText(x,msg){
  function done(){toast(msg||"Copié")}
  function fallback(){var ta=document.createElement("textarea");ta.value=x;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done()}catch(e){toast("Sélectionne le texte et copie-le")}ta.remove()}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(done,fallback);else fallback();
}
/* La mission entière voyage dans le lien : on la compresse pour qu'il soit plus court.
   Elle est rendue illisible au premier coup d'œil, mais elle n'est pas chiffrée. */
function brouille(o){for(var i=0;i<o.length;i++)o[i]^=(i*31+17)%251+1;return o}
function enBase64(o){var s="";for(var i=0;i<o.length;i++)s+=String.fromCharCode(o[i]);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function deBase64(c){var b=c.replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";return Uint8Array.from(atob(b),function(x){return x.charCodeAt(0)})}
async function passer(o,machine){return new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(machine)).arrayBuffer())}
async function encodeMission(m){
  var o=new TextEncoder().encode(JSON.stringify(m));
  if(window.CompressionStream)try{return "z="+enBase64(brouille(await passer(o,new CompressionStream("deflate-raw"))))}catch(e){}
  return "m="+enBase64(brouille(o));
}
async function decodeMission(sorte,code){var o=brouille(deBase64(code));if(sorte==="z")o=await passer(o,new DecompressionStream("deflate-raw"));return JSON.parse(new TextDecoder().decode(o))}
function petals(n){
  for(var i=0;i<(n||26);i++){var p=document.createElement("div");p.className="petal";var s=9+Math.random()*13;p.style.width=s+"px";p.style.height=s*1.25+"px";
    p.style.left=Math.random()*100+"vw";p.style.animationDuration=(3.4+Math.random()*3.2)+"s";p.style.animationDelay=(Math.random()*1.4)+"s";document.body.appendChild(p);
    (function(el){setTimeout(function(){el.remove()},9000)})(p)}
}

/* ================= 3. l'état ================= */
var mode="editor";                                      /* editor | player | preview | suivi */
var mission=reprendreBrouillon(lireCreateur().brouillon); /* la mission préparée ou jouée */
var generatedLink="",onglet=0,ouverte=-1,play=null;       /* play : la progression de l'invité(e) */
function freshPlay(test){return {done:mission.steps.map(function(){return false}),screen:"welcome",current:-1,attempts:0,hintLevel:0,test:!!test,justSolved:-1,quand:mission.steps.map(function(){return 0}),avance:[],essais:[],rep:mission.steps.map(function(){return null})}}
function renderBrokenLink(){mission=demoMission();ECRAN.h='<div class="stage"><img class="bg" src="'+PHOTOS.enveloppe.src+'" alt=""><div class="veil"></div><div class="content"><p class="eyebrow">Jeu de piste à deux</p><h1>Cette enveloppe<br>est illisible…</h1><p class="lede">Le lien semble incomplet ou abîmé. Demande à la personne qui te l\'a envoyé de te le renvoyer en entier, sans le couper.</p></div></div>'}

/* ================= 4. L'ÉDITEUR ================= */
/* Déjà envoyée ? Les enveloppes déjà ouvertes gardent leur heure, le reste se recalcule. */
function envoyee(){var E=createur&&createur.envoi;return E&&mission.code&&E.m.code===mission.code?E:null}
function planifier(){
  var E=envoyee(),f=[];if(E)E.m.steps.forEach(function(s,i){if(mission.steps[i]&&ouvreA(E.m,i)<=new Date()){f.push(i);mission.steps[i].jour=s.jour;mission.steps[i].time=s.time}});
  var ok=repartir(mission,f);
  mission.steps.forEach(function(s){if(!s.time){s.time=mission.time||"19:00";s.jour=mission.date}});return ok;
}
var ONGLETS=[["♥","Rendez-vous"],["✉","Enveloppes"],["✿","Style"],["➤","Envoyer"]];
function renderEditor(){
  mode="editor";decalage=0;pageEditeur();
  // le jeu envoyé est terminé : ce qu'on prépare maintenant est un nouveau jeu
  var E=envoyee();if(E&&rdv(E.m)<new Date(Date.now()-3*36e5))nouveauCode();
  planifier();
  ECRAN.h='<header class="hero petit"><a class="retour" href="../" aria-label="Tous les jeux">✕</a><button class="retour droite" id="btn-regles" aria-label="Comment jouer ?">?</button>'+balise(mission.photoAccueil,"bg")+'<div class="veil"></div><div class="inner"><p class="eyebrow">Ton espace secret</p><h1>Jeu de piste à deux</h1></div></header>'
  +'<main class="wrap">'+(onglet===0?'<div id="carte-envoi">'+carteEnvoyee()+'</div>':"")+'<div id="page">'+[pageRdv,pageEnveloppes,pageStyle,pageEnvoi][onglet]()+'</div></main>'
  +'<nav class="onglets">'+ONGLETS.map(function(o,i){return '<button type="button" data-onglet="'+i+'" class="'+(i===onglet?"sel":"")+'" '+(i===onglet?'aria-current="page"':"")+'><i>'+o[0]+'</i>'+o[1]+'</button>'}).join("")+'</nav>';
  brancherEditeur();garderBrouillon();chargerPhotos((createur.galerie||[]).map(function(p){return p.id}));
}
function redessiner(){var y=window.scrollY;renderEditor();window.scrollTo(0,y)}
function aller(i){onglet=i;renderEditor();window.scrollTo(0,i?Math.max(0,$(".wrap").offsetTop-10):0)}
/* de petits morceaux de formulaire : data-m relie un champ à la mission */
function champ(k,nom,plus){return '<label for="c-'+k+'">'+nom+'</label><input type="text" id="c-'+k+'" data-m="'+k+'" value="'+esc(mission[k])+'" '+(plus||"")+'>'}
function dateHeure(kd,kh,nd,nh){return '<div class="grid2 serre"><div><label for="c-'+kd+'">'+nd+'</label><input type="date" id="c-'+kd+'" data-m="'+kd+'" data-refaire value="'+esc(mission[kd])+'"></div><div><label for="c-'+kh+'">'+nh+'</label><input type="time" id="c-'+kh+'" data-m="'+kh+'" data-refaire value="'+esc(mission[kh])+'"></div></div>'}
function seg(k,l){return '<div class="bascule n'+l.length+'">'+l.map(function(o){return '<button type="button" data-choix="'+k+'" data-v="'+esc(JSON.stringify(o[0]))+'" class="'+(mission[k]===o[0]?"sel":"")+'" aria-pressed="'+(mission[k]===o[0])+'"><b>'+o[1]+'</b>'+(o[2]?'<small>'+o[2]+'</small>':"")+'</button>'}).join("")+'</div>'}
function liste(k,nom,l){return '<label for="c-'+k+'">'+nom+'</label><select id="c-'+k+'" data-m="'+k+'" data-nombre data-refaire>'+l.map(function(o){return '<option value="'+o[0]+'"'+(+mission[k]===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select>'}
var titre=function(t,s){return '<div class="sec-head"><h2>'+t+'</h2></div>'+(s?'<p class="sec-sub">'+s+'</p>':"")};
var MOTS_BOUTONS='<div class="mots" data-mots><span>Ajouter :</span>'+MOTS.map(function(x){return '<button type="button" data-mot="{'+x[0]+'}">'+x[1]+'</button>'}).join("")+'</div>';
function zone(attr,v,rows){return '<textarea '+attr+' rows="'+(rows||3)+'">'+esc(v)+'</textarea>'}
var boutonPhoto=function(k,cible,nom){return '<button type="button" class="photo-choisie" data-photo="'+cible+'">'+(k?balise(k,"",""):'<span class="sans">Aucune</span>')+'<span class="lib"><b>'+nom+'</b><small>Toucher pour changer</small></span></button>'};

/* ----- onglet 1 : le rendez-vous et le rythme ----- */
function resumeRythme(){
  var a=depart(mission),r=rdv(mission),al=alertesHoraires(mission);if(isNaN(r)||r<=a)return '<p class="err">'+esc(al[0]||"")+'</p>';
  return '<p><b>'+mission.steps.length+' enveloppe'+(mission.steps.length>1?"s":"")+'</b> sur '+dureeFr(r-a)+'</p><div class="frise-mini">'+mission.steps.map(function(s,i){var d=ouvreA(mission,i);return '<span><b>'+heureFr(d)+'</b><small>'+esc(jourFr(d,true))+'</small></span>'}).join("")+'<span class="rv"><b>♥ '+heureFr(r)+'</b><small>'+esc(jourFr(r,true))+'</small></span></div>'+(al.length?'<p class="err">'+esc(al.join("\n"))+'</p>':"");
}
function pageRdv(){
  var m=mission,L=m.loin;
  return titre("Où vous retrouvez-vous ?")+seg("loin",[[false,"Dans un lieu secret","À la fin, une adresse et un itinéraire."],[true,"À distance","À la fin, un appel."]])+seg("genre",[["f","Pour elle"],["m","Pour lui"]])
  +'<section class="card"><div class="grid2 serre"><div>'+champ("from","Ton prénom")+'</div><div>'+champ("to","Son prénom")+'</div></div>'+champ("doux","Ton petit nom pour [elle|lui]",'placeholder="mon amour"')
  +champ("place",L?"Votre rendez-vous":"Le lieu secret",'placeholder="'+(L?"Ex. Notre dîner aux chandelles, en vidéo":"Ex. Le Jardin Secret")+'"')+champ("address",L?"Lien ou numéro de l\'appel (facultatif)":"Son adresse",'placeholder="'+(L?"Lien FaceTime, WhatsApp… ou numéro":"N°, rue, ville")+'"')+(L?'<p class="hint-text">Sur iPhone : FaceTime, puis « Créer un lien ».</p>':"")+'</section>'
  +titre("Quand ?","Les enveloppes se placent toutes seules entre le départ et le rendez-vous.")
  +'<section class="card">'+dateHeure("date","time","Le rendez-vous","Heure")+'<label>La première enveloppe s\'ouvre</label>'+(envoyee()&&m.debut==="envoi"?'<p class="hint-text" style="margin:0">Déjà partie '+esc(heureRel(depart(m),new Date()))+'.</p>':seg("debut",[["envoi","Dès que j\'envoie"],["date","À un moment précis"]]))+(m.debut==="date"?dateHeure("debutJour","debutHeure","Le départ","Heure"):"")+'<div class="resume" id="resume">'+resumeRythme()+'</div></section>'
  +titre("Le rythme")+'<section class="card">'+'<label style="margin-top:0">Pause la nuit</label>'+seg("nuit",[[true,"Oui","rien ne s\'ouvre la nuit"],[false,"Non","à toute heure"]])+(m.nuit?dateHeure2():"")
  +liste("marge","La dernière enveloppe s\'ouvre",[[0,"À l\'heure du rendez-vous"],[15,"15 min avant"],[30,"30 min avant"],[60,"1 h avant"],[90,"1 h 30 avant"],[120,"2 h avant"],[180,"3 h avant"],[360,"6 h avant"]])
  +liste("filet","Si tout n\'est pas trouvé, le secret se dévoile quand même",[[0,"À l\'heure du rendez-vous"],[15,"15 min avant"],[30,"30 min avant"],[60,"1 h avant"],[120,"2 h avant"],[-1,"Jamais"]])+'<p class="hint-text">Pense au temps de trajet : [elle|il] n\'a l\'adresse qu\'à ce moment-là.</p>'
  +'<label>Faut-il réussir une enveloppe pour ouvrir la suivante ?</label>'+seg("enchaine",[[true,"Oui"],[false,"Non","l\'heure suffit"]])
  +'<label>Ce qu\'[elle|il] sait dès le début</label>'+seg("voir",[["rien","Rien"],["jour","Le jour"],["heure","Le jour et l\'heure"]])+'</section>'+suivant(1,"Ses enveloppes");
}
function dateHeure2(){return '<div class="grid2 serre"><div><label for="c-nuitDe">De</label><input type="time" id="c-nuitDe" data-m="nuitDe" data-refaire value="'+esc(mission.nuitDe)+'"></div><div><label for="c-nuitA">À</label><input type="time" id="c-nuitA" data-m="nuitA" data-refaire value="'+esc(mission.nuitA)+'"></div></div>'}
var suivant=function(i,t){return '<button type="button" class="btn btn-gold large" data-onglet="'+i+'">'+t+' →</button>'};

/* ----- onglet 2 : les enveloppes, dans l'ordre du temps ----- */
function pageEnveloppes(){
  var j="",h=titre("Ses enveloppes","Touche une enveloppe pour la modifier. Si tu changes son heure, elle ne bouge plus, et les autres se replacent autour.");
  mission.steps.forEach(function(s,i){var d=ouvreA(mission,i),x=isNaN(d)?"":jourFr(d);if(x!==j){j=x;h+='<h3 class="jour">'+esc(x||"Sans date")+'</h3>'}h+=carteEnveloppe(s,i)});
  var r=rdv(mission);if(!isNaN(r)){if(jourFr(r)!==j)h+='<h3 class="jour">'+esc(jourFr(r))+'</h3>';h+='<div class="fin-frise"><b>♥ '+heureFr(r)+'</b> '+esc(mission.place||"Votre rendez-vous")+'</div>'}
  var al=alertesHoraires(mission);if(al.length)h+='<p class="err">'+esc(al.join("\n"))+'</p>';
  return h+(mission.steps.some(function(s){return s.fixe})?'<button type="button" class="btn btn-sm" data-act="toutauto" style="margin-top:12px">↻ Tout replacer automatiquement</button>':"")
  +titre("Ajouter une enveloppe")+'<div class="tpl-row">'+Object.keys(MODELES).map(function(k){return '<button type="button" class="btn btn-sm" data-modele="'+k+'">+ '+MODELES[k][0]+'</button>'}).join("")+'</div>'+suivant(2,"Photos et textes");
}
function carteEnveloppe(s,i){
  var d=ouvreA(mission,i),o=i===ouverte,f=function(k,nom,plus){return '<label>'+nom+'</label><input type="text" data-f="'+k+'" value="'+esc(s[k])+'" '+(plus||"")+'>'},q=s.type!=="defi"&&s.type!=="mot";
  return '<article class="step-card'+(o?" open":"")+'" data-i="'+i+'"><button type="button" class="tete-env" data-act="ouvrir" aria-expanded="'+o+'">'+(s.photo?balise(s.photo,"mini"):'<span class="mini sans">✉</span>')+'<span class="t">'+(isNaN(d)?"?":heureFr(d))+(s.fixe?'<small>fixée</small>':"")+'</span><span class="ttl"><b data-titre>'+esc(s.title||"Sans titre")+'</b><small>'+TYPES[s.type]+'</small></span><span class="chev">▾</span></button>'
  +(o?'<div class="step-body"><div class="grid2 serre"><div><label>S\'ouvre le</label><input type="date" data-f="jour" value="'+esc(s.jour)+'"></div><div><label>À</label><input type="time" data-f="time" value="'+esc(s.time)+'"></div></div>'
    +(s.fixe?'<button type="button" class="btn btn-sm" data-act="auto" style="margin-top:10px">↻ Remettre l\'heure en automatique</button>':'<p class="hint-text">Heure calculée. Change-la pour la fixer.</p>')
    +'<label>Type d\'épreuve</label><select data-f="type">'+Object.keys(TYPES).map(function(t){return '<option value="'+t+'"'+(s.type===t?" selected":"")+'>'+TYPES[t]+'</option>'}).join("")+'</select>'
    +'<label>Photo</label>'+boutonPhoto(s.photo,"etape","Photo de l\'enveloppe")+(s.type==="photo"&&!s.photo?'<p class="err">Il faut une photo à reconnaître.</p>':"")
    +f("title","Titre")+'<label>Ton mot pour [elle|lui]</label>'+zone('data-f="text"',s.text,4)+MOTS_BOUTONS
    +(q?f("question","Question posée"):"")+(s.type==="choix"?'<label>Choix proposés (un par ligne)</label>'+zone('data-f="choices"',s.choices,4)+'<label>La bonne réponse</label><select data-f="answer">'+optionsChoix(s)+'</select>':q?f("answer",s.type==="motdepasse"?"Le mot de passe":"Réponse attendue",'autocapitalize="off"')+'<p class="hint-text">Accents et majuscules sont ignorés. Plusieurs réponses possibles : sépare-les par un point-virgule.</p>':"")
    +(s.type==="mot"?"":'<label>Coup de pouce, si [elle|il] bloque</label>'+zone('data-f="hint"',s.hint,2))+(q?'<label>Réponse donnée en douceur, au 2e appui</label>'+zone('data-f="rescue"',s.rescue,2):"")
    +f("fragment","Fragment du secret à gagner",'placeholder="Une lettre, un bout d\'adresse, {heure}…"')
    +'<div class="step-tools"><button type="button" class="btn btn-sm" data-act="up"'+(i?"":" disabled")+'>↑ Avant</button><button type="button" class="btn btn-sm" data-act="down"'+(i<mission.steps.length-1?"":" disabled")+'>↓ Après</button><button type="button" class="btn btn-sm" data-act="copie">Dupliquer</button><button type="button" class="btn btn-sm btn-ghost" data-act="del">Supprimer</button></div></div>':"")+'</article>';
}
function choixDe(s){return String(s.choices||"").split("\n").map(function(x){return x.trim()}).filter(Boolean)}
function optionsChoix(s){var l=choixDe(s);return '<option value="">À choisir…</option>'+l.map(function(c){return '<option value="'+esc(c)+'"'+(norm(c)===norm(s.answer)?" selected":"")+'>'+esc(ac(c))+'</option>'}).join("")}

/* ----- onglet 3 : photos et textes ----- */
function pageStyle(){
  var m=mission;
  return titre("Tes photos","Choisis dans les photos de ton téléphone, ou parmi celles fournies.")+'<section class="card photos-style">'+boutonPhoto(m.photoAccueil,"photoAccueil","L\'invitation")+boutonPhoto(m.photoJournal,"photoJournal","Ses enveloppes")+boutonPhoto(m.photo,"photo","La révélation")
  +mission.steps.map(function(s,i){return boutonPhoto(s.photo,"s"+i,"Enveloppe "+(i+1))}).join("")+'</section>'
  +titre("Tes mots","Les mots entre accolades se remplissent tout seuls : {quand} devient « ce soir » ou « demain matin » selon le moment où [elle|il] lit.")
  +'<section class="card"><label style="margin-top:0">Mot d\'accueil</label>'+zone('data-m="intro"',m.intro,4)+MOTS_BOUTONS+'<label>Ton mot final, à la révélation</label>'+zone('data-m="finalMsg"',m.finalMsg,4)+MOTS_BOUTONS+'</section>'
  +'<details class="card plus"><summary>Tous les autres textes des écrans</summary>'+Object.keys(TEXTES).map(function(k){return '<label>'+TEXTES[k][0]+'</label>'+'<textarea data-texte="'+k+'" rows="'+(k==="faux"?4:2)+'" placeholder="'+esc(ac(k==="revelTitre"&&m.loin?"{Quand}, {heure}.\nToi et moi.":TEXTES[k][1]))+'">'+esc(m.textes[k]||"")+'</textarea>'}).join("")+'<p class="hint-text">Laisse vide pour garder le texte grisé.</p></details>'+suivant(3,"Vérifier et envoyer");
}

/* ----- onglet 4 : vérifier et envoyer ----- */
function pageEnvoi(){
  var e=validateMission(),E=envoyee();
  return titre("Vérifier","Regarde ce qu\'[elle|il] verra, à l\'heure de ton choix.")+(e.length?'<div class="note rouge"><b>À corriger avant l\'envoi :</b><ul>'+e.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul></div>':'<p class="okmsg">✓ Tout est prêt.</p>')
  +'<div class="btn-row"><button type="button" class="btn btn-gold" id="btn-preview">Voir l\'aperçu</button></div>'
  +titre(E?"Son invitation est partie":"Son invitation",E?"Tu as changé quelque chose ? Mets son jeu à jour : sa progression est gardée.":"[Elle|Il] ouvre le lien et ne voit que sa partie. Ses réponses t\'attendent dans l\'onglet « Rendez-vous ».")
  +'<div class="btn-row"><button type="button" class="btn btn-gold large" id="btn-generate">'+(E?"Mettre à jour son jeu":"Créer son invitation")+'</button></div><p class="err" id="gen-err"></p><div id="gen-out" hidden></div>'
  +titre("Recommencer")+'<div class="btn-row">'+(E?'<button type="button" class="btn btn-sm" id="btn-nouveau">Nouveau jeu avec ces textes</button>':"")+'<button type="button" class="btn btn-sm btn-ghost" id="btn-reset">Repartir de l\'exemple</button></div>';
}
function nouveauCode(){mission.code="";mission.ver=0;delete mission.parti;delete mission.coffre;delete mission.photos;generatedLink="";mission.steps.forEach(function(s){delete s.fixe});if(rdv(mission)<new Date())mission.date=demain();if(mission.debut==="date"&&depart(mission)<new Date())mission.debut="envoi"}

/* ----- les gestes de l'éditeur ----- */
var dernierChamp=null;
function brancherEditeur(){
  var app=$("#app");$("#btn-regles").onclick=regles;
  var sauve=function(e){
    var c=e.target,k=c.dataset.m,i=c.closest("[data-i]"),f=c.dataset.f;
    if(c.dataset.texte){if(c.value.trim())mission.textes[c.dataset.texte]=c.value;else delete mission.textes[c.dataset.texte]}
    if(k)mission[k]=c.dataset.nombre!=null?+c.value:c.value;
    if(f&&i){var s=mission.steps[+i.dataset.i];if(f==="jour"||f==="time")return; // les heures sont prises à la fin de la saisie
      s[f]=c.value;if(f==="title")i.querySelector("[data-titre]").textContent=c.value||"Sans titre";
      if(f==="choices"){var o=i.querySelector('select[data-f="answer"]');o.innerHTML=optionsChoix(s)}}
    garderBrouillon();
  };
  app.oninput=sauve;
  app.onchange=function(e){
    var c=e.target,i=c.closest("[data-i]"),f=c.dataset.f;sauve(e);
    if(f==="jour"||f==="time"){if(!c.value)return;var s=mission.steps[+i.dataset.i];s[f]=c.value;s.fixe=true;return redessiner()}
    if(f==="type")return redessiner();
    if(c.dataset.refaire!=null){if(c.dataset.m==="date"||c.dataset.m==="time"){if(!c.value)return}
      if(c.type==="date"||c.type==="time"){planifier();garderBrouillon();var r=$("#resume");if(r)r.innerHTML=ac(resumeRythme());return} // sans tout redessiner, pour ne pas fermer le clavier
      redessiner()}
  };
  app.onfocusin=null;app.addEventListener("focusin",function(e){if(e.target.tagName==="TEXTAREA"||e.target.type==="text")dernierChamp=e.target});
  app.onclick=function(e){
    var b=e.target.closest("button");if(!b||mode!=="editor")return;var d=b.dataset;
    if(d.onglet!=null)return aller(+d.onglet);
    if(d.choix)return choisir(d.choix,JSON.parse(d.v));
    if(d.mot){var z=b.closest("[data-mots]").previousElementSibling,p=document.activeElement===z||dernierChamp===z?z.selectionStart:z.value.length;z.value=z.value.slice(0,p)+d.mot+z.value.slice(p);z.dispatchEvent(new Event("input",{bubbles:true}));z.focus();z.setSelectionRange(p+d.mot.length,p+d.mot.length);return}
    if(d.photo)return changerPhoto(d.photo,b);
    if(d.modele)return ajouterEnveloppe(d.modele);
    if(d.act)return gesteEnveloppe(d.act,b.closest("[data-i]")?+b.closest("[data-i]").dataset.i:-1);
    if(b.id==="btn-preview")startPreview();
    if(b.id==="btn-generate")generateLink();
    if(b.id==="btn-nouveau"){nouveauCode();onglet=0;renderEditor();window.scrollTo(0,0);toast("Nouveau jeu : choisis la date du rendez-vous",3500)}
    if(b.id==="btn-reset"){if(Date.now()-(b._sur||0)>4000){b._sur=Date.now();return toast("Tout ce que tu as écrit sera remplacé. Touche encore pour confirmer.",4000)}mission=mission.loin?demoMissionLoin():demoMission();generatedLink="";onglet=0;renderEditor();window.scrollTo(0,0)}
  };
}
function choisir(k,v){
  if(mission[k]===v)return;
  if(k==="loin"){ // si l'exemple n'a pas été touché, on montre l'exemple correspondant ; sinon on garde ce qui est écrit
    var net=function(m){return JSON.stringify([m.place,m.intro,m.finalMsg,m.steps.map(function(s){return [s.title,s.text,s.question,s.answer]})])};
    if(net(mission)===net(mission.loin?demoMissionLoin():demoMission())){var a=mission;mission=v?demoMissionLoin():demoMission();["genre","from","to","doux","date"].forEach(function(x){mission[x]=a[x]});return redessiner()}
  }
  mission[k]=v;
  if(k==="debut"&&v==="date"&&!mission.debutJour){var d=new Date(Date.now()+36e5);mission.debutJour=versJour(d);mission.debutHeure=deux(d.getHours())+":00"}
  redessiner();
}
function changerPhoto(cible,b){
  var i=cible==="etape"?+b.closest("[data-i]").dataset.i:/^s\d+$/.test(cible)?+cible.slice(1):-1,o=i>=0?mission.steps[i]:mission,k=i>=0?"photo":cible;
  choisirPhoto(o[k],i>=0,function(v){(i>=0?mission.steps[i]:mission)[k]=v;redessiner()});
}
function ajouterEnveloppe(k){
  var s=modele(k),n=mission.steps.length; // elle se glisse avant la « dernière enveloppe », sauf si c'en est une
  var der=n&&mission.steps[n-1].type==="motdepasse"&&k!=="fin"?n-1:n;mission.steps.splice(der,0,s);ouverte=der;redessiner();
  toast("Enveloppe ajoutée, à toi de la personnaliser");var c=document.querySelector('[data-i="'+der+'"]');if(c)c.scrollIntoView({behavior:"smooth",block:"start"});
}
var surSup=-1;
function gesteEnveloppe(a,i){
  var st=mission.steps;
  if(a==="ouvrir")ouverte=ouverte===i?-1:i;
  if(a==="auto")delete st[i].fixe;if(a==="toutauto")st.forEach(function(s){delete s.fixe});
  if(a==="copie"){var c=JSON.parse(JSON.stringify(st[i]));delete c.fixe;st.splice(i+1,0,c);ouverte=i+1}
  if(a==="up"||a==="down"){var j=a==="up"?i-1:i+1;if(j<0||j>=st.length)return; // le contenu change de place, les heures restent
    var t=st[i];st[i]=st[j];st[j]=t;["jour","time","fixe"].forEach(function(k){var x=st[i][k];st[i][k]=st[j][k];st[j][k]=x});ouverte=j}
  if(a==="del"){if(st.length<2)return toast("Il faut au moins une enveloppe");if(surSup!==i){surSup=i;setTimeout(function(){surSup=-1},4000);return toast("Touche encore pour supprimer cette enveloppe")}surSup=-1;st.splice(i,1);ouverte=-1}
  redessiner();
}
function validateMission(){
  var m=mission,l=[];if(!m.to.trim())l.push("Son prénom est vide.");
  if(!m.place.trim())l.push(m.loin?"Votre rendez-vous n'a pas de nom.":"Le lieu secret est vide.");if(!m.loin&&!m.address.trim())l.push("L'adresse du lieu est vide.");
  l=l.concat(alertesHoraires(m));
  m.steps.forEach(function(s,i){var n="Enveloppe "+(i+1)+" (« "+(s.title||"sans titre")+" ») : ";
    if(s.type==="photo"&&!s.photo)l.push(n+"il manque la photo à reconnaître.");
    if(s.type==="choix"){var c=choixDe(s);if(c.length<2)l.push(n+"il faut au moins deux choix.");else if(!s.answer||c.map(norm).indexOf(norm(s.answer))<0)l.push(n+"choisis la bonne réponse.")}
    else if(s.type!=="defi"&&s.type!=="mot"&&!String(s.answer||"").split(";").some(norm))l.push(n+"la réponse attendue est vide.")});
  return l;
}
async function generateLink(){
  var b=$("#btn-generate");if(!b||b.disabled)return;planifier();var errs=validateMission();
  if(errs.length){$("#gen-err").textContent="Avant de l'envoyer, corrige :\n• "+errs.join("\n• ");return}
  $("#gen-err").textContent="";b.disabled=true;b.textContent="Je prépare son invitation…";
  try{
    await preparerEnvoi();var E=createur.envoi;E.sur=await deposerTout(E);garderCreateur();
    var racine=location.origin+location.pathname+"#";
    // avec le coffre, un lien court suffit ; sinon toute la mission est dans le lien
    generatedLink=racine+(E.sur?"salon="+mission.code+"&c="+mission.coffre:await encodeMission(E.m));
  }catch(e){b.disabled=false;b.textContent="Réessayer";$("#gen-err").textContent="La préparation n'a pas abouti. Réessaie.";return}
  if(mode!=="editor"||onglet!==3)return;
  var m=E.m,un=ouvreA(m,0),ici=new Date(),maj=m.ver>1;
  var msg=m.to+(maj?", ton invitation a changé un peu…":", quelqu'un t'a préparé une surprise…")+"\n\n"+ac("Ouvre ton invitation et laisse-toi guider, enveloppe après enveloppe. ")+(maj?"":un<=new Date(+ici+12e4)?"La première t'attend déjà. ":"La première s'ouvre "+heureRel(un,ici)+". ")+"Garde ce lien pour toi.\n\n— "+(m.from||"♥")+"\n\n"+generatedLink;
  var futures=m.steps.map(function(s,i){return[i,ouvreA(m,i)]}).filter(function(x){return x[1]>ici});
  $("#gen-out").innerHTML=ac('<section class="card"><label style="margin-top:0">Ton message</label><textarea id="invite-msg" rows="7"></textarea><div class="btn-row"><button type="button" class="btn btn-wine large" id="btn-share">Envoyer l\'invitation</button><button type="button" class="btn btn-sm" id="btn-copy-link">Copier le lien</button></div><div id="etat-ph">'+etatPhotos(E)+'</div>'
  +'<label>[Elle est|Il est] à côté de toi ?</label><p class="hint-text" style="margin-top:0">Fais-lui scanner ce code'+(E.sur?"":", en gardant cette page ouverte")+'.</p><div class="qr" id="qr"></div><div class="le-code" id="le-code"></div><button type="button" class="btn btn-gold large" id="btn-suivre">Voir ses réponses</button></section>'
  +(futures.length?'<section class="card"><h3>Les relances</h3><p class="hint-text">Un site ne peut pas faire sonner son téléphone. Dans son invitation, un bouton ajoute les heures à son calendrier. Tu peux aussi lui écrire au bon moment :</p>'+futures.map(function(x){var t=x[0]?"Une nouvelle enveloppe vient de s'ouvrir pour toi… à toi de jouer, "+m.to+".":"C'est l'heure, "+m.to+"… ta première enveloppe t'attend.";return '<div class="relance"><span class="when">'+heureFr(x[1])+'<small>'+esc(jourFr(x[1],true))+'</small></span><p>'+esc(t)+'</p><button type="button" class="btn btn-sm" data-relance="'+esc(t)+'">Copier</button></div>'}).join("")+'<button type="button" class="btn btn-sm" id="btn-mes-rappels" style="margin-top:12px">🔔 Me rappeler ces heures</button></section>':""));
  $("#invite-msg").value=msg;afficherQr(E);b.disabled=false;b.textContent="Mettre à jour son jeu";$("#gen-out").hidden=false;
  $("#btn-share").onclick=function(){var t=$("#invite-msg").value;if(navigator.share)navigator.share({text:t}).catch(function(){});else copyText(t,"Message copié, colle-le où tu veux")};
  $("#btn-copy-link").onclick=function(){copyText(generatedLink,"Lien copié")};$("#btn-suivre").onclick=renderSuivi;
  document.querySelectorAll("[data-relance]").forEach(function(x){x.onclick=function(){copyText(x.dataset.relance,"Relance copiée")}});
  if($("#btn-mes-rappels"))$("#btn-mes-rappels").onclick=function(){calendrier(m,"💌 Relancer "+m.to,"Une enveloppe vient de s'ouvrir. Un petit mot de ta part ?","mes-relances.ics")};
  toast(maj?"Son jeu est à jour":"Son invitation est prête");$("#gen-out").scrollIntoView({behavior:"smooth",block:"start"});
}

/* ----- l'aperçu : on voyage dans le temps, du départ au rendez-vous ----- */
function startPreview(){
  planifier();if(isNaN(rdv(mission))||!mission.steps.length)return toast("Choisis d'abord la date du rendez-vous");
  mode="preview";decalage=Math.max(0,depart(mission)-new Date());play=freshPlay(false);renderPlayer();window.scrollTo(0,0);
}
function previewBar(){
  if(mode!=="preview")return "";
  return '<div class="preview-bar"><span class="h">Aperçu · <b>'+esc(jourFr(maintenant(),true))+', '+heureFr(maintenant())+'</b></span><button type="button" class="btn btn-sm" data-pv="suite">Avancer l\'heure</button><button type="button" class="btn btn-sm" data-pv="tout">'+(play.test?"Aux vraies heures":"Tout ouvrir")+'</button><button type="button" class="btn btn-sm btn-gold" data-pv="fin">Quitter</button></div>';
}
function bindPreviewBar(){
  document.querySelectorAll("[data-pv]").forEach(function(b){b.onclick=function(){
    var a=b.dataset.pv;if(a==="fin"){decalage=0;renderEditor();window.scrollTo(0,0);return}
    if(a==="tout")play.test=!play.test;
    if(a==="suite"){ // on saute à la prochaine heure importante
      var n=+maintenant(),l=mission.steps.map(function(s,i){return +ouvreA(mission,i)}).concat(filet(mission)?+filet(mission):[],+rdv(mission)).filter(function(t){return t>n+500}).sort(function(x,y){return x-y});
      if(!l.length)return toast("C'est l'heure du rendez-vous");decalage+=l[0]-n+1000;if(play.screen!=="welcome")play.screen="journey"}
    renderPlayer();window.scrollTo(0,0)}});
}

/* ================= 5. CÔTÉ INVITÉ(E) — ne voit que sa partie ================= */
function stepUnlocked(i){
  if(play.test||play.done[i])return true;
  if(mission.enchaine&&i>0&&!play.done[i-1])return false;
  return play.avance.indexOf(i)>=0||maintenant()>=ouvreA(mission,i); // ou ouverte en avance par la personne qui invite
}
function allDone(){return play.done.every(Boolean)}
/* Le secret est visible : tout est trouvé, ou l'heure du filet de sécurité est passée */
function secretOuvert(){var f=filet(mission);return allDone()||!!f&&maintenant()>=f}
function stageHtml(k,inner,top){return previewBar()+'<div class="stage">'+balise(k,"bg","","enveloppe")+'<div class="veil'+(top?" fonce":"")+'"></div><div class="content'+(top?" top":"")+'">'+inner+'</div></div>'}
/* Un compte à rebours vers un moment donné */
var cdTimer=null,cdVers=null;
function countdownHtml(vers,titre){cdVers=vers;return '<p class="cd-titre">'+titre+'</p><div class="countdown" id="countdown"></div>'}
function startCountdown(){
  clearInterval(cdTimer);
  function tick(){
    var b=$("#countdown");if(!b){clearInterval(cdTimer);return}var x=cdVers-maintenant();
    if(x<=0){b.innerHTML='<div class="cd"><b>C\'est l\'heure…</b></div>';clearInterval(cdTimer);return}
    var j=Math.floor(x/864e5),h=Math.floor(x%864e5/36e5),m=Math.floor(x%36e5/6e4),s=Math.floor(x%6e4/1e3),l=(j?[[j,"jour"+(j>1?"s":"")]]:[]).concat([[j?deux(h):h,"heures"],[deux(m),"minutes"]],j?[]:[[deux(s),"secondes"]]);
    b.innerHTML=l.map(function(o){return '<div class="cd"><b>'+o[0]+'</b><span>'+o[1]+'</span></div>'}).join("");
  }
  tick();cdTimer=setInterval(tick,1000);
}
function renderPlayer(){
  clearInterval(cdTimer);clearInterval(renderJourney._t);
  if(play.screen==="welcome")return renderWelcome();if(play.screen==="step")return renderStep(play.current);
  if(play.screen==="success")return renderSuccess(play.justSolved);if(play.screen==="reveal")return renderReveal();return renderJourney();
}
/* Ce qu'on dit du rendez-vous dès le début, selon ton réglage */
function annonceRdv(){
  var r=rdv(mission),n=maintenant();if(mission.voir==="rien")return "Un rendez-vous t'attend. Quand ? Où ? Tu le découvriras en chemin.";
  var j=jourRel(r,n);return "Rendez-vous "+(ecartJours(r,n)>=7?"le ":"")+j+(mission.voir==="heure"?" à "+heureFr(r)+". Le lieu ? C'est le secret.":". L'heure et le lieu ? Tu les découvriras en chemin.");
}
function renderWelcome(){
  var m=mission,un=ouvreA(m,0),attend=un>maintenant()&&play.avance.indexOf(0)<0;
  ECRAN.h=stageHtml(m.photoAccueil,'<p class="eyebrow">Pour '+esc(m.to)+'</p><h1>'+esc(T("accueilTitre")).replace(/\n/g,"<br>")+'</h1>'+(m.intro?'<p class="lede">'+lignes(m.intro)+'</p>':"")+'<p class="lede ital">'+esc(annonceRdv())+'</p>'
    +(attend?countdownHtml(un,"Ta première enveloppe s'ouvre dans"):m.voir==="heure"?countdownHtml(rdv(m),"Notre rendez-vous est dans"):"")
    +'<button type="button" class="btn btn-gold large" id="btn-start">'+esc(T("accueilBouton"))+'</button>'+boutonRappels());
  bindPreviewBar();if($("#countdown"))startCountdown();brancherRappels();
  $("#btn-start").onclick=function(){play.screen="journey";play.entree=true;garderJeu();renderPlayer();window.scrollTo(0,0)};
}
var SCEAUX={done:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',avail:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/></svg>',locked:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
function renderJourney(){
  var m=mission,n=play.done.filter(Boolean).length,ici=maintenant(),pret=secretOuvert(),jour="",h="",plusieurs=m.steps.some(function(s,i){return i&&jourFr(ouvreA(m,i))!==jourFr(ouvreA(m,0))});
  m.steps.forEach(function(s,i){
    var d=ouvreA(m,i),fait=play.done[i],ouv=stepUnlocked(i),cl=fait?"done":ouv?"avail":"locked",bloque=!ouv&&m.enchaine&&i>0&&!play.done[i-1]&&d<=ici;
    if(plusieurs&&jourFr(d)!==jour){jour=jourFr(d);h+='<p class="jour-j">'+esc(jourRel(d,ici))+'</p>'}
    h+='<button type="button" class="env '+cl+'" data-env="'+i+'"><span class="seal">'+SCEAUX[cl]+'</span><span class="what"><b>'+(fait||ouv?txt(s.title):"Enveloppe scellée")+'</b><small>'+(fait?"Réussie":ouv?"À toi de jouer, ouvre-la":bloque?"Réussis d'abord la précédente":"S'ouvre "+esc(heureRel(d,ici)))+'</small></span>'+(fait&&s.fragment?'<span class="frag">'+txt(s.fragment)+'</span>':"")+'</button>';
  });
  var frags=m.steps.map(function(s,i){return s.fragment?'<span class="frag-tile'+(play.done[i]?'">'+txt(s.fragment):' empty">?')+'</span>':""}).join("");
  // rien à ouvrir pour l'instant : on compte jusqu'à la prochaine
  var dispo=m.steps.some(function(s,i){return !play.done[i]&&stepUnlocked(i)}),proch=dispo?-1:m.steps.findIndex(function(s,i){return !play.done[i]});
  ECRAN.h=stageHtml(m.photoJournal,'<p class="eyebrow">Pour '+esc(m.to)+'</p><h2>'+esc(allDone()?T("derniere"):T("journalTitre"))+'</h2><div class="progress"><i style="width:'+Math.round(n/m.steps.length*100)+'%"></i></div><p class="doux">'+n+' / '+m.steps.length+' enveloppe'+(m.steps.length>1?"s":"")+'</p>'
    +(pret?(allDone()?"":'<p class="lede ital">L\'heure approche : le secret se dévoile, même s\'il te restait des enveloppes.</p>')+'<button type="button" class="btn btn-gold large" id="btn-reveal">'+esc(T("secret"))+'</button>':"")
    +(!pret&&proch>=0?countdownHtml(ouvreA(m,proch),"Prochaine enveloppe "+esc(heureRel(ouvreA(m,proch),ici))+", dans")+'<p class="lede ital">'+esc(T("attente"))+'</p>':"")
    +(frags?'<p class="doux" style="margin-top:16px">Les fragments du secret</p><div class="fragments">'+frags+'</div>':"")+'<div class="env-list">'+h+'</div>'
    +(m.voir==="heure"&&!pret&&proch<0?countdownHtml(rdv(m),"Notre rendez-vous est dans"):"")+(allDone()?"":boutonRappels()),true);
  bindPreviewBar();brancherRappels();if($("#countdown"))startCountdown();
  document.querySelectorAll("[data-env]").forEach(function(b){b.onclick=function(){
    var i=+b.dataset.env;if(!stepUnlocked(i))return toast(mission.enchaine&&i>0&&!play.done[i-1]&&ouvreA(m,i)<=maintenant()?"Réussis d'abord l'enveloppe précédente":"Elle s'ouvrira "+heureRel(ouvreA(m,i),maintenant())+". Patience, "+(m.doux||m.to));
    if(play.done[i])return relire(i);
    if(play.current!==i){play.attempts=0;play.hintLevel=0;play.essais=[]}play.current=i;play.screen="step";garderJeu();renderPlayer();window.scrollTo(0,0)}});
  if($("#btn-reveal"))$("#btn-reveal").onclick=function(){play.screen="reveal";garderJeu();renderPlayer();window.scrollTo(0,0)};
  /* l'heure d'une enveloppe arrive pendant que la page est ouverte : elle s'ouvre toute seule */
  var etat=function(){return m.steps.map(function(_,i){return stepUnlocked(i)}).concat(secretOuvert()).join()},avant=etat();
  renderJourney._t=setInterval(function(){
    if(play.screen!=="journey"||mode==="editor"||mode==="suivi")return clearInterval(renderJourney._t);
    if(etat()!==avant){tinte([659,784,988]);toast(secretOuvert()?"♥ Le secret se dévoile":"💌 Une nouvelle enveloppe vient de s'ouvrir",4000);renderPlayer()}
  },2000);
}
/* Relire une enveloppe déjà réussie */
function relire(i){var s=mission.steps[i];fenetre('<h3>'+txt(s.title)+'</h3>'+(s.photo?'<div class="blur-photo">'+balise(s.photo,"","Photo de l\'enveloppe")+'</div>':"")+'<p>'+lignes(s.text)+'</p>'+(s.fragment?'<p class="grand-mot">'+txt(s.fragment)+'</p>':"")+'<button class="btn btn-gold plein" onclick="fermerFen()">Fermer</button>')}

function renderStep(i){
  var s=mission.steps[i];if(!s){play.screen="journey";return renderPlayer()}
  var q=s.type!=="defi"&&s.type!=="mot",flou=function(){return Math.max(0,20-play.attempts*5-play.hintLevel*8)},h="";
  if(s.type==="photo"&&s.photo)h+='<div class="blur-photo" id="floue" style="--flou:'+flou()+'px">'+balise(s.photo,"","Photo à reconnaître")+'</div>';
  h+='<p class="lede">'+lignes(s.text)+'</p>'+(q&&s.question?'<p class="question">'+lignes(s.question)+'</p>':"");
  if(s.type==="mot")h+='<button type="button" class="btn btn-gold large" id="btn-defi">J\'ai lu, continuer</button>';
  else if(s.type==="defi")h+=(mode==="player"?'<label for="reponse-defi">Un mot pour '+esc(mission.from||"répondre")+' (si tu veux)</label><textarea id="reponse-defi" maxlength="300" rows="2" placeholder="Écris ici…"></textarea>':"")+'<button type="button" class="btn btn-gold large" id="btn-defi" style="margin-top:14px">C\'est fait</button>';
  else if(s.type==="choix")h+='<div class="choices">'+choixDe(s).map(function(c){return '<button type="button" class="choice" data-choice>'+txt(c)+'</button>'}).join("")+'</div>';
  else h+='<label for="answer">'+(s.type==="motdepasse"?"Le mot de passe":"Ta réponse")+'</label><input type="text" id="answer" autocomplete="off" autocapitalize="off" enterkeyhint="done" placeholder="Écris ta réponse…"><button type="button" class="btn btn-gold large" id="btn-answer" style="margin-top:12px">Valider</button>';
  h+='<p class="feedback" id="feedback" role="status"></p><div id="hint-zone"></div><div class="btn-row">'+(s.type==="mot"?"":'<button type="button" class="btn btn-ghost btn-sm" id="btn-blocked">Je suis bloqué[e|]</button>')+'<button type="button" class="btn btn-ghost btn-sm" id="btn-back">Retour aux enveloppes</button></div>';
  ECRAN.h=stageHtml(s.photo||mission.photoJournal,'<p class="eyebrow">Enveloppe '+(i+1)+' / '+mission.steps.length+'</p><h2>'+txt(s.title)+'</h2>'+h,true);
  bindPreviewBar();
  // sur la photo à reconnaître, le fond de l'écran doit rester flou lui aussi
  if(s.type==="photo")$(".stage .bg").classList.add("cache");
  // ce que répond la personne invitée est noté, pour que l'autre puisse le lire
  function noter(){return play.rep[i]=play.rep[i]||{x:"",e:[],a:0}}
  function succeed(dit){
    var mot=$("#reponse-defi"),r=noter();r.x=typeof dit==="string"?dit.trim().slice(0,300):mot?mot.value.trim():"";r.a=Math.max(r.a,play.hintLevel);
    if(mot&&mot.value.trim())poster("mot",mot.value.trim(),i);
    play.done[i]=true;play.quand[i]=Date.now();play.essais=[];play.justSolved=i;tinte([523,659,784,1047]);garderJeu();play.screen="success";renderPlayer();window.scrollTo(0,0);petals(30);
  }
  function check(v){
    if(!norm(v))return;var bons=ac(remplir(s.answer,mission)).split(";").map(norm).filter(Boolean);if(bons.indexOf(norm(v))>=0)return succeed(String(v));
    play.attempts++;play.essais=play.essais.concat(String(v).slice(0,60)).slice(-5);var r=noter();r.e=r.e.concat(String(v).slice(0,60)).slice(-12);garderJeu();
    var l=T("faux").split("\n").filter(Boolean),f=$("#feedback");f.textContent=ac(l[Math.min(play.attempts,l.length)-1]||"Non…")+(s.type==="photo"?" La photo se précise un peu.":"");f.className="feedback bad";
    var c=$(".stage .content");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake");if($("#floue"))$("#floue").style.setProperty("--flou",flou()+"px");
  }
  function aider(){
    var z=$("#hint-zone");if($("#floue"))$("#floue").style.setProperty("--flou",flou()+"px");if(!play.hintLevel)return;
    if(play.hintLevel===1||!q)z.innerHTML=ac('<div class="hintbox"><b>Un coup de pouce :</b> '+(s.hint?lignes(s.hint):"Relis l'indice lentement… la réponse y est cachée.")+(q?'<br><span class="doux">Toujours bloqué[e|] ? Appuie encore, je te donnerai la réponse.</span>':"")+'</div>');
    else{z.innerHTML=ac('<div class="hintbox"><b>Je te le murmure :</b> '+(s.rescue?lignes(s.rescue):"La réponse était : "+esc(remplir(s.answer,mission).split(";")[0]))+'<div class="btn-row"><button type="button" class="btn btn-wine btn-sm" id="btn-use-rescue">J\'ai compris, continuer</button></div></div>');$("#btn-use-rescue").onclick=succeed}
  }
  aider();
  if($("#btn-defi"))$("#btn-defi").onclick=succeed;
  document.querySelectorAll("[data-choice]").forEach(function(b){b.onclick=function(){check(b.textContent)}});
  if($("#btn-answer")){$("#btn-answer").onclick=function(){check($("#answer").value)};$("#answer").onkeydown=function(e){if(e.key==="Enter")check(e.target.value)}}
  $("#btn-back").onclick=function(){play.screen="journey";garderJeu();renderPlayer();window.scrollTo(0,0)};
  if($("#btn-blocked"))$("#btn-blocked").onclick=function(){play.hintLevel++;noter().a=Math.max(noter().a,Math.min(2,play.hintLevel));garderJeu();aider()};
}
function renderSuccess(i){
  var s=mission.steps[i],fin=allDone();if(!s){play.screen="journey";return renderPlayer()}
  ECRAN.h=stageHtml(s.photo||mission.photoJournal,'<div class="success-frag"><p class="eyebrow">Enveloppe '+(s.type==="mot"?"lue":"réussie")+'</p>'+(s.fragment?'<p class="doux" style="margin:14px 0 0">Tu as gagné un fragment du secret :</p><div class="big">'+txt(s.fragment)+'</div>':'<div class="big" style="font-size:2.6rem">'+esc(T("bravo"))+'</div>')+'<p class="lede" style="margin:10px auto">'+esc(T(fin?"derniere":"suite"))+'</p><button type="button" class="btn btn-gold large" id="btn-next">'+(fin?esc(T("secret")):"Retour à mes enveloppes")+'</button></div>');
  bindPreviewBar();$("#btn-next").onclick=function(){play.screen=fin?"reveal":"journey";garderJeu();renderPlayer();window.scrollTo(0,0)};
}
function renderReveal(){
  var m=mission,r=rdv(m),maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(m.place+" "+m.address);
  ECRAN.h=stageHtml(m.photo||"loveroom",'<p class="eyebrow">La révélation</p><h1>'+esc(T("revelTitre")).replace(/\n/g,"<br>")+'</h1><p class="reveal-meta"><b>'+esc(m.place)+'</b><br>'+(m.loin?"":esc(m.address)+'<br>')+esc(jourFr(r))+' à '+heureFr(r)+'</p>'
    +(m.finalMsg?'<div class="final-msg">'+lignes(m.finalMsg)+'<br><span class="signe">— '+esc(m.from)+'</span></div>':"")
    +(r>maintenant()?countdownHtml(r,"On se retrouve dans"):"")+'<div class="btn-row">'+(m.loin?boutonAppel(m.address):'<a class="btn btn-gold large" href="'+maps+'" target="_blank" rel="noopener">Itinéraire</a>')+'<button type="button" class="btn" id="btn-again">Revoir mes enveloppes</button></div>');
  bindPreviewBar();petals(46);if($("#countdown"))startCountdown();
  $("#btn-again").onclick=function(){play.screen="journey";renderPlayer();window.scrollTo(0,0)};
}
