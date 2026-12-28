"use strict";
/* =====================================================================
   TÊTE-BÊCHE — l'affichage et le déroulement
   1. outils et dessins    2. menu et pages      3. qui joue sur ce téléphone ?
   4. coups et robots      5. dessiner la table  6. choisir son coup
   7. le demi-tour animé   8. fins et scores     9. téléphones reliés
   10. règles, démarrage
   ===================================================================== */

/* =================== 1. OUTILS ET DESSINS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
const pl=(n,mot)=>n+" "+mot+(n>1?"s":"");
/* R : les réglages ; Q : les scores */
const R=Object.assign({robots:3,niveau:"normal",humains:2,ajout:1,noms:["","","","",""],court:false,rythme:"normal",tri:"haut",son:true,anim:true},lire("tbc_reglages",{}));
const Q=Object.assign({parties:0,victoires:0,suite:0,record:0,niv:{facile:0,normal:0,expert:0},vu:""},lire("tbc_scores",{}));
const garderR=()=>{ecrire("tbc_reglages",R);document.body.classList.toggle("calme",!R.anim)},garderQ=()=>ecrire("tbc_scores",Q);
const calme=()=>!R.anim||matchMedia("(prefers-reduced-motion: reduce)").matches;
let tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(()=>$("toast").classList.remove("on"),ms||2600)}
function fenetre(h){$("toast").classList.remove("on");$("fen").innerHTML=h;$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false;planifier()}
$("voile").onclick=e=>{if(e.target===$("voile"))fermer()};
/* Les sons sont fabriqués par le téléphone */
let AC=null;function note(f,q,d,type,v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+q;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function bruit(s){if(!R.son)return;if(s==="clic")note(620,0,.08);if(s==="tuile"){note(480,0,.09);note(720,.07,.13)}if(s==="bon"){note(660,0,.13);note(880,.09,.18)}if(s==="faux")note(200,0,.35,"sawtooth",.06);if(s==="barre")note(420,0,.06,"square",.04);if(s==="gagne")[523,659,784,1046].forEach((f,i)=>note(f,i*.13,.3));if(s==="perdu")[440,370,294].forEach((f,i)=>note(f,i*.17,.3))}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
async function resterAllume(){try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}}
function confettis(){if(calme())return;for(let i=0;i<80;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#ffc400","#e600b8","#5ee000","#0fb6e8","#ff7a00","#7b3fd4"][i%6]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROIX=svg('<path d="M6 6l12 12M18 6L6 18"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14"/>'),RETOUR=svg('<path d="M15 5l-7 7 7 7"/>'),GOMME=svg('<path d="M4 15l9-9 7 7-7 7H8zM9 11l6 6M13 20h7"/>');

/* Les portraits du jeu d'origine */
var FACE_STYLE=[
  {hair:"#2b2b3a",skin:"#f2c49b",bg:"#a5dcf7",shirt:"#37b400",style:"short"},
  {hair:"#7b3fd4",skin:"#ffd9c2",bg:"#e9d5ff",shirt:"#e600b8",style:"long"},
  {hair:"#6b3a1e",skin:"#eebd93",bg:"#bfdbfe",shirt:"#0768c9",style:"short"},
  {hair:"#3a2415",skin:"#c98a5e",bg:"#fde68a",shirt:"#f07d00",style:"curly"},
  {hair:"#0e9f6e",skin:"#f2c49b",bg:"#bbf7d0",shirt:"#0e9f6e",style:"spiky"}
];
function faceSVG(idx){
  var f=FACE_STYLE[idx%FACE_STYLE.length];
  var back="",top="";
  if(f.style==="long"){
    back='<path d="M13 64V31a19 19 0 0 1 38 0v33h-10V36H23v28z" fill="'+f.hair+'"/>';
    top='<path d="M15 30a17 15 0 0 1 34 0c-5-7-10-9-17-9s-12 2-17 9z" fill="'+f.hair+'"/>'
      +'<circle cx="47" cy="17" r="4.5" fill="#ffc400"/>';
  }else if(f.style==="curly"){
    back='<circle cx="18" cy="26" r="8" fill="'+f.hair+'"/><circle cx="46" cy="26" r="8" fill="'+f.hair+'"/>'
      +'<circle cx="22" cy="17" r="8.5" fill="'+f.hair+'"/><circle cx="42" cy="17" r="8.5" fill="'+f.hair+'"/>'
      +'<circle cx="32" cy="13" r="9" fill="'+f.hair+'"/>';
    top='<path d="M17 25a15 12 0 0 1 30 0l-4-2a13 10 0 0 0-22 0z" fill="#ffc400"/>';
  }else if(f.style==="spiky"){
    top='<path d="M16 29l3-13 6 8 4-13 6 10 5-9 4 11 5-6-1 13a17 13 0 0 0-32 0z" fill="'+f.hair+'"/>';
  }else{
    top='<path d="M15.5 30a16.5 15 0 0 1 33 0c-4-8-9-11-16.5-11S19.5 22 15.5 30z" fill="'+f.hair+'"/>';
  }
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'
    +'<rect width="64" height="64" fill="'+f.bg+'"/>'
    +'<circle cx="10" cy="12" r="7" fill="rgba(255,255,255,.45)"/><circle cx="56" cy="50" r="9" fill="rgba(255,255,255,.35)"/>'
    +back
    +'<path d="M8 64c2-11 11-16 24-16s22 5 24 16z" fill="'+f.shirt+'"/>'
    +'<rect x="27" y="42" width="10" height="9" rx="4" fill="'+f.skin+'"/>'
    +'<ellipse cx="32" cy="33" rx="15.5" ry="16.5" fill="'+f.skin+'"/>'
    +top
    +'<circle cx="26" cy="34" r="3.4" fill="#fff"/><circle cx="38" cy="34" r="3.4" fill="#fff"/>'
    +'<circle cx="26.4" cy="34.4" r="1.9" fill="#1c1c2e"/><circle cx="38.4" cy="34.4" r="1.9" fill="#1c1c2e"/>'
    +'<circle cx="27.1" cy="33.6" r=".7" fill="#fff"/><circle cx="39.1" cy="33.6" r=".7" fill="#fff"/>'
    +'<path d="M22.5 29.5q3.5-2 7 0M34.5 29.5q3.5-2 7 0" stroke="#3a2a1c" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    +'<path d="M32 36.5q1.6 2.4-.4 3.6" stroke="rgba(0,0,0,.35)" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
    +'<path d="M26.5 43.5q5.5 4.5 11 0" stroke="#8a4a2b" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    +'<circle cx="21" cy="41" r="3" fill="rgba(255,110,150,.55)"/><circle cx="43" cy="41" r="3" fill="rgba(255,110,150,.55)"/>'
    +'</svg>';
}
const TEINTE=["#5ee000","#0fb6e8","#ff3fcb","#ff8a1f","#ffc400"]; // la couleur de chaque joueur
const av=i=>`<span class="av" style="border-color:${TEINTE[i%5]}">${faceSVG(i)}</span>`;
const NOMS_R=["Nova","Léo","Mia","Réo"];
/* Une couleur par valeur, de 1 à 10 */
const COUL=["","#d99a00","#e600b8","#0aa6c6","#8a5a2b","#f07d00","#1e78e5","#7b3fd4","#16a34a","#e23b3b","#26365c"];
/* Une carte : la valeur active en grand, et dans la bande du bas ce qu'elle deviendra une fois retournée */
const carte=(k,cl,plus)=>`<span class="ca ${cl||""}" style="--c:${COUL[val(k)]};--d:${COUL[envers(k)]};${plus||""}" aria-label="${val(k)}, au dos ${envers(k)}"><em>${val(k)}</em><b>${val(k)}</b>${k>>1===ETOILE?'<q>★</q>':""}<i><u>${envers(k)}</u><s>${envers(k)}</s></i></span>`;
/* La carte du demi-tour : deux moitiés tête-bêche, comme une vraie carte */
const demi=(a,b,cl)=>`<span class="sym ${cl||""}" style="--c:${COUL[a]};--d:${COUL[b]}"><b>${a}</b><b>${b}</b></span>`;
/* Plusieurs cartes qui se chevauchent : plus il y en a, plus elles sont serrées */
const paquet=(l,cl)=>`<span class="pq" style="--s:${l.length<3?.62:l.length<4?.52:l.length<6?.42:.3}">${l.map(k=>carte(k,cl)).join("")}</span>`;
const LOGO='<div class="logo"><div class="band"></div><h1 aria-label="Tête-Bêche"><b>TÊTE</b><b class="inv">BÊCHE</b></h1></div>';
const FLECHE='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8a24 24 0 1 1-17 7.2L10 10v16h16l-6.2-6.2A15.5 15.5 0 1 0 32 16.5z" fill="currentColor"/></svg>';

/* =================== 2. MENU ET PAGES =================== */
let S=null,V=null,page="menu";
function ecran(cl,h){$("app").className=cl;$("app").style.removeProperty("--k");$("app").innerHTML=h}
const NIV=[["facile","Facile"],["normal","Moyen"],["expert","Rusé"]],nomNiv=n=>NIV.find(x=>x[0]===n)[1];
function accueil(){
 S=null;V=null;page="menu";clearTimeout(planifier.t);finFlash();$("voile").classList.remove("on");const s=lire("tbc_partie",null),ok=s&&Date.now()-s.maj<6048e5;
 ecran("menu",`<div class="haut"><a class="rond" href="../" aria-label="Tous les jeux">${CROIX}</a><button class="rond" onclick="regles()" aria-label="Règles du jeu">?</button></div>${LOGO}
 <div class="even" aria-hidden="true">${[[2,9],[8,3],[5,7],[3,10],[7,1]].map(([a,b],i)=>`<span style="--i:${i-2}">${demi(a,b,"ve")}</span>`).join("")}</div>
 ${ok?`<button class="bor gr" onclick="reprendre()">Reprendre</button>`:`<button class="bor gr" onclick="lancerRobots()">Jouer</button>`}
 <div class="cartes"><button class="mc" onclick="pageRobots()"><i>${av(1)}</i><b>Robots</b><small>1 à 4 adversaires, 3 niveaux</small></button><button class="mc r" onclick="pageAmis()"><i>${av(2)}${av(3)}</i><b>Amis</b><small>2 à 5, à table ou à distance</small></button></div>
 <nav class="pied"><button onclick="scores()">Scores</button><button onclick="reglages()">Réglages</button><button onclick="demanderCode()">Rejoindre</button></nav>`);tenir();
}
/* Le menu rétrécit un peu, si besoin, pour tenir entier sur l'écran */
function tenir(){const a=$("app");let k=1;a.style.setProperty("--k",1);while(a.scrollHeight>a.clientHeight+1&&k>.7){k-=.02;a.style.setProperty("--k",k)}}
const tete=t=>`<div class="tete"><button class="rond" onclick="retourMenu()" aria-label="Retour">${RETOUR}</button><h2>${t}</h2></div>`;
function retourMenu(){bruit("clic");if(NET.actif)fermerCanal("ferme");accueil()}
const seg=(cle,l,f)=>`<div class="seg">${l.map(([v,t,p])=>`<button class="${R[cle]===v?"on":""}" onclick="R.${cle}=${typeof v==="string"?`'${v}'`:v};garderR();bruit('clic');${f}()">${t}${p?`<small>${p}</small>`:""}</button>`).join("")}</div>`;
const blocNiveau=f=>`<div class="bloc"><h3>Niveau des robots</h3>${seg("niveau",NIV,f)}<p>${{facile:"Ils jouent la première bonne idée venue.",normal:"Ils réfléchissent un peu à la suite.",expert:"Ils imaginent la fin de la manche avant chaque coup. Ils ne voient jamais ta main."}[R.niveau]}</p></div>`;
const blocDuree=(f,n)=>`<div class="bloc"><h3>Durée</h3>${seg("court",[[false,"Complète",n===2?"2 manches gagnées":"4 jetons"],[true,"Courte","une seule manche"]],f)}</div>`;
const RYTHME=[["pas","Pas à pas"],["normal","Normal"],["vite","Rapide"]];
function pageRobots(){page="robots";const n=R.robots+1;ecran("page",tete("Contre les robots")+`<div class="corps"><div class="bloc"><h3>Adversaires</h3>${seg("robots",[[1,"1"],[2,"2"],[3,"3"],[4,"4"]],"pageRobots")}<p>${n===2?"Duel : chacun a deux zones et joue deux fois de suite.":`${paquetPour(n).length} cartes, toutes distribuées.`}</p></div>${blocNiveau("pageRobots")}${blocDuree("pageRobots",n)}<div class="bloc"><h3>Rythme</h3>${seg("rythme",RYTHME,"pageRobots")}<p>${{pas:"Tu touches « Continuer » après chaque coup d’un robot.",normal:"Les robots s’enchaînent, avec le temps de tout lire.",vite:"Pour les habitués."}[R.rythme]}</p></div></div><button class="bor" onclick="lancerRobots()">Commencer</button>`)}
function bornes(){R.ajout=Math.min(5-R.humains,Math.max(0,R.ajout))}
function pageAmis(){page="amis";bornes();const n=R.humains+R.ajout;ecran("page",tete("Entre amis")+`<div class="corps"><div class="bloc"><h3>Joueurs</h3>${seg("humains",[[2,"2"],[3,"3"],[4,"4"],[5,"5"]],"pageAmis")}<div class="noms">${Array.from({length:R.humains},(_,i)=>`<input data-nom="${i}" maxlength="10" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}">`).join("")}</div></div>
 <div class="bloc"><h3>Chacun son téléphone</h3><p>Chacun voit sa main sur son écran, dans la même pièce ou à distance. Sinon, vous vous passez ce téléphone.</p><button class="bs" id="btel" onclick="fenTel()"></button></div>
 ${R.humains<5?`<div class="bloc"><h3>Robots en plus</h3>${seg("ajout",Array.from({length:6-R.humains},(_,i)=>[i,i?String(i):"Aucun"]),"pageAmis")}</div>`:""}${R.ajout?blocNiveau("pageAmis"):""}${blocDuree("pageAmis",n)}</div><button class="bor" onclick="lancerAmis()">Commencer</button>`);
 $("app").querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(pageAmis.t);pageAmis.t=setTimeout(diffuser,400)});majTel();diffuser()}
const nomAmi=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
function lancer(s){S=s;tient=null;neufs=[];resterAllume();bruit("bon");change()}
function lancerRobots(){lancer(nouvellePartie({mode:"robots",niveau:R.niveau,court:R.court,j:[{n:"Toi",a:0}].concat(NOMS_R.slice(0,R.robots).map((n,i)=>({n,a:i+1,ia:1})))}))}
function lancerAmis(){const h=Array.from({length:R.humains},(_,i)=>nomAmi(i));if(new Set(h.map(x=>x.toLowerCase())).size<h.length)return toast("Deux joueurs ont le même prénom");const libres=NOMS_R.filter(n=>!h.some(x=>x.toLowerCase()===n.toLowerCase())).concat("Zed","Bip","Kix");
 const j=h.map((n,a)=>({n,a}));for(let i=0;i<R.ajout;i++)j.push({n:libres[i],a:R.humains+i,ia:1});lancer(nouvellePartie({mode:"amis",niveau:R.niveau,court:R.court,j}))}
async function reprendre(){const s=lire("tbc_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);S=s.S;tient=null;neufs=[];resterAllume();change()}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("son","Sons")}${l("anim","Animations")}<h3>Rythme des robots</h3>${seg("rythme",RYTHME,"reglages")}<button class="bor" onclick="fermer();if(V)dessiner()">Fermer</button>`)}

/* =================== 3. QUI JOUE SUR CE TÉLÉPHONE ? ===================
   V est ce qu'on affiche. Chez un invité, la main des autres n'y est pas : juste leur nombre de cartes. */
let moi=0,tient=null; // tient : la personne qui a le téléphone en main
const invite=()=>NET.actif&&!NET.hote,aTel=j=>NET.actif&&NET.hote&&presents(j).length>0;
const locaux=()=>S.j.map((_,j)=>j).filter(j=>!S.j[j].ia&&!aTel(j));
const partage=()=>!invite()&&locaux().length>1;
function choisirMoi(){if(invite()){moi=NET.eq;return}const l=locaux();moi=l.includes(S.tour)?S.tour:l.includes(tient)?tient:l.length?l[0]:0}
const nomJ=j=>V.j[j].n,estMoi=j=>j===moi&&!partage();
const duo=()=>V.j.length===2; // à 2 joueurs : deux zones chacun

/* =================== 4. COUPS ET ROBOTS =================== */
let attend=0;
/* Sur le téléphone principal, le coup est joué tout de suite. Un invité l'envoie. */
function agir(m){fermer();m.n=V.n;neufs=[];if(invite()){demander(m);attend=1;dessiner()}else traiter(moi,m)}
function traiter(j,m){if(!S||m.n!==S.n||!permis(S,j,m))return;jouer(S,j,m);change()}
function garder(){if(S)ecrire("tbc_partie",S.ph==="fin"?null:{S,maj:Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
function change(){garder();diffuser();dessiner();planifier()}
const pasAPas=()=>R.rythme==="pas"&&!NET.actif;
function jouerRobot(){if(!S||S.ph!=="jeu"||!S.j[S.tour].ia)return;jouer(S,S.tour,robot(S,S.tour,S.niveau,Math.random));change()}
function planifier(){
 clearTimeout(planifier.t);if(!S||invite()||S.ph!=="jeu"||!S.j[S.tour].ia)return;const d=S.der;if(pasAPas()&&d)return; // pas à pas : on attend « Continuer »
 let ms=d?1900:1500;if(R.rythme==="vite")ms=800;if(d&&(d.bat||d.k==="C"))ms+=calme()?600:R.rythme==="vite"?900:1900; // le temps de voir les cartes se retourner
 planifier.t=setTimeout(()=>{if(!$("voile").classList.contains("on"))jouerRobot()},ms);
}
/* Les humains sont sortis : on déroule la fin de la manche d'un coup */
function finRapide(){clearTimeout(planifier.t);for(let k=0;k<900&&S.ph==="jeu";k++)jouer(S,S.tour,robot(S,S.tour,S.niveau==="expert"?"normal":S.niveau,Math.random));change()}
function mancheSuivante(){if(S.ph!=="manche")return;nouvelleManche(S,Math.random);tient=null;neufs=[];bruit("bon");change()}

/* =================== 5. DESSINER LA TABLE =================== */
let sel=[],neufs=[],cle="",vuC=""; // sel : cartes choisies ; neufs : cartes qui viennent de revenir dans ma main
function dessiner(){
 if(!invite()){if(!S)return;V=S}if(!V||!V.z)return;choisirMoi();if(!partage())tient=moi;const avant=page;page="partie";
 const c=[V.id,V.manche,V.coups,moi].join();if(c!==cle){cle=c;attend=0;sel=[];if(V.ph==="jeu"&&V.tour===moi&&!partage())vibrer([20,50,20])}
 const cc=[V.id,V.manche,V.coups].join(),d=V.der,frais=d&&cc!==vuC&&vuC.startsWith(V.id+",")&&avant==="partie";vuC=cc;
 if(frais){if(d.bat&&d.bat.j===moi&&!d.bat.def)neufs=neufs.concat(d.bat.c.map(k=>k^1));if(d.k==="C"&&d.j===moi)neufs=neufs.concat(d.c.map(k=>k^1));
  bruit(d.k==="A"||d.k==="B"?"tuile":"clic");if(d.bat||d.k==="C")flash(d)}
 if(V.ph==="fin"||V.ph==="manche")return ecranFin(frais);
 if(partage()&&tient!==moi){ecran("",`<div class="passe">${av(V.j[moi].a)}<p>Passe le téléphone à</p><h2>${esc(nomJ(moi))}</h2>${d?`<p class="der">${phrase(d,true)}</p>`:""}<button class="bor" onclick="tient=moi;bruit('clic');dessiner()">Voir ma main</button></div>`);return}
 const l=V.j.map((_,j)=>(moi+j)%V.j.length).slice(1);
 ecran("jeu",`<section class="pan t">${barre()}<div class="adv n${l.length}">${l.map(joueurH).join("")}</div></section><section class="pan f">${moiH()}${bulleH()}${mainH()}${boutonsH()}</section>`);
}
const monTour=()=>V.ph==="jeu"&&V.tour===moi&&!V.out[moi]&&!attend;
const jetonsH=j=>`<span class="jt" aria-label="${pl(V.jetons[j],duo()?"manche gagnée":"jeton")}">${(duo()?"★".repeat(V.but):"TÊTE".slice(0,V.but)).split("").map((x,i)=>`<i class="${V.jetons[j]>i?"on":""}">${x}</i>`).join("")}</span>`;
function barre(){return `<div class="barre"><button class="rond" onclick="pause()" aria-label="Pause">${PAUSE}</button><div>Manche ${V.manche}<small>${V.out[moi]?"Tu es sorti de la manche":V.tour===moi?(partage()?esc(nomJ(moi))+", à toi":"À toi de jouer"):"Au tour de "+esc(nomJ(V.tour))}</small></div><button class="rond" onclick="regles()" aria-label="Règles">?</button></div>`}
/* Une zone : la série posée, ou un emplacement vide */
function zoneH(j,z){
 const c=V.z[j][z],d=V.der,n=d&&(d.k==="A"&&d.j===j&&d.zone===z||d.k==="B"&&d.de===j&&d.zd===z)?d.c:[],ici=duo()&&V.tour===j&&V.zone===z&&V.ph==="jeu",a=j!==moi&&monTour()&&c;
 return `<${a?"button":"div"} class="zo ${ici?"ici":""}" ${a?`data-zo="${j},${z}" aria-label="Série de ${esc(nomJ(j))} : ${c.length} fois ${val(c[0])}"`:""}>${duo()?`<small>Zone ${z+1}</small>`:""}${c?`<span class="pq" style="--s:${c.length<3?.62:c.length<4?.5:c.length<6?.4:.28}">${c.map(k=>carte(k,n.includes(k)?"neuf":"")).join("")}</span><span class="fois" style="background:${COUL[val(c[0])]}">${c.length}×${val(c[0])}</span>`:`<span class="vide">vide</span>`}</${a?"button":"div"}>`;
}
function joueurH(j){return `<div class="jo ${V.tour===j?"joue":""} ${V.out[j]?"hors":""}" style="--t:${TEINTE[V.j[j].a%5]}"><div class="jb"><div class="id">${av(V.j[j].a)}<div><b>${esc(nomJ(j))}</b><span class="nb">${V.out[j]?"sorti ✓":`<i></i>${nbC(V,j)}<span>${nbC(V,j)>1?"cartes":"carte"}</span>`}</span>${jetonsH(j)}</div></div><div class="zs">${V.z[j].map((_,z)=>zoneH(j,z)).join("")}</div></div></div>`}
function moiH(){return `<div class="moi ${monTour()?"joue":""}"><div class="mt"><b>${duo()?"Tes séries":"Ta série"}</b>${jetonsH(moi)}</div><div class="zs">${V.z[moi].map((_,z)=>zoneH(moi,z)).join("")}</div></div>`}
/* Raconte un coup en une phrase */
function phrase(d,tous){
 const tu=!tous&&estMoi(d.j),q=tu?"Tu ":`<b>${esc(nomJ(d.j))}</b> `,v=(a,b)=>q+(tu?a:b),chez=j=>j===d.j?(tu?"toi":"lui-même"):!tous&&estMoi(j)?"toi":esc(nomJ(j)),serie=j=>!tous&&estMoi(j)?"ta série":j===d.j?"sa propre série":"la série "+de(nomJ(j));let h="";
 if(d.k==="A")h=v("poses","pose")+` ${d.t} × ${d.v}`;if(d.k==="B")h=v("ajoutes","ajoute")+` un ${d.v} chez ${chez(d.de)} : ${d.t} × ${d.v}`;
 if(d.k==="C")h=v("prends","prend")+` ${serie(d.de)}, ${d.t} × ${d.v}`;if(d.k==="D")h=v("retournes toute ta main","retourne toute sa main");
 if(d.bat)h+=` et ${tu?"bats":"bat"} ${serie(d.bat.j)}, ${d.bat.t} × ${d.bat.v}`;
 return h+(d.sort?" ! Main vide !":".");
}
const de=n=>(/^[aeiouyhàâéèêëîïôöùûü]/i.test(n)?"d’":"de ")+esc(n);
/* La bulle : le dernier coup, ou ce que donnerait la sélection en cours */
function bulleH(){
 const d=V.der,m=monTour();let h="",cl="",j=d?d.j:V.premier;
 if(m&&sel.length){const v=val(sel[0]),r=duel(V,v,sel.length,moi,V.zone);j=moi;cl=r.ok?"ok":"non";h=r.ok?(r.bat?`<b>${sel.length} × ${v}</b> bat ${r.bat.j===moi?"ta propre série":"la série "+de(nomJ(r.bat.j))} (${r.bat.t} × ${r.bat.v}) !`:`<b>${sel.length} × ${v}</b> : tu peux poser.`):`Il y a déjà ${r.mur.t} × ${r.mur.v} ${r.mur.j===moi?"devant toi":"chez "+esc(nomJ(r.mur.j))}.<small>Il faut ${r.mur.v<10?`plus que ${r.mur.v}, ou`:""} un autre nombre de cartes.</small>`}
 else{h=d?phrase(d):estMoi(V.premier)?"Tu as la carte étoile : tu commences.":`<b>${esc(nomJ(V.premier))}</b> a la carte étoile et commence.`;if(m)h+=`<small>${duo()?`Zone ${V.zone+1} : t`:"À toi : t"}ouche tes cartes ou une série adverse.</small>`}
 return `<div class="bul ${cl}" role="status">${av(V.j[j].a)}<p>${h}</p></div>`;
}
const trier=l=>l.slice().sort((a,b)=>R.tri==="haut"?val(a)-val(b)||envers(a)-envers(b):envers(a)-envers(b)||val(a)-val(b));
function mainH(){
 const l=trier(V.h[moi]),n=l.length,deux=n>11,m=monTour(),r=deux?[l.slice(0,Math.ceil(n/2)),l.slice(Math.ceil(n/2))]:[l];
 return `<div class="mh"><b>${partage()?"Main "+de(nomJ(moi)):"Ta main"}<small>${pl(n,"carte")}</small></b><button onclick="R.tri=R.tri==='haut'?'bas':'haut';garderR();bruit('clic');dessiner()" aria-label="Changer le tri">Tri : ${R.tri==="haut"?"valeur":"envers"}</button><button onclick="conseil()" ${m?"":"disabled"}>Conseil</button></div>
 <div class="main ${deux?"deux":""} ${m?"":"off"}">${n?r.map((x,q)=>x.map((k,i)=>`<button data-k="${k}" class="${sel.includes(k)?"sel":sel.length&&val(sel[0])!==val(k)?"pale":""}" style="--n:${Math.max(1,x.length-1)};--i:${i-(x.length-1)/2};--q:${q};z-index:${q*20+i}" aria-pressed="${sel.includes(k)}">${carte(k,neufs.includes(k)?"rev":"")}</button>`).join("")).join(""):`<p>Main vide : bravo !</p>`}</div>`;
}
function boutonsH(){
 if(!invite()&&V.j.every((x,j)=>x.ia||V.out[j]))return `<button class="bor" onclick="finRapide()">Voir la fin de la manche</button>`;
 if(pasAPas()&&V.j[V.tour].ia&&V.der)return `<button class="bor" onclick="bruit('clic');finFlash();jouerRobot()">Continuer</button>`;
 const m=monTour(),l=m?coups(V,moi):[],a=m&&sel.length&&duel(V,val(sel[0]),sel.length,moi,V.zone).ok,b=(c,k,t,ok,f)=>`<button class="ac ${c}" ${ok?"":"disabled"} onclick="${f}"><i>${k}</i>${t}</button>`;
 return `<div class="acs ${a?"pret":""}">${b("A","A","Poser",a,"agir({k:'A',c:sel.slice()})")}${b("B","B","Ajouter",l.some(x=>x.k==="B"),"viser('B')")}${b("C","C","Prendre",l.some(x=>x.k==="C"),"viser('C')")}${b("D",FLECHE,"Retourner",m,"retourner()")}</div>`;
}

/* =================== 6. CHOISIR SON COUP =================== */
/* Toucher une carte prend d'un coup tout le groupe de même valeur. On retouche une carte pour l'enlever. */
function toucher(k){
 if(!monTour())return toast(V.out[moi]?"Tu es déjà sorti de cette manche":"Attends ton tour");const v=val(k);
 if(sel.includes(k))sel=sel.filter(x=>x!==k);
 else if(sel.length&&val(sel[0])===v)sel=sel.concat(k);
 else{const g=V.h[moi].filter(x=>val(x)===v).sort((a,b)=>envers(a)-envers(b));let t=g.length;while(t&&!duel(V,v,t,moi,V.zone).ok)t--; // le plus grand groupe qu'on peut poser
  sel=t?g.slice(0,t):g;if(t&&!sel.includes(k))sel[t-1]=k}
 bruit("clic");vibrer(6);dessiner();
}
const apres=l=>`<span class="fl">${FLECHE}</span>${paquet(l.map(k=>k^1))}`;
/* La fenêtre des coups sur les séries adverses. seul : une série précise, si on l'a touchée. */
function viser(k,seul){
 const l=coups(V,moi).filter(x=>(x.k==="B"||x.k==="C")&&(!k||x.k===k)&&(!seul||x.j===seul[0]&&x.z===seul[1]));
 const lignes=l.map(x=>{const c=V.z[x.j][x.z],v=val(c[0]),s=sel.length&&val(sel[0])===v?sel[0]:x.c&&x.c[0],qui=esc(nomJ(x.j))+(duo()?`, zone ${x.z+1}`:"");
  if(x.k==="B"){const b=duel(V,v,c.length+1,x.j,x.z).bat;return `<button class="ch b" onclick="agir({k:'B',c:[${s}],j:${x.j},z:${x.z}})"><b>Ajouter un ${v} chez ${qui}</b><span class="rw">${paquet(c)}<span class="plus">+</span>${carte(s)}</span><small>${b?`La série passe à ${c.length+1} × ${v} et bat ${b.j===moi?"la tienne":"celle "+de(nomJ(b.j))} (${b.t} × ${b.v}).`:`La série passe à ${c.length+1} × ${v}. Tu perds une carte, c’est bon pour toi.`}</small></button>`}
  return `<button class="ch c" onclick="agir({k:'C',j:${x.j},z:${x.z}})"><b>Prendre la série de ${qui}</b><span class="rw">${paquet(c)}${apres(c)}</span><small>${pl(c.length,"carte")} de plus dans ta main, retournée${c.length>1?"s":""}.</small></button>`});
 if(!lignes.length)return;bruit("clic");fenetre(`<h2>${k==="B"?"Ajouter une carte":k==="C"?"Prendre une série":"Cette série"}</h2>${lignes.join("")}<button class="bs" onclick="fermer()">Annuler</button>`);
}
/* Retourner sa main : on montre d'abord le résultat */
function retourner(){
 const m=trier(V.h[moi]),r=trier(m.map(k=>k^1)),g=l=>{const o={};l.forEach(k=>o[val(k)]=(o[val(k)]||0)+1);const e=Object.entries(o).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0];return `plus gros groupe : ${e[1]} × ${e[0]}`},li=l=>`<div class="rw lg" style="--s:${l.length<6?.7:l.length<9?.5:l.length<13?.36:.26}"><span class="pq">${l.map(k=>carte(k)).join("")}</span></div>`;
 bruit("clic");fenetre(`<h2>Retourner ta main ?</h2><h3>Maintenant</h3>${li(m)}<p class="centre">${g(m)}</p><h3>Après le demi-tour</h3>${li(r)}<p class="centre">${g(r)}</p><button class="bor" onclick="agir({k:'D'})">Retourner ma main</button><button class="bs" onclick="fermer()">Annuler</button>`);
}
/* Le conseil du robot Rusé, avec ce que tu as le droit de voir */
function conseil(){
 if(!monTour())return;const m=robot(V,moi,"expert",Math.random);
 if(m.k==="A"){sel=m.c.slice();dessiner();return toast(`Conseil : pose ${m.c.length} × ${val(m.c[0])}`,3500)}
 const n=m.j!=null?esc(nomJ(m.j)):"";toast(m.k==="D"?"Conseil : retourne ta main":m.k==="B"?`Conseil : ajoute un ${val(m.c[0])} chez ${nomJ(m.j)}`:`Conseil : prends la série ${de(nomJ(m.j))}`,3500);
}
$("app").addEventListener("click",e=>{const k=e.target.closest("[data-k]"),z=e.target.closest("[data-zo]");if(k)toucher(+k.dataset.k);else if(z)viser(null,z.dataset.zo.split(",").map(Number))});

/* =================== 7. LE DEMI-TOUR ANIMÉ =================== */
function finFlash(){clearTimeout(flash.t);$("flash").classList.remove("on")}
function flash(d){
 const b=d.bat,c=b?b.c:d.c,qui=b?b.j:d.j,def=b&&b.def,mien=estMoi(qui);
 const t=def?`${esc(nomJ(qui))} est déjà sorti : sa série part à la défausse.`:`${pl(c.length,"carte")} ${mien?"dans ta main":"dans la main "+de(nomJ(qui))} : ${c.map(envers).sort((x,y)=>x-y).join(", ")}`;
 $("flash").innerHTML=`<div class="fb"><h2>${def?"Série battue !":"Tête-bêche !"}</h2><p>${phrase(d)}</p><div class="tours ${def?"def":""}">${c.slice(0,8).map((k,i)=>`<span style="--r:${i*.09}s">${demi(val(k),envers(k))}</span>`).join("")}</div><p class="gros">${t}</p></div>`;
 $("flash").classList.add("on");if(mien&&b)vibrer([40,40,40]);setTimeout(()=>bruit(mien&&b?"faux":"bon"),350);clearTimeout(flash.t);flash.t=setTimeout(finFlash,calme()?1900:R.rythme==="vite"?1700:pasAPas()?3600:3000);
}
/* Toucher l’écran passe l’animation, et le robot suivant enchaîne sans attendre */
$("flash").onclick=()=>{finFlash();if(S&&!invite()&&S.ph==="jeu"&&S.j[S.tour].ia&&!pasAPas()){clearTimeout(planifier.t);planifier.t=setTimeout(()=>{if(!$("voile").classList.contains("on"))jouerRobot()},700)}};

/* =================== 8. FINS ET SCORES =================== */
function ecranFin(frais){
 const fin=V.ph==="fin",g=fin?V.gagnant:V.sortis[0],mien=estMoi(g),k=V.id+"/"+V.vic.join();
 if(fin&&Q.vu!==k){Q.vu=k;if(!partage()){Q.parties++;if(mien){Q.victoires++;Q.suite++;Q.record=Math.max(Q.record,Q.suite);if(V.mode==="robots")Q.niv[V.niveau]++}else Q.suite=0}garderQ();const ok=mien||partage()&&!V.j[g].ia;setTimeout(()=>{if(page!=="partie")return;bruit(ok?"gagne":"perdu");if(ok)confettis()},frais&&$("flash").classList.contains("on")?1500:0)}
 else if(!fin&&frais)bruit("bon");
 const l=V.j.map((_,j)=>j).sort((a,b)=>(fin?(b===g)-(a===g):0)||V.jetons[b]-V.jetons[a]||nbC(V,a)-nbC(V,b)),gain=j=>{const i=V.sortis.indexOf(j);return i<0?0:duo()?1:i?1:2};
 const u=duo()?"manche":"jeton",t=mien?(fin?"Tu gagnes !":"Manche gagnée !"):esc(nomJ(g))+(fin?" gagne !":" gagne la manche");
 ecran("fin",`${LOGO}<h2>${t}</h2><p>${fin?(V.court?"Partie courte, en une manche.":`${pl(V.jetons[g],u)} en ${pl(V.manche,"manche")}.`):`Premier à ${V.but} ${u}s.`}</p>
 <div class="rg">${l.map(j=>`<div class="rl ${j===g?"un":""}">${av(V.j[j].a)}<div><b>${esc(nomJ(j))}</b><small>${gain(j)?`Main vide : +${pl(gain(j),u)}`:pl(nbC(V,j),"carte")+" en main"}</small></div><span class="dr">${jetonsH(j)}${fin&&V.vic.some(x=>x>1||V.vic.reduce((a,b)=>a+b)>1)?`<small>${pl(V.vic[j],"victoire")}</small>`:""}</span></div>`).join("")}</div>
 ${invite()?`<p class="att">La suite se lance sur le téléphone principal.</p>`:fin?`<div class="duo"><button class="bs" onclick="quitter()">Menu</button><button class="bor" onclick="revanche()">Revanche</button></div>`:`<div class="duo"><button class="bs" onclick="quitter()">Menu</button><button class="bor" onclick="mancheSuivante()">Manche suivante</button></div>`}`);
}
function revanche(){const a=S;lancer(nouvellePartie({mode:a.mode,niveau:a.niveau,court:a.court,j:a.j,vic:a.vic}))}
function scores(){fenetre(`<h2>Tes scores</h2><div class="stats"><div><b>${Q.victoires}</b>victoire${Q.victoires>1?"s":""} sur ${pl(Q.parties,"partie")}</div><div><b>${Q.record}</b>victoires de suite (record)</div></div><h3>Victoires contre les robots</h3>${NIV.map(([k,t])=>`<div class="regl"><span>${t}</span><b>${Q.niv[k]}</b></div>`).join("")}<button class="bor" onclick="fermer()">Fermer</button>`)}
function quitter(){$("voile").classList.remove("on");finFlash();if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}
function pause(){fenetre(`<h2>Pause</h2>${V.jrn.length?`<h3>Les derniers coups</h3><ol class="jrn">${V.jrn.slice(-6).reverse().map(d=>`<li>${phrase(d)}</li>`).join("")}</ol>`:""}<button class="bor" onclick="fermer()">Reprendre</button>${V.mode==="amis"&&!invite()?'<button class="bs" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="bs" onclick="regles()">Règles du jeu</button><button class="bs" onclick="reglages()">Réglages</button><button class="bs" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`)}

/* =================== 9. PLUSIEURS TÉLÉPHONES =================== */
const listeNoms=()=>S?S.j.filter(x=>!x.ia).map(x=>x.n):page==="amis"?Array.from({length:R.humains},(_,i)=>nomAmi(i)):[];
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.textContent=NET.actif?`${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:"Relier les téléphones (QR code)";if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(S&&NET.hote&&S.mode==="amis"){const l=locaux().join();if(l!==majTel.l){majTel.l=l;if(!$("voile").classList.contains("on"))dessiner()}}
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;$("voile").classList.add("on");fermer.tel=true;htmlTel();majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun son téléphone</h2><p class="centre">Chaque joueur scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><p class="centre">${ids.map(k=>{const i=NET.invites[k];return `<b>${esc(i.nom)}</b> ${noms[i.eq]?"est relié ✓":"choisit sa place…"}`}).join("<br>")||"Personne pour l’instant"}</p><button class="bs" onclick="partager()">Envoyer le lien</button><button class="bor" onclick="fermer();if(S)dessiner()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;if(S){if(S.j[i]&&!S.j[i].ia&&/^Joueur \d$/.test(S.j[i].n))S.j[i].n=inv.nom}else if(i<R.humains&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();if(page==="amis"&&!fermer.tel)pageAmis()}}
/* Ce que tout le monde reçoit : jamais les mains. Chacun reçoit la sienne à part. */
function vuePublique(){
 if(!S||S.mode!=="amis")return{ec:"salon",noms:listeNoms()};const v={ec:"jeu",noms:listeNoms(),h:S.h.map(m=>m.length)};
 ["id","mode","niveau","j","but","court","jetons","vic","manche","n","gagnant","ph","z","out","sortis","def","der","jrn","coups","premier","tour","zone"].forEach(k=>v[k]=S[k]);return v}
function secretPour(id){const j=NET.invites[id].eq;return S&&S.j[j]&&!S.j[j].ia?{j,h:S.h[j]}:null}
function demandeRecue(id,m){const j=NET.invites[id].eq;if(S&&S.j[j]&&!S.j[j].ia)traiter(j,m)}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="bor">Continuer</button></form><button class="bs" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input id="c-nom" maxlength="10" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("tbc_nom",""))}"><button class="bor">Rejoindre</button></form><button class="bs" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("tbc_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 S=null;V=null;sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("tbc_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){ecran("",`<div class="passe" style="background:none">${av(0)}<h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="bs" onclick="quitterInvite()">Quitter</button></div>`)}
function quitterInvite(){$("voile").classList.remove("on");fermerCanal("aurevoir");ecrire("tbc_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("tbc_invite",{});m.eq=i;ecrire("tbc_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i,neuf:true});bruit("clic");sigI="";V=null;if(i<0)rendreInvite()}
function rendreInvite(){
 const v=NET.vue,p=NET.prive;if(!v||!invite())return;const noms=v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;V=null;$("voile").classList.remove("on");
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place\u00a0?","Touche ton prénom ou une place libre.",noms.map((n,i)=>`<button class="bor bl" onclick="prendrePlace(${i})">${esc(n)}</button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La partie va commencer.",noms.length?'<button class="bs" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 if(!p||p.j!==NET.eq)return;v.h[p.j]=p.h;const s=JSON.stringify(v);if(s===sigI)return;const a=V;sigI=s;V=v;if(a&&a.n!==v.n)$("voile").classList.remove("on"); // la table a changé : une fenêtre ouverte ne serait plus à jour
 dessiner();
}

/* =================== 10. RÈGLES ET DÉMARRAGE =================== */
const K=(a,b)=>{const i=PAQUET.findIndex(p=>p[0]===a&&p[1]===b||p[0]===b&&p[1]===a);return i*2+(PAQUET[i][0]===a?0:1)};
function regles(){const ex=[K(7,2),K(7,8),K(7,5)];fenetre(`<h2>Les règles</h2><p><b>Vide ta main avant les autres.</b> Chaque carte a deux valeurs : la grande compte, celle de la bande du bas est à l’envers.</p><div class="rw">${carte(K(7,2))}<span class="fl">${FLECHE}</span>${carte(K(2,7))}</div><p>Tu ne peux pas retourner tes cartes quand tu veux. Mais toute carte qui <b>revient de la table</b> dans une main est retournée.</p>
<h3>À ton tour</h3><p>Ta série posée au tour d’avant est défaussée. Puis tu fais <b>une seule</b> action :</p>
<p><i class="pa A">A</i><b>Poser</b> une ou plusieurs cartes de même valeur. S’il y a déjà une série avec <b>autant de cartes</b>, la tienne doit être <b>plus forte</b>. La série battue revient à son propriétaire, retournée :</p><div class="rw">${paquet(ex)}${apres(ex)}</div>
<p><i class="pa B">B</i><b>Ajouter</b> une carte de même valeur à la série d’un adversaire. La série agrandie doit battre celle qui a autant de cartes, s’il y en a une.</p>
<p><i class="pa C">C</i><b>Prendre</b> la série d’un adversaire. Elle arrive retournée dans ta main.</p>
<p><i class="pa D">D</i><b>Retourner</b> toute ta main : toutes tes valeurs changent.</p>
<h3>Gagner</h3><p>La première main vide rapporte <b>2 jetons</b>, la deuxième <b>1 jeton</b>, et la manche s’arrête. Il faut <b>4 jetons</b>. La carte étoile (1/5) commence chaque manche.</p>
<h3>À deux joueurs</h3><p>Chacun a <b>deux zones</b> et joue deux fois de suite : zone 1, puis zone 2. Attention, tes deux séries peuvent se battre entre elles ! Celui qui commence ne joue que sa zone 2 au premier tour. Main vide : tu gagnes la manche. Il faut <b>2 manches</b>.</p>
<h3>Les raccourcis</h3><p>Touche une carte : tout son groupe est choisi. Touche encore une carte pour l’enlever. Touche une série adverse pour y ajouter une carte ou la prendre. « Conseil » te propose un coup.</p>
<h3>Entre amis</h3><p>Touche « Relier les téléphones » et faites scanner le QR code, sur place ou à distance. Avec un seul téléphone, un écran cache ta main avant de le passer.</p><button class="bor" onclick="fermer()">Compris</button>`)}
addEventListener("resize",()=>{if(page==="menu")tenir()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(V||NET.actif)){resterAllume();if(NET.actif)battre()}});
if(document.fonts)document.fonts.ready.then(()=>{if(page==="menu")tenir()});
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("tbc_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
