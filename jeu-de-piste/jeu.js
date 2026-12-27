"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — les écrans du jeu d'origine
   - « éditeur » : la personne qui invite compose sa journée d'indices ;
   - « joueur »  : la personne invitée ouvre ses enveloppes aux heures choisies.
   La liaison entre les deux téléphones et le suivi en direct sont dans direct.js.
   Les textes entre crochets s'accordent tout seuls : [elle|il].
   ===================================================================== */
function ac(t){return String(t).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g,function(x,f,h){return mission.genre==="m"?h:f})}
var ECRAN={set h(v){document.querySelector("#app").innerHTML=ac(v)}};
/* ================= données ================= */
var PHOTOS = {
  enveloppe:{src:"images/enveloppe.jpg", label:"Enveloppe scellée"},
  petitdej:{src:"images/petitdej.jpg", label:"Petit-déjeuner"},
  paris:{src:"images/paris.jpg", label:"Paris à l'aube"},
  cle:{src:"images/cle.jpg", label:"Clé & bougie"},
  loveroom:{src:"images/loveroom.jpg", label:"Love room"},
  chambre:{src:"images/chambre.webp", label:"Chambre aux pétales"},
  spa:{src:"images/spa.webp", label:"Spa aux pétales"},
  diner:{src:"images/diner.jpg", label:"Dîner aux chandelles"}
};
var TYPES = {
  libre:"Question à réponse libre",
  choix:"Choix multiple",
  motdepasse:"Mot de passe",
  defi:"Défi doux à accomplir",
  photo:"Photo floue à reconnaître"
};
function tomorrow(){ var d=new Date(); d.setDate(d.getDate()+1);
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function demoMission(){ return {
  v:1, loin:false, genre:"f", code:"", ver:0, from:"Yonel", to:"Ma belle",
  place:"Le Jardin Secret — Love Room", address:"12 rue des Roses, 75004 Paris",
  photo:"loveroom", date:tomorrow(), time:"19:00",
  intro:"Aujourd'hui, tu n'as rien à décider. Laisse-toi guider, enveloppe après enveloppe… et ce soir, tu sauras.",
  finalMsg:"Tu as suivi chaque indice, et te voilà. Ce soir, cette porte s'ouvre pour nous deux. Je t'attends à l'intérieur, les bougies sont déjà allumées.",
  steps:[
    {time:"08:00",title:"L'invitation mystère",photo:"petitdej",type:"defi",
     text:"Bonjour mon amour. Prépare-toi un café, assieds-toi confortablement : aujourd'hui, je t'ai préparé une journée entière. Ton seul travail ? Ouvrir les enveloppes aux heures dites.",
     question:"",answer:"",choices:"",hint:"Il n'y a rien à deviner ici, juste à savourer le moment.",
     rescue:"",fragment:"L"},
    {time:"10:00",title:"Premier indice",photo:"paris",type:"libre",
     text:"On commence par un souvenir. Ferme les yeux… et repense à nous.",
     question:"Dans quelle ville nous sommes-nous embrassés pour la première fois ?",
     answer:"Paris",choices:"",hint:"La ville lumière, évidemment…",
     rescue:"Paris, bien sûr. Là où tout a commencé.",fragment:"E"},
    {time:"12:30",title:"La photo floue",photo:"paris",type:"photo",
     text:"Cette photo a été prise là où je t'emmène ce soir — ou pas loin. Elle se précisera si tu bloques.",
     question:"Quel fleuve traverse cette ville ?",
     answer:"La Seine;Seine",choices:"",hint:"Il coule sous les ponts des amoureux.",
     rescue:"La Seine. Tu te rapproches…",fragment:"Jardin"},
    {time:"15:00",title:"Ce que tu porteras",photo:"spa",type:"choix",
     text:"Un indice sensuel, pour préparer ton sac et ton esprit. Ce soir, je rêve de te voir dans…",
     question:"À ton avis, laquelle de ces tenues ai-je en tête ?",
     answer:"Ta robe rouge",choices:"Ta robe rouge\nUn jean et mon t-shirt\nTa tenue de sport",
     hint:"Celle qui me fait perdre mes mots.",
     rescue:"Ta robe rouge. Tu sais très bien l'effet qu'elle me fait.",fragment:"19 h"},
    {time:"17:30",title:"Le défi doux",photo:"cle",type:"defi",
     text:"Glisse dans ton sac : ton parfum préféré, et quelque chose de doux à porter sous ta robe. Puis envoie-moi un message avec un seul mot : « prête ».",
     question:"",answer:"",choices:"",hint:"Le parfum que tu portais la première fois.",
     rescue:"",fragment:"Rue des Roses"},
    {time:"18:30",title:"La dernière enveloppe",photo:"enveloppe",type:"motdepasse",
     text:"Plus qu'un mot entre toi et ce soir. Celui que je te murmure quand je te serre contre moi.",
     question:"Le mot de passe ?",
     answer:"amour",choices:"",hint:"Cinq lettres, et il dit tout.",
     rescue:"« Amour ». Évidemment.",fragment:"Secret"}
  ]
};}
/* La même journée, quand on est loin l'un de l'autre : elle se termine par un appel au lieu d'une adresse */
function demoMissionLoin(){ return {
  v:1, loin:true, genre:"f", code:"", ver:0, from:"Yonel", to:"Ma belle",
  place:"Notre dîner aux chandelles, en vidéo", address:"",
  photo:"diner", date:tomorrow(), time:"20:00",
  intro:"Des kilomètres entre nous, mais une journée rien que pour nous deux. Laisse-toi guider, enveloppe après enveloppe… et ce soir, tu sauras.",
  finalMsg:"Allume ta bougie, installe-toi, et décroche. Ce soir, la distance attendra dehors.",
  steps:[
    {time:"08:00",title:"L'invitation mystère",photo:"petitdej",type:"defi",
     text:"Bonjour mon amour. Prépare ton petit déjeuner et imagine que je suis assis en face de toi. Raconte-moi ce que tu as dans ta tasse.",
     question:"",answer:"",choices:"",hint:"Rien à deviner, juste un petit mot à m'écrire.",rescue:"",fragment:"Ce soir"},
    {time:"10:30",title:"Notre distance",photo:"paris",type:"choix",
     text:"Il y a des kilomètres entre nous, mais une chose ne change pas, où que tu sois.",
     question:"Qu'est-ce qui me manque le plus ?",
     answer:"Ton rire",choices:"Ton rire\nTa cuisine\nTes réveils à 6 heures",
     hint:"Je l'entends dans tous tes messages vocaux.",rescue:"Ton rire. Toujours lui.",fragment:"20 h"},
    {time:"13:00",title:"La photo floue",photo:"diner",type:"photo",
     text:"Voilà ce qui t'attend ce soir. Regarde bien, l'image se précise si tu bloques.",
     question:"Qu'est-ce qui éclaire la table ?",
     answer:"bougies;bougie;des bougies;les bougies;chandelles;chandelle;des chandelles",choices:"",
     hint:"Ça fond doucement, comme moi.",rescue:"Des bougies. Prépares-en une, tu en auras besoin.",fragment:"une bougie"},
    {time:"16:00",title:"Le défi doux",photo:"cle",type:"defi",
     text:"Trouve une bougie et le vêtement qui te rappelle le plus nos soirées. Garde-les près de toi, et dis-moi lequel tu as choisi.",
     question:"",answer:"",choices:"",hint:"Celui que tu portais la dernière fois, peut-être ?",rescue:"",fragment:"en vidéo"},
    {time:"19:30",title:"La dernière enveloppe",photo:"enveloppe",type:"motdepasse",
     text:"Plus qu'un mot entre toi et ce soir. Celui que je te dis avant de raccrocher.",
     question:"Le mot de passe ?",answer:"je t'aime;je t aime;jetaime;amour",choices:"",
     hint:"Trois petits mots.",rescue:"« Je t'aime ». Évidemment.",fragment:"toi et moi"}
  ]
};}
var TEMPLATES = [
  {label:"+ Invitation mystère", step:{time:"08:00",title:"L'invitation mystère",photo:"petitdej",type:"defi",
    text:"Bonjour mon amour. Aujourd'hui, laisse-toi guider : des enveloppes s'ouvriront au fil de la journée, et ce soir, tu sauras où je t'attends.",
    question:"",answer:"",choices:"",hint:"Rien à deviner, juste à savourer.",rescue:"",fragment:""}},
  {label:"+ Énigme personnelle", step:{time:"10:00",title:"Un souvenir à retrouver",photo:"paris",type:"libre",
    text:"Ferme les yeux et repense à nous…",question:"Où nous sommes-nous rencontrés ?",
    answer:"",choices:"",hint:"",rescue:"",fragment:""}},
  {label:"+ Photo floue", step:{time:"12:30",title:"La photo floue",photo:"paris",type:"photo",
    text:"Cette photo se précisera si tu bloques. Reconnais-tu cet endroit ?",
    question:"Quel est ce lieu ?",answer:"",choices:"",hint:"",rescue:"",fragment:""}},
  {label:"+ Tenue suggérée", step:{time:"15:00",title:"Ce que tu porteras",photo:"spa",type:"choix",
    text:"Un indice pour préparer ton sac, sans rien révéler de la destination…",
    question:"À ton avis, quelle tenue ai-je en tête ?",answer:"",choices:"\n\n",hint:"",rescue:"",fragment:""}},
  {label:"+ Défi doux", step:{time:"17:30",title:"Le défi doux",photo:"cle",type:"defi",
    text:"Glisse dans ton sac ton parfum préféré et quelque chose de doux. Puis envoie-moi un message : « prête ».",
    question:"",answer:"",choices:"",hint:"",rescue:"",fragment:""}},
  {label:"+ Dernière enveloppe", step:{time:"18:30",title:"La dernière enveloppe",photo:"enveloppe",type:"motdepasse",
    text:"Plus qu'un mot entre toi et ce soir.",question:"Le mot de passe ?",answer:"",choices:"",
    hint:"",rescue:"",fragment:""}}
];

/* ================= utilitaires ================= */
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function toast(msg,duree){var t=$("#toast");t.textContent=ac(msg);t.classList.add("show");
  clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show")},duree||2600)}
function copyText(txt,msg){
  function done(){toast(msg||"Copié")}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(done,function(){fallback()});
  } else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=txt;
    ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);
    ta.select();try{document.execCommand("copy");done()}catch(e){toast("Sélectionne le texte et copie-le manuellement")}
    ta.remove()}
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
async function decodeMission(sorte,code){
  var o=brouille(deBase64(code)); if(sorte==="z")o=await passer(o,new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(o));
}
function missionDateTime(m,timeStr){
  var d=(m.date||tomorrow()).split("-"), t=(timeStr||"19:00").split(":");
  return new Date(+d[0],+d[1]-1,+d[2],+t[0]||0,+t[1]||0,0);
}
function fmtDateFr(m){
  var d=missionDateTime(m,m.time);
  return d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
}
function fmtTime(t){var p=String(t||"").split(":");return (p[0]||"").replace(/^0(?=\d)/,"")+" h "+(p[1]&&p[1]!=="00"?p[1]:"")}
function petals(n){
  for(var i=0;i<(n||26);i++){var p=document.createElement("div");p.className="petal";
    var s=9+Math.random()*13;p.style.width=s+"px";p.style.height=s*1.25+"px";
    p.style.left=Math.random()*100+"vw";p.style.animationDuration=(3.4+Math.random()*3.2)+"s";
    p.style.animationDelay=(Math.random()*1.4)+"s";document.body.appendChild(p);
    (function(el){setTimeout(function(){el.remove()},9000)})(p);}
}

