"use strict";
/* =====================================================================
   BINGOMOTS — l'affichage et le déroulement
   1. outils             2. menu                3. qui joue sur ce téléphone ?
   4. actions            5. dessiner la partie  6. remplir la grille (clavier, chrono)
   7. annoncer les mots  8. fin, scores         9. téléphones reliés   10. règles, démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
const pl=(n,mot)=>n+" "+mot+(n>1?"s":"");
/* R : les réglages, gardés d'une fois sur l'autre */
const R=Object.assign({mode:"robots",robots:3,ajout:0,humains:3,noms:["","","","","","","",""],niveau:"normal",manches:3,minutes:4,son:true,auto:true,anim:true},lire("bm_reglages",{}));
const garderR=()=>{ecrire("bm_reglages",R);document.body.classList.toggle("calme",!R.anim)};
const calme=()=>!R.anim||matchMedia("(prefers-reduced-motion: reduce)").matches;
let tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(()=>$("toast").classList.remove("on"),ms||2600)}
/* Une fenêtre ouverte arrête le chrono (sauf si d'autres téléphones jouent en même temps) */
let gele=0;
function fenetre(h){const a=document.activeElement;if(a&&a.id==="mot")a.blur();if(!gele&&S&&S.ph==="remplir"&&!NET.actif)gele=Date.now();$("fen").innerHTML=h;$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false;if(gele){const d=Date.now()-gele;gele=0;if(S)S.fins=S.fins.map(f=>f?f+d:0);garder()}planifier()}
$("voile").onclick=e=>{if(e.target===$("voile"))fermer()};
/* Les sons sont fabriqués par le téléphone */
let AC=null;function note(f,q,d,type,v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+q;o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function bruit(s){if(!R.son)return;
 if(s==="clic")note(620,0,.1);if(s==="bon"){note(660,0,.14);note(880,.09,.18)}if(s==="faux")note(180,0,.18,"square",.06);if(s==="bonus")[523,659,784,1046].forEach((f,i)=>note(f,i*.08,.16));
 if(s==="tic")note(880,0,.08,"square",.05);if(s==="fin")[784,659,523].forEach((f,i)=>note(f,i*.16,.24));if(s==="bingo")[523,659,784,1046,1318].forEach((f,i)=>note(f,i*.11,.3,"square",.06))}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
async function resterAllume(){try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}}
function confettis(n){if(calme())return;for(let i=0;i<n;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#ffc400","#ef233c","#22c55e","#1e9bff","#ff4fa3","#8b3dff"][i%6]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROIX=svg('<path d="M6 6l12 12M18 6L6 18"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14"/>');
/* Les symboles des trois familles : triangle jaune, fleur verte, spirale bleue */
const SYM=['<path d="M12 4.500L20.5 19.500H3.500Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>','<g fill="currentColor">'+[0,60,120,180,240,300].map(a=>`<ellipse cx="12" cy="5.6" rx="3.2" ry="4" transform="rotate(${a} 12 12)"/>`).join("")+'</g><circle cx="12" cy="12" r="2.4" fill="#fff"/>','<path d="M12 10.400a1.6 1.6 0 0 1 1.6 1.600a3.2 3.2 0 0 1-3.2 3.200a5 5 0 0 1-5-5a7 7 0 0 1 7-7a9 9 0 0 1 9 9" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'].map(svg);
const pt=t=>`<span class="pt t${t}">${SYM[t]}</span>`,FAMILLE=["jaune","verte","bleue"];
/* Un dessin : un des 12 objets brillants d'origine, ou un émoji */
const dessin=ico=>{const o=OBJETS[ico];return o?`<div class="obj" style="background-image:url(images/objets-${o[0]}.webp);background-position:${o[1]}% ${o[2]}%"></div>`:`<div class="emo">${ico}</div>`};
const LOGO='<h1 class="logo">BINGO<br>MOTS<i>!</i></h1>';

/* =================== 2. LE MENU =================== */
let S=null;                       // la partie (seulement sur le téléphone principal)
const ROBOTS=["Léa","Hugo","Maya","Noah","Chloé","Louis","Jade"];
const nomAmi=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
function bornes(){R.humains=Math.min(8,Math.max(1,R.humains));R.robots=Math.min(7,Math.max(2,R.robots));R.ajout=Math.min(8-R.humains,Math.max(3-R.humains,0,R.ajout))}
const pasH=(cle,min,max)=>`<div class="pas"><button aria-label="Moins" ${R[cle]<=min?"disabled":""} onclick="regler('${cle}',R.${cle}-1)">−</button><b>${R[cle]}</b><button aria-label="Plus" ${R[cle]>=max?"disabled":""} onclick="regler('${cle}',R.${cle}+1)">+</button></div>`;
const segH=(cle,l)=>`<div class="seg">${l.map(([v,t])=>`<button class="${R[cle]===v?"on":""}" onclick="regler('${cle}',${typeof v==="string"?`'${v}'`:v})">${t}</button>`).join("")}</div>`;
function regler(c,v){R[c]=v;bornes();garderR();bruit("clic");accueil();diffuser()}
function accueil(){
 S=null;V=null;clearTimeout(planifier.t);bornes();$("cri").classList.remove("on");document.body.classList.remove("nuit","clavier");const s=lire("bm_partie",null),ok=s&&Date.now()-s.maj<6048e5,am=R.mode==="amis";
 $("app").className="menu";$("app").innerHTML=`<div class="haut"><a class="rond" href="../" aria-label="Tous les jeux">${CROIX}</a><button class="rond" onclick="regles()" aria-label="Règles du jeu">?</button></div>${LOGO}<div class="ruban">LE <b>BINGO</b> DES MOTS</div>
 <div class="vit">${[["ghost","Chose qui fait peur"],["fridge","Dans un frigo"],["cow","Animal de la ferme"]].map(x=>`<div class="fiche">${dessin(x[0])}${x[1]}</div>`).join("")}</div>
 <div class="modes"><button class="${am?"":"on"}" onclick="regler('mode','robots')">Robots<small>Tout seul</small></button><button class="${am?"on":""}" onclick="regler('mode','amis')">Amis<small>1 à 8 joueurs</small></button></div>
 <div class="opts">${am?`<div class="opt verre"><h3>Joueurs</h3>${pasH("humains",1,8)}</div><div class="opt verre"><h3>Robots en plus</h3>${pasH("ajout",Math.max(0,3-R.humains),8-R.humains)}</div>`:`<div class="opt verre"><h3>Adversaires</h3>${pasH("robots",2,7)}</div><div class="opt verre"><h3>Niveau</h3>${segH("niveau",[["facile","Facile"],["normal","Moyen"],["expert","Fort"]])}</div>`}
 <div class="opt verre"><h3>Manches</h3>${segH("manches",[[1,"1"],[3,"3"],[5,"5"]])}</div><div class="opt verre"><h3>Minutes pour écrire</h3>${segH("minutes",[[2,"2"],[4,"4"],[6,"6"]])}</div>
 ${am?`<div class="noms">${Array.from({length:R.humains},(_,i)=>`<input data-nom="${i}" maxlength="10" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}">`).join("")}</div><button class="petitb" id="btel" onclick="fenTel()"></button>`:""}</div>
 <button class="grosb" onclick="commencer()"><span>JOUER</span><i>▶</i></button>${ok?`<button class="petitb" onclick="reprendre()">↻ Reprendre la partie (manche ${s.S.m} sur ${s.S.manches})</button>`:""}
 <nav class="pied"><button onclick="scores()">Scores</button><button onclick="reglages()">Réglages</button><button onclick="demanderCode()">Rejoindre</button></nav>`;
 $("app").querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(accueil.t);accueil.t=setTimeout(diffuser,400)});
 majTel();tenirMenu();
}
/* Le menu rétrécit un peu, si besoin, pour tenir entier sur l'écran */
function tenirMenu(){const a=$("app"),f=a.querySelector(".vit");if(!f)return;let k=1;const taille=x=>a.style.setProperty("--k",k=x),trop=()=>a.scrollHeight>a.clientHeight+1||f.offsetHeight&&f.scrollHeight>f.clientHeight+22,large=matchMedia("(min-aspect-ratio:11/10)").matches;a.classList.remove("serre");taille(1);if(large){while(a.scrollHeight>a.clientHeight+1&&k>.7)taille(k-.02);if(a.scrollHeight>a.clientHeight+1)a.classList.add("serre");return}
 while(trop()&&k>.86)taille(k-.02);if(trop()){a.classList.add("serre");taille(1);while(a.scrollHeight>a.clientHeight+1&&k>.8)taille(k-.02)}}
