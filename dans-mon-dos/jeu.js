"use strict";
/* =====================================================================
   DANS MON DOS ! — l'affichage et le déroulement
   1. outils              2. menu et pages       3. qui joue sur ce téléphone ?
   4. actions et robots   5. dessiner la table   6. dessiner la feuille
   7. annoncer            8. fin et scores       9. téléphones reliés
   10. règles, démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
const pl=(n,mot)=>n+" "+mot+(n>1?"s":""),ord=n=>n===1?"1ʳᵉ":n+"ᵉ";
/* R : les réglages ; Q : les scores et la progression */
const R=Object.assign({robots:2,niveau:"normal",humains:2,ajout:0,noms:["","","",""],enig:"facile",aide:true,son:true,anim:true,vite:false,outil:"x"},lire("dmd_reglages",{}));
const Q=Object.assign({parties:0,victoires:0,rapide:0,enig:{facile:1,normal:1,expert:1},temps:{},jours:{},vu:""},lire("dmd_scores",{}));
const garderR=()=>{ecrire("dmd_reglages",R);document.body.classList.toggle("calme",!R.anim)},garderQ=()=>ecrire("dmd_scores",Q);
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
function confettis(){if(calme())return;for(let i=0;i<80;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#ffc21c","#ff5f9e","#1fa9f5","#35cf3f","#c44dff","#ff8a3d"][i%6]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROIX=svg('<path d="M6 6l12 12M18 6L6 18"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14"/>'),RETOUR=svg('<path d="M15 5l-7 7 7 7"/>'),GOMME=svg('<path d="M4 15l9-9 7 7-7 7H8zM9 11l6 6M13 20h7"/>');
/* Les portraits */
const AV=['<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="52" r="44" fill="#0b6b4a"/><circle cx="50" cy="52" r="44" fill="none" stroke="#7df0b4" stroke-width="4"/><ellipse cx="50" cy="58" rx="28" ry="25" fill="#8be35a"/><circle cx="35" cy="34" r="13" fill="#8be35a"/><circle cx="65" cy="34" r="13" fill="#8be35a"/><circle cx="35" cy="33" r="8.5" fill="#fff"/><circle cx="65" cy="33" r="8.5" fill="#fff"/><circle cx="37" cy="34" r="4.5" fill="#24103d"/><circle cx="67" cy="34" r="4.5" fill="#24103d"/><path d="M34 60 Q50 76 66 60" stroke="#24503a" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="31" cy="58" rx="5" ry="3.4" fill="#ff9ab8"/><ellipse cx="69" cy="58" rx="5" ry="3.4" fill="#ff9ab8"/></svg>',
 '<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="52" r="44" fill="#0d3f8f"/><circle cx="50" cy="52" r="44" fill="none" stroke="#5fd0ff" stroke-width="4"/><rect x="24" y="30" width="52" height="44" rx="20" fill="#eaf6ff"/><rect x="30" y="37" width="40" height="30" rx="14" fill="#123"/><circle cx="42" cy="52" r="5" fill="#37e0ff"/><circle cx="58" cy="52" r="5" fill="#37e0ff"/><rect x="44" y="62" width="12" height="4" rx="2" fill="#37e0ff"/><line x1="50" y1="30" x2="50" y2="16" stroke="#5fd0ff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="13" r="6" fill="#ffc21c"/><rect x="16" y="46" width="9" height="18" rx="4" fill="#1fa9f5"/><rect x="75" y="46" width="9" height="18" rx="4" fill="#1fa9f5"/></svg>',
 '<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="52" r="44" fill="#7a3403"/><circle cx="50" cy="52" r="44" fill="none" stroke="#ffb35c" stroke-width="4"/><path d="M26 38 L20 12 L44 26 Z" fill="#ff8a1f"/><path d="M74 38 L80 12 L56 26 Z" fill="#ff8a1f"/><path d="M29 34 L26 20 L39 28 Z" fill="#5b2a6e"/><path d="M71 34 L74 20 L61 28 Z" fill="#5b2a6e"/><ellipse cx="50" cy="56" rx="27" ry="25" fill="#ff9a1f"/><ellipse cx="50" cy="68" rx="16" ry="12" fill="#fff3e0"/><circle cx="40" cy="53" r="4.5" fill="#2a1245"/><circle cx="60" cy="53" r="4.5" fill="#2a1245"/><circle cx="41.5" cy="51.5" r="1.6" fill="#fff"/><circle cx="61.5" cy="51.5" r="1.6" fill="#fff"/><ellipse cx="50" cy="64" rx="5" ry="3.6" fill="#2a1245"/><path d="M44 72 Q50 77 56 72" stroke="#2a1245" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="30" r="4" fill="#37e0ff"/></svg>',
 '<svg viewBox="0 0 100 100" class="av" aria-hidden="true"><circle cx="50" cy="52" r="44" fill="#6d1160"/><circle cx="50" cy="52" r="44" fill="none" stroke="#ff9ae2" stroke-width="4"/><path d="M28 36 L24 14 L46 26 Z" fill="#c9b8ff"/><path d="M72 36 L76 14 L54 26 Z" fill="#c9b8ff"/><path d="M31 32 L29 21 L41 27 Z" fill="#ff9ae2"/><path d="M69 32 L71 21 L59 27 Z" fill="#ff9ae2"/><ellipse cx="50" cy="57" rx="27" ry="24" fill="#e6dcff"/><circle cx="40" cy="54" r="5" fill="#7b1fa2"/><circle cx="60" cy="54" r="5" fill="#7b1fa2"/><circle cx="41.6" cy="52.4" r="1.8" fill="#fff"/><circle cx="61.6" cy="52.4" r="1.8" fill="#fff"/><path d="M47 63 Q50 66 53 63" stroke="#c2187f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="33" cy="63" rx="5" ry="3.4" fill="#ffb3d9"/><ellipse cx="67" cy="63" rx="5" ry="3.4" fill="#ffb3d9"/><path d="M50 24 l2.4 4.8 5.3.8 -3.8 3.7 .9 5.3 -4.8-2.5 -4.8 2.5 .9-5.3 -3.8-3.7 5.3-.8Z" fill="#ffc21c"/></svg>'];
const av=i=>AV[i%4],NOMS_R=["Nova","Lix","Mio"];
/* Une tuile vue de face (numéro et points) ou de dos (deux yeux) */
const points=n=>`<span class="pts">${"<i></i>".repeat(TUILE[n].p)}</span>`;
const face=(n,cl)=>`<span class="tu ${COUL[TUILE[n].c].id} ${cl||""}" aria-label="${n}, ${pl(TUILE[n].p,"point")}">${n}${points(n)}</span>`;
const dos=(c,plus)=>`<span class="tu ${COUL[c].id}"><span class="yeux" style="--d:${c}"><i></i><i></i></span><span class="bou"></span>${plus||""}</span>`;
const FLE='<svg class="fle" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ag"><stop offset="0" stop-color="#ff8a00"/><stop offset=".6" stop-color="#ffc21c"/><stop offset="1" stop-color="#ffe066"/></linearGradient></defs><path d="M6 58C120 62 270 46 352 14L338 34 392 6 386 44 366 26C290 56 140 68 10 66Z" fill="url(#ag)"/></svg>';
const LOGO='<div class="logo"><svg viewBox="0 0 100 70" aria-hidden="true"><path d="M8 62L4 20 32 40 50 8 68 40 96 20 92 62Z" fill="#ffc21c" stroke="#e08a00" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="46" r="7" fill="#ff5f9e"/><circle cx="24" cy="50" r="5" fill="#1fa9f5"/><circle cx="76" cy="50" r="5" fill="#35cf3f"/></svg><h1><b>DANS MON</b><i>DOS !</i></h1></div>';

/* =================== 2. MENU ET PAGES =================== */
let S=null,V=null,page="menu";
const aujourdhui=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,1))/864e5)};
const serie=()=>{let k=aujourdhui(),n=0;if(!Q.jours[k])k--;while(Q.jours[k]&&Q.jours[k].ok){n++;k--}return n};
function ecran(cl,h){$("app").className=cl;$("app").style.removeProperty("--k");$("app").innerHTML=h}
function accueil(){
 S=null;V=null;page="menu";clearTimeout(planifier.t);$("voile").classList.remove("on");const s=lire("dmd_partie",null),ok=s&&Date.now()-s.maj<6048e5,j=Q.jours[aujourdhui()],n=serie();
 ecran("menu",`<div class="haut"><a class="rond" href="../" aria-label="Tous les jeux">${CROIX}</a><button class="rond" onclick="regles()" aria-label="Règles du jeu">?</button></div>${LOGO}
 <div class="rampe">${FLE}${[0,1,2,3,4].map(c=>dos(c)).join("")}</div>${ok?`<button class="bor" onclick="reprendre()">Reprendre la partie</button>`:""}
 <div class="cartes"><button class="mc" onclick="pageRobots()"><i>${av(1)}</i><b>Robots</b><small>1 à 3 adversaires</small></button><button class="mc r" onclick="pageAmis()"><i>👥</i><b>Amis</b><small>2 à 4, à table ou à distance</small></button>
 <button class="mc o" onclick="jour()"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff"/><path d="M3 10V8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v2z" fill="#ff5f9e"/><path d="M12 11.3l1.2 2.4 2.6.4-1.9 1.8.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.8 2.6-.4z" fill="#ffb300"/></svg></i><b>Défi du jour</b><small>${j?(j.ok?`Réussi en ${pl(j.n,"indice")}`:"Raté, à demain !"):n?`Série : ${pl(n,"jour")}`:"Le même pour tous"}</small></button><button class="mc v" onclick="pageEnigmes()"><i>🔎</i><b>Énigmes</b><small>Une seule solution, à toi de la trouver</small></button></div>
 <nav class="pied"><button onclick="scores()">Scores</button><button onclick="reglages()">Réglages</button><button onclick="demanderCode()">Rejoindre</button></nav>`);tenir();
}
/* Le menu rétrécit un peu, si besoin, pour tenir entier sur l'écran */
function tenir(){const a=$("app");let k=1;a.style.setProperty("--k",1);while(a.scrollHeight>a.clientHeight+1&&k>.7){k-=.02;a.style.setProperty("--k",k)}}
const tete=t=>`<div class="tete"><button class="rond" onclick="retourMenu()" aria-label="Retour">${RETOUR}</button><h2>${t}</h2></div>`;
function retourMenu(){bruit("clic");if(NET.actif)fermerCanal("ferme");accueil()}
const seg=(cle,l,f)=>`<div class="seg">${l.map(([v,t,p])=>`<button class="${R[cle]===v?"on":""}" onclick="R.${cle}=${typeof v==="string"?`'${v}'`:v};garderR();bruit('clic');${f}()">${t}${p?`<small>${p}</small>`:""}</button>`).join("")}</div>`;
const NIV=[["facile","Facile"],["normal","Moyen"],["expert","Rusé"]];
const blocAide=f=>`<div class="bloc"><h3>Aide sur la feuille</h3>${seg("aide",[[true,"Oui"],[false,"Non"]],f)}<p>${R.aide?"Les numéros impossibles sont barrés pour toi. Il reste à choisir les bons indices.":"Seuls les numéros visibles sont barrés. Toutes les déductions sont pour toi."}</p></div>`;
function pageRobots(){page="robots";ecran("page",tete("Contre les robots")+`<div class="corps"><div class="bloc"><h3>Adversaires</h3>${seg("robots",[[1,"1"],[2,"2"],[3,"3"]],"pageRobots")}</div><div class="bloc"><h3>Leur niveau</h3>${seg("niveau",NIV,"pageRobots")}<p>${{facile:"Ils demandent souvent au hasard et se trompent parfois.",normal:"Ils raisonnent bien, avec quelques indices mal choisis.",expert:"Ils cherchent toujours le meilleur indice possible."}[R.niveau]}</p></div>${blocAide("pageRobots")}</div><button class="bor" onclick="lancerRobots()">Commencer</button>`)}
function bornes(){R.ajout=Math.min(4-R.humains,Math.max(0,R.ajout))}
function pageAmis(){page="amis";bornes();ecran("page",tete("Entre amis")+`<div class="corps"><div class="bloc"><h3>Joueurs</h3>${seg("humains",[[2,"2"],[3,"3"],[4,"4"]],"pageAmis")}<div class="noms">${Array.from({length:R.humains},(_,i)=>`<input data-nom="${i}" maxlength="10" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}">`).join("")}</div></div>
 ${R.humains<4?`<div class="bloc"><h3>Robots en plus</h3>${seg("ajout",Array.from({length:5-R.humains},(_,i)=>[i,i?String(i):"Aucun"]),"pageAmis")}</div>`:""}<div class="bloc"><h3>Chacun son téléphone</h3><p>C’est le mieux : chacun voit les numéros des autres, jamais les siens. Sinon, vous vous passez ce téléphone.</p><button class="bs" id="btel" onclick="fenTel()"></button></div>${blocAide("pageAmis")}</div><button class="bor" onclick="lancerAmis()">Commencer</button>`);
 $("app").querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(pageAmis.t);pageAmis.t=setTimeout(diffuser,400)});majTel();diffuser()}
function pageEnigmes(){page="enigmes";const n=Q.enig[R.enig],t=Q.temps[R.enig];ecran("page",tete("Énigmes")+`<div class="corps"><div class="bloc"><p>Tous les indices sont déjà posés et il n’y a <b>qu’une seule solution</b>. Barre, croise, déduis : ici, pas d’aide automatique.</p></div><div class="bloc"><h3>Niveau</h3>${seg("enig",NIV.slice(0,2).concat([["expert","Difficile"]]),"pageEnigmes")}<p>${{facile:"Beaucoup de numéros sont déjà éliminés.",normal:"Moins d’indices, plus de croisements à faire.",expert:"Le strict minimum pour trouver."}[R.enig]}</p></div><div class="bloc"><h3>Énigme n° ${n}</h3><p>${n>1?`${pl(n-1,"énigme")} déjà résolue${n>2?"s":""} à ce niveau${t?`, record ${duree(t)}`:""}.`:"La première de ce niveau."}</p></div></div><button class="bor" onclick="enigme('${R.enig}',${n})">Résoudre l’énigme n° ${n}</button>`)}
const graine=()=>Math.floor(Math.random()*4294967295),duree=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const nomAmi=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
function lancer(s){S=s;tient=null;resterAllume();feuille=s.mode==="enigme";bruit("bon");change()}
function lancerRobots(){lancer(nouvellePartie({graine:graine(),mode:"robots",niveau:R.niveau,premier:Math.floor(Math.random()*(R.robots+1)),j:[{n:"Toi",a:0}].concat(NOMS_R.slice(0,R.robots).map((n,i)=>({n,a:i+1,ia:1})))}))}
function lancerAmis(){const h=Array.from({length:R.humains},(_,i)=>nomAmi(i));if(new Set(h.map(x=>x.toLowerCase())).size<h.length)return toast("Deux joueurs ont le même prénom");const libres=NOMS_R.filter(n=>!h.some(x=>x.toLowerCase()===n.toLowerCase())).concat("Zed","Bip","Kix");
 const j=h.map((n,a)=>({n,a}));for(let i=0;i<R.ajout;i++)j.push({n:libres[i],a:R.humains+i,ia:1});lancer(nouvellePartie({graine:graine(),mode:"amis",niveau:R.niveau,premier:Math.floor(Math.random()*j.length),j}))}
function jour(){const k=aujourdhui(),d=Q.jours[k];if(d)return fenetre(`<h2>Défi du jour</h2><p class="centre">${d.ok?`Tu l’as réussi en <b>${pl(d.n,"indice")}</b> (le robot : ${d.par}).`:"Tu t’es trompé aujourd’hui."} Le prochain arrive demain.</p>${d.ok?`<button class="bor" onclick="partagerJour()">Partager mon résultat</button>`:""}<button class="bs" onclick="fermer();jouerJour()">Rejouer pour s’entraîner</button><button class="bs" onclick="fermer()">Fermer</button>`);jouerJour()}
function jouerJour(){const s=defiDuJour(aujourdhui());s.j=[{n:"Toi",a:0}];lancer(s)}
function enigme(n,num){const s=nouvelleEnigme(num,n);s.j.forEach((x,i)=>x.a=i);s.temps=0;s.erreurs=0;s.pouces=0;R.outil="x";lancer(s)}
async function reprendre(){const s=lire("dmd_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);S=s.S;tient=null;feuille=S.mode==="enigme";resterAllume();change()}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("aide","Aide sur la feuille")}${l("son","Sons")}${l("anim","Animations")}${l("vite","Robots rapides")}<button class="bor" onclick="fermer();if(V)dessiner()">Fermer</button>`)}