/* ================= état ================= */
var mode="editor";            /* editor | player | preview */
var mission=lireCreateur().brouillon||demoMission();    /* mission en cours d'édition ou jouée */
var generatedLink="";
var play=null;                /* {done:[bool], screen, current, attempts, hintLevel, test} */

function freshPlay(test){return {done:mission.steps.map(function(){return false}),
  screen:"welcome",current:-1,attempts:0,hintLevel:0,test:!!test,justSolved:-1,quand:mission.steps.map(function(){return 0}),avance:[],essais:[]}}

function renderBrokenLink(){
  ECRAN.h='<div class="stage"><img class="bg" src="'+PHOTOS.enveloppe.src+'" alt="">'+
   '<div class="veil"></div><div class="content"><p class="eyebrow">Jeu de piste à deux</p>'+
   '<h1>Cette enveloppe<br>est illisible…</h1>'+
   '<p class="lede">Le lien semble incomplet ou abîmé. Demande à la personne qui te l\'a envoyé de te le renvoyer en entier, sans le couper.</p></div></div>';
}

/* ============================================================
   ÉDITEUR (l'invitant)
============================================================ */
function renderEditor(){
  mode="editor"; pageEditeur();
  var m=mission, L=m.loin;
  var photoBtns=Object.keys(PHOTOS).map(function(k){
    return '<button type="button" data-place-photo="'+k+'" class="'+(m.photo===k?"sel":"")+'" aria-label="'+esc(PHOTOS[k].label)+'">'+
      '<img src="'+PHOTOS[k].src+'" alt="'+esc(PHOTOS[k].label)+'"><span>'+esc(PHOTOS[k].label)+'</span></button>';
  }).join("");
  ECRAN.h =
  '<header class="hero"><a class="retour" href="../" aria-label="Tous les jeux">✕</a><img class="bg" src="'+PHOTOS.enveloppe.src+'" alt="Enveloppe scellée à la cire, à la lueur d\'une bougie">'+
    '<div class="veil"></div><div class="inner">'+
    '<p class="eyebrow">Ton espace secret</p>'+
    '<h1>Jeu de piste à deux</h1>'+
    '<p>Compose une journée d\'indices pour [ta compagne|ton compagnon] : des enveloppes qui s\'ouvrent aux heures que tu choisis, '+
    'des énigmes à résoudre, et au bout du chemin, le lieu secret où tu l\'attends.</p>'+
    '<div class="roles">'+
      '<div class="role"><h3>Toi, qui invites</h3><p>Tu vois tout : le lieu, les réponses, les heures. Tu composes ici, puis tu génères son lien d\'invitation.</p></div>'+
      '<div class="role"><h3>[Elle, l\'invitée|Lui, l\'invité]</h3><p>[Elle|Il] ouvre le lien et ne voit que sa partie : l\'invitation, ses enveloppes, ses fragments. Aucun accès à cet éditeur, aucune trace du secret avant la révélation.</p></div>'+
    '</div><button type="button" class="btn btn-ghost btn-sm" id="btn-regles" style="margin-top:14px">📖 Comment jouer ?</button></div></header>'+
  '<main class="wrap">'+carteEnvoyee()+

  '<div class="sec-head"><span class="num">♥</span><h2>Où vous retrouvez-vous ?</h2></div>'+
  '<div class="bascule" id="choix-loin"><button type="button" data-loin="0" class="'+(L?"":"sel")+'"><b>🗝️ Dans un lieu secret</b><small>Au bout du chemin, une adresse et un itinéraire.</small></button>'+
  '<button type="button" data-loin="1" class="'+(L?"sel":"")+'"><b>✆ À distance</b><small>Vous êtes loin : la journée se termine par un appel.</small></button></div>'+
  '<div class="bascule deux" id="choix-genre"><button type="button" data-genre="f" class="'+(m.genre==="m"?"":"sel")+'">Pour elle</button><button type="button" data-genre="m" class="'+(m.genre==="m"?"sel":"")+'">Pour lui</button></div>'+

  '<div class="sec-head"><span class="num">1</span><h2>Le rendez-vous secret</h2></div>'+
  '<p class="sec-sub">Ce qu\'[elle|il] ne découvrira qu\'à la toute fin. La mission ci-dessous est une démonstration complète : personnalise chaque champ.</p>'+
  '<section class="card">'+
    '<div class="grid2"><div><label for="f-from">Ton prénom (signature)</label><input type="text" id="f-from" value="'+esc(m.from)+'"></div>'+
    '<div><label for="f-to">Son prénom</label><input type="text" id="f-to" value="'+esc(m.to)+'"></div></div>'+
    '<label for="f-place">'+(L?"Votre rendez-vous (ce qui sera révélé)":"Lieu final secret (nom)")+'</label><input type="text" id="f-place" value="'+esc(m.place)+'" placeholder="'+(L?"Ex. Notre dîner aux chandelles, en vidéo":"Ex. Le Jardin Secret — Love Room")+'">'+
    '<label for="f-address">'+(L?"Lien ou numéro de l\'appel (facultatif)":"Adresse du lieu")+'</label><input type="text" id="f-address" value="'+esc(m.address)+'" placeholder="'+(L?"Lien FaceTime, WhatsApp, Meet… ou numéro de téléphone":"N°, rue, ville — servira au bouton Itinéraire")+'">'+
    (L?'<p class="hint-text">Sur iPhone : FaceTime → Créer un lien. Sans lien, on lui dira simplement que tu l\'appelles.</p>':"")+
    '<div class="grid2"><div><label for="f-date">Date du rendez-vous</label><input type="date" id="f-date" value="'+esc(m.date)+'"></div>'+
    '<div><label for="f-time">Heure du rendez-vous</label><input type="time" id="f-time" value="'+esc(m.time)+'"></div></div>'+
    '<label>Photo de la révélation finale</label><div class="photo-picker" id="place-photos">'+photoBtns+'</div>'+
    '<label for="f-intro">Mot d\'accueil (écran d\'invitation, le matin)</label><textarea id="f-intro">'+esc(m.intro)+'</textarea>'+
    '<label for="f-final">Ton mot final (à la révélation)</label><textarea id="f-final">'+esc(m.finalMsg)+'</textarea>'+
  '</section>'+

  '<div class="sec-head"><span class="num">2</span><h2>Les enveloppes de la journée</h2></div>'+
  '<p class="sec-sub">Chaque étape se débloque à son heure, seulement si la précédente est réussie. Le fragment gagné révèle un bout du secret : une lettre, un morceau d\'adresse, l\'heure… Les heures sont celles de sa montre, où qu\'[elle|il] soit.</p>'+
  '<div class="tpl-row" id="templates">'+
    TEMPLATES.map(function(t,i){return '<button type="button" class="btn btn-sm" data-tpl="'+i+'">'+esc(t.label)+'</button>'}).join("")+
    '<button type="button" class="btn btn-sm" data-tpl="blank">+ Étape vierge</button>'+
  '</div>'+
  '<div id="steps"></div>'+

  '<div class="sec-head"><span class="num">3</span><h2>Vérifier avant d\'envoyer</h2></div>'+
  '<p class="sec-sub">Regarde exactement ce qu\'[elle|il] verra. L\'aperçu et le mode test n\'existent que de ton côté : jamais dans son lien.</p>'+
  '<section class="card"><div class="btn-row" style="margin-top:0">'+
    '<button type="button" class="btn btn-gold" id="btn-preview">Aperçu de son côté</button>'+
    '<button type="button" class="btn" id="btn-test">Mode test accéléré (tout débloqué)</button>'+
    '<button type="button" class="btn btn-ghost" id="btn-reset">Repartir de la démo</button>'+
  '</div></section>'+
  '<div class="sec-head"><span class="num">4</span><h2>Son invitation</h2></div>'+
  '<p class="sec-sub">[Elle l\'ouvre|Il l\'ouvre] sur son téléphone et ne voit que sa partie. Toi, tu suis tout en direct.</p>'+
  '<section class="card">'+
    '<div class="btn-row" style="margin-top:0"><button type="button" class="btn btn-gold" id="btn-generate">Créer son invitation</button></div>'+
    '<p class="err" id="gen-err"></p>'+
    '<div id="gen-out" hidden>'+
      '<label for="invite-msg">Son message d\'invitation</label><textarea id="invite-msg" rows="6"></textarea>'+
      '<div class="btn-row"><button type="button" class="btn btn-wine" id="btn-share">Envoyer l\'invitation</button>'+
        '<button type="button" class="btn" id="btn-copy-link">Copier le lien</button></div>'+
      '<label>[Elle est|Il est] à côté de toi ?</label><p class="hint-text" style="margin-top:0">Fais-lui scanner ce code avec son appareil photo, en gardant cette page ouverte.</p><div class="qr" id="qr"></div><div class="le-code" id="le-code"></div>'+
      '<div class="btn-row"><button type="button" class="btn btn-gold" id="btn-suivre">Suivre sa journée en direct</button></div>'+
      '<div class="note" style="margin-top:18px"><b>À savoir :</b> un site ne peut pas faire sonner son téléphone tout seul. Dans son invitation, un bouton lui propose d\'ajouter les heures à son calendrier, avec une alerte. '+
      'Tu peux aussi lui envoyer une relance aux heures clés, textes prêts ci-dessous. Le secret est brouillé dans le lien, pas chiffré : garde-le entre vous.</div>'+
      '<label>Relances prêtes à envoyer aux heures clés</label><div id="relances"></div>'+
    '</div>'+
  '</section>'+
  '</main>';

  bindEditor();
  renderSteps(); garderBrouillon();
}

