"use strict";
/* =====================================================================
   AU BOUT DU FIL — l'affichage et le déroulement
   1. outils et dessins      2. menu et pages     3. qui joue sur ce téléphone ?
   4. actions et robots      5. sonnerie, voix    6. dessiner les écrans
   7. le dossier et les fins 8. téléphones reliés 9. règles, démarrage
   ===================================================================== */

/* =================== 1. OUTILS ET DESSINS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
const pl=(n,mot)=>n+" "+mot+(n>1?"s":"");
/* R : les réglages ; Q : les scores */
const R=Object.assign({n:6,humains:5,ajout:0,noms:[],photos:[0,1,2,3,4,5,6,7,8,9],rythme:0,rythmeA:40,voix:true,son:true,anim:true,jauge:true},lire("bdf_reglages",{}));
const Q=Object.assign({ami:[0,0],comp:[0,0],diva:[0,0],vu:""},lire("bdf_scores",{}));
const garderR=()=>{ecrire("bdf_reglages",R);document.body.classList.toggle("calme",!R.anim)},garderQ=()=>ecrire("bdf_scores",Q);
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
function confettis(){if(calme())return;for(let i=0;i<80;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#e01a22","#f2e9d8","#e8b64c","#8f0d14","#ff6b72","#fff"][i%6]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROIX=svg('<path d="M6 6l12 12M18 6L6 18"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14"/>'),RETOUR=svg('<path d="M15 5l-7 7 7 7"/>'),GOMME=svg('<path d="M4 15l9-9 7 7-7 7H8zM9 11l6 6M13 20h7"/>');

/* Les portraits : une planche de 6 photos. Les joueurs 7 à 10 ont une photo en miroir, teintée. */
const photo=a=>`<span class="ph"><i class="${a>5?"mi":""}" style="background-position:${a%3*50}% ${Math.floor(a%6/3)*100}%"></i></span>`;
const NOMS=["Marc","Sabine","Bruno","Nadia","Éric","Carole","Didier","Valérie","Thierry","Sylvie"]; // le prénom de chaque portrait
const CLE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8L20 3M16.5 6.5l3 3M13.8 9.2l2.4 2.4"/></svg>';
const COMBINE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';
const POUCE=b=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" ${b?'style="transform:scaleY(-1)"':""}><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.3l.95-4.6.03-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 8 7 8.5 7 9v10c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.3.2-.5.2-.7v-2z"/></svg>`;
const DOSSIER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h6l2 2h10v11H3z"/><path d="M7 12h10M7 15.5h6"/></svg>';
const LOGO='<h1 class="logo"><b>Au bout</b><i>DU FIL</i></h1>';
const horloge=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const nomL=i=>nomJ(i)==="Toi"?"toi":esc(nomJ(i)); // « toi » au milieu d’une phrase
const equipeDe=i=>nomJ(i)==="Toi"?"Ton équipe":"Équipe de "+esc(nomJ(i));
const liste=l=>l.map(nomL).join(", ").replace(/, ([^,]*)$/," et $1");
const INFO={ami:{t:"Sauve Romy",d:"Trouve les 4 clés, démasque les Complices et fais élire un Champion digne de confiance."},comp:{t:"Sabote tout",d:"Sabote des fouilles sans te faire prendre, ou fais-toi élire Champion pour voler les clés."},diva:{t:"À toi la gloire",d:"Tu gagnes seule si tu es élue Championne pendant le dernier quart d’heure. Fais traîner les fouilles sans éveiller les soupçons."}};

/* =================== 2. MENU ET PAGES =================== */
let S=null,V=null,page="menu";
function ecran(cl,h){$("app").className=cl;$("app").style.removeProperty("--k");$("app").innerHTML=h}
function accueil(){
 S=null;V=null;page="menu";clearTimeout(planifier.t);taire();$("voile").classList.remove("on");const s=lire("bdf_partie",null),ok=s&&Date.now()-s.maj<6048e5;
 ecran("menu",`<div class="haut"><a class="rond" href="../" aria-label="Tous les jeux">${CROIX}</a><button class="rond" onclick="regles()" aria-label="Règles du jeu">?</button></div>${LOGO}<div class="hero" role="img" aria-label="Un vieux téléphone noir à cadran, dans la pénombre rouge"><p>C’est <b>pour vous !</b></p></div>
 ${ok?`<button class="bor" onclick="reprendre()">${COMBINE} Reprendre la partie</button>`:""}
 <div class="cartes"><button class="mc" onclick="pageSolo()"><b>Seul</b><small>L’enquête t’appelle, contre 3 à 9 robots</small></button><button class="mc" onclick="pageAmis()"><b>Entre amis</b><small>4 à 10, à table ou à distance</small></button></div>
 <nav class="pied"><button onclick="scores()">Scores</button><button onclick="reglages()">Réglages</button><button onclick="demanderCode()">Rejoindre</button></nav>`);tenir();
}
/* Le menu rétrécit un peu, si besoin, pour tenir entier sur l'écran */
function tenir(){const a=$("app");let k=1;a.style.setProperty("--k",1);while(a.scrollHeight>a.clientHeight+1&&k>.7){k-=.02;a.style.setProperty("--k",k)}}
const tete=t=>`<div class="tete"><button class="rond" onclick="retourMenu()" aria-label="Retour">${RETOUR}</button><h2>${t}</h2></div>`;
function retourMenu(){bruit("clic");if(NET.actif)fermerCanal("ferme");accueil()}
const seg=(cle,l,f)=>`<div class="seg">${l.map(([v,t,p])=>`<button class="${R[cle]===v?"on":""}" onclick="R.${cle}=${typeof v==="string"?`'${v}'`:v};garderR();bruit('clic');${f}()">${t}${p?`<small>${p}</small>`:""}</button>`).join("")}</div>`;
const pas=(cle,min,max,f,t)=>`<div class="pas"><button ${R[cle]<=min?"disabled":""} onclick="R.${cle}--;garderR();bruit('clic');${f}()" aria-label="Moins">−</button><b>${R[cle]}<small>${t}</small></b><button ${R[cle]>=max?"disabled":""} onclick="R.${cle}++;garderR();bruit('clic');${f}()" aria-label="Plus">+</button></div>`;
const repart=n=>{const c=nbComp(n);return `${pl(n-c-1,"Ami")}, ${pl(c,"Complice")} et 1 Diva`};
const RYTHMES=[[0,"Sans chrono","seules les fouilles prennent du temps"],[40,"40 min","le temps file"],[20,"20 min","pour les nerveux"]];
/* Changer de portrait : on l'échange avec celui qui a le suivant */
function changerPhoto(i,f){const p=R.photos,k=p.indexOf((p[i]+1)%10);[p[i],p[k]]=[p[k],p[i]];garderR();bruit("clic");f()}
const visage=(i,f)=>`<button class="vis" onclick="changerPhoto(${i},${f})" aria-label="Changer de portrait">${photo(R.photos[i])}</button>`;
function pageSolo(){page="solo";R.n=Math.min(10,Math.max(4,R.n));ecran("page",tete("Enquête en solo")+`<div class="corps"><div class="bloc cote">${visage(0,"pageSolo")}<div><h3>Ton portrait</h3><p>Touche la photo pour en changer. Ton rôle secret est tiré au sort.</p></div></div><div class="bloc"><h3>Suspects, toi compris</h3>${pas("n",4,10,"pageSolo","joueurs")}<p>${repart(R.n)}</p></div><div class="bloc"><h3>Chrono</h3>${seg("rythme",RYTHMES,"pageSolo")}</div></div><button class="bor" onclick="lancerSolo()">${COMBINE} Décrocher</button>`)}
const nomAmi=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
function bornes(){R.humains=Math.min(10,Math.max(2,R.humains));R.ajout=Math.min(10-R.humains,Math.max(4-R.humains,0,R.ajout))}
function pageAmis(){page="amis";bornes();const n=R.humains+R.ajout;ecran("page",tete("Entre amis")+`<div class="corps"><div class="bloc"><h3>Joueurs</h3>${pas("humains",2,10,"pageAmis","personnes")}<div class="noms">${Array.from({length:R.humains},(_,i)=>`<label>${visage(i,"pageAmis")}<input data-nom="${i}" maxlength="10" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}"></label>`).join("")}</div></div>
 <div class="bloc"><h3>Chacun son téléphone</h3><p>C’est le mieux : chacun garde son rôle et ses codes secrets sur son écran, à table ou à distance. Sinon, vous vous passez ce téléphone.</p><button class="bs" id="btel" onclick="fenTel()"></button></div>
 ${R.humains<10?`<div class="bloc"><h3>Robots en plus</h3>${pas("ajout",Math.max(0,4-R.humains),10-R.humains,"pageAmis","robots")}<p>${n} joueurs : ${repart(n)}</p></div>`:""}<div class="bloc"><h3>Chrono</h3>${seg("rythmeA",RYTHMES,"pageAmis")}</div></div><button class="bor" onclick="lancerAmis()">${COMBINE} Décrocher</button>`);
 $("app").querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(pageAmis.t);pageAmis.t=setTimeout(diffuser,400)});majTel();diffuser()}
function lancer(s){S=s;tient=null;sel=null;choix=[];resterAllume();debloquerVoix();change()}
function lancerSolo(){lancer(nouvellePartie({mode:"solo",rythme:R.rythme,j:R.photos.slice(0,R.n).map((a,i)=>i?{n:NOMS[a],a,ia:1}:{n:"Toi",a})}))}
function lancerAmis(){const h=Array.from({length:R.humains},(_,i)=>nomAmi(i));if(new Set(h.map(x=>x.toLowerCase())).size<h.length)return toast("Deux joueurs ont le même prénom");
 const j=h.map((n,i)=>({n,a:R.photos[i]}));for(let i=0;i<R.ajout;i++){const a=R.photos[R.humains+i];let n=NOMS[a];if(j.some(x=>x.n.toLowerCase()===n.toLowerCase()))n+=" B.";j.push({n,a,ia:1})}lancer(nouvellePartie({mode:"amis",rythme:R.rythmeA,j}))}
async function reprendre(){const s=lire("bdf_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);S=s.S;tient=null;sel=null;choix=[];resterAllume();debloquerVoix();change()}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();if(!R.voix)taire();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("voix","Voix du téléphone")}${l("son","Sons")}${l("jauge","Jauges de soupçon")}${l("anim","Animations")}<p>Les jauges ne se servent que de ce que tout le monde a vu. Elles ne trahissent aucun rôle.</p><button class="bor" onclick="fermer();if(V)dessiner()">Fermer</button>`)}