/* =================== 3. QUI JOUE SUR CE TÉLÉPHONE ? ===================
   V est ce qu'on affiche. Chez un invité, ses propres numéros n'y sont pas. */
let moi=0,tient=null,feuille=false; // tient : la personne qui a le téléphone ; feuille : quelle moitié on regarde
const invite=()=>NET.actif&&!NET.hote,aTel=j=>NET.actif&&NET.hote&&presents(j).length>0;
const locaux=()=>S.j.map((_,j)=>j).filter(j=>!S.j[j].ia&&!aTel(j));
const partage=()=>!invite()&&locaux().length>1;
function choisirMoi(){if(invite()){moi=NET.eq;return}const l=locaux();moi=l.includes(S.tour)?S.tour:l.includes(tient)?tient:l.length?l[0]:0}
const nomJ=j=>V.j[j].n,estMoi=j=>j===moi&&!partage();

/* =================== 4. ACTIONS ET ROBOTS =================== */
/* Sur le téléphone principal, l'action est faite tout de suite. Un invité l'envoie. */
function agir(a){a.n=V.n;if(invite()){demander(a);attend=V.n;dessinerBoutons()}else traiter(moi,a)}
let attend=0;
function traiter(j,a){
 if(!S||S.ph==="fin")return;
 if(a.k==="dire"){if(S.out[j]||!Array.isArray(a.g)||a.g.length!==5||S.ph==="enigme")return;annoncer(S,j,a.g.map(Number));bruit(S.ph==="fin"?"bon":"faux");return change()} // possible à tout moment
 if(a.n!==S.n||S.tour!==j)return;
 if(a.k==="couleur"&&S.ph==="reveler"&&S.res[a.c]&&S.res[a.c].length)reveler(S,a.c);
 else if(a.k==="indice"&&S.ph==="indice"&&S.cen.includes(a.t)&&(a.p==null||a.p>=0&&a.p<5))indice(S,a.p==null?{k:"cl",t:a.t}:{k:"co",t:a.t,p:a.p});
 else if(a.k==="suite"&&S.ph==="reponse")suivant(S);else return;
 change();
}
function garder(){if(S)ecrire("dmd_partie",S.ph==="fin"?null:{S,maj:Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
function change(){garder();diffuser();dessiner();planifier()}
/* Un pas de robot : révéler, demander, tenter sa chance, passer la main */
function pasRobot(j,niv){
 const a=S.ph==="indice"&&S.rev?null:robotAnnonce(S,j,niv,Math.random);
 if(a){annoncer(S,j,a);return}
 if(S.ph==="reveler")reveler(S,robotCouleur(S,j,niv,Math.random));else if(S.ph==="indice")indice(S,robotIndice(S,j,niv,Math.random));else if(S.ph==="reponse")suivant(S);
}
function planifier(){
 clearTimeout(planifier.t);if(!S||invite()||S.ph==="fin"||S.ph==="enigme"||!S.j[S.tour].ia)return;
 let ms=S.ph==="reveler"?1000:S.ph==="indice"?1300:1900;if(R.vite)ms*=.45;
 planifier.t=setTimeout(()=>{if($("voile").classList.contains("on")||!S)return;const h=S.out.slice();pasRobot(S.tour,S.niveau);if(S.ph==="indice")bruit("tuile");if(S.out.some((x,i)=>x&&!h[i]))bruit("faux");change()},ms);
}
/* Je suis éliminé et il ne reste que des robots : on va directement à la fin */
function finRapide(){clearTimeout(planifier.t);for(let k=0;k<2000&&S.ph!=="fin";k++)pasRobot(S.tour,S.niveau);change()}

/* =================== 5. DESSINER LA TABLE =================== */
let sel=0,comp=null,cle="",vuRev=0,vuDer=""; // sel : tuile choisie au centre ; comp : ma tuile à comparer
function dessiner(){
 if(!invite()){if(!S)return;V=S}if(!V||!V.col)return;choisirMoi();page="partie";
 const c=[V.id,V.n,V.ph,moi].join();if(c!==cle){cle=c;attend=0;comp=null;sel=V.ph==="indice"&&V.tour===moi?(V.rev||V.cen[V.cen.length-1]):0;if(V.tour===moi&&V.ph==="reveler"&&!partage())vibrer([20,50,20])}
 if(V.ph==="fin")return ecranFin();
 if(partage()&&tient!==moi&&V.ph!=="enigme"){ecran("",`<div class="passe">${av(V.j[moi].a)}<p>Passe le téléphone à</p><h2>${esc(nomJ(moi))}</h2><p>Les autres peuvent regarder leur écran… mais pas te souffler tes numéros !</p><button class="bor" onclick="tient=moi;feuille=false;bruit('clic');dessiner()">C’est moi</button></div>`);return}
 ecran("jeu"+(feuille?" feu":""),`<section class="pan t">${barre()}${centreH()}</section><section class="pan f">${feuille?barre():""}${supportH()}${colonnesH()}${boutonsH()}</section>`);
 const L=matchMedia("(min-aspect-ratio:11/10)").matches;if(L&&$("bas"))$("app").querySelector(".pan.t").appendChild($("bas")); // écran large : le bouton principal sous la table
 vuRev=V.rev;
}
function dessinerBoutons(){const b=$("b-main");if(b){b.disabled=true;b.textContent="C’est envoyé…"}}
const monTour=()=>V.tour===moi&&!V.out[moi]&&!attend;
function barre(){
 const e=V.ph==="enigme",t=e?`Énigme n° ${V.num}`:V.mode==="jour"?"Défi du jour":`Manche ${V.manche}`,nb=V.ind[moi].length;
 const s=e?`<span id="chrono">${duree(V.temps)}</span>${V.erreurs?" · "+pl(V.erreurs,"erreur"):""}`:V.mode==="jour"?`${pl(nb,"indice")} · le robot en a pris ${V.par}`:V.out[moi]?"Tu es éliminé":V.tour===moi?(partage()?esc(nomJ(moi))+", à toi":"À toi de jouer"):"Au tour de "+esc(nomJ(V.tour));
 return `<div class="barre">${feuille&&!e?`<button class="rond" onclick="voir(false)" aria-label="Retour à la table">${RETOUR}</button>`:`<button class="rond" onclick="pause()" aria-label="Pause">${PAUSE}</button>`}<div>${t}<small>${s}</small></div>${feuille||e?`<button class="rond" onclick="effacer()" aria-label="Effacer ma feuille">${GOMME}</button>`:`<button class="rond" onclick="regles()" aria-label="Règles">?</button>`}</div>`;
}
function adversairesH(){
 const l=V.j.map((_,j)=>j).filter(j=>j!==moi);if(!l.length)return"";
 return `<div class="adv n${l.length}">${l.map(j=>`<button class="ad a${V.j[j].a} ${V.tour===j&&V.ph!=="enigme"?"joue":""} ${V.out[j]?"hors":""}" data-adv="${j}" aria-label="${esc(nomJ(j))}, voir ses indices"><span class="q">${av(V.j[j].a)}<span>${esc(nomJ(j))}</span></span><span class="ts">${V.t[j].map(n=>face(n)).join("")}</span><small>${V.ph==="enigme"?"déjà vus":V.out[j]?"éliminé":pl(V.ind[j].length,"indice")}</small></button>`).join("")}</div>`;
}
const nbRes=c=>Array.isArray(V.res[c])?V.res[c].length:V.res[c];
function centreH(){
 const m=monTour(),rv=m&&V.ph==="reveler",ch=m&&V.ph==="indice";
 return adversairesH()+(V.ph==="enigme"?"":`<div class="cen"><h3>${rv?"Révèle une tuile de la réserve":"La réserve"}</h3><div class="res">${COUL.map((c,i)=>`<button data-res="${i}" class="${rv&&nbRes(i)?"va":""}" ${rv&&nbRes(i)?"":"disabled"} aria-label="Révéler une tuile ${c.nom}, il en reste ${nbRes(i)}">${dos(i)}<b>${nbRes(i)}</b></button>`).join("")}</div>
 <h3>${ch?"Choisis une tuile pour ton indice":"Les tuiles visibles"}</h3><div class="vis">${V.cen.map(n=>`<button data-vis="${n}" class="${n===sel?"sel":""}" ${ch?"":"disabled"} aria-label="Tuile ${n}">${face(n,n===V.rev&&n!==vuRev?"neuf":"")}</button>`).join("")}</div></div>`)+(V.ph==="enigme"?`<div class="bul"><p>Tuiles visibles : ${V.cen.slice().sort((a,b)=>a-b).join(", ")}. Elles sont barrées sur ta feuille.</p></div>`:bulleH());
}
/* La bulle explique ce qui se passe */
const ou=(p,t)=>p===0?`avant ${t} 1ʳᵉ tuile`:p===5?`après ${t} 5ᵉ tuile`:`entre ${t} ${ord(p)} et ${t} ${ord(p+1)} tuile`;
function reponseT(d){const r=d.r,tu=estMoi(d.j),t=tu?"ta":"sa";return r.k==="cl"?`Le <b>${r.t}</b> se range ${ou(r.p,t)}.`:r.o?`<b>Oui !</b> ${tu?"Ta":"Sa"} ${ord(r.p+1)} tuile a ${pl(TUILE[r.t].p,"point")}, comme le <b>${r.t}</b>.`:`<b>Non.</b> ${tu?"Ta":"Sa"} ${ord(r.p+1)} tuile n’a pas ${pl(TUILE[r.t].p,"point")}, comme le <b>${r.t}</b>.`}
function bulleH(){
 const j=V.tour,m=V.tour===moi,d=V.der,n=`<b>${esc(nomJ(j))}</b>`;let h="",img=av(V.j[j].a);
 if(V.ph==="reponse")h=(estMoi(j)?"":n+" : ")+reponseT(d)+(estMoi(j)?`<small>${R.aide?"Ta feuille est à jour.":"Note-le sur ta feuille."}</small>`:"");
 else if(V.ph==="indice")h=m?(comp==null?`Où se range le <b>${sel}</b> dans ta série ?<small>Ou touche une de tes 5 tuiles pour comparer leurs points.</small>`:`Le <b>${sel}</b> et ta ${ord(comp+1)} tuile ont-ils le même nombre de points ?`):`${n} révèle le <b>${V.rev||"…"}</b> et cherche un indice…`;
 else if(V.ph==="final")h=m?"Plus aucun indice possible : il faut annoncer tes 5 numéros !":`${n} doit annoncer ses numéros…`;
 else h=m?`Choisis une couleur à révéler.<small>La tuile rejoindra les tuiles visibles.</small>`:`${n} choisit une couleur…`;
 if(d&&d.faux&&V.ph!=="reponse")h=`<b>${esc(nomJ(d.j))}</b> a annoncé ${d.faux.join(", ")} : c’est faux !<small>${m?"À toi de jouer.":"Éliminé de la partie."}</small>`;
 if(V.out[moi]&&!(d&&d.faux))h+=`<small>Tes numéros étaient ${V.t[moi]?V.t[moi].join(", "):"…"}.</small>`;
 return `<div class="bul" role="status">${img}<p>${h}</p></div>`;
}

/* =================== 6. LE SUPPORT ET LA FEUILLE =================== */
/* Les notes du joueur : x (numéros barrés) et o (ma réponse, une par tuile) */
let NOTES=lire("dmd_notes",{});
function N(){if(NOTES.id!==V.id)NOTES={id:V.id,j:{}};return NOTES.j[moi]=NOTES.j[moi]||{x:{},o:[0,0,0,0,0]}}
const garderN=()=>ecrire("dmd_notes",NOTES),aide=()=>R.aide&&V.ph!=="enigme";
const ma=()=>resoudre(V.col[moi],V.ind[moi],vues(V,moi));
function mesReponses(){const n=N(),q=aide()?ma():null;return n.o.map((x,p)=>x||(q&&q.pos[p].length===1?q.pos[p][0]:0))}
function supportH(){
 const cl=[0,1,2,3,4,5].map(p=>V.ind[moi].filter(r=>r.k==="cl"&&r.p===p).map(r=>r.t).sort((a,b)=>b-a)),haut=Math.max(1,...cl.map(l=>l.length)),rep=V.out[moi]&&V.t[moi]?V.t[moi]:mesReponses(),q=aide()?ma():null,d=V.ph==="reponse"&&V.der.j===moi?V.der.r.t:0,ch=monTour()&&V.ph==="indice";
 return `<div class="sup"><div class="enc" style="--he:calc(var(--e)*${30+Math.min(3,haut-1)*17})">${cl.map((l,p)=>`<span style="--p:${p}">${l.length?l.slice(0,4).map(n=>face(n,n===d?"neuf":"")).join(""):"<u></u>"}</span>`).join("")}</div>
 <div class="mie">${FLE}${V.col[moi].map((c,p)=>`<button data-mie="${p}" class="${comp===p?"sel":""}" aria-label="Ta ${ord(p+1)} tuile, ${COUL[c].nom}${rep[p]?", réponse "+rep[p]:""}">${rep[p]?face(rep[p]).replace(points(rep[p]),points(rep[p])+(V.out[moi]?"":"<u>?</u>")):dos(c)}</button>`).join("")}</div>
 <div class="cmp">${[0,1,2,3,4].map(p=>{const l=V.ind[moi].filter(r=>r.k==="co"&&r.p===p);return `<div>${l.length?l.slice(-3).map(r=>`<span class="tu ${COUL[TUILE[r.t].c].id} ${r.o?"":"non"} ${r.t===d?"neuf":""}" aria-label="${r.o?"même nombre":"pas le même nombre"} de points que le ${r.t}"><span class="pts" style="margin:0">${"<i></i>".repeat(TUILE[r.t].p)}</span></span>`).join(""):q&&!ch&&!V.out[moi]?`<em>${q.pos[p].length>1?q.pos[p].length+" poss.":""}</em>`:""}</div>`}).join("")}</div></div>`;
}
function colonnesH(){
 const n=N(),vu=vues(V,moi),q=aide()?ma():null;
 return `<div class="ft col5" id="col5">${V.col[moi].map((c,p)=>PAR_COUL[c].map(x=>{const v=vu.has(x),b=!v&&(n.x[x]||q&&!q.pos[p].includes(x)),o=n.o[p]===x,s=q&&q.pos[p].length===1&&q.pos[p][0]===x;return `<button class="nu ${COUL[c].id} ${v?"vu":b&&!o?"barre2":""} ${o?"oui":""} ${s?"seul":""}" data-nu="${x}" data-p="${p}" aria-label="${x}, ${pl(TUILE[x].p,"point")}${v?", déjà visible":b?", barré":""}${o?", ma réponse":""}">${x}${points(x)}</button>`}).join("")).join("")}</div>
 <div class="ft out"><button class="${R.outil==="x"?"on":""}" onclick="outil('x')">✕ Barrer</button><button class="${R.outil==="o"?"on":""}" onclick="outil('o')">◯ Répondre</button>${V.ph==="enigme"?'<button onclick="pouce()">Coup de pouce</button>':`<button class="aid ${R.aide?"on":""}" aria-pressed="${R.aide}" onclick="R.aide=!R.aide;garderR();bruit('clic');dessiner()">Aide : ${R.aide?"oui":"non"}</button>`}</div>`;
}
function boutonsH(){
 const pret=mesReponses().every(Boolean),hors=V.out[moi];
 const dire=`<button class="bor ro ${pret&&!hors?"brille":""}" ${hors?"disabled":""} onclick="tenter()">${V.ph==="enigme"?"Vérifier":"J’ai trouvé !"}</button>`;
 if(V.ph==="enigme")return `<div id="bas" class="ft" style="display:flex">${dire}</div>`;
 let l="",f="",x=false,m=monTour();
 if(hors&&!invite()&&V.j.every((y,j)=>y.ia||V.out[j])){l="Voir la fin";f="finRapide()"}
 else if(attend){l="C’est envoyé…";x=true}
 else if(!m){l=V.j[V.tour].ia?esc(nomJ(V.tour))+" joue…":"Au tour de "+esc(nomJ(V.tour));f="absent()";x=V.j[V.tour].ia||invite()}
 else if(V.ph==="reveler"){l="Choisis une couleur";x=true}
 else if(V.ph==="indice"){l=comp==null?`Classer le ${sel}`:`Comparer le ${sel}`;f="demanderIndice()"}
 else if(V.ph==="reponse"){l="Continuer";f="agir({k:'suite'})"}
 else{l="Annoncer";f="tenter()"}
 const main=`<button class="bor bl" id="b-main" ${x?"disabled":""} onclick="${f}">${l}</button>`;
 return `<div id="bas" class="${feuille?"ft":""}" style="display:grid;gap:calc(var(--e)*7)">${feuille?"":main}<div class="duo"><button class="bs dt" onclick="voir(${!feuille})">${feuille?(m?"À toi de jouer !":"Retour à la table"):"Ma feuille"}</button>${dire}</div>${feuille?`<span class="lg">${main}</span>`:""}</div>`;
}
function voir(f){feuille=f;bruit("clic");dessiner()}
function outil(o){R.outil=o;garderR();bruit("clic");dessiner()}
function toucherNu(x,p){
 const n=N(),v=vues(V,moi);if(V.out[moi])return;if(v.has(x)){bruit("faux");return toast(`Le ${x} est déjà visible ailleurs`)}
 if(R.outil==="o"){n.o[p]=n.o[p]===x?0:x;delete n.x[x];bruit("bon")}
 else{if(aide()&&!ma().pos[p].includes(x))return toast(`Le ${x} est impossible ici`);if(n.o[p]===x)n.o[p]=0;if(n.x[x])delete n.x[x];else n.x[x]=1;bruit("barre")}
 vibrer(6);garderN();dessiner();
}
function effacer(){fenetre('<h2>Effacer ta feuille ?</h2><p class="centre">Tes numéros barrés et tes réponses seront effacés. Tes indices restent.</p><button class="bor" onclick="NOTES.j[moi]={x:{},o:[0,0,0,0,0]};garderN();fermer();dessiner()">Effacer</button><button class="bs" onclick="fermer()">Annuler</button>')}
/* Énigmes : barre d'un coup tout ce qui est impossible dans une colonne */
function pouce(){
 const n=N(),v=vues(V,moi),q=ma(),L=listes(V.col[moi],V.ind[moi],v);let m=-1,k=0;
 for(let p=0;p<5;p++){const u=PAR_COUL[V.col[moi][p]].filter(x=>!v.has(x)&&!n.x[x]&&!L[p].includes(x)).length;if(u>k){k=u;m=p}}
 const src=m>=0?L:q.pos;if(m<0)for(let p=0;p<5;p++){const u=PAR_COUL[V.col[moi][p]].filter(x=>!v.has(x)&&!n.x[x]&&!q.pos[p].includes(x)).length;if(u>k){k=u;m=p}}
 if(m<0)return toast("Tout ce qui est impossible est déjà barré");
 PAR_COUL[V.col[moi][m]].forEach(x=>{if(!v.has(x)&&!src[m].includes(x)){n.x[x]=1;if(n.o[m]===x)n.o[m]=0}});S.pouces++;garderN();garder();bruit("bon");dessiner();toast(`Colonne ${m+1} : ${pl(k,"numéro")} barré${k>1?"s":""}`);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-res],[data-vis],[data-mie],[data-nu],[data-adv]");if(!b||!V||b.disabled)return;const d=b.dataset;
 if(d.res!=null){bruit("tuile");vibrer(10);return agir({k:"couleur",c:+d.res})}
 if(d.vis){sel=+d.vis;bruit("clic");return dessiner()}
 if(d.nu)return toucherNu(+d.nu,+d.p);if(d.adv)return voirAdv(+d.adv);
 if(d.mie!=null){const p=+d.mie;if(monTour()&&V.ph==="indice"){comp=comp===p?null:p;bruit("clic");return dessiner()}if(!feuille&&V.ph!=="enigme")return voir(true);
  const o=mesReponses()[p];toast(o?`Ta réponse : ${o}`:`Ta ${ord(p+1)} tuile est ${COUL[V.col[moi][p]].nom}`)}
});
function demanderIndice(){bruit("bon");agir(comp==null?{k:"indice",t:sel}:{k:"indice",t:sel,p:comp})}
/* Voir en grand un adversaire et les indices qu'il a reçus */
function voirAdv(j){const l=V.ind[j];fenetre(`<h2>${esc(nomJ(j))}</h2><div class="ts">${V.t[j].map(n=>face(n)).join("")}</div>${V.ph==="enigme"?"":`<h3>Ses indices</h3>${l.length?l.map(r=>`<p>${reponseT({j,r})}</p>`).join(""):"<p>Aucun pour l’instant.</p>"}`}<button class="bor" onclick="fermer()">Fermer</button>`)}
/* Un joueur relié ne répond plus : un robot joue ce tour à sa place */
function absent(){if(invite()||!S||S.j[S.tour].ia)return;const n=esc(nomJ(S.tour));fenetre(`<h2>${n} ne répond plus ?</h2><p class="centre">Un robot peut jouer ce tour à sa place. Il n’annoncera jamais pour ${n}.</p><button class="bor" onclick="fermer();tourPour(${S.tour})">Jouer ce tour</button><button class="bs" onclick="fermer()">Attendre ${n}</button>`)}
function tourPour(j){for(let k=0;k<4&&S.tour===j&&S.ph!=="fin";k++){if(S.ph==="reveler")reveler(S,robotCouleur(S,j,"normal",Math.random));else if(S.ph==="indice")indice(S,robotIndice(S,j,"normal",Math.random));else if(S.ph==="reponse"){suivant(S);break}else{annoncer(S,j,robotAnnonce(S,j,"normal",Math.random));break}}change()}

/* =================== 7. ANNONCER =================== */
function tenter(){
 if(V.out[moi])return;const r=mesReponses(),v=r.findIndex(x=>!x),e=V.ph==="enigme";
 if(v>=0){if(!feuille)feuille=true;R.outil="o";garderR();dessiner();bruit("faux");return toast(`Choisis d’abord ta réponse pour la ${ord(v+1)} tuile`)}
 for(let p=1;p<5;p++)if(r[p]<=r[p-1]){bruit("faux");return toast(`Ordre croissant : ${r[p-1]} ne peut pas être avant ${r[p]}`)}
 if(e)return verifierEnigme(r);
 fenetre(`<h2>Tu es sûr de toi ?</h2><div class="ts">${r.map(n=>face(n)).join("")}</div><p class="centre">${V.mode==="jour"?"Tu n’as qu’un seul essai par jour.":"Si un seul numéro est faux, tu es éliminé."}</p><button class="bor ro" onclick="fermer();agir({k:'dire',g:[${r}]})">Oui, j’ai trouvé !</button><button class="bs" onclick="fermer()">Pas encore</button>`);
}
function verifierEnigme(r){if(r.every((x,p)=>x===S.t[0][p])){finir(S,0);return change()}S.erreurs++;S.temps+=30;garder();bruit("faux");vibrer([60,40,60]);dessiner();const f=r.filter((x,p)=>x!==S.t[0][p]).length;fenetre(`<h2>Pas encore !</h2><p class="centre">${f>1?`${f} numéros ne vont pas.`:"Un numéro ne va pas."} Cette erreur ajoute 30 secondes au chrono.</p><button class="bor" onclick="fermer()">Je cherche encore</button>`)}
setInterval(()=>{if(!S||S.ph!=="enigme"||document.hidden||$("voile").classList.contains("on"))return;S.temps++;document.querySelectorAll("#chrono").forEach(c=>c.textContent=duree(S.temps));if(S.temps%5===0)garder()},1000);

/* =================== 8. FIN ET SCORES =================== */
const etoiles=n=>`<p class="et3" aria-label="${n} étoiles sur 3">${[1,2,3].map(i=>i<=n?"<b>★</b>":"★").join("")}</p>`;
const etJour=(n,par)=>n<=par?3:n<=par+2?2:1;
function ecranFin(){
 const g=V.gagnant,mien=estMoi(g)||V.mode!=="amis"&&g===0,k=V.id+"/"+V.graine,neuf=Q.vu!==k,nb=V.ind[0].length,solo=V.j.length===1||V.mode==="enigme";let plus="";
 if(neuf){Q.vu=k;
  if(V.mode==="jour"){const d=aujourdhui();if(V.jour===d&&!Q.jours[d])Q.jours[d]={ok:g===0,n:nb,par:V.par};Object.keys(Q.jours).forEach(x=>{if(x<d-60)delete Q.jours[x]})}
  else if(V.mode==="enigme"){if(V.num===Q.enig[V.niveau])Q.enig[V.niveau]++;if(!Q.temps[V.niveau]||V.temps<Q.temps[V.niveau])Q.temps[V.niveau]=V.temps}
  else{Q.parties++;if(mien&&!partage()){Q.victoires++;const m=V.ind[moi].length;if(!Q.rapide||m<Q.rapide)Q.rapide=m}}
  garderQ();const ok=mien||V.mode==="amis"&&partage()&&g>=0;bruit(ok?"gagne":"perdu");if(ok)confettis()}
 if(V.mode==="enigme"){const e=V.erreurs+V.pouces;ecran("fin",`${LOGO}${etoiles(e?e>2?1:2:3)}<h2>Énigme résolue !</h2><p>${duree(V.temps)}${V.erreurs?`, ${pl(V.erreurs,"erreur")}`:""}${V.pouces?`, ${V.pouces} coup${V.pouces>1?"s":""} de pouce`:""}${!e?", sans aucune aide":""}</p><div class="rl un" style="grid-template-columns:auto 1fr">${av(0)}<b>Tes numéros</b><span class="ts">${V.t[0].map(n=>face(n)).join("")}</span></div><button class="bor" onclick="enigme('${V.niveau}',${V.num+1})">Énigme n° ${V.num+1}</button><button class="bs" onclick="quitter()">Menu</button>`);return}
 const t=solo?(g===0?"Trouvé !":"Raté !"):g<0?"Personne n’a trouvé !":mien&&!partage()?"Tu gagnes !":esc(nomJ(g))+" gagne !";
 const s=V.mode==="jour"?(g===0?`Résolu en ${pl(nb,"indice")}. Le robot Rusé en a pris ${V.par}.`:`Tu avais annoncé ${V.dit[0].join(", ")}.`):g>=0&&V.dit[g]?"":g>=0?"Tous les autres se sont trompés.":"";
 const l=V.j.map((_,j)=>j).sort((a,b)=>(b===g)-(a===g)||V.out[a]-V.out[b]||resteP(a)-resteP(b));
 ecran("fin",`${LOGO}${V.mode==="jour"&&g===0?etoiles(etJour(nb,V.par)):""}<h2>${t}</h2>${s?`<p>${s}</p>`:""}<div class="rg">${l.map(j=>`<div class="rl ${j===g?"un":""}">${av(V.j[j].a)}<b>${esc(nomJ(j))} <small>${j===g?"":V.out[j]?"s’est trompé":resteP(j)===1?"avait la solution !":`hésitait entre ${pl(resteP(j),"solution")}`}</small></b><span class="vi">${V.mode==="jour"?"":pl(V.vic[j],"victoire")}</span><span class="ts">${V.t[j].map(n=>face(n)).join("")}</span></div>`).join("")}</div>
 ${invite()?'<p style="padding:10px">La revanche se lance sur le téléphone principal.</p>':`<div class="duo"><button class="bs" onclick="quitter()">Menu</button>${V.mode==="jour"?(g===0?'<button class="bor" onclick="partagerJour()">Partager</button>':""):'<button class="bor" onclick="revanche()">Revanche</button>'}</div>`}`);
}
const resteP=j=>savoir(V,j).total;
function revanche(){const a=S;lancer(nouvellePartie({graine:graine(),mode:a.mode,niveau:a.niveau,j:a.j,vic:a.vic,premier:(a.premier+1)%a.j.length}))}
async function partagerJour(){const k=aujourdhui(),d=Q.jours[k];if(!d)return toast("Le défi du jour est passé");const e=etJour(d.n,d.par),x=`Dans mon dos ! Défi du ${new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long"})} : trouvé en ${pl(d.n,"indice")} ${"★".repeat(e)}${"☆".repeat(3-e)}\n${location.href.split("#")[0]}`;try{if(navigator.share)return await navigator.share({text:x})}catch(e){if(e.name==="AbortError")return}try{await navigator.clipboard.writeText(x);toast("Résultat copié")}catch(e){toast("Le partage n’est pas possible ici")}}
function scores(){const j=Object.values(Q.jours);fenetre(`<h2>Tes scores</h2><div class="stats"><div><b>${Q.victoires}</b>victoire${Q.victoires>1?"s":""} sur ${pl(Q.parties,"partie")}</div><div><b>${Q.rapide||"—"}</b>indices, victoire la plus rapide</div><div><b>${j.filter(x=>x.ok).length}</b>défis du jour réussis</div><div><b>${serie()}</b>jours de suite</div></div><h3>Énigmes résolues</h3>${[["facile","Facile"],["normal","Moyen"],["expert","Difficile"]].map(([k,t])=>`<div class="regl"><span>${t}</span><b>${Q.enig[k]-1}${Q.temps[k]?" · record "+duree(Q.temps[k]):""}</b></div>`).join("")}<button class="bor" onclick="fermer()">Fermer</button>`)}
function quitter(){$("voile").classList.remove("on");if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}
function pause(){fenetre(`<h2>Pause</h2><button class="bor" onclick="fermer()">Reprendre</button>${V.mode==="amis"&&!invite()?'<button class="bs" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="bs" onclick="regles()">Règles du jeu</button><button class="bs" onclick="reglages()">Réglages</button><button class="bs" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`)}

/* =================== 9. PLUSIEURS TÉLÉPHONES =================== */
const listeNoms=()=>S?S.j.filter(x=>!x.ia).map(x=>x.n):page==="amis"?Array.from({length:R.humains},(_,i)=>nomAmi(i)):[];
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.textContent=NET.actif?`${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:"Relier les téléphones (QR code)";if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(S&&NET.hote&&S.mode==="amis"){const l=locaux().join();if(l!==majTel.l){majTel.l=l;if(!$("voile").classList.contains("on"))dessiner()}}
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;$("voile").classList.add("on");fermer.tel=true;htmlTel();majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun son téléphone</h2><p class="centre">Chaque joueur scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><p class="centre">${ids.map(k=>{const i=NET.invites[k];return `<b>${esc(i.nom)}</b> ${noms[i.eq]?"est relié ✓":"choisit sa place…"}`}).join("<br>")||"Personne pour l’instant"}</p><button class="bs" onclick="partager()">Envoyer le lien</button><button class="bor" onclick="fermer();if(S)dessiner()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;if(S){if(S.j[i]&&!S.j[i].ia&&/^Joueur \d$/.test(S.j[i].n))S.j[i].n=inv.nom}else if(i<R.humains&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();if(page==="amis"&&!fermer.tel)pageAmis()}}
/* Ce que tout le monde reçoit : jamais les numéros secrets. Chacun reçoit à part ceux des autres. */
function vuePublique(){
 if(!S||S.mode!=="amis")return{ec:"salon",noms:listeNoms()};const v={ec:"jeu",noms:listeNoms(),res:S.res.map(l=>l.length)};
 ["id","graine","mode","niveau","j","col","cen","ind","out","dit","tour","premier","ph","manche","n","rev","der","gagnant","vic"].forEach(k=>v[k]=S[k]);v.graine=0;return v}
function secretPour(id){const j=NET.invites[id].eq;return S&&S.j[j]&&!S.j[j].ia?{j,t:S.t.map((t,i)=>i!==j||S.ph==="fin"||S.out[j]?t:null)}:null}
function demandeRecue(id,a){const j=NET.invites[id].eq;if(S&&S.j[j]&&!S.j[j].ia)traiter(j,a)}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="bor">Continuer</button></form><button class="bs" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input id="c-nom" maxlength="10" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("dmd_nom",""))}"><button class="bor">Rejoindre</button></form><button class="bs" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("dmd_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 S=null;V=null;sigI="";feuille=false;NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("dmd_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){ecran("",`<div class="passe" style="background:none">${av(0)}<h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="bs" onclick="quitterInvite()">Quitter</button></div>`)}
function quitterInvite(){$("voile").classList.remove("on");fermerCanal("aurevoir");ecrire("dmd_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("dmd_invite",{});m.eq=i;ecrire("dmd_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i,neuf:true});bruit("clic");sigI="";V=null;if(i<0)rendreInvite()}
function rendreInvite(){
 const v=NET.vue,p=NET.prive;if(!v||!invite())return;const noms=v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;V=null;$("voile").classList.remove("on");
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place\u00a0?","Touche ton prénom ou une place libre.",noms.map((n,i)=>`<button class="bor bl" onclick="prendrePlace(${i})">${esc(n)}</button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La partie va commencer.",noms.length?'<button class="bs" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 if(!p||p.j!==NET.eq)return;v.t=p.t;const s=JSON.stringify(v);if(s===sigI)return;const av2=V;sigI=s;V=v;
 if(av2&&av2.id===v.id&&av2.ph!=="fin"&&(v.ph==="fin"||v.out.some((x,i)=>x&&!av2.out[i]))){bruit("faux");$("voile").classList.remove("on")}else if(av2&&av2.n!==v.n&&v.ph==="indice")bruit("tuile");
 dessiner();
}