function bindEditor(){
  var map={"f-from":"from","f-to":"to","f-place":"place","f-address":"address",
           "f-date":"date","f-time":"time","f-intro":"intro","f-final":"finalMsg"};
  Object.keys(map).forEach(function(id){
    $("#"+id).addEventListener("input",function(e){mission[map[id]]=e.target.value;garderBrouillon()});
  });
  $("#place-photos").addEventListener("click",function(e){
    var b=e.target.closest("[data-place-photo]"); if(!b)return;
    mission.photo=b.getAttribute("data-place-photo");
    document.querySelectorAll("#place-photos button").forEach(function(x){
      x.classList.toggle("sel",x===b)}); garderBrouillon();
  });
  brancherAjouts();
  $("#templates").addEventListener("click",function(e){
    var b=e.target.closest("[data-tpl]"); if(!b)return;
    var k=b.getAttribute("data-tpl");
    var step = k==="blank"
      ? {time:"12:00",title:"Nouvelle enveloppe",photo:"cle",type:"libre",text:"",question:"",answer:"",choices:"",hint:"",rescue:"",fragment:""}
      : JSON.parse(JSON.stringify(TEMPLATES[+k].step));
    mission.steps.push(step); renderSteps(true); garderBrouillon();
    toast("Enveloppe ajoutée — personnalise-la");
    var cards=document.querySelectorAll(".step-card");
    cards[cards.length-1].scrollIntoView({behavior:"smooth",block:"center"});
  });
  $("#btn-generate").addEventListener("click",generateLink);
  $("#btn-copy-link").addEventListener("click",function(){copyText(generatedLink,"Lien d'invitation copié")});
  $("#btn-share").addEventListener("click",function(){
    var txt=$("#invite-msg").value;
    if(navigator.share){navigator.share({title:"Une journée pour toi",text:txt}).catch(function(){})}
    else copyText(txt,"Message copié — colle-le où tu veux l'envoyer");
  });
  $("#btn-preview").addEventListener("click",function(){startPreview(false)});
  $("#btn-test").addEventListener("click",function(){startPreview(true)});
  var sur=0; $("#btn-reset").addEventListener("click",function(){
    if(Date.now()-sur>4000){sur=Date.now();toast("Tout ce que tu as écrit sera remplacé. Touche encore pour confirmer.");return}
    mission=mission.loin?demoMissionLoin():demoMission(); generatedLink=""; renderEditor(); toast("Nouvelle mission prête à personnaliser")});
}