function commencer(){
 const am=R.mode==="amis",hum=am?Array.from({length:R.humains},(_,i)=>nomAmi(i)):["Toi"],nr=am?R.ajout:R.robots;
 if(new Set(hum.map(x=>x.toLowerCase())).size<hum.length)return toast("Deux joueurs ont le même prénom");
 const rob=ROBOTS.filter(x=>!hum.some(h=>h.toLowerCase()===x.toLowerCase())).concat("Zoé","Tom","Lina").slice(0,nr);
 bruit("bon");resterAllume();tient=null;
 S=nouvellePartie({mode:R.mode,manches:R.manches,minutes:R.minutes,niveau:R.niveau,vus:lire("bm_vus",[]),j:hum.map(n=>({n})).concat(rob.map(n=>({n,ia:1})))});change();
}
async function reprendre(){const s=lire("bm_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);const d=Date.now()-s.maj;S=s.S;S.fins=S.fins.map(f=>f&&!s.net?f+d:f);tient=null;resterAllume();change()}

/* =================== 3. QUI JOUE SUR CE TÉLÉPHONE ? ===================
   V est ce qu'on affiche : la partie complète sur le téléphone principal,
   une version sans les mots secrets des autres chez les invités. */
let V=null,moi=0,tient=null;      // tient : la personne qui a le téléphone en main
const invite=()=>NET.actif&&!NET.hote;
const aTel=j=>NET.actif&&NET.hote&&presents(j).length>0;
const locaux=()=>S.j.map((_,j)=>j).filter(j=>!S.j[j].ia&&!(S.ph==="remplir"&&S.dist?S.dist[j]:aTel(j)));
function choisirMoi(){
 if(invite()){moi=NET.eq;return}
 const l=locaux();if(!l.length){moi=-1;return}
 if(S.ph==="remplir"){const x=l.find(j=>!S.fini[j]);moi=x==null?(dans(l,tient)?tient:l[0]):x}
 else if((S.ph==="tour"||S.ph==="revele")&&dans(l,S.tour))moi=S.tour;
 else if(S.ph==="bonus"&&l.some(j=>S.bonus[j]))moi=l.find(j=>S.bonus[j]);
 else moi=dans(l,tient)?tient:l[0];
}
const plusieursIci=()=>!invite()&&locaux().length>1;
const nomJ=j=>V.j[j].n,estMoi=j=>j===moi&&!plusieursIci();
const maGrille=()=>invite()?G:S.g[moi];

/* =================== 4. LES ACTIONS ===================
   Sur le téléphone principal, l'action est faite tout de suite.
   Chez un invité, elle est envoyée au téléphone principal qui décide. */
function agir(a){a.n=V.n;if(invite())demander(a);else traiter(moi,a,true)}
function traiter(j,a,hote){
 if(!S)return;
 if(a.k==="mot"){if(S.ph!=="remplir"||S.fini[j]||a.m!==S.m)return;const w=String(a.w||"").slice(0,30);if(w&&refus(S,S.g[j],a.i,w))return;S.g[j][a.i].w=w;garder();return}
 if(a.k==="fini"){if(S.ph==="remplir"&&a.m===S.m&&!S.fini[j]){S.fini[j]=true;if(S.fini.every(Boolean))commencerTours(S);change()}return}
 if(a.n!==S.n)return; // l'écran de ce joueur était en retard : on ignore
 if(a.k==="annonce"&&S.ph==="tour"&&S.tour===j&&dans(proposables(S.g[j]),a.i)){proposer(S,j,a.i);change()}
 else if(a.k==="pareil"&&S.ph==="revele"){revendiquer(S,j,a.i);change()}
 else if(a.k==="suite"&&S.ph==="revele"&&(hote||S.prop.j===j)){valider(S);change()}
 else if(a.k==="refuse"&&S.ph==="revele"&&hote){refuser(S);change()}
 else if(a.k==="bonus"&&S.ph==="bonus"){placerBonus(S,j,a.i);change()}
 else if(a.k==="scores"&&S.ph==="bingo"&&hote){finir(S);change()}
}
function garder(){if(S)ecrire("bm_partie",S.ph==="fin"&&S.dernier?null:{S,maj:gele||Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
/* La partie a avancé : on garde, on envoie aux autres téléphones, on redessine */
function change(){ecrire("bm_vus",S.vus);garder();diffuser();dessiner();planifier()}
/* Les robots et l'enchaînement automatique */
function planifier(){
 clearTimeout(planifier.t);if(!S||invite())return;
 const go=(ms,f)=>planifier.t=setTimeout(()=>{if($("voile").classList.contains("on"))return;f()},ms);
 if(S.ph==="tour"&&S.j[S.tour].ia)go(calme()?500:1100,()=>{proposer(S,S.tour,choixRobot(S,S.tour));change()});
 if(S.ph==="revele"&&R.auto&&!pareilOuvert)go(delai(),()=>{valider(S);change()});
}
const delai=()=>S&&S.j.filter(j=>!j.ia).length>1?6500:3800;

/* =================== 5. DESSINER LA PARTIE =================== */
let sel=-1,pareilOuvert=false,famille=-1,vuEv=0,cle="";
function dessiner(){
 if(!invite()){if(!S)return;V=S}
 if(!V||!V.g)return;choisirMoi();document.body.classList.add("nuit");
 const c=[V.id,V.m,V.n,V.ph,moi].join();if(c!==cle){const avant=cle;cle=c;sel=-1;pareilOuvert=false;famille=-1;if(avant&&V.ph!=="remplir")vibrer(8)}
 if(V.ph!=="remplir")document.body.classList.remove("clavier");
 $("app").style.removeProperty("--k");
 if(V.ph!=="bingo")$("cri").classList.remove("on");
 if(plusieursIci()&&tient!==moi&&(V.ph==="remplir"&&!V.fini[moi]||V.ph==="tour"&&V.tour===moi||V.ph==="bonus"&&V.bonus[moi]))ecranPasse();
 else if(V.ph==="carte")ecranCarte();
 else if(V.ph==="remplir")ecranRemplir();
 else if(V.ph==="fin")ecranFin();
 else{ecranTours();if(V.ph==="bingo")ecranBingo()}
 if(V.ev&&V.ev.n>vuEv){if(vuEv||V.ph!=="fin")sonner(V.ev.l);vuEv=V.ev.n}
}
function sonner(l){if(l.some(x=>x.t==="bingo"))return;if(l.some(x=>x.t==="refus"))return bruit("faux");bruit("bonus")}
function ecranPasse(){
 const t=V.ph==="remplir"?`Tu as ${V.minutes} minutes pour remplir ta grille. Le chrono démarre quand tu touches le bouton.`:V.ph==="tour"?"À toi d’annoncer un mot.":"Tu as gagné une coche bonus !";
 $("app").className="";$("app").innerHTML=`<div class="passe">${dessin("gift")}<p>Passe le téléphone à</p><h2>${esc(nomJ(moi))}</h2><p>${t} Les autres ne regardent pas !</p><button class="grosb" onclick="tient=moi;bruit('clic');dessiner()"><span>C’est moi</span></button></div>`;
}
const barre=(titre,droite)=>`<div class="barre"><button class="rond" onclick="pause()" aria-label="Pause">${PAUSE}</button>${titre}${droite||'<span class="rond" style="visibility:hidden"></span>'}</div>`;
const defiT=()=>esc(CONTRAINTES[V.carte.c].t);
function ecranCarte(){
 const d=CONTRAINTES[V.carte.c].d;$("app").className="cartes";
 $("app").innerHTML=barre(`<h2>Manche ${V.m} / ${V.manches}</h2>`,`<span class="diff" role="img" aria-label="Difficulté ${d} sur 3">${[1,2,3].map(i=>`<i class="${i<=d?"f":""}"></i>`).join("")}</span>`)+V.carte.t.map((x,t)=>`<div class="tc t${t}">${dessin(THEMES[x].ico)}<div><small>${pt(t)} 6 cases</small><b>${esc(THEMES[x].nom)}</b></div></div>`).join("")+`<div class="defi"><span class="pt d">!</span><div><small>Le défi, pour les 3 cases « ! »</small><b>${defiT()}</b></div></div>`+
 (invite()?'<p style="text-align:center;padding:10px">Le téléphone principal lance la manche.</p>':`<div class="boutons"><button class="petitb" onclick="changerCarte(S);bruit('clic');change()">↻ Autre carte</button><button class="grosb or" onclick="partir()"><span>C’est parti !</span></button></div>`);
}
/* Le chrono des téléphones reliés part tout de suite ; sur ce téléphone, il part quand la grille s'affiche */
function partir(){bruit("bon");S.dist=S.j.map((x,j)=>!x.ia&&aTel(j));lancerManche(S);S.fins=S.dist.map(d=>d?Date.now()+S.minutes*6e4:0);S.n++;change()}

/* La grille. o.cibles : cases à toucher ; o.peut : mots qu'on peut annoncer ; o.prend : case qui vient d'être annoncée */
function plateau(g,o){
 o=o||{};let h="";for(let i=0;i<24;i++){const t=PLAN[i],c=g[i];
  if(t<0)h+='<div class="c of" aria-label="Case offerte">★</div>';
  else{const cl=["c","t"+t,c.x?"x":"",c.b?"b":"",i===o.sel?"sel":"",o.cibles&&dans(o.cibles,i)?"cible":"",o.peut&&dans(o.peut,i)?"peut":"",i===o.prend?"prend":"",o.famille>=0&&o.famille!==t?"flou":""].join(" ");
   h+=`<button class="${cl}" data-i="${i}" aria-label="${esc((c.w||"case vide")+", famille "+FAMILLE[t]+(c.x?", cochée":""))}">${pt(t)}${dans(DEFI_CASES,i)?'<span class="ex">!</span>':""}<span class="m" lang="fr">${c.w?esc(c.w):o.lecture?"":'<span class="plus">+</span>'}</span></button>`}
  if(i%4===3){const l=i>>2;h+=dans(LIGNES_BONUS,l)?`<span class="lb ${ligneOk(g,l)?"ok":""}" title="Ligne bonus">+1</span>`:"<span></span>"}}
 return `<div class="plateau" id="plateau">${h}</div>`;
}
/* Chaque mot prend la plus grande taille qui tient dans sa case */
function ajusterMots(){
 const e=parseFloat(getComputedStyle($("app")).fontSize)/15;document.querySelectorAll(".plateau .m").forEach(m=>{
  if(m.querySelector(".plus")||!m.textContent)return;const c=m.parentElement,tient=()=>m.scrollWidth<=m.clientWidth+1&&m.offsetWidth<=c.clientWidth-3&&m.offsetHeight<=c.clientHeight;let t=18;
  m.classList.remove("coupe");m.style.setProperty("--f",t*e+"px");while(!tient()&&t>10.5){t-=.75;m.style.setProperty("--f",t*e+"px")}
  if(tient())return;m.classList.add("coupe");t=14;do{m.style.setProperty("--f",t*e+"px");t-=.75}while(!tient()&&t>8)}); // mot très long : on accepte de le couper
}
const pills=(mini,g)=>`<div class="pills ${mini?"mini":"cacheclavier"}">${V.carte.t.map((x,t)=>`<${mini?"div":"button"} class="pill t${t} ${famille===t?"on":""}" ${mini?"":`data-f="${t}"`}>${mini?pt(t)+"<span>"+esc(THEMES[x].nom)+"</span>":`<span>${esc(THEMES[x].nom)}</span><small>${pt(t)}<span id="nf${t}"></span></small>`}</${mini?"div":"button"}>`).join("")}</div>`;

/* =================== 6. REMPLIR LA GRILLE =================== */
let G=null,cleG="",limite=0,vuTic=-1; // G : la grille d'un invité, gardée sur son téléphone
function ecranRemplir(){
 if(moi<0||V.fini[moi]){
  document.body.classList.remove("clavier");$("app").className="";$("app").innerHTML=barre(`<h2>Manche ${V.m} / ${V.manches}</h2>`)+`<div class="dit patience">${dessin("rocket")}<h2>${moi<0?"Tout le monde écrit":"Grille terminée !"}</h2><p>On attend encore :</p><div class="attente">${V.j.map((x,j)=>x.ia?"":`<span class="${V.fini[j]?"ok":""}">${esc(x.n)}${V.fini[j]?" ✓":"…"}</span>`).join("")}</div></div>`+(invite()?"":`<button class="petitb" onclick="forcerFin()">Ne plus attendre</button>`);return}
 if(!invite()&&!S.fins[moi]){S.fins[moi]=Date.now()+S.minutes*6e4;garder()}
 if(!invite())limite=S.fins[moi];
 if($("mot")&&ecranRemplir.pour===cle)return; // déjà affiché : on ne touche pas à ce qui est en train d'être écrit
 ecranRemplir.pour=cle;sel=premiereVide();vuTic=-1;
 $("app").className="jeu";$("app").innerHTML=barre('<div class="chrono" id="chrono" role="timer"></div>','<div class="compte"><span id="compte"></span><small>mots</small></div>')+pills(false)+`<div class="defi fin cacheclavier"><span class="pt d">!</span> ${defiT()}</div>`+plateau(maGrille())+`<div class="saisie" id="saisie"><p id="consigne"></p><form id="f-mot"><input id="mot" type="text" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="next" aria-label="Ton mot"><button aria-label="Valider le mot">✓</button></form></div><button class="grosb bl act cacheclavier" onclick="demanderFini()"><span>J’ai fini</span></button>`;
 // garder le clavier ouvert quand on touche une case ou le bouton ✓
 $("plateau").onpointerdown=e=>{if(document.activeElement===$("mot"))e.preventDefault()};$("f-mot").querySelector("button").onpointerdown=e=>e.preventDefault();
 $("f-mot").onsubmit=e=>{e.preventDefault();valMot()};$("mot").onfocus=clavier;$("mot").onblur=()=>setTimeout(clavier,60);$("mot").oninput=()=>$("saisie").classList.contains("err")&&consigne();
 majRemplir();tic();
}
const premiereVide=()=>{const g=maGrille(),i=g.findIndex((c,i)=>PLAN[i]>=0&&!c.w);return i<0?PLAN.findIndex(t=>t>=0):i};
function majRemplir(garderSaisie){
 const g=maGrille(),n=g.filter(c=>c.w).length,p=$("plateau");p.outerHTML=plateau(g,{sel,famille});$("plateau").onpointerdown=e=>{if(document.activeElement===$("mot"))e.preventDefault()};
 $("compte").textContent=n+"/18";[0,1,2].forEach(t=>$("nf"+t).textContent=g.filter((c,i)=>PLAN[i]===t&&c.w).length+"/6");document.querySelectorAll(".pill").forEach((b,t)=>b.classList.toggle("on",t===famille));
 if(!garderSaisie)$("mot").value=g[sel].w;consigne();ajusterMots();
}
function consigne(erreur){
 const t=PLAN[sel],plein=maGrille().every((c,i)=>PLAN[i]<0||c.w);$("saisie").className="saisie t"+t+(erreur?" err":"");
 $("consigne").innerHTML=erreur?`<span class="pt d">!</span><span>${esc(erreur)}</span>`:pt(t)+`<span>${plein&&!$("mot").matches(":focus")?"Grille complète ! Touche une case pour changer un mot.":esc(THEMES[V.carte.t[t]].nom)}</span>${dans(DEFI_CASES,sel)?`<em>! ${defiT()}</em>`:""}`;
 $("mot").placeholder="Ton mot…";
}
/* Enregistre le mot en cours. doux : sans message d'erreur (on change de case, ou le temps est fini) */
function poserMot(doux){
 const g=maGrille(),brutW=$("mot").value.trim().replace(/\s+/g," "),w=brutW.charAt(0).toUpperCase()+brutW.slice(1);if(w===g[sel].w)return true;
 const r=w&&refus(V,g,sel,w);if(r){if(doux){toast(r);return false}consigne(r);bruit("faux");vibrer(30);const c=document.querySelector(`[data-i="${sel}"]`);c.classList.remove("non");c.offsetWidth;c.classList.add("non");return false}
 g[sel].w=w;const a={k:"mot",m:V.m,i:sel,w};if(invite())demander(a);else garder();return true;
}
/* ✓ : on garde le mot et on passe à la case vide suivante, d'abord dans le même thème */
function valMot(){
 const g=maGrille();if(!$("mot").value.trim()&&!g[sel].w)return consigne("Écris un mot, ou touche une autre case.");
 if(!poserMot())return;bruit("bon");const vides=l=>{for(let k=1;k<=24;k++){const i=(sel+k)%24;if(PLAN[i]>=0&&!g[i].w&&(!l||PLAN[i]===PLAN[sel]))return i}return -1};
 let i=vides(true);if(i<0)i=vides(false);if(i>=0){sel=i;if(famille>=0)famille=PLAN[i];majRemplir()}else{$("mot").blur();bruit("bonus");majRemplir()}
}
function toucherRemplir(i){if(i===sel){$("mot").focus();return}poserMot(true);sel=i;if(famille>=0)famille=PLAN[i];bruit("clic");majRemplir();$("mot").focus()}
function demanderFini(){if(!poserMot())return;const n=maGrille().filter(c=>c.w).length;if(n>17)return terminerGrille();fenetre(`<h2>Déjà fini ?</h2><p style="text-align:center">Il reste ${pl(18-n,"case")} vide${18-n>1?"s":""}. Une case vide ne se coche qu’avec un bonus.</p><button class="grosb" onclick="fermer()">Continuer à écrire</button><button class="petitb" onclick="fermer();terminerGrille()">Oui, j’ai fini</button>`)}
function terminerGrille(){const a={k:"fini",m:V.m},n=$("mot");if(n)n.blur();document.body.classList.remove("clavier");bruit("bonus");if(invite()){V.fini[moi]=true;demander(a);dessiner()}else traiter(moi,a,true)}
function forcerFin(){fenetre(`<h2>Commencer sans attendre ?</h2><p style="text-align:center">Les mots déjà écrits par les autres comptent.</p><button class="grosb" onclick="fermer();S.fini=S.fini.map(()=>true);commencerTours(S);change()">Commencer</button><button class="petitb" onclick="fermer()">Attendre encore</button>`)}
/* Le chrono, quatre fois par seconde */
function tic(){
 if(!V||V.ph!=="remplir"||gele)return;
 if(S&&NET.actif&&S.dist)S.dist.forEach((d,j)=>{if(d&&!S.fini[j]&&S.fins[j]&&Date.now()>S.fins[j]+4000)traiter(j,{k:"fini",m:S.m})}); // téléphone muet : on prend ce qu'il a envoyé
 const c=$("chrono");if(!c)return;const s=Math.max(0,Math.ceil((limite-Date.now())/1000));c.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");c.classList.toggle("vite",s<=30);
 if(s!==vuTic){vuTic=s;if(s===30||s===60)toast(s===60?"Plus qu’une minute !":"Plus que 30 secondes !",1500);if(s<=10&&s)bruit("tic")}
 if(!s){fermer();poserMot(true);bruit("fin");toast("Temps écoulé !");terminerGrille()}
}
setInterval(tic,250);
/* Quand le clavier du téléphone s'ouvre, le jeu se serre dans la partie visible */
function clavier(){
 const vv=window.visualViewport,c=$("cadre"),m=$("mot"),actif=m&&document.activeElement===m&&vv&&vv.height<innerHeight-120;
 if(actif){if(!document.body.classList.contains("clavier")){$("app").style.setProperty("--H",c.clientHeight+"px");document.body.classList.add("clavier")}const haut=vv.offsetTop<5?parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--haut"))||0:0;c.style.bottom="auto";c.style.top=vv.offsetTop+haut+"px";c.style.height=vv.height-haut+"px"}
 else if(document.body.classList.contains("clavier")||c.style.height){document.body.classList.remove("clavier");$("app").style.removeProperty("--H");c.style.cssText=""}
 if($("plateau"))ajusterMots();
}
if(window.visualViewport){visualViewport.addEventListener("resize",clavier);visualViewport.addEventListener("scroll",clavier)}

/* =================== 7. ANNONCER LES MOTS =================== */
const EV={duo:"Juste 2 à l’avoir, coche bonus",ligne:"Ligne +1 finie, coche bonus",c1:"1ʳᵉ colonne finie (+1 point)",c2:"2 colonnes finies (+2 points)",bingo:"Grille complète (+3 points)",refus:"Mot refusé"};
function texteEv(){if(!V.ev||V.ev.n!==V.nev)return"";const m={};V.ev.l.forEach(x=>{(m[x.t]=m[x.t]||[]).push(estMoi(x.j)?"toi":nomJ(x.j))});return Object.keys(m).map(t=>`${EV[t]} : ${[...new Set(m[t])].map(esc).join(", ")}`).slice(0,2).join("<br>")}
function gens(){const p=V.prop,n=V.j.length;return `<div class="gens" style="--n:${n>4||n===4?4:n}">${V.j.map((x,j)=>{const a=p&&p.cases[j]!=null;return `<div class="${p?(a?"a":"pasa"):j===V.tour&&V.ph==="tour"||V.ph==="bonus"&&V.bonus[j]?"joue":""} ${estMoi(j)?"moi":""}"><span>${esc(x.n)}</span><b>${a?"✓":coches(V.g[j])+(V.vit[j]?"+"+V.vit[j]:"")}</b></div>`}).join("")}</div>`}
function ecranTours(){
 const p=V.prop,g=moi<0?null:invite()?V.g[moi]:S.g[moi],hote=!invite(),aMoi=V.ph==="tour"&&V.tour===moi,o={sel};let dit="",bt="";
 if(V.ph==="tour"){
  const info=texteEv();
  if(aMoi){o.peut=proposables(g);dit=(sel>=0?"":`<h2 style="--f:25px">${estMoi(moi)?"À toi !":esc(nomJ(moi))+", à toi !"}</h2><p>Touche le mot que les autres ont sûrement écrit.</p>`)+(info?`<p class="info">${info}</p>`:"");bt=`<button class="grosb or" ${sel<0?"disabled":""} onclick="annoncer()"><span>${sel<0?"Choisis un mot":"Annoncer « "+esc(g[sel].w)+" »"}</span></button>`}
  else{dit=`<p style="font-size:1.25em">${V.j[V.tour].ia?`${esc(nomJ(V.tour))} choisit un mot…`:`Au tour de ${esc(nomJ(V.tour))}`}</p>`+(info?`<p class="info">${info}</p>`:"");if(hote&&!V.j[V.tour].ia)bt=`<button class="petitb" onclick="aSaPlace()">Annoncer à sa place</button>`}
 }else if(V.ph==="revele"){
  const n=Object.keys(p.cases).length,mien=p.cases[moi],memes=g&&mien==null||p.rev[moi]?g.map((c,i)=>i).filter(i=>g[i].w&&!g[i].x&&PLAN[i]===PLAN[p.i]):[];
  if(mien!=null)o.prend=mien;if(pareilOuvert)o.cibles=memes;
  const autres=Object.keys(p.rev).map(j=>`${esc(nomJ(+j))} : « ${esc(p.rev[j]===1?motDe(+j,p.cases[j]):"")} »`).join(", ");
  dit=pareilOuvert?`<p>Touche ton mot qui veut dire la même chose que <b>« ${esc(p.mot)} »</b>.</p>`:`<p ${autres?"hidden":""}>${estMoi(p.j)?"Tu annonces":esc(nomJ(p.j))+" annonce"}</p><h2>${esc(p.mot)}</h2><small>${n===1?"Personne d’autre ! Une seule coche.":n===2?"Juste 2 à l’avoir : une coche bonus chacun !":n===V.j.length?"Tout le monde l’avait !":n+" joueurs cochent."}</small>${autres?`<p class="info">Pareil pour ${autres}</p>`:""}`;
  const seul=!plusieursIci(),suite=(hote||p.j===moi)?`<button class="grosb ${hote&&R.auto&&!pareilOuvert?"file":""}" style="--d:${delai()}ms" onclick="agir({k:'suite'})"><span>Continuer</span></button>`:"";
  const par=pareilOuvert?`<button class="petitb" onclick="pareilOuvert=false;dessiner();planifier()">Annuler</button>`:p.rev[moi]?`<button class="petitb" onclick="agir({k:'pareil',i:-1})">Annuler « pareil »</button>`:seul&&memes.length?`<button class="petitb" onclick="pareilOuvert=true;dessiner();planifier()">J’ai pareil !</button>`:"";
  const ref=hote&&V.mode==="amis"&&!par&&!V.j[p.j].ia?`<button class="petitb" onclick="demanderRefus()">Refuser</button>`:"";
  bt=par+ref+(pareilOuvert?"":suite);
 }else if(V.ph==="bonus"){
  const b=moi>=0?V.bonus[moi]:0,q=V.j.map((_,j)=>j).filter(j=>V.bonus[j]&&j!==moi);
  if(b){o.cibles=g.map((c,i)=>i).filter(i=>PLAN[i]>=0&&!g[i].x);dit=`<h2 style="--f:27px">Coche bonus${b>1?" × "+b:""} !</h2><p>Touche la case de ton choix, même vide.</p><p class="info">${texteEv()}</p>`}
  else{dit=`<p>${q.map(j=>esc(nomJ(j))).join(", ")} place${q.length>1?"nt":""} une coche bonus…</p><p class="info">${texteEv()}</p>`;if(hote&&q.length)bt=`<button class="petitb" onclick="bonusAuto(${q[0]})">Placer celle de ${esc(nomJ(q[0]))}</button>`}
 }
 $("app").className="jeu";$("app").innerHTML=barre(`<h2>Manche ${V.m} / ${V.manches}</h2>`)+gens()+pills(true)+(g?plateau(g,o):plateau(V.g[V.tour].map(c=>c.x?c:{w:"",x:0}),{lecture:true}))+`<div class="zone"><div class="dit" role="status">${dit}</div><div class="boutons">${bt}</div></div>`;
 ajusterMots();const h=$("app").querySelector(".dit h2:not([style])");if(h&&h.textContent.length>13)h.style.setProperty("--f",Math.max(20,500/h.textContent.length)+"px");
 if(ecranTours.n!==V.n){ecranTours.n=V.n;if(V.ph==="revele")bruit(Object.keys(p.cases).length>1?"bon":"clic");if(aMoi)vibrer([20,60,20])}
}
const motDe=(j,i)=>invite()?(V.motsRev||{})[j]||"":S.g[j][i].w;
function toucherTours(i){
 const g=invite()?V.g[moi]:S.g[moi];
 if(V.ph==="tour"&&V.tour===moi){if(g[i].x)return toast("Cette case est déjà cochée");if(!g[i].w)return toast("Cette case est vide");sel=sel===i?-1:i;bruit("clic");dessiner()}
 else if(V.ph==="bonus"&&V.bonus[moi]&&!g[i].x){vibrer(15);agir({k:"bonus",i})}
 else if(V.ph==="revele"&&pareilOuvert){if(!g[i].w||g[i].x||PLAN[i]!==PLAN[V.prop.i])return toast("Choisis un mot du même thème");pareilOuvert=false;agir({k:"pareil",i})}
}
function annoncer(){if(sel>=0)agir({k:"annonce",i:sel})}
/* Un téléphone ne répond plus ? Le téléphone principal peut faire avancer la partie */
function aSaPlace(){proposer(S,S.tour,choixRobot(S,S.tour,"expert"));change()}
function bonusAuto(j){while(S.ph==="bonus"&&S.bonus[j])placerBonus(S,j,meilleureCase(S.g[j]));change()}
function demanderRefus(){clearTimeout(planifier.t);fenetre(`<h2>Refuser « ${esc(S.prop.mot)} » ?</h2><p style="text-align:center">Si la table trouve que ce mot ne va pas avec le thème, il est effacé et personne ne coche.</p><button class="grosb or" onclick="agir({k:'refuse'});fermer()">Refuser le mot</button><button class="petitb" onclick="fermer()">Le garder</button>`)}
function ecranBingo(){
 if($("cri").classList.contains("on"))return;const j=V.bingo;$("cri-qui").textContent=estMoi(j)?"Tu as complété ta grille !":nomJ(j)+" a complété sa grille !";$("cri-b").innerHTML=invite()?"":`<button class="grosb or" onclick="agir({k:'scores'})"><span>Voir les scores</span></button>`;$("cri").classList.add("on");bruit("bingo");vibrer([40,60,40,60,80]);confettis(90);
}
document.addEventListener("click",e=>{
 if(!V||$("app").className!=="jeu")return;const f=e.target.closest("[data-f]");if(f){const t=+f.dataset.f;famille=famille===t?-1:t;if(famille>=0&&PLAN[sel]!==t){poserMot(true);const g=maGrille(),l=PLAN.map((x,i)=>i).filter(i=>PLAN[i]===t);sel=l.find(i=>!g[i].w)??l[0]}else return majRemplir(true);bruit("clic");return majRemplir()}
 const c=e.target.closest(".plateau [data-i]");if(!c||moi<0||c.closest(".fen"))return;V.ph==="remplir"?toucherRemplir(+c.dataset.i):toucherTours(+c.dataset.i);
});

/* =================== 8. FIN DE MANCHE, SCORES =================== */
const STATS=()=>Object.assign({parties:0,victoires:0,bingos:0,record:0,vu:""},lire("bm_stats",{}));
function ecranFin(){
 const l=V.j.map((x,j)=>({j,n:x.n,p:V.pts[j],t:V.tot[j]})).sort((a,b)=>b.t-a.t||b.p-a.p),d=V.dernier,un=l.filter(x=>x.t===l[0].t),miens=invite()?[moi]:V.mode==="robots"?[0]:[],k=V.id+"/"+V.m,s=STATS();
 const neuf=s.vu!==k;if(neuf){s.vu=k;miens.forEach(j=>{if(j<0)return;s.record=Math.max(s.record,V.pts[j]);if(V.bingo===j)s.bingos++;if(d&&un.length===1&&un[0].j===j)s.victoires++});if(d)s.parties++;ecrire("bm_stats",s)}
 const titre=!d?`Fin de la manche ${V.m} / ${V.manches}`:un.length>3?`Égalité à ${un.length} !`:un.length>1?"Égalité : "+un.map(x=>esc(x.n)).join(" et "):V.mode==="robots"&&un[0].j===0?"Tu gagnes la partie !":esc(un[0].n)+" gagne la partie !";
 $("app").className="fin";$("app").innerHTML=(l.length<6?dessin(d?"diamond":"trumpet"):"")+LOGO.replace("<br>MOTS","")+`<div class="ruban">${titre}</div><div class="rang">${l.map(x=>{const r=1+l.filter(y=>y.t>x.t).length;return `<div class="rl ${r===1?"un":""}"><i>${r}</i><span>${esc(x.n)}</span><small>${coches(V.g[x.j])} ✕${V.vit[x.j]?" + "+V.vit[x.j]:""}${V.manches>1?" = "+x.p:""}</small><b>${x.t}</b></div>`}).join("")}</div>
 <button class="petitb" onclick="voirGrilles(${Math.max(0,moi)})">Voir les grilles</button>${invite()?'<p style="text-align:center;padding:12px">La suite se lance sur le téléphone principal.</p>':`<div class="boutons"><button class="petitb" onclick="quitter()">Menu</button><button class="grosb ${d?"or":"bl"}" onclick="${d?"rejouer()":"nouvelleManche(S);tient=null;bruit('bon');change()"}"><span>${d?"Rejouer":"Manche suivante"}</span></button></div>`}`;
 if(neuf){bruit(d?"bingo":"bonus");if(d)confettis(110)}
}
function voirGrilles(j){fenetre(`<h2>Les grilles</h2><div class="puces">${V.j.map((x,k)=>`<button class="${k===j?"on":""}" onclick="voirGrilles(${k})">${esc(x.n)}</button>`).join("")}</div>${plateau(V.g[j],{lecture:true})}<button class="grosb" onclick="fermer()">Fermer</button>`);ajusterMots()}
function rejouer(){const a=S;S=nouvellePartie({mode:a.mode,manches:a.manches,minutes:a.minutes,niveau:a.niveau,vus:a.vus,j:a.j});vuEv=0;tient=null;bruit("bon");change()}
function quitter(){fermer();if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}
function pause(){fenetre(`<h2>Pause</h2>${V.ph==="remplir"?`<p style="text-align:center">${NET.actif?"Attention, le chrono continue : les autres téléphones jouent.":"Le chrono est arrêté."}</p>`:""}<button class="grosb" onclick="fermer()">Reprendre</button>${V.mode==="amis"&&!invite()?'<button class="petitb" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="petitb" onclick="regles()">Règles du jeu</button><button class="petitb" onclick="reglages()">Réglages</button><button class="petitb" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`)}
function scores(){const s=STATS();fenetre(`<h2>Tes scores</h2><div class="stats"><div><b>${s.record||"—"}</b>meilleure manche</div><div><b>${s.bingos}</b>bingo${s.bingos>1?"s":""}</div><div><b>${s.victoires}</b>victoire${s.victoires>1?"s":""}</div><div><b>${s.parties}</b>partie${s.parties>1?"s":""} finie${s.parties>1?"s":""}</div></div><p style="margin-top:12px">Une grille complète vaut 18 points, et jusqu’à 6 points de rapidité en plus.</p><button class="grosb" onclick="fermer()">Fermer</button>`)}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("son","Sons")}${l("anim","Animations")}${l("auto","Passer au mot suivant tout seul")}<button class="grosb" onclick="fermer();if(V)dessiner()">Fermer</button>`)}

/* =================== 9. PLUSIEURS TÉLÉPHONES =================== */
const listeNoms=()=>S?S.j.filter(x=>!x.ia).map(x=>x.n):R.mode==="amis"?Array.from({length:R.humains},(_,i)=>nomAmi(i)):[];
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.textContent=NET.actif?`${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:"Relier les téléphones (QR code)";
 if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 // quelqu'un arrive ou part pendant une manche : l'écran change si ce téléphone doit jouer pour lui
 if(S&&NET.hote){const l=locaux().join();if(l!==majTel.l){majTel.l=l;if(!$("voile").classList.contains("on")&&S.ph!=="remplir")dessiner()}}
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;$("voile").classList.add("on");fermer.tel=true;htmlTel();majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun sa grille</h2><p style="text-align:center">Chaque joueur scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><div class="puces">${ids.map(k=>{const i=NET.invites[k];return `<span>${esc(i.nom)}${noms[i.eq]?noms[i.eq]===i.nom?" ✓":" · "+esc(noms[i.eq]):" · choisit…"}</span>`}).join("")||"<span>Personne pour l’instant</span>"}</div><button class="petitb" onclick="partager()">Envoyer le lien</button><button class="grosb" onclick="fermer()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;
 if(S){if(!S.j[i]||S.j[i].ia)return;if(/^Joueur \d$/.test(S.j[i].n))S.j[i].n=inv.nom;if(S.ph==="remplir"&&S.dist&&!S.dist[i]&&!S.fini[i]&&i!==tient){S.dist[i]=true;if(!S.fins[i])S.fins[i]=Date.now()+S.minutes*6e4;setTimeout(change,0)}}
 else if(i<R.humains&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();accueil()}}
/* Ce que tout le monde peut voir : jamais les mots pas encore cochés des autres */
function vuePublique(){
 if(!S)return{ec:"salon",noms:listeNoms()};const fin=S.ph==="fin",v={ec:"jeu",noms:listeNoms(),motsRev:{}};["id","mode","manches","minutes","m","n","ph","carte","j","tot","tour","prop","bonus","vit","pts","bingo","ev","nev","fini","dernier"].forEach(k=>v[k]=S[k]);
 if(S.prop)Object.keys(S.prop.rev).forEach(j=>v.motsRev[j]=S.g[j][S.prop.cases[j]].w);
 v.g=S.g.map(g=>g.map(c=>fin||c.x?c:{w:"",x:0,b:0}));return v}
function secretPour(id){const j=NET.invites[id].eq;return S&&S.g[j]&&!S.j[j].ia?{j,g:S.g[j],reste:S.fins[j]?S.fins[j]-Date.now():0}:null}
function demandeRecue(id,a){const j=NET.invites[id].eq;if(S&&S.j[j]&&!S.j[j].ia)traiter(j,a,false)}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="grosb">Continuer</button></form><button class="petitb" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input id="c-nom" maxlength="10" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("bm_nom",""))}"><button class="grosb">Rejoindre</button></form><button class="petitb" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("bm_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 S=null;V=null;sigI="";cleG="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("bm_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){document.body.classList.remove("clavier");$("cri").classList.remove("on");$("app").style.removeProperty("--k");$("app").className="";$("app").innerHTML=`<div class="passe" style="background:none">${dessin("rocket")}<h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="petitb" onclick="quitterInvite()">Quitter</button></div>`}
function quitterInvite(){fermer();fermerCanal("aurevoir");ecrire("bm_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("bm_invite",{});m.eq=i;ecrire("bm_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i,neuf:true});bruit("clic");sigI="";cleG="";V=null;if(i<0)rendreInvite()}
function rendreInvite(){
 const v=NET.vue,p=NET.prive;if(!v||!invite())return;const noms=v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;V=null;fermer();
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place ?","Touche ton prénom ou une place libre.",noms.map((n,i)=>`<button class="grosb bl" onclick="prendrePlace(${i})"><span>${esc(n)}</span></button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La partie va commencer. Ta grille apparaîtra ici.",noms.length?'<button class="petitb" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 if(!p||p.j!==NET.eq)return; // le téléphone principal n'a pas encore noté notre place
 const deja=V&&V.id===v.id&&V.m===v.m&&V.fini[NET.eq];V=v;if(deja&&v.ph==="remplir")V.fini[NET.eq]=true;
 const k=v.id+"/"+v.m+"/"+NET.eq;if(v.ph==="remplir"){if(cleG!==k){cleG=k;G=p.g.map(c=>({...c}))}const l=Date.now()+p.reste;if(Math.abs(l-limite)>1500)limite=l}
 V.g[NET.eq]=p.g;const s=JSON.stringify([v,p.g]);if(s===sigI)return;sigI=s;dessiner();
}

/* =================== 10. RÈGLES ET DÉMARRAGE =================== */
function regles(){fenetre(`<h2>Les règles</h2><p>Le but : écrire des mots que <b>les autres ont aussi</b> en tête. Pas besoin d’être original !</p>
<h3>Remplir</h3><p>Chaque manche donne 3 thèmes. Écris 18 mots différents, 6 par thème : chaque couleur de case a son thème. Les 3 cases « ! » doivent aussi respecter le défi de la manche. Les cases ★ sont offertes.</p>
<h3>Annoncer</h3><p>À tour de rôle, chacun annonce un mot de sa grille. Tous ceux qui l’ont écrit le <b>cochent</b>. Si tu n’as plus de mot à annoncer, ton tour passe.</p><p>Le singulier et le pluriel, les accents et une petite faute de frappe ne comptent pas. Pour un mot qui veut dire la même chose, touche « J’ai pareil ! ».</p>
<h3>Coches bonus</h3><p>Une coche bonus se place où tu veux, même sur une case vide. Tu en gagnes une :</p><p>• quand vous êtes <b>exactement deux</b> à avoir le mot (une chacun) ;<br>• quand tu finis une des 3 lignes marquées <b>+1</b>.</p>
<h3>Points</h3><p>1 point par case cochée. Et pour la rapidité :<br>• premier à finir une colonne : +1 ;<br>• premier à finir deux colonnes : +2 ;<br>• premier à finir sa grille, <b>BINGO !</b> : +3.</p><p>La manche s’arrête au bingo, ou quand plus personne n’a de mot. On additionne les manches.</p>
<h3>Entre amis</h3><p>L’idéal est un téléphone chacun : touche « Relier les téléphones » et faites scanner le QR code, sur place ou à distance. Avec un seul téléphone, chacun remplit sa grille à son tour. Il faut être au moins 3 : des robots complètent la table.</p><p>Un mot ne va pas avec le thème ? Le téléphone principal peut le refuser.</p><button class="grosb" onclick="fermer()">Compris</button>`)}
let large=null;addEventListener("resize",()=>{if(document.body.classList.contains("clavier"))return;if(!V)return tenirMenu();const l=matchMedia("(min-aspect-ratio:11/10)").matches;if(l!==large){large=l;if(V.ph!=="remplir")return dessiner()}ajusterMots()});
/* On quitte l'écran : le chrono s'arrête (sauf en réseau). On revient : on se reconnecte. */
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(S&&S.ph==="remplir"&&!NET.actif&&$("chrono")&&!gele)pause();return}if(V||NET.actif){resterAllume();if(NET.actif)battre()}});
if(document.fonts)document.fonts.ready.then(()=>V?ajusterMots():tenirMenu());
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("bm_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