/* =================== 10. RÈGLES ET DÉMARRAGE =================== */
function regles(){fenetre(`<h2>Les règles</h2><p>Cinq tuiles te tournent le dos : une de chaque couleur, rangées dans l’<b>ordre croissant</b>. Tu vois les numéros des autres, mais pas les tiens. Sois le premier à les trouver !</p><p>Il y a 60 tuiles, de 1 à 60. Chacune est unique et porte 1, 2 ou 3 points blancs.</p>
<h3>À ton tour</h3><p><b>1. Révèle</b> une tuile de la réserve, dans la couleur de ton choix. Ce numéro n’est donc pas le tien.</p><p><b>2. Demande un indice</b> avec une des tuiles visibles :<br>• <b>Classer</b> : on te dit où elle se range parmi tes 5 tuiles.<br>• <b>Comparer</b> : touche une de tes tuiles pour savoir si elle a le même nombre de points.</p>
<h3>Ton support</h3><p>Tes indices restent affichés. Les tuiles classées sont au-dessus, entre tes tuiles. Les comparaisons sont en dessous : <b>=</b> même nombre de points, <b>≠</b> nombre différent.</p>
<h3>Ta feuille</h3><p>Une colonne par tuile, avec les 12 numéros de sa couleur. <b>Barrer</b> élimine un numéro, <b>Répondre</b> choisit celui que tu penses être le bon.</p>
<h3>J’ai trouvé !</h3><p>Tu peux annoncer <b>à tout moment</b>, même pendant le tour d’un autre. Les 5 numéros sont justes : tu gagnes. Un seul est faux : tu es éliminé. S’il ne reste qu’un joueur, il gagne.</p>
<h3>Défi du jour et énigmes</h3><p>Le défi du jour est le même pour tout le monde : trouve en un minimum d’indices, avec un seul essai. Dans une énigme, tous les indices sont donnés et il n’y a qu’une solution.</p>
<h3>Entre amis</h3><p>Touche « Relier les téléphones » et faites scanner le QR code, sur place ou à distance. Avec un seul téléphone, vous vous le passez.</p><button class="bor" onclick="fermer()">Compris</button>`)}
let largeA=null;addEventListener("resize",()=>{const l=matchMedia("(min-aspect-ratio:11/10)").matches;if(page==="menu")tenir();if(l!==largeA){largeA=l;if(V&&V.ph!=="fin")dessiner()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(V||NET.actif)){resterAllume();if(NET.actif)battre()}});
if(document.fonts)document.fonts.ready.then(()=>{if(page==="menu")tenir()});
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("dmd_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