function stepPhotoOptions(sel){
  return '<option value="">Aucune photo</option>'+Object.keys(PHOTOS).map(function(k){
    return '<option value="'+k+'"'+(sel===k?" selected":"")+'>'+esc(PHOTOS[k].label)+'</option>'}).join("");
}
function renderSteps(openLast){
  var host=$("#steps"); if(!host)return;
  host.innerHTML=ac(mission.steps.map(function(s,i){
    var typeOpts=Object.keys(TYPES).map(function(t){
      return '<option value="'+t+'"'+(s.type===t?" selected":"")+'>'+TYPES[t]+'</option>'}).join("");
    var answerField = s.type==="defi" ? "" :
      '<label>Réponse attendue'+(s.type==="choix"?" (doit reprendre un des choix, mot pour mot)":"")+'</label>'+
      '<input type="text" data-f="answer" value="'+esc(s.answer)+'" placeholder="'+
        (s.type==="motdepasse"?"Le mot de passe":"La bonne réponse — variantes séparées par ;")+'">'+
      (s.type==="choix"?'':'<p class="hint-text">Accents et majuscules sont ignorés. Plusieurs réponses acceptées : sépare-les par un point-virgule.</p>');
    var choicesField = s.type==="choix" ?
      '<label>Choix proposés (un par ligne)</label><textarea data-f="choices" rows="4">'+esc(s.choices)+'</textarea>' : "";
    var questionField = s.type==="defi" ? "" :
      '<label>Question posée</label><input type="text" data-f="question" value="'+esc(s.question)+'">';
    return '<details class="step-card" data-i="'+i+'"'+((i===0||(openLast&&i===mission.steps.length-1))?" open":"")+'>'+
      '<summary><span class="t" data-sum-time>'+esc(fmtTime(s.time))+'</span>'+
      '<span class="ttl" data-sum-title>'+esc(s.title||"Sans titre")+'</span>'+
      '<span class="chev">▾</span></summary>'+
      '<div class="step-body">'+
      '<div class="grid2"><div><label>Heure de déblocage</label><input type="time" data-f="time" value="'+esc(s.time)+'"></div>'+
      '<div><label>Type d\'épreuve</label><select data-f="type">'+typeOpts+'</select></div></div>'+
      '<label>Titre de l\'enveloppe</label><input type="text" data-f="title" value="'+esc(s.title)+'">'+
      '<label>Photo d\'ambiance de l\'étape</label><select data-f="photo">'+stepPhotoOptions(s.photo)+'</select>'+
      '<label>Texte / indice (ton mot pour [elle|lui])</label><textarea data-f="text">'+esc(s.text)+'</textarea>'+
      questionField+choicesField+answerField+
      '<label>Aide si [elle|il] bloque (« Je suis bloqué[e|] », 1er appui)</label><textarea data-f="hint" rows="2">'+esc(s.hint)+'</textarea>'+
      (s.type==="defi"?"":'<label>Réponse de secours (2e appui : on la lui révèle en douceur)</label><textarea data-f="rescue" rows="2">'+esc(s.rescue)+'</textarea>')+
      '<label>Fragment révélé quand [elle|il] réussit</label><input type="text" data-f="fragment" value="'+esc(s.fragment)+'" placeholder="Ex. une lettre du lieu, un bout d\'adresse, l\'heure…">'+
      '<div class="step-tools">'+
        '<button type="button" class="btn btn-sm" data-act="up">↑ Monter</button>'+
        '<button type="button" class="btn btn-sm" data-act="down">↓ Descendre</button>'+
        '<button type="button" class="btn btn-sm btn-ghost" data-act="del">Supprimer l\'enveloppe</button>'+
      '</div></div></details>';
  }).join(""));

  host.querySelectorAll(".step-card").forEach(function(card){
    var i=+card.getAttribute("data-i");
    card.querySelectorAll("[data-f]").forEach(function(inp){
      inp.addEventListener("input",function(){
        var f=inp.getAttribute("data-f"); mission.steps[i][f]=inp.value; garderBrouillon();
        if(f==="time")card.querySelector("[data-sum-time]").textContent=fmtTime(inp.value);
        if(f==="title")card.querySelector("[data-sum-title]").textContent=inp.value||"Sans titre";
      });
      if(inp.getAttribute("data-f")==="type"){
        inp.addEventListener("change",function(){renderSteps()});
      }
    });
    card.querySelectorAll("[data-act]").forEach(function(b){
      b.addEventListener("click",function(){
        var act=b.getAttribute("data-act"), st=mission.steps;
        if(act==="del"){ if(st.length<=1){toast("Il faut au moins une enveloppe");return}
          st.splice(i,1); }
        if(act==="up"&&i>0){var t=st[i-1];st[i-1]=st[i];st[i]=t}
        if(act==="down"&&i<st.length-1){var t2=st[i+1];st[i+1]=st[i];st[i]=t2}
        renderSteps(); garderBrouillon();
      });
    });
  });
}