/* =================== 3. QUI JOUE SUR CE TÉLÉPHONE ? ===================
   V est ce qu'on affiche. Chez un invité, les secrets des autres n'y sont pas du tout. */
let moi=0,tient=null; // tient : la personne qui a le téléphone en main
const invite=()=>NET.actif&&!NET.hote,aTel=j=>NET.actif&&NET.hote&&presents(j).length>0;
const locaux=()=>S.j.map((_,j)=>j).filter(j=>!S.j[j].ia&&!aTel(j));
const partage=()=>!invite()&&locaux().length>1;
const nomJ=j=>V.j[j].n,estMoi=j=>j===moi&&!partage();
/* Mes secrets : mon rôle, le Complice que je connais, les noms chuchotés */
const secret=()=>invite()?V.moi:{role:S.roles[moi],connu:S.connu[moi],su:S.secrets.filter(x=>x.j===moi).map(x=>x.c)};
/* Qui doit encore agir dans cette étape ? */
function attendus(v){const viv=v.j.map((_,i)=>i).filter(i=>!v.out[i]),pas=l=>l.filter(i=>!fait(v,i));return v.ph==="roles"?v.j.map((_,i)=>i).filter(i=>!v.vus[i]):v.ph==="equipe"?[v.chef]:v.ph==="vote"||v.ph==="elim"||v.ph==="champion"?pas(viv):v.ph==="fouille"?pas(v.eq.t):v.ph==="prive"?[v.prive.j]:[]}
const fait=(v,i)=>v.faits?v.faits.includes(i):v.ph==="fouille"?!!v.codes[i]:v.votes[i]!=null;
const SECRETES=["roles","fouille","prive","elim","champion"]; // les étapes où l'écran ne regarde qu'une personne