function validateMission(){
  var errs=[], m=mission;
  if(!m.to.trim())errs.push("• Son prénom est vide.");
  if(!m.place.trim())errs.push(m.loin?"• Le rendez-vous final n'est pas renseigné.":"• Le lieu final secret n'est pas renseigné.");
  if(!m.loin&&!m.address.trim())errs.push("• L'adresse du lieu est vide (bouton Itinéraire).");
  if(!m.date)errs.push("• La date du rendez-vous est vide.");
  if(!m.time)errs.push("• L'heure du rendez-vous est vide.");
  if(!m.steps.length)errs.push("• Il faut au moins une enveloppe.");
  m.steps.forEach(function(s,i){
    if(s.type!=="defi"&&!String(s.answer||"").trim())
      errs.push("• Enveloppe "+(i+1)+" (« "+(s.title||"sans titre")+" ») : réponse attendue vide.");
    if(s.type==="choix"){
      var ch=String(s.choices||"").split("\n").map(function(x){return x.trim()}).filter(Boolean);
      if(ch.length<2)errs.push("• Enveloppe "+(i+1)+" : il faut au moins deux choix.");
      else if(ch.map(norm).indexOf(norm(s.answer))<0)
        errs.push("• Enveloppe "+(i+1)+" : la réponse attendue doit reprendre un des choix, mot pour mot.");
    }
  });
  return errs;
}

async function generateLink(){
  var errs=validateMission(), errBox=$("#gen-err");
  if(errs.length){errBox.textContent="Avant de l'envoyer, corrige :\n"+errs.join("\n");
    errBox.scrollIntoView({behavior:"smooth",block:"center"});return}
  errBox.textContent="";
  await preparerEnvoi();
  generatedLink=location.origin+location.pathname+"#"+await encodeMission(mission);
  var first=mission.steps[0];
  $("#invite-msg").value =
    mission.to+", quelqu'un t'a préparé une journée…\n\n"+
    ac("Ouvre ton invitation quand tu es [prête|prêt], et laisse-toi guider, enveloppe après enveloppe. ")+
    "La première s'ouvre à "+fmtTime(first.time).trim()+". Ne triche pas, et garde ce lien pour toi.\n\n— "+(mission.from||"♥")+"\n\n"+generatedLink;
  afficherQr();
  $("#relances").innerHTML=mission.steps.map(function(s,i){
    var txt = i===0
      ? "C'est l'heure, "+mission.to+"… ta première enveloppe t'attend. Ouvre ton invitation."
      : "Une nouvelle enveloppe vient de s'ouvrir pour toi… à toi de jouer, "+mission.to+".";
    return '<div class="relance"><span class="when">'+esc(fmtTime(s.time))+'</span>'+
      '<p>'+esc(txt)+'</p><button type="button" class="btn btn-sm" data-relance="'+esc(txt)+'">Copier</button></div>';
  }).join("");
  document.querySelectorAll("[data-relance]").forEach(function(b){
    b.addEventListener("click",function(){copyText(b.getAttribute("data-relance"),"Relance copiée")});
  });
  $("#gen-out").hidden=false;
  toast("Son invitation est prête");
  $("#gen-out").scrollIntoView({behavior:"smooth",block:"start"});
}

function startPreview(test){
  var errs=validateMission();
  if(errs.length){toast("Il manque quelque chose : "+errs[0].slice(2),4200);return}
  mode="preview"; play=freshPlay(test); renderPlayer();
  window.scrollTo(0,0);
}

/* ============================================================
   JOUEUSE (l'invitée) — ne voit que sa partie
============================================================ */
function stepUnlocked(i){
  if(play.test)return true;
  if(i>0&&!play.done[i-1])return false;
  if(play.avance.indexOf(i)>=0)return true; /* ouverte en avance par la personne qui invite */
  return new Date()>=missionDateTime(mission,mission.steps[i].time);
}
function allDone(){return play.done.every(Boolean)}
function previewBar(){
  if(mode!=="preview")return "";
  return '<div class="preview-bar"><b>Aperçu de son côté</b><span>— ce qu\'[elle|il] verra, rien de plus.'+
    (play.test?" Mode test : toutes les enveloppes sont débloquées.":"")+'</span>'+
    '<button type="button" class="btn btn-sm" id="pv-test">'+(play.test?"Repasser aux vraies heures":"Débloquer toutes les étapes")+'</button>'+
    '<button type="button" class="btn btn-sm btn-gold" id="pv-back">Retour à l\'éditeur</button></div>';
}
function bindPreviewBar(){
  var back=$("#pv-back"), tst=$("#pv-test");
  if(back)back.addEventListener("click",function(){renderEditor();window.scrollTo(0,0)});
  if(tst)tst.addEventListener("click",function(){play.test=!play.test;renderPlayer()});
}
function stageHtml(photoKey,inner,top){
  var p=PHOTOS[photoKey]||PHOTOS.enveloppe;
  return previewBar()+'<div class="stage"><img class="bg" src="'+p.src+'" alt="">'+
    '<div class="veil'+(top?" fonce":"")+'"></div><div class="content'+(top?" top":"")+'">'+inner+'</div></div>';
}
function countdownHtml(){
  return '<div class="countdown" id="countdown">'+
    ["heures","minutes","secondes"].map(function(u){
      return '<div class="cd"><b data-cd="'+u+'">–</b><span>'+u+'</span></div>'}).join("")+'</div>';
}
var cdTimer=null;
function startCountdown(){
  clearInterval(cdTimer);
  function tick(){
    var box=$("#countdown"); if(!box){clearInterval(cdTimer);return}
    var diff=missionDateTime(mission,mission.time)-new Date();
    if(diff<=0){box.innerHTML='<div class="cd" style="flex:1"><b>C\'est l\'heure…</b><span>on t\'attend</span></div>';
      clearInterval(cdTimer);return}
    var h=Math.floor(diff/36e5),mi=Math.floor(diff%36e5/6e4),se=Math.floor(diff%6e4/1e3);
    var set=function(k,v){var el=box.querySelector('[data-cd="'+k+'"]');if(el)el.textContent=v};
    set("heures",h);set("minutes",String(mi).padStart(2,"0"));set("secondes",String(se).padStart(2,"0"));
  }
  tick(); cdTimer=setInterval(tick,1000);
}

function renderPlayer(){
  clearInterval(cdTimer);
  if(play.screen==="welcome")return renderWelcome();
  if(play.screen==="step")return renderStep(play.current);
  if(play.screen==="success")return renderSuccess(play.justSolved);
  if(play.screen==="reveal")return renderReveal();
  return renderJourney();
}

function renderWelcome(){
  var m=mission;
  ECRAN.h=stageHtml("enveloppe",
    '<p class="eyebrow">Pour '+esc(m.to)+'</p>'+
    '<h1>Quelqu\'un t\'a préparé<br>une journée…</h1>'+
    '<p class="lede">'+esc(m.intro)+'</p>'+
    '<p class="lede" style="font-family:var(--serif);font-style:italic;font-size:1.3rem">Rendez-vous '+esc(fmtDateFr(m))+', à une heure que tu découvriras en chemin. Le lieu ? C\'est le secret du jour.</p>'+
    countdownHtml()+
    '<button type="button" class="btn btn-gold" id="btn-start" style="align-self:flex-start;font-size:1.05rem;padding:15px 32px">Ouvrir ma première enveloppe</button>'+boutonRappels()+
    '<p class="hint-text" style="color:var(--muted)">'+m.steps.length+' enveloppes t\'attendent au fil de la journée, aux heures choisies par la personne qui t\'invite.</p>');
  bindPreviewBar(); startCountdown(); brancherRappels();
  $("#btn-start").addEventListener("click",function(){play.screen="journey";play.entree=true;garderJeu();renderPlayer();window.scrollTo(0,0)});
}