/* =================== 4. ACTIONS ET ROBOTS =================== */
let attend="",sel=null,choix=[],tal={}; // sel : pièce ou suspect choisi ; choix : l'équipe en cours ; tal : les pouces d'un vote à table
const etape=()=>[V.id,V.ph,V.hist.length,V.egalite].join();
/* Sur le téléphone principal, l'action est faite tout de suite. Un invité l'envoie. */
function agir(a,j){a.h=V.hist.length;if(invite()){demander(a);if(a.k!=="accuse")attend=etape();dessiner()}else{const p=partage();if(p&&SECRETES.includes(S.ph)){tient=null;sel=null}traiter(j==null?moi:j,a)}}
function traiter(j,a){if(S&&a.h===S.hist.length&&action(S,j,a,Math.random))change();else if(S&&!invite())dessiner()}
function garder(){if(S)ecrire("bdf_partie",S.ph==="fin"?null:{S,maj:Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
function change(){garder();diffuser();dessiner();planifier()}
/* Le bouton « Continuer » du téléphone principal */
function suite(){
 if(invite()||!S)return;bruit("clic");taire();if(S.ph==="appel")raccrocher(S,Math.random);else if(S.ph==="votes")apresVote(S,Math.random);else if(S.ph==="resultat"){while(robotsAccusent(true));apresFouille(S,Math.random)}else return;change();
}
function robotsAccusent(vite){const j=vivants(S).find(i=>S.j[i].ia&&!(S.dits||[]).includes(i));if(j==null)return false;S.dits=(S.dits||[]).concat(j);const c=robotAccuse(S,j,Math.random);if(c>=0)accuser(S,j,c);return true}
function planifier(){
 clearTimeout(planifier.t);if(!S||invite())return;const p=S.ph,h=Math.random;if(p!=="resultat")S.dits=[];
 const l=attendus(S).filter(i=>S.j[i].ia);
 if(p==="resultat"){if(vivants(S).some(i=>S.j[i].ia&&!S.dits.includes(i)))planifier.t=setTimeout(()=>{if($("voile").classList.contains("on"))return planifier();const n=S.accus.length;robotsAccusent();if(S.accus.length!==n){bruit("tuile");change()}else planifier()},S.dits.length?1100:2200);return}
 if(!l.length||p==="roles")return;
 planifier.t=setTimeout(()=>{
  if(!S||S.ph!==p)return;const e=S.hist.length;
  for(const j of l){if(S.ph!==p||S.hist.length!==e)break;action(S,j,p==="equipe"?robotEquipe(S,j,h):p==="vote"?{k:"vote",v:robotVote(S,j,h)}:p==="fouille"?{k:"code",c:robotCode(S,j,h)}:p==="prive"?{k:"secret"}:{k:"choix",c:robotChoix(S,j,h)},h)}
  change();
 },p==="equipe"?2400:p==="prive"?2600:p==="fouille"&&l.length===S.eq.t.length?2600:700);
}
/* Le chrono réel : il tourne pendant les choix et les discussions, jamais pendant un appel ni un écran secret */
const court=()=>V&&V.rythme&&["equipe","vote","votes","resultat"].includes(V.ph);
setInterval(()=>{
 if(!court()||document.hidden||!invite()&&$("voile").classList.contains("on"))return;V.temps=Math.max(0,V.temps-60/V.rythme);majTemps();
 if(!invite()){if(V.temps<=0){finTemps(S);change()}else if(Math.floor(V.temps)%20<2)garder()}
},1000);
function majTemps(){const t=$("tps");if(!t)return;t.textContent=horloge(V.temps);const b=t.parentNode,f=finale(V);if(b.classList.contains("fi")!==f){b.classList.toggle("fi",f);b.firstChild.textContent=f?"HEURE DE LA DIVA":"TEMPS"}}

/* =================== 5. LA SONNERIE ET LA VOIX =================== */
function sonner(){if(!R.son)return;for(let b=0;b<2;b++)for(let i=0;i<14;i++)note(i%2?1568:2093,b*1.1+i*.055,.05,"sine",.1)}
function taire(){clearTimeout(parler.t);if("speechSynthesis"in window)speechSynthesis.cancel()}
/* L'iPhone n'accepte la voix qu'après un appui : on la réveille au lancement */
function debloquerVoix(){if(!R.voix||!("speechSynthesis"in window))return;try{const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}catch(e){}}
function parler(t,ms){
 taire();if(!("speechSynthesis"in window))return;parler.t=setTimeout(()=>{try{const u=new SpeechSynthesisUtterance(t.replace(/…/g,", ").replace(/’/g,"'"));u.lang="fr-FR";u.rate=.92;u.pitch=.5;const v=speechSynthesis.getVoices().filter(x=>/^fr/i.test(x.lang));const h=v.find(x=>/thomas|henri|paul|nicolas/i.test(x.name))||v[0];if(h)u.voice=h;speechSynthesis.speak(u)}catch(e){}},ms||0);
}

/* =================== 6. LES ÉCRANS =================== */
let cle="",vuAppel="",vuRes="";
function dessiner(){
 if(!invite()){if(!S)return;V=S}if(!V||!V.j)return;page="partie";
 const l=attendus(V);let part=false;
 if(invite())moi=NET.eq;else{part=partage();const loc=locaux(),x=loc.filter(i=>l.includes(i));moi=x.length?x[0]:part?-1:loc.length?loc[0]:0}
 const c=etape();if(c!==cle){cle=c;attend="";sel=null;choix=[];tal={};if(!part&&l.includes(moi)&&V.ph!=="roles")vibrer([20,50,20])}
 const agit=l.includes(moi)&&attend!==c;
 if(V.ph==="appel")return ecranAppel();
 if(V.ph==="fin")return ecranFin();
 // un écran secret, et plusieurs joueurs sur ce téléphone : on demande d'abord de le passer
 if(part&&agit&&SECRETES.includes(V.ph)&&tient!==moi){ecran("",`<div class="passe"><span class="gros">${photo(V.j[moi].a)}</span><p>Passe le téléphone à</p><h2>${esc(nomJ(moi))}</h2><p>${{roles:"Ton rôle secret t’attend.",fouille:V.eq?`Tu fouilles ${piece(V.eq.r).la}. Tape ton code en privé.`:"",prive:"Le téléphone a un secret, rien que pour toi.",elim:"Vote d’élimination secret.",champion:"Vote secret pour le Champion."}[V.ph]}</p><button class="bor" onclick="tient=moi;bruit('clic');dessiner()">C’est moi, je suis seul</button></div>`);return}
 if(V.ph==="roles")return agit?ecranRole():ecranAttente("Les rôles secrets","Chacun découvre son rôle.",l);
 if(V.ph==="equipe")return agit?ecranEquipe():ecranPlan(`${esc(nomJ(V.chef))} prépare son équipe`,"Le chef choisit une pièce, puis les personnes qui l’accompagnent.",null);
 if(V.ph==="vote"||V.ph==="votes")return ecranVote(agit,part,l);
 if(V.ph==="fouille")return agit?ecranCode():ecranPlan(`Fouille de ${piece(V.eq.r).la}`,`${liste(V.eq.t)} ${V.eq.t.length>1?"sont":"est"} derrière la porte. Chacun tape un code secret.`,V.eq.r,l);
 if(V.ph==="resultat")return ecranResultat(part);
 if(V.ph==="prive")return agit?ecranSecret():ecranAttente("Appel privé",`${esc(nomJ(V.prive.j))} écoute un secret. À voir s’il vous le répète…`,l);
 return agit?ecranChoix():ecranAttente(V.ph==="elim"?"Vote d’élimination":"Vote du Champion","Chacun vote en secret.",l);
}
const hd=()=>`<div class="hd"><button class="rond" onclick="pause()" aria-label="Pause">${PAUSE}</button><div class="bx"><small>CLÉS</small><b class="cles" aria-label="${V.cles} sur 4">${[0,1,2,3].map(i=>`<i class="${i<V.cles?"on":""}">${CLE}</i>`).join("")}</b></div><div class="bx tp ${finale(V)?"fi":""}"><small>${finale(V)?"HEURE DE LA DIVA":"TEMPS"}</small><b id="tps">${horloge(V.temps)}</b></div><button class="rond" onclick="dossier()" aria-label="Le dossier de l’enquête">${DOSSIER}</button></div>`;
const cont=(t,plus)=>invite()?`<p class="att">Le téléphone principal continue.</p>`:`<button class="bor" onclick="suite()">${t||"Continuer"}</button>`;
/* Les suspects, en photos. o : sel (choisis), tap (action), badge, barre (jauge), actifs */
function grille(o){
 o=o||{};const n=V.j.length,k=o.barre&&R.jauge&&V.hist.some(x=>x.k==="fouille")?croire(V,-1).comp:null;
 return `<div class="gr c${n<=6?3:n<=8?4:5}">${V.j.map((x,i)=>{const on=(o.sel||[]).includes(i),ok=o.tap&&!V.out[i]&&(!o.actifs||o.actifs.includes(i)),b=o.badge?o.badge(i):"";return `<button class="pol ${on?"on":""} ${V.out[i]?"out":""} ${o.actifs&&!ok&&!on?"pale":""}" ${ok?`onclick="${o.tap}(${i})"`:"disabled"} aria-pressed="${on}">${b?`<em>${b}</em>`:""}${photo(x.a)}<span class="nm">${esc(x.n)}</span>${k?`<span class="ja" aria-label="Soupçon ${Math.round(k[i]*100)} %"><i style="width:${Math.round(k[i]*100)}%"></i></span>`:""}${V.out[i]?"<u>ÉLIMINÉ</u>":""}</button>`}).join("")}</div>`;
}
/* Le plan : les pièces sont exactement sur le dessin */
const ZONES={chambre:[4.3,5.2,39.8,39],bain:[45.4,5.2,18.5,28.9],bureau:[65.1,5.2,30.8,39],sejour:[4.3,46,36.4,49.1],cuisine:[41.8,57.3,23.1,37.8],manger:[65.6,46,30.3,49.1]};
function planH(on,tap){return `<div class="pl"><div class="plan">${PIECES.map(p=>{const z=ZONES[p.id],f=V.fouil[p.id];return `<button class="pi ${on===p.id?"on":""} ${f?"f "+f:""}" style="left:${z[0]}%;top:${z[1]}%;width:${z[2]}%;height:${z[3]}%" ${tap&&!f?`onclick="${tap}('${p.id}')"`:"disabled"}><span><b>${p.n}</b>${f?(f==="ok"?`<i class="k">${CLE}</i>`:"<small>sabotée</small>"):`<small>${p.duree} min · ${taille(V,p)} pers.</small>`}</span></button>`}).join("")}</div></div>`}
const titre=(t,s)=>`<div class="ti"><h2>${t}</h2>${s?`<p>${s}</p>`:""}</div>`;
const reste=l=>l.length?`<p class="att">On attend ${liste(l)}…</p>`:"";
function ecranAttente(t,s,l){ecran("etape",`${hd()}${titre(t,s)}${grille({badge:i=>V.out[i]?"":l.includes(i)?"…":"✓"})}${reste(l)}`)}
function ecranPlan(t,s,on,l){ecran("etape",`${hd()}${titre(t,s)}${planH(on)}${l?reste(l):`<p class="att">On attend ${esc(nomJ(V.chef))}…</p>`}`)}

function ecranAppel(){
 const m=V.msg,k=V.id+"/"+V.n;ecran("appel",`<div class="ch"><span class="pt"></span>Appel en cours · numéro masqué</div><div class="cl"><div class="ci"></div><div><h2>LE TÉLÉPHONE</h2><p>1986 · 21 h 47</p><div class="onde">${"<i></i>".repeat(22)}</div></div></div>
 <div class="papier"><span>${esc(m.tag)}</span><p>« ${esc(m.txt)} »</p><i>— La voix au bout du fil</i></div><div class="cpt ${finale(V)?"fi":""}"><small>Temps restant pour l’enquête</small><b>${horloge(V.temps)}</b><span><i style="width:${V.temps/36}%"></i></span></div>
 <div class="duo"><button class="bs" onclick="parler(V.msg.txt)">Écouter</button>${invite()?'<p class="att">Le téléphone principal raccroche.</p>':`<button class="bor" onclick="suite()">Raccrocher</button>`}</div>`);
 if(vuAppel!==k){vuAppel=k;sonner();vibrer([200,80,200]);if(R.voix&&!invite())parler(m.txt,1500)}
}
function roleH(){const s=secret(),r=s.role;return `<small>Tu es</small><h3>${ROLES[r]}</h3><p>${INFO[r].d}</p>${r==="comp"?`<p>${s.connu!=null?`Ton complice : <b>${esc(nomJ(s.connu))}</b>.${nbComp(V.j.length)>2?" Il y en a un troisième, que tu ne connais pas.":""}`:"Tu es le seul Complice."}</p>`:r==="ami"?`<p>Il y a ${pl(nbComp(V.j.length),"Complice")} parmi vous.</p>`:""}<em>${INFO[r].t}</em>`}
function ecranRole(){ecran("role",`<p class="kick">Ton rôle secret</p><h2>${esc(estMoi(moi)&&V.mode==="solo"?"C’est pour toi":nomJ(moi))}</h2><div class="rc" id="rc"><div><div class="dos"><b>?</b><span>RÔLE SECRET</span></div><div class="face">${roleH()}</div></div></div><p>Personne d’autre ne doit voir cet écran.</p><button class="bor" id="b-role" onclick="voirRole()">Révéler mon rôle</button>`)}
function voirRole(){const c=$("rc");if(!c.classList.contains("on")){c.classList.add("on");bruit("tuile");$("b-role").textContent="J’ai compris, cacher"}else agir({k:"vu"})}

function ecranEquipe(){
 const x=exclu(V),p=sel&&piece(sel),n=p?taille(V,p):0,ex=x>=0?`${esc(nomJ(x))}, chef juste avant, ne peut pas venir.`:"";
 if(!p)return ecran("etape",`${hd()}${titre(estMoi(moi)?"Tu es chef de fouille":`${esc(nomJ(moi))}, tu es chef`,`Touche la pièce à fouiller. ${ex}`)}${planH(null,"prendrePiece")}<p class="att">Une pièce ne se fouille qu’une fois.</p>`);
 ecran("etape",`${hd()}${titre(p.n,`${p.duree} minutes. Choisis ton équipe : ${choix.length} sur ${n}. ${ex}`)}${grille({sel:choix,tap:"membre",barre:true,actifs:vivants(V).filter(i=>i!==x&&i!==moi),badge:i=>i===V.chef?"CHEF":""})}<div class="duo"><button class="bs" onclick="sel=null;choix=[];bruit('clic');dessiner()">Autre pièce</button><button class="bor" ${choix.length===n?"":"disabled"} onclick="agir({k:'equipe',r:sel,t:choix.slice()})">Proposer</button></div>`);
}
function prendrePiece(r){sel=r;choix=[moi];bruit("clic");dessiner()}
function membre(i){const n=taille(V,piece(sel));if(choix.includes(i))choix=choix.filter(x=>x!==i);else if(choix.length<n)choix.push(i);else return toast(`L’équipe est complète : ${n} personnes`);bruit("clic");dessiner()}

const PHRASES={ami:["J’ai choisi ceux en qui j’ai le plus confiance.","Pas de temps à perdre, Romy nous attend.","Cette équipe me paraît sûre."],accuse:["Regardez {c}. Je ne le sens pas.","{c}, tu as quelque chose à nous dire ?","Pour moi, c’est {c}.","Je ne fouillerai plus avec {c}."]};
const phraseDe=(l,i)=>l[(V.hist.length*7+i*3)%l.length];
const bulle=(i,t)=>`<div class="bul">${photo(V.j[i].a)}<p><b>${esc(nomJ(i))}</b> ${t}</p></div>`;
function ecranVote(agit,part,l){
 const e=V.eq,p=piece(e.r),fini=V.ph==="votes",x=fini?V.hist[V.hist.length-1]:null,mes=part?l.filter(i=>!V.j[i].ia&&!aTel(i)):[];
 const t=fini?titre(x.ok?"Équipe approuvée":"Équipe refusée",`${x.pour.length} pour, ${x.contre.length} contre. ${x.ok?"En route.":"5 minutes perdues, et un nouveau chef."}`):titre(`Fouiller ${p.la} ?`,`${p.duree} minutes. ${equipeDe(V.chef)} : ${liste(e.t)}.`);
 const bad=i=>fini?(x.pour.includes(i)?`<span class="po">${POUCE()}</span>`:x.contre.includes(i)?`<span class="po non">${POUCE(1)}</span>`:""):mes.includes(i)?`<span class="po ${tal[i]===0?"non":""}">${POUCE(tal[i]===0)}</span>`:i===V.chef?"CHEF":"";
 let b;if(fini)b=cont(x.ok?"Commencer la fouille":"Le téléphone rappelle…");
 else if(mes.length)b=`<p class="att">Touchez les photos de ceux qui sont contre.</p><button class="bor" onclick="validerPouces([${mes}])">Valider le vote</button>`;
 else if(agit)b=`<div class="duo po2"><button class="bor ve" onclick="bruit('bon');agir({k:'vote',v:1})">${POUCE()} Pour</button><button class="bor" onclick="bruit('clic');agir({k:'vote',v:0})">${POUCE(1)} Contre</button></div>`;
 else b=reste(l)||'<p class="att">C’est envoyé…</p>';
 ecran("etape",`${hd()}${t}${grille({sel:e.t,barre:!mes.length,badge:bad,tap:mes.length?"basculer":null,actifs:mes.length?mes:null})}${!fini&&V.j[V.chef].ia?bulle(V.chef,`« ${phraseDe(PHRASES.ami,V.chef)} »`):""}${b}`);
}
function basculer(i){tal[i]=tal[i]===0?1:0;bruit("clic");dessiner()}
function validerPouces(l){const h=V.hist.length,t=Object.assign({},tal);bruit("bon");l.forEach(j=>{action(S,j,{k:"vote",v:t[j]===0?0:1,h},Math.random)});change()}

/* Le code secret. Les trois boutons sont toujours là, pour que rien ne se devine de loin. */
function ecranCode(){
 const r=secret().role,p=piece(V.eq.r),b=(c,cl,t,s)=>`<button class="code ${cl}" onclick="taper('${c}')"><b>${t}</b><small>${s}</small></button>`;
 ecran("codes",`<p class="kick">Fouille de ${p.la}</p><h2>Ton code secret</h2><p>Équipe : ${liste(V.eq.t)}.</p>${b("ok","ve","Succès","Tu fouilles honnêtement.")}${b("tard","or","Retard","La clé est trouvée, mais 5 minutes de plus s’écoulent.")}${b("non","rg","Échec","Sabotage : aucune clé dans cette pièce.")}<p>Tu es <b>${ROLES[r]}</b>. ${r==="ami"?"Un Ami ne peut taper que Succès.":r==="diva"?"La Diva peut taper Succès ou Retard.":"Un Complice a le choix entre les trois."}</p>`);
}
function taper(c){const r=secret().role;if(c!=="ok"&&r==="ami"||c==="non"&&r!=="comp"){vibrer(60);return toast(r==="ami"?"Tu es un Ami : tape Succès":"La Diva ne peut pas saboter")}bruit("tuile");agir({k:"code",c})}

function ecranResultat(part){
 const x=V.res,p=piece(x.r),v=vivants(V),peut=!part&&v.includes(moi),d=V.accus[V.accus.length-1],mien=V.accus.find(a=>a.j===moi),nb=i=>V.accus.filter(a=>a.c===i).length;
 const k=V.id+"/"+V.hist.length;if(vuRes!==k){vuRes=k;bruit(x.non?"faux":"gagne");vibrer(x.non?[120,60,120]:40)}
 ecran("etape",`${hd()}<div class="rs ${x.non?"non":""}">${x.non?"<h2>Sabotage !</h2>":`<i>${CLE}</i><h2>Clé trouvée</h2>`}<p>${p.n}, ${x.min} minutes. ${x.non?`${x.non>1?`${x.non} sabotages`:"Un sabotage"} dans l’équipe : ${liste(x.t)}.`:x.tard?`${pl(x.tard,"retard")} dans l’équipe : ${liste(x.t)}.`:`Rien à signaler pour ${liste(x.t)}.`}</p></div>
 ${grille({sel:mien?[mien.c]:[],barre:true,badge:i=>nb(i)?`ACCUSÉ${nb(i)>1?" × "+nb(i):""}`:x.t.includes(i)?"FOUILLE":"",tap:peut?"montrer":null,actifs:peut?v.filter(i=>i!==moi):null})}
 ${d?bulle(d.j,estMoi(d.j)?`accuses <b>${esc(nomJ(d.c))}</b>.`.replace("accuses","tu accuses"):`« ${phraseDe(PHRASES.accuse,d.j).replace("{c}",`<b>${estMoi(d.c)?"toi":esc(nomJ(d.c))}</b>`).replace("<b>toi</b>, tu","<b>Toi</b>, tu").replace(/^<b>toi/,"<b>Toi")} »`):`<p class="att">${part?"Discutez : qui a menti ?":peut?"Discutez, et touche la photo de ton suspect.":"Tu es éliminé : tu regardes la suite."}</p>`}${cont()}`);
}
function montrer(i){const a=V.accus.find(x=>x.j===moi);bruit("clic");agir({k:"accuse",c:a&&a.c===i?-1:i})}
function ecranSecret(){const c=invite()?V.moi.su[V.moi.su.length-1]:V.prive.c;ecran("codes",`<p class="kick">Appel privé, pour toi seul</p><h2>Chut…</h2><span class="gros">${photo(V.j[c].a)}</span><div class="papier"><span>Chuchoté au téléphone</span><p>« ${esc(nomJ(c))} est Complice. Je te le jure sur la tête de Romy. »</p><i>— La voix au bout du fil</i></div><p>À toi de choisir : le dire aux autres, ou garder ce secret. Il reste noté dans ton dossier.</p><button class="bor" onclick="bruit('clic');agir({k:'secret'})">Raccrocher</button>`)}
function ecranChoix(){
 const el=V.ph==="elim",a=V.cand.filter(i=>!el||i!==moi);
 ecran("etape",`${hd()}${titre(el?"Qui doit sortir ?":"Qui portera les clés ?",el?"Vote secret. La personne la plus visée quitte l’enquête.":`Le Champion ouvre la porte de Romy. ${finale(V)?"Attention, c’est l’heure de la Diva !":"Pas de Complice, surtout."}${V.egalite?" Revote après égalité.":""}`)}${grille({sel:sel==null?[]:[sel],tap:"viser",barre:true,actifs:a})}<button class="bor" ${sel==null?"disabled":""} onclick="bruit('tuile');agir({k:'choix',c:sel})">${sel==null?"Touche une photo":el?`Éliminer ${esc(nomJ(sel))}`:`Élire ${esc(nomJ(sel))}`}</button>`);
}
function viser(i){sel=i;bruit("clic");dessiner()}

/* =================== 7. LE DOSSIER ET LES FINS =================== */
const NOMC={ok:"succès",tard:"retard",non:"sabotage"};
function histH(tout){
 const o={};V.hist.forEach(x=>{(o[x.m]=o[x.m]||[]).push(x)});let h="";
 V.hist.forEach(x=>{
  if(x.k==="vote"&&!x.ok)h+=`<li><b>${piece(x.r).n}</b> : ${equipeDe(x.chef).toLowerCase().replace(esc(nomJ(x.chef)).toLowerCase(),esc(nomJ(x.chef)))} refusée (${liste(x.t)}).<small>Pour : ${x.pour.length?liste(x.pour):"personne"}.</small></li>`;
  if(x.k==="vote"&&x.ok)h+=`<li><b>${piece(x.r).n}</b> : ${equipeDe(x.chef).toLowerCase().replace(esc(nomJ(x.chef)).toLowerCase(),esc(nomJ(x.chef)))} approuvée.<small>Contre : ${x.contre.length?liste(x.contre):"personne"}.</small></li>`;
  if(x.k==="fouille")h+=`<li class="${x.non?"non":"ok"}">${x.non?`Sabotage${x.non>1?" × "+x.non:""}`:"Clé trouvée"}${x.tard?`, ${pl(x.tard,"retard")}`:""} : ${tout&&x.codes?x.t.map((i,q)=>`${esc(nomJ(i))} (${NOMC[x.codes[q]]})`).join(", "):liste(x.t)}.</li>`;
  if(x.k==="accus"&&x.l.length)h+=`<li class="ac">${x.l.map(a=>`${nomJ(a.j)==="Toi"?"Tu accuses":esc(nomJ(a.j))+" accuse"} ${nomL(a.c)}`).join(" · ")}</li>`;
  if(x.k==="elim")h+=`<li class="non">${x.c<0?"Vote d’élimination : égalité.":nomJ(x.c)==="Toi"?"Tu es éliminé.":`${esc(nomJ(x.c))} est éliminé.`}</li>`;
 });return h?`<ol class="ho">${h}</ol>`:'<p class="centre">Rien pour l’instant. Chaque vote et chaque fouille seront notés ici.</p>';
}
function dossier(){
 const fin=V.ph==="fin",s=!fin&&!partage()&&moi>=0?secret():null;
 fenetre(`<h2>Le dossier</h2>${s?`<button class="bs" onclick="this.nextElementSibling.hidden=!this.nextElementSibling.hidden">Mon rôle secret</button><div class="mr" hidden>${roleH()}${s.su.length?`<p>Le téléphone t’a juré que <b>${liste(s.su)}</b> est Complice.</p>`:""}</div>`:""}${histH(fin)}<button class="bor" onclick="fermer()">Fermer</button>`);
}
function ecranFin(){
 const g=V.gagnant,k=V.id+"/fin",r=!partage()&&moi>=0?V.roles[moi]:null,neuf=Q.vu!==k,bien=r===g;
 if(neuf){Q.vu=k;if(r){Q[r][1]++;if(bien)Q[r][0]++}garderQ();bruit(r?(bien?"gagne":"perdu"):"gagne");if(bien)confettis();if(R.voix&&!invite())parler({ami:"Romy est libre. Vous m'avez bien eu, cette fois.",comp:"Merci, mes Complices. Romy et moi, nous allons bien nous amuser.",diva:"Et voilà. Toute la lumière est pour elle."}[g],700)}
 ecran("fin",`<h2 class="gg ${g}">${{ami:"Les Amis gagnent",comp:"Les Complices gagnent",diva:"La Diva gagne"}[g]}</h2><p>${esc(V.fin)}</p>${r&&V.mode==="solo"||r&&invite()?`<p class="toi">${bien?"Tu as gagné !":"Tu as perdu."} Tu étais ${ROLES[r]}.</p>`:""}
 <div class="gr c${V.j.length<=6?3:V.j.length<=8?4:5}">${V.j.map((x,i)=>`<div class="pol ${i===V.champ?"on":""} ${V.out[i]?"out2":""}">${i===V.champ?"<em>CHAMPION</em>":V.out[i]?"<em>ÉLIMINÉ</em>":""}${photo(x.a)}<span class="nm">${esc(x.n)}</span><span class="ro ${V.roles[i]}">${ROLES[V.roles[i]]}</span></div>`).join("")}</div>
 <button class="bs" onclick="dossier()">Tout le dossier : qui a saboté quoi ?</button>${invite()?'<p class="att">La revanche se lance sur le téléphone principal.</p>':`<div class="duo"><button class="bs" onclick="quitter()">Menu</button><button class="bor" onclick="revanche()">Revanche</button></div>`}`);
}
function revanche(){const a=S;lancer(nouvellePartie({mode:a.mode,rythme:a.rythme,j:a.j,vic:a.vic}))}
function scores(){const t=["ami","comp","diva"].reduce((a,r)=>[a[0]+Q[r][0],a[1]+Q[r][1]],[0,0]);fenetre(`<h2>Tes scores</h2><div class="stats"><div><b>${t[0]}</b>victoire${t[0]>1?"s":""}</div><div><b>${t[1]}</b>partie${t[1]>1?"s":""}</div></div>${Object.keys(ROLES).map(r=>`<div class="regl"><span>${ROLES[r]}</span><b>${Q[r][0]} sur ${Q[r][1]}</b></div>`).join("")}<button class="bor" onclick="fermer()">Fermer</button>`)}
function quitter(){$("voile").classList.remove("on");taire();if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}
function pause(){fenetre(`<h2>Pause</h2><button class="bor" onclick="fermer()">Reprendre</button><button class="bs" onclick="dossier()">Le dossier</button>${V.mode==="amis"&&!invite()?'<button class="bs" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="bs" onclick="regles()">Règles du jeu</button><button class="bs" onclick="reglages()">Réglages</button><button class="bs" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`)}

/* =================== 8. PLUSIEURS TÉLÉPHONES =================== */
const listeNoms=()=>S?S.j.filter(x=>!x.ia).map(x=>x.n):page==="amis"?Array.from({length:R.humains},(_,i)=>nomAmi(i)):[];
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.textContent=NET.actif?`${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:"Relier les téléphones (QR code)";if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(S&&NET.hote&&S.mode==="amis"){const l=locaux().join();if(l!==majTel.l){majTel.l=l;if(!$("voile").classList.contains("on"))dessiner()}}
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;$("voile").classList.add("on");fermer.tel=true;htmlTel();majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun son téléphone</h2><p class="centre">Chaque joueur scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><p class="centre">${ids.map(k=>{const i=NET.invites[k];return `<b>${esc(i.nom)}</b> ${noms[i.eq]?"est relié ✓":"choisit sa place…"}`}).join("<br>")||"Personne pour l’instant"}</p><button class="bs" onclick="partager()">Envoyer le lien</button><button class="bor" onclick="fermer();if(S)dessiner()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;if(S){if(S.j[i]&&!S.j[i].ia&&/^Joueur \d$/.test(S.j[i].n))S.j[i].n=inv.nom}else if(i<R.humains&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();if(page==="amis"&&!fermer.tel)pageAmis()}}
/* Ce que tout le monde reçoit : ni rôles, ni codes, ni votes en cours. On dit seulement qui a déjà répondu. */
function vuePublique(){
 if(!S||S.mode!=="amis")return{ec:"salon",noms:listeNoms()};const fin=S.ph==="fin",v={ec:"jeu",noms:listeNoms(),secrets:[],faits:S.ph==="fouille"||S.ph==="vote"||S.ph==="elim"||S.ph==="champion"?S.j.map((_,i)=>i).filter(i=>S.ph==="fouille"?S.codes[i]:S.votes[i]!=null):[]};
 ["id","mode","rythme","j","cles","temps","chef","prec","refus","fouil","out","ph","vus","msg","eq","res","accus","cand","egalite","gagnant","fin","champ","manche","n","vic"].forEach(k=>v[k]=S[k]);
 if(fin)v.roles=S.roles;v.hist=fin?S.hist:S.hist.map(x=>x.codes?Object.assign({},x,{codes:null}):x);v.prive=S.prive?{j:S.prive.j}:null;return v}
function secretPour(id){const j=NET.invites[id].eq;return S&&S.j[j]&&!S.j[j].ia?{j,role:S.roles[j],connu:S.connu[j],su:S.secrets.filter(x=>x.j===j).map(x=>x.c)}:null}
function demandeRecue(id,a){const j=NET.invites[id].eq;if(S&&S.j[j]&&!S.j[j].ia)traiter(j,a)}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="bor">Continuer</button></form><button class="bs" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input id="c-nom" maxlength="10" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("bdf_nom",""))}"><button class="bor">Rejoindre</button></form><button class="bs" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("bdf_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 S=null;V=null;sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("bdf_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){ecran("",`<div class="passe" style="background:none"><span class="gros tel"></span><h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="bs" onclick="quitterInvite()">Quitter</button></div>`)}
function quitterInvite(){$("voile").classList.remove("on");fermerCanal("aurevoir");ecrire("bdf_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("bdf_invite",{});m.eq=i;ecrire("bdf_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i,neuf:true});bruit("clic");sigI="";V=null;if(i<0)rendreInvite()}
function rendreInvite(){
 const v=NET.vue,p=NET.prive;if(!v||!invite())return;const noms=v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;V=null;$("voile").classList.remove("on");
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place\u00a0?","Touche ton prénom ou une place libre.",noms.map((n,i)=>`<button class="bor bl" onclick="prendrePlace(${i})">${esc(n)}</button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La partie va commencer.",noms.length?'<button class="bs" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 if(!p||p.j!==NET.eq)return;v.moi=p;const s=JSON.stringify(Object.assign({},v,{temps:0}));if(s===sigI){if(V){V.temps=v.temps;majTemps()}return}
 const a=V;sigI=s;V=v;if(a&&a.ph!==v.ph)$("voile").classList.remove("on"); // l'étape a changé : une fenêtre ouverte n'est plus à jour
 if(V.ph==="roles"&&a&&a.ph==="roles"&&!V.vus[NET.eq]&&$("rc"))return; // ne pas refermer la carte de rôle pendant que les autres la lisent
 dessiner();
}

/* =================== 9. RÈGLES ET DÉMARRAGE =================== */
function regles(){fenetre(`<h2>Les règles</h2><p><b>Romy est enfermée dans la maison.</b> La voix au bout du fil vous donne 60 minutes pour trouver <b>4 clés</b> dans 6 pièces. Mais certains d’entre vous travaillent pour elle…</p>
<h3>Les rôles secrets</h3><p><b class="ami">Les Amis</b> veulent sauver Romy.</p><p><b class="comp">Les Complices</b> sabotent les fouilles. Chacun connaît un autre Complice, s’il y en a plusieurs.</p><p><b class="diva">La Diva</b> joue seule : elle gagne si on l’élit Championne pendant le <b>dernier quart d’heure</b>. Elle a donc intérêt à faire traîner.</p>
<h3>Une manche</h3><p>1. Le téléphone nomme un <b>chef</b>. Il choisit une pièce et son équipe. Le chef d’avant ne peut pas en être, sauf si le vote vient d’échouer.</p><p>2. Tout le monde <b>vote</b>. Il faut plus de pour que de contre. Sinon, 5 minutes sont perdues et le chef change.</p><p>3. Chaque membre de l’équipe tape un <b>code secret</b> : Succès, Retard (la clé est trouvée, mais 5 minutes de plus passent) ou Échec (pas de clé). Un seul Échec suffit à saboter.</p><p>4. <b>Discutez.</b> Avec son propre téléphone, on montre son suspect du doigt.</p>
<h3>Les appels surprises</h3><p>Après 2 fouilles, le téléphone chuchote le nom d’un Complice à quelqu’un. Après 3 fouilles, s’il reste plus de 4 joueurs, un vote secret élimine un suspect.</p>
<h3>La fin</h3><p>Avec les 4 clés, élisez un <b>Champion</b> en secret. Ami : les Amis gagnent. Complice : les Complices gagnent. Diva dans le dernier quart d’heure : elle gagne seule, sinon les Amis gagnent.</p><p>Temps écoulé ou <b>3 fouilles sabotées</b> : les Complices gagnent.</p>
<h3>Le dossier</h3><p>Tous les votes et toutes les fouilles y sont notés. Tu peux aussi y relire ton rôle.</p>
<h3>Entre amis</h3><p>Touche « Relier les téléphones » et faites scanner le QR code, sur place ou à distance. Avec un seul téléphone, un écran demande de le passer avant chaque secret.</p><button class="bor" onclick="fermer()">Compris</button>`)}
addEventListener("resize",()=>{if(page==="menu")tenir()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(V||NET.actif)){resterAllume();if(NET.actif)battre()}});
if(document.fonts)document.fonts.ready.then(()=>{if(page==="menu")tenir()});
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("bdf_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