function renderJourney(){
  var m=mission, doneCount=play.done.filter(Boolean).length;
  var envs=m.steps.map(function(s,i){
    var done=play.done[i], unlocked=stepUnlocked(i);
    var cls=done?"done":(unlocked?"avail":"locked");
    var seal=done
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 12.5l5 5L20 6.5"/></svg>'
      : unlocked
      ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/></svg>'
      : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    var sub, frag="";
    if(done){sub="Réussie";frag=s.fragment?'<span class="frag">'+esc(s.fragment)+'</span>':""}
    else if(unlocked){sub="À toi de jouer — ouvre-la"}
    else if(i>0&&!play.done[i-1]&&!play.test){sub="Scellée — réussis d'abord l'enveloppe précédente"}
    else{sub="Scellée jusqu'à "+fmtTime(s.time)}
    return '<button type="button" class="env '+cls+'" data-env="'+i+'">'+
      '<span class="seal">'+seal+'</span><span class="when">'+esc(fmtTime(s.time))+'</span>'+
      '<span class="what"><b>'+esc(done||unlocked?s.title:"Enveloppe scellée")+'</b><small>'+esc(sub)+'</small></span>'+
      frag+'</button>';
  }).join("");
  var frags=m.steps.map(function(s,i){
    if(!s.fragment)return "";
    return play.done[i]
      ? '<span class="frag-tile">'+esc(s.fragment)+'</span>'
      : '<span class="frag-tile empty">?</span>';
  }).join("");
  var nextLocked=m.steps.findIndex(function(s,i){return !play.done[i]&&!stepUnlocked(i)});
  var waitMsg="";
  if(!allDone()&&nextLocked>=0&&play.done.slice(0,nextLocked).every(Boolean)){
    waitMsg='<p class="lede" style="font-family:var(--serif);font-style:italic">La prochaine enveloppe s\'ouvrira à '+
      esc(fmtTime(m.steps[nextLocked].time))+'. Reviens à l\'heure dite — je penserai à toi en attendant.</p>';
  }
  ECRAN.h=stageHtml(doneCount===0?"petitdej":"paris",
    '<p class="eyebrow">Ta journée, '+esc(m.to)+'</p>'+
    '<h2>'+(allDone()?"Tu as tout trouvé…":"Tes enveloppes")+'</h2>'+
    '<div class="progress"><i style="width:'+Math.round(doneCount/m.steps.length*100)+'%"></i></div>'+
    '<p style="color:var(--muted);margin:0">'+doneCount+' / '+m.steps.length+' enveloppes ouvertes</p>'+
    (frags?'<p style="margin:16px 0 0;color:var(--muted)">Les fragments de ton secret :</p><div class="fragments">'+frags+'</div>':"")+
    '<div class="env-list">'+envs+'</div>'+waitMsg+
    (allDone()
      ? '<button type="button" class="btn btn-gold" id="btn-reveal" style="font-size:1.08rem;padding:16px 30px">Découvrir ton secret</button>'
      : countdownHtml())+
    (mode==="player"&&doneCount>0&&!allDone()
      ? '<p class="hint-text" style="color:var(--muted)">Ta progression est gardée sur ce téléphone : rouvre ton invitation quand tu veux, tu reprendras exactement ici.</p>'
      : "")+(allDone()?"":boutonRappels()), true);
  bindPreviewBar(); brancherRappels(); if(!allDone())startCountdown();
  document.querySelectorAll("[data-env]").forEach(function(b){
    b.addEventListener("click",function(){
      var i=+b.getAttribute("data-env");
      if(play.done[i]){toast("Déjà réussie — fragment : "+(mission.steps[i].fragment||"gardé en mémoire"));return}
      if(!stepUnlocked(i)){
        toast(i>0&&!play.done[i-1]&&!play.test
          ? "Scellée : réussis d'abord l'enveloppe précédente"
          : "Scellée jusqu'à "+fmtTime(mission.steps[i].time)+" — patience, mon amour");
        return;
      }
      if(play.current!==i){play.attempts=0;play.hintLevel=0;play.essais=[]}
      play.current=i; play.screen="step"; garderJeu();
      renderPlayer(); window.scrollTo(0,0);
    });
  });
  var rv=$("#btn-reveal");
  if(rv)rv.addEventListener("click",function(){play.screen="reveal";garderJeu();renderPlayer();window.scrollTo(0,0)});
  /* l'heure d'une enveloppe arrive pendant que la page est ouverte : elle s'ouvre toute seule */
  clearInterval(renderJourney._t);
  var avant=mission.steps.map(function(_,i){return stepUnlocked(i)}).join();
  renderJourney._t=setInterval(function(){
    if(play.screen!=="journey"||mode==="editor"||mode==="suivi")return clearInterval(renderJourney._t);
    if(mission.steps.map(function(_,i){return stepUnlocked(i)}).join()!==avant){tinte([659,784,988]);toast("💌 Une nouvelle enveloppe vient de s'ouvrir",4000);renderPlayer()}
  },3000);
}

function renderStep(i){
  var s=mission.steps[i];
  var photoKey=s.photo||"cle";
  var body="";
  if(s.type==="photo"&&s.photo){
    var blur=Math.max(2,20-play.attempts*5-play.hintLevel*7);
    body+='<div class="blur-photo"><img src="'+PHOTOS[s.photo].src+'" alt="Photo à reconnaître" style="filter:blur('+blur+'px) saturate(1.1)"></div>';
  }
  body+='<p class="lede" style="white-space:pre-line">'+esc(s.text)+'</p>';
  if(s.type!=="defi"&&s.question)
    body+='<p style="font-family:var(--serif);font-size:1.55rem;font-style:italic;color:var(--gold2)">'+esc(s.question)+'</p>';

  if(s.type==="defi"){
    if(mode==="player")body+='<label for="reponse-defi" style="color:var(--muted)">Un mot pour '+esc(mission.from||"lui répondre")+' (si tu veux)</label><textarea id="reponse-defi" maxlength="300" rows="2" placeholder="Écris ici…"></textarea><div style="height:14px"></div>';
    body+='<button type="button" class="btn btn-gold" id="btn-defi" style="font-size:1.05rem;padding:15px 30px">C\'est fait, je l\'ai accompli</button>';
  }else if(s.type==="choix"){
    var ch=String(s.choices||"").split("\n").map(function(x){return x.trim()}).filter(Boolean);
    body+='<div class="choices">'+ch.map(function(c){
      return '<button type="button" class="choice" data-choice="'+esc(c)+'">'+esc(c)+'</button>'}).join("")+'</div>';
  }else{
    body+='<label for="answer" style="color:var(--muted)">'+(s.type==="motdepasse"?"Le mot de passe":"Ta réponse")+'</label>'+
      '<input type="text" id="answer" autocomplete="off" placeholder="Écris ta réponse…">'+
      '<div class="btn-row"><button type="button" class="btn btn-gold" id="btn-answer">Valider</button></div>';
  }
  body+='<p class="feedback" id="feedback"></p>'+
    '<div id="hint-zone"></div>'+
    '<div class="btn-row">'+
      '<button type="button" class="btn btn-ghost btn-sm" id="btn-blocked">Je suis bloqué[e|]</button>'+
      '<button type="button" class="btn btn-ghost btn-sm" id="btn-back">Retour aux enveloppes</button>'+
    '</div>';

  ECRAN.h=stageHtml(photoKey,
    '<p class="eyebrow">Enveloppe '+(i+1)+' / '+mission.steps.length+' · '+esc(fmtTime(s.time))+'</p>'+
    '<h2>'+esc(s.title)+'</h2>'+body, true);
  bindPreviewBar();

  function feedback(msg,good){
    var f=$("#feedback"); f.textContent=ac(msg); f.className="feedback "+(good?"good":"bad");
  }
  function succeed(){
    var mot=$("#reponse-defi"); if(mot&&mot.value.trim())poster("mot",mot.value.trim(),i);
    play.done[i]=true; play.quand[i]=Date.now(); play.essais=[]; play.justSolved=i; tinte([523,659,784,1047]); garderJeu();
    play.screen="success"; renderPlayer(); window.scrollTo(0,0); petals(30);
  }
  function wrong(val){
    play.attempts++; play.essais=play.essais.concat(String(val).slice(0,60)).slice(-5); garderJeu();
    feedback(["Non… ce n'est pas ça. Réfléchis encore, mon amour.",
              "Toujours pas. Tu chauffes, je le sens.",
              "Non plus. Le bouton « Je suis bloqué[e|] » est là pour toi."][Math.min(play.attempts-1,2)],false);
    var c=$(".stage .content"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
    if(s.type==="photo")renderStep(i),feedback("La photo se précise un peu… regarde encore.",false);
  }
  function check(val){
    if(!norm(val))return;
    var accepted=String(s.answer||"").split(";").map(norm).filter(Boolean);
    if(accepted.indexOf(norm(val))>=0)succeed(); else wrong(val);
  }
  var defi=$("#btn-defi"); if(defi)defi.addEventListener("click",succeed);
  document.querySelectorAll("[data-choice]").forEach(function(b){
    b.addEventListener("click",function(){check(b.getAttribute("data-choice"))});
  });
  var ba=$("#btn-answer");
  if(ba){ba.addEventListener("click",function(){check($("#answer").value)});
    $("#answer").addEventListener("keydown",function(e){if(e.key==="Enter")check(e.target.value)});}
  $("#btn-back").addEventListener("click",function(){play.screen="journey";renderPlayer();window.scrollTo(0,0)});
  $("#btn-blocked").addEventListener("click",function(){
    play.hintLevel++; garderJeu();
    var zone=$("#hint-zone");
    if(play.hintLevel===1){
      zone.innerHTML=ac('<div class="hintbox"><b style="color:var(--gold2)">Un coup de pouce :</b> '+
        esc(s.hint||"Relis l'indice lentement… la réponse y est cachée.")+
        (s.type==="defi"?"":'<br><span style="color:var(--muted)">Toujours bloqué[e|] ? Appuie encore, je te révélerai la réponse en douceur.</span>')+'</div>');
      if(s.type==="photo"){var img=$(".blur-photo img");if(img)img.style.filter="blur(9px) saturate(1.1)"}
    }else if(s.type!=="defi"){
      zone.innerHTML=ac('<div class="hintbox"><b style="color:var(--gold2)">Je te le murmure :</b> '+
        esc(s.rescue||("La réponse était : "+String(s.answer||"").split(";")[0]))+
        '<div class="btn-row"><button type="button" class="btn btn-wine btn-sm" id="btn-use-rescue">J\'ai compris, continuer</button></div></div>');
      var img2=$(".blur-photo img"); if(img2)img2.style.filter="blur(2px) saturate(1.1)";
      $("#btn-use-rescue").addEventListener("click",succeed);
    }
  });
}

function renderSuccess(i){
  var s=mission.steps[i], last=allDone();
  ECRAN.h=stageHtml(s.photo||"spa",
    '<div class="success-frag"><p class="eyebrow">Enveloppe réussie</p>'+
    (s.fragment
      ? '<p style="color:var(--muted);margin:14px 0 0">Tu as gagné un fragment du secret :</p><div class="big">'+esc(s.fragment)+'</div>'
      : '<div class="big" style="font-size:2.6rem">Bravo, mon amour</div>')+
    '<p class="lede" style="margin:10px auto">'+(last
      ? "C'était la dernière enveloppe. Le secret est à toi…"
      : "Garde-le précieusement. La suite t'attend dans tes enveloppes.")+'</p>'+
    '<button type="button" class="btn btn-gold" id="btn-next" style="font-size:1.05rem;padding:15px 32px">'+
      (last?"Découvrir ton secret":"Retour à mes enveloppes")+'</button></div>');
  bindPreviewBar();
  $("#btn-next").addEventListener("click",function(){
    play.screen=last?"reveal":"journey"; garderJeu(); renderPlayer(); window.scrollTo(0,0)});
}

function renderReveal(){
  var m=mission;
  var maps="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(m.place+" "+m.address);
  ECRAN.h=stageHtml(m.photo||"loveroom",
    '<p class="eyebrow">La révélation</p>'+
    '<h1>'+(m.time<"17"?"Aujourd\'hui":"Ce soir")+', '+esc(fmtTime(m.time).trim())+'.<br>'+(m.loin?"Toi et moi.":"Je t\'attends ici.")+'</h1>'+
    '<p class="reveal-meta"><b>'+esc(m.place)+'</b><br>'+(m.loin?"":esc(m.address)+'<br>')+
    esc(fmtDateFr(m))+' · '+esc(fmtTime(m.time))+'</p>'+
    '<div class="final-msg">'+esc(m.finalMsg)+'<br><span style="font-size:1.1rem;color:var(--gold2)">— '+esc(m.from)+'</span></div>'+
    '<div class="btn-row">'+
      (m.loin?boutonAppel(m.address):'<a class="btn btn-gold" href="'+maps+'" target="_blank" rel="noopener" style="font-size:1.05rem;padding:15px 30px">Itinéraire</a>')+
      '<button type="button" class="btn" id="btn-again">Revoir mes enveloppes</button>'+
    '</div>');
  bindPreviewBar(); petals(46);
  $("#btn-again").addEventListener("click",function(){play.screen="journey";renderPlayer();window.scrollTo(0,0)});
}
