"use strict";
/* =====================================================================
   AU PLUS PRÈS — le jeu
   1. outils            2. menu et préparation   3. le déroulement d'une partie
   4. les écrans        5. l'ardoise             6. le mode cible
   7. les téléphones    8. l'écran d'un invité   9. règles et démarrage
   S est la partie en cours. S.ph dit où on en est :
   theme → question → ardoise → revele → (manche suivante) → fin
   ===================================================================== */

/* =================== 1. OUTILS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c])).replace(/ ([?!:;»%])/g,"\u00a0$1").replace(/« /g,"«\u00a0");
const melange=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const auHasard=a=>a[Math.floor(Math.random()*a.length)];
const CALME=matchMedia("(prefers-reduced-motion: reduce)").matches;
const pl=(n,mot)=>n+" "+mot+(n>1?"s":"");
let tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(()=>$("toast").classList.remove("on"),ms||2400)}
function fenetre(h){$("fen").innerHTML=h;$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false}
$("voile").onclick=e=>{if(e.target===$("voile"))fermer()};
function demanderOui(titre,texte,oui,cb){fenetre(`<h3>${esc(titre)}</h3><p style="text-align:center">${esc(texte)}</p><button class="bouton" id="f-oui">${esc(oui)}</button><button class="nuitb" onclick="fermer()">Annuler</button>`);$("f-oui").onclick=()=>{fermer();cb()}}
/* Les sons sont fabriqués par le téléphone, sans fichier audio */
let AC=null;function note(f,d,type,g,quand){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t=AC.currentTime+(quand||0),o=AC.createOscillator(),v=AC.createGain();o.type=type||"sine";o.frequency.value=f;v.gain.setValueAtTime(g||.12,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function bruit(s){if(lire("app_muet",false))return;
 if(s==="touche")note(620,.05,"sine",.06);if(s==="clic")note(760,.09);if(s==="ok"||s==="bon")note(940,.16,"triangle",.14);if(s==="faux")note(300,.25,"triangle",.14);if(s==="tic")note(440,.1);
 if(s==="gagne")[523,659,784].forEach((f,i)=>note(f,.22,"triangle",.14,i*.1));if(s==="fanfare")[523,659,784,1046,784,1046].forEach((f,i)=>note(f,.3,"triangle",.16,i*.14))}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
function parler(t){try{const u=new SpeechSynthesisUtterance(t);u.lang="fr-FR";u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
let veille=null;async function resterAllume(){try{if(navigator.wakeLock)veille=await navigator.wakeLock.request("screen")}catch(e){}}

/* Les petits dessins */
const trait=(d,x)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${x||""}</svg>`;
const ICO={
 son:trait('<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.4 5.6a9 9 0 0 1 0 12.8"/>'),
 muet:trait('<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6"/>'),
 croix:trait('<path d="M6 6l12 12M18 6L6 18"/>'),retour:trait('<path d="M15 5l-7 7 7 7"/>'),
 livre:trait('<path d="M12 6c-2-1.6-4.5-2-8-2v14c3.5 0 6 .4 8 2 2-1.6 4.5-2 8-2V4c-3.5 0-6 .4-8 2zM12 6v14"/>'),
 coupe:trait('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>'),
 tel:trait('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
 cadenas:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
 cible:'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="42" cy="58" r="34" fill="none" stroke="#f5b921" stroke-width="7"/><circle cx="42" cy="58" r="21" fill="none" stroke="#ffe89a" stroke-width="6"/><circle cx="42" cy="58" r="9" fill="#ff6a00"/><path d="M48 52 88 14" stroke="#ffe89a" stroke-width="6" stroke-linecap="round"/><path d="M88 14l-16 2 8 12z" fill="#f5b921"/><path d="M76 8l14 4-6 12z" fill="#ff8a00"/></svg>'};
const medaille=(c,etat)=>`<span class="medb ${etat||""}"><img class="med" src="images/medaille-${CATS[c].id}.webp" alt="">${/ferme/.test(etat||"")?`<span class="cadenas">${ICO.cadenas}</span>`:""}</span>`;

/* Affiche un écran et ajuste ses textes. Un texte « tient » prend la plus grande taille
   possible dans la place qui lui est donnée, sans jamais déborder. */
let ecranDe="";
function poser(h,nom){arreterK();const a=$("app");a.innerHTML=h;if(nom!==ecranDe||nom==="jeu"){a.style.animation="none";a.offsetWidth;a.style.animation=""}ecranDe=nom||"";ajusterTout()}
function ajuster(b){const t=b.firstElementChild,W=b.clientWidth,H=b.clientHeight;if(!t||!W||!H)return;const e=parseFloat(getComputedStyle($("app")).fontSize)/16;let bas=9,haut=(+b.dataset.max||60)*e;
 const va=n=>{t.style.fontSize=n+"px";return t.offsetHeight<=H&&t.scrollWidth<=W};if(!va(haut)){while(haut-bas>.5){const m=(bas+haut)/2;if(va(m))bas=m;else haut=m}va(bas)}}
function ajusterTout(){document.querySelectorAll("#app .tient").forEach(ajuster)}
let tRedim;addEventListener("resize",()=>{clearTimeout(tRedim);tRedim=setTimeout(ajusterTout,60)});if(document.fonts)document.fonts.ready.then(ajusterTout);
const tient=(cl,max,h)=>`<div class="tient ${cl}" data-max="${max}"><span>${h}</span></div>`;
const tete=(milieu,retour)=>`<div class="tete"><button class="rond" onclick="${retour||"quitter()"}" aria-label="${retour?"Retour":"Quitter"}">${retour?ICO.retour:ICO.croix}</button><div class="pilule">${milieu}</div><button class="rond" onclick="couperSon(this)" aria-label="Son">${lire("app_muet",false)?ICO.muet:ICO.son}</button></div>`;
function couperSon(b){ecrire("app_muet",!lire("app_muet",false));b.innerHTML=lire("app_muet",false)?ICO.muet:ICO.son;bruit("clic")}
const unite=u=>u==="année"?"":" "+u;           // « 1896 » et non « 1896 année »
const attendu=u=>u==="année"?"une année":"en "+u;

/* =================== 2. MENU ET PRÉPARATION =================== */
const COUL=["#e63946","#2f7bff","#22a84f","#9b5cf6"],NOMS=["Les Rouges","Les Bleus","Les Verts","Les Violets"],ROBOTS=["Les Robots","Les Calculateurs","Les Cerveaux"];
const MODES={equipes:["Duel d’équipes","2 à 4 équipes · en famille ou entre amis","equipes"],solo:["Contre le robot","1 à 3 robots · 3 niveaux","robot"],cible:["Mode cible","Seul · 10 questions, bats ton record","cible"]};
const R=Object.assign({mode:"equipes",teams:2,ia:1,niveau:"normal",manches:18,sablier:10,noms:NOMS.slice(),solo:"Slider",theme:"alea"},lire("app_reglages",{}));
const garderR=()=>ecrire("app_reglages",R);
let S=null,T=null,salon=false;
/* Les questions déjà posées sont retenues d'une partie à l'autre : les nouvelles passent d'abord */
const VUES=lire("app_vues",{});
function tirer(c){const id=CATS[c].id,v=VUES[id]=VUES[id]||[];let l=CATS[c].qs.map((_,i)=>i).filter(i=>!v.includes(i));if(!l.length){VUES[id]=v.slice(-15);l=CATS[c].qs.map((_,i)=>i).filter(i=>!VUES[id].includes(i))}const i=auHasard(l);VUES[id].push(i);ecrire("app_vues",VUES);return i}

function accueil(){
 S=T=null;salon=false;const p=lire("app_partie",null),ok=p&&Date.now()-p.maj<1728e5;
 poser(`<div class="menu-h"><div class="titre"><div class="l1 dore">AU PLUS</div><div class="l2"><span class="dore">PRÈS</span>${ICO.cible}</div></div><div class="sous">LE QUIZ DES ESTIMATIONS</div></div>
 <div class="piles">${Object.keys(MODES).map(m=>`<button class="mode" onclick="prep('${m}')"><img src="images/${MODES[m][2]}.webp" alt=""><i></i><span><b>${MODES[m][0]}</b><small>${MODES[m][1]}</small></span><em>››</em></button>`).join("")}</div>
 ${ok?`<button class="bouton" onclick="reprendre()"><span>REPRENDRE<small>${esc(p.S.teams.map(t=>t.n).join(" · "))}, manche ${p.S.round}</small></span><span class="jouer-i">▶</span></button>`:`<button class="bouton" onclick="prep(R.mode)"><span>JOUER<small>Le plus proche gagne la médaille !</small></span><span class="jouer-i">▶</span></button>`}
 <nav class="pied"><button onclick="regles()">${ICO.livre}Règles</button><button onclick="scores()">${ICO.coupe}Scores</button><button onclick="demanderCode()">${ICO.tel}Rejoindre</button></nav>
 <a class="rond" href="../" aria-label="Tous les jeux" style="position:absolute;right:calc(var(--e)*14);top:calc(var(--e)*8)">${ICO.croix}</a>`,"menu");
}
const chips=(cle,l)=>`<div class="choix">${l.map(([v,t,s])=>`<button class="${R[cle]===v?"on":""}" onclick="regler('${cle}',${typeof v==="string"?`'${v}'`:v})">${t}${s?`<small>${s}</small>`:""}</button>`).join("")}</div>`;
function regler(c,v){R[c]=v;garderR();bruit("clic");prep(R.mode);diffuser()}
function prep(m){
 R.mode=m;garderR();S=T=null;salon=m==="equipes";const eq=m==="equipes",solo=m==="solo";let h=tete(MODES[m][0].toUpperCase(),"quitterPrep()")+'<div class="deuxcol"><div>';
 h+=`<div class="bande"><img src="images/${MODES[m][2]}.webp" alt=""></div>`;
 if(m==="cible"){
  const rec=lire("app_records",{})[R.theme]||0;
  h+=`<p class="expl">10 questions. Réponse exacte : <b>100 points</b>, puis 50, 30, 15 ou 5 selon l’écart.${rec?`<br>🏆 Ton record ici : <b>${rec} points</b>`:""}</p></div><div><div class="bloc"><b>Quel thème ?</b><div class="choix themes-c"><button class="tout ${R.theme==="alea"?"on":""}" onclick="regler('theme','alea')">Tous les thèmes mélangés</button>${CATS.map(c=>`<button class="${R.theme===c.id?"on":""}" onclick="regler('theme','${c.id}')"><img src="images/medaille-${c.id}.webp" alt="">${c.n}</button>`).join("")}</div></div>`;
 }else{
  if(eq)h+=`<div class="bloc"><b>Les équipes</b>${chips("teams",[[2,"2"],[3,"3"],[4,"4"]])}</div><div class="noms">${R.noms.slice(0,R.teams).map((n,i)=>champ(i,n)).join("")}</div>`;
  else h+=`<div class="noms" style="grid-template-columns:1fr">${champ("solo",R.solo)}</div><div class="bloc"><b>Combien de robots ?</b>${chips("ia",[[1,"1"],[2,"2"],[3,"3"]])}</div>`;
  h+='</div><div>';if(solo)h+=`<div class="bloc"><b>Leur niveau</b>${chips("niveau",[["facile","Facile"],["normal","Normal"],["fort","Fort"]])}</div>`;
  h+=`<div class="bloc"><b>Durée de la partie</b>${chips("manches",[[9,"9","15 min"],[18,"18","30 min"],[27,"27","45 min"],[0,"Tout","bloquer"]])}</div>`;
  if(eq)h+=`<div class="bloc"><b>Sablier après la première ardoise</b>${chips("sablier",[[10,"10 s"],[20,"20 s"],[30,"30 s"],[0,"Sans"]])}</div><button class="nuitb" id="btel" onclick="fenTel()"></button>`;
 }
 poser(h+`</div></div><button class="bouton" onclick="commencer()">${m==="cible"?"Lancer les 10 questions":"Commencer la partie"} <span class="jouer-i">▶</span></button>`,"prep");
 document.querySelectorAll("[data-nom]").forEach(c=>{c.oninput=()=>{if(c.dataset.nom==="solo")R.solo=c.value;else R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(prep.t);prep.t=setTimeout(diffuser,400)};c.onkeydown=e=>{if(e.key==="Enter")c.blur()}});majTel();
}
const champ=(i,n)=>`<label style="--c:${COUL[i==="solo"?0:i]}"><input data-nom="${i}" maxlength="16" autocomplete="off" value="${esc(n)}" aria-label="Nom de l’équipe"></label>`;
const nomEq=i=>(R.noms[i]||"").trim()||NOMS[i];
function quitterPrep(){if(NET.actif&&NET.hote)fermerCanal("ferme");accueil()}
function commencer(){
 bruit("fanfare");resterAllume();if(R.mode==="cible")return lancerCible();
 const t=R.mode==="solo"?[{n:R.solo.trim()||"Slider"},...ROBOTS.slice(0,R.ia).map(n=>({n,ia:true}))]:Array.from({length:R.teams},(_,i)=>({n:nomEq(i)}));lancer(t,R.manches,R.mode==="solo"?0:R.sablier);
}
function quitter(){
 if(NET.actif&&!NET.hote)return demanderOui("Quitter la partie ?","Tu pourras revenir avec le même code.","Quitter",()=>quitterInvite());
 if(T)return demanderOui("Arrêter la série ?","Les points de cette série seront perdus.","Arrêter",accueil);
 if(!S||S.ph==="fin"){if(NET.actif)fermerCanal("ferme");return accueil()}
 demanderOui("Quitter la partie ?","Elle est gardée : tu pourras la reprendre depuis le menu.","Quitter",()=>{garder();if(NET.actif)fermerCanal("ferme");accueil()});
}

/* =================== 3. LE DÉROULEMENT D'UNE PARTIE =================== */
function lancer(equipes,manches,sablier){
 const m=[];melange(CATS.map((_,i)=>i)).forEach((c,k)=>m[c]={o:k%equipes.length,b:false}); // o : propriétaire, b : bloquée
 S={teams:equipes.map((t,i)=>({n:t.n,c:COUL[i],ia:!!t.ia,w:0})),med:m,round:1,max:manches,active:Math.floor(Math.random()*equipes.length),sab:sablier,niveau:R.niveau,est:{},ph:"theme"};
 salon=false;change();
}
/* Après chaque changement : on dessine, on garde, on prévient les autres téléphones */
function change(){dessiner();garder();diffuser()}
function garder(){if(S)ecrire("app_partie",S.ph==="fin"?null:{S,maj:Date.now(),net:NET.actif&&NET.hote?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
async function reprendre(){const p=lire("app_partie",null);if(!p)return accueil();if(p.net&&!NET.actif)await entrer(p.net.code,true,p.net);S=p.S;S.pret=false;resterAllume();dessiner();diffuser()}
function dessiner(){({theme:()=>ecTheme(S,-1),question:()=>ecQuestion(S,-1),ardoise:ecArdoise,revele:()=>ecRevele(S,-1),fin:()=>ecFin(S,-1)})[S.ph]()}
function choisirTheme(c){
 if(!S||S.ph!=="theme"||!S.med[c]||S.med[c].b)return;S.cat=c;S.q=tirer(c);S.est={};S.pret=false;S.forces=[];S.ph="question";
 const el=document.querySelector(`[data-c="${c}"] .medb`);zoomer(c,el,change);
}
/* Un robot vise autour de la bonne réponse, plus ou moins loin selon son niveau */
function estimationRobot(q){
 const n=S.niveau,f={facile:.45,normal:.25,fort:.12}[n],r=(Math.random()*2-1)*(Math.random()<.25?1.8:1);
 if(q.u==="année")return q.a+Math.round(r*{facile:90,normal:45,fort:18}[n]);
 if(Number.isInteger(q.a)&&q.a<=12){if(Math.random()<{facile:.2,normal:.35,fort:.55}[n])return q.a;return Math.max(0,q.a+auHasard([-2,-1,1,2,3]))} // petits nombres : il se trompe d'une ou deux unités
 const v=q.a*(1+r*f);if(!Number.isInteger(q.a))return Math.round(v*100)/100;
 const p=Math.pow(10,Math.max(0,String(Math.round(q.a)).length-3));return Math.round(v/p)*p; // un nombre rond, comme un vrai joueur
}
const humains=()=>S.teams.map((_,i)=>(S.active+i)%S.teams.length).filter(i=>!S.teams[i].ia);
const aTel=i=>NET.actif&&NET.hote&&presents(i).length>0&&!(S.forces||[]).includes(i);
const question=s=>s.Q||CATS[s.cat].qs[s.q];
function poserArdoise(i,v){
 if(!S||S.ph!=="ardoise"||S.est[i])return;const premiere=!Object.keys(S.est).length;S.est[i]={v,n:Object.keys(S.est).length};
 if(humains().every(k=>S.est[k]))return reveler();
 garder();diffuser();return premiere;
}
/* On classe les réponses ; à écart égal, l'ardoise posée la première l'emporte */
function reveler(){
 const q=question(S);S.teams.forEach((t,i)=>{if(t.ia)S.est[i]={v:estimationRobot(q),n:10+i};else if(!S.est[i])S.est[i]={v:null,n:99}});
 S.rangs=S.teams.map((_,i)=>{const e=S.est[i];return{i,v:e.v,n:e.n,d:e.v==null?null:Math.abs(e.v-q.a),x:e.v!=null&&Math.abs(e.v-q.a)<1e-9}}).sort((a,b)=>(a.d==null?Infinity:a.d)-(b.d==null?Infinity:b.d)||a.n-b.n);
 const g=S.rangs[0],m=S.med[S.cat],avant=m.o;S.ph="revele";
 if(g.v==null)S.sort={etat:"rien",de:avant};
 else{S.teams[g.i].w++;m.o=g.i;if(g.x||avant===g.i)m.b=true;S.sort={etat:m.b?"ferme":"vole",exact:g.x,de:avant,a:g.i}}
 S.der=S.med.every(x=>x.b)||(S.max>0&&S.round>=S.max);change();
 bruit(g.x?"fanfare":g.v==null?"faux":"gagne");vibrer(60);
}
function suite(){
 if(!S||S.ph!=="revele")return;
 if(S.der){S.ph="fin";const c=classement(S);const h=lire("app_histoire",[]);h.unshift({d:Date.now(),g:exaequo(c).map(r=>S.teams[r.i].n).join(" & "),t:c.map(r=>S.teams[r.i].n+" "+r.b).join(" · ")});ecrire("app_histoire",h.slice(0,12));change();bruit("fanfare");confettis();return}
 S.round++;S.active=(S.active+1)%S.teams.length;S.ph="theme";S.est={};change();
}
function classement(s){return s.teams.map((t,i)=>({i,b:s.med.filter(m=>m.o===i&&m.b).length,t:s.med.filter(m=>m.o===i).length,w:t.w})).sort((a,b)=>b.b-a.b||b.t-a.t||b.w-a.w)}
const exaequo=c=>c.filter(r=>r.b===c[0].b&&r.t===c[0].t&&r.w===c[0].w);

/* =================== 4. LES ÉCRANS ===================
   moi vaut -1 sur le téléphone principal, sinon c'est le numéro de l'équipe de l'invité */
const manche=s=>`QUESTION <b>${s.round}${s.max?" / "+s.max:""}</b>`;
const points=s=>`<div class="points" aria-hidden="true">${s.med.map(m=>`<i class="${m.b?"bl":""}" style="background:${s.teams[m.o].c}"></i>`).join("")}</div>`;
let choisi=-1;
function ecTheme(s,moi){
 const t=s.teams[s.active],hote=moi===-1,peut=t.ia?false:hote||moi===s.active;choisi=-1;
 poser(tete(manche(s))+`<div class="eqs">${s.teams.map((x,i)=>{const b=s.med.filter(m=>m.o===i&&m.b).length,n=s.med.filter(m=>m.o===i).length;return `<div class="eq ${i===s.active?"on":""}" style="--c:${x.c}"><b>${esc(x.n)}</b>${s.teams.length>2?`🔒 ${b} sur ${n}`:`🔒 ${b} · ${pl(n,"médaille")}`}</div>`}).join("")}</div>
 <h2 class="h2">${peut?(hote?`<span style="color:color-mix(in srgb,${t.c} 60%,#fff)">${esc(t.n)}</span>, `:"")+`choisis${hote&&S&&R.mode==="equipes"?"sez":""} un <span class="dore">thème</span>`:`${esc(t.n)} : le choix du <span class="dore">thème</span>`}</h2>
 <div class="grille">${CATS.map((c,i)=>{const m=s.med[i];return `<button class="case ${m.b?"ferme-c":""}" data-c="${i}" ${m.b||!peut?"disabled":""} aria-label="${esc(c.n)}, ${m.b?"bloquée par":"chez"} ${esc(s.teams[m.o].n)}"><span class="boite">${medaille(i,m.b?"ferme":"")}</span><b>${esc(c.n)}</b><small><i style="background:${s.teams[m.o].c}"></i>${m.b?"Bloquée":m.o===s.active?"À bloquer":"À voler"}</small></button>`}).join("")}</div>
 ${peut?'<button class="bouton" id="vt" disabled>Touche une médaille</button>':`<p class="expl">${t.ia?"Le robot réfléchit…":"Le choix se fait sur son téléphone."}</p>`}`,"jeu");
 const b=$("vt");if(b){document.querySelectorAll("[data-c]").forEach(x=>x.onclick=()=>{choisi=+x.dataset.c;bruit("clic");document.querySelectorAll("[data-c]").forEach(y=>y.classList.toggle("on",y===x));b.disabled=false;b.innerHTML=esc(CATS[choisi].n)+' <span class="jouer-i">▶</span>'});
  b.onclick=()=>{if(choisi<0)return;b.disabled=true;bruit("ok");if(hote)choisirTheme(choisi);else demander({k:"theme",m:s.round,i:choisi})}}
 if(hote&&t.ia){ // le robot vise plutôt les médailles à voler ou à bloquer, puis le montre
  const l=CATS.map((_,i)=>i).filter(i=>!s.med[i].b),siennes=l.filter(i=>s.med[i].o===s.active),c=siennes.length&&Math.random()<.5?auHasard(siennes):auHasard(l),r=s.round;
  setTimeout(()=>{if(S&&S.ph==="theme"&&S.round===r){const x=document.querySelector(`[data-c="${c}"]`);if(x)x.classList.add("on");bruit("clic");setTimeout(()=>{if(S&&S.ph==="theme"&&S.round===r)choisirTheme(c)},900)}},900);
 }
}
function ecQuestion(s,moi){
 const q=question(s),c=CATS[s.cat];
 poser(tete(manche(s))+points(s)+`<div class="suspendue">${medaille(s.cat)}</div><section class="carteq"><span class="etiq">${esc(c.n)} · ${esc(c.l)}</span>${tient("quest",46,esc(q.q))}<span class="etiq">Réponse attendue : <b>${esc(attendu(q.u))}</b></span><button class="lien" id="lq">${ICO.son} Lire à voix haute</button></section>
 ${moi===-1?`<button class="bouton" onclick="aVosArdoises()">${humains().length>1?"À vos ardoises !":"À mon ardoise !"} <span class="jouer-i">▶</span></button>`:'<p class="expl">Prépare ton estimation, ton ardoise arrive…</p>'}`,"jeu");
 $("lq").onclick=()=>parler(c.n+". "+q.q);
}
function aVosArdoises(){if(S.ph!=="question")return;bruit("ok");S.ph="ardoise";S.pret=false;change()}
/* L'ardoise, sur le téléphone principal : à qui le tour ? */
function ecArdoise(){
 const reste=humains().filter(i=>!S.est[i]),ici=reste.filter(i=>!aTel(i)),q=question(S),j=ici[0];S.j=j==null?-1:j;
 if(j==null){ // toutes les équipes restantes ont leur propre téléphone
  poser(tete("ARDOISES")+points(S)+`<div class="passe">${medaille(S.cat)}<p>On attend l’ardoise de</p>${tient("qui",54,esc(reste.map(i=>S.teams[i].n).join(", ")))}<p>${esc(q.q)}</p></div>${reste.map(i=>`<button class="nuitb" onclick="ardoiseIci(${i})">${esc(S.teams[i].n)} : répondre ici</button>`).slice(0,2).join("")}`,"attente");return;
 }
 const presse=S.sab>0&&Object.keys(S.est).length>0,t=S.teams[j];
 if(!S.pret&&humains().length>1){
  poser(tete("ARDOISES")+points(S)+`<div class="passe">${medaille(S.cat)}<p>Passe le téléphone à</p>${tient("qui",60,`<span style="color:color-mix(in srgb,${t.c} 55%,#fff)">${esc(t.n)}</span>`)}<p>${presse?`Attention : le sablier de <b style="color:var(--jaune)">${S.sab} secondes</b> part dès que tu touches le bouton.`:"Les autres équipes détournent les yeux !"}</p></div><button class="bouton" id="pret">C’est nous, on est prêts !</button>`,"passe");
  $("pret").onclick=()=>{bruit("ok");S.pret=true;ecArdoise()};return;
 }
 S.pret=true;clavier({nom:t.n,c:t.c,cat:S.cat,q,titre:"ARDOISE",info:presse?"Vite !":humains().length>1&&S.sab?"Prends ton temps":"À toi de jouer",sab:presse?S.sab:0,fin:v=>{S.pret=false;poserArdoise(j,v);if(S&&S.ph==="ardoise")ecArdoise()}});
}
function ardoiseIci(i){S.forces=(S.forces||[]).concat(i);S.pret=false;ecArdoise()}
/* Une jauge qui a du sens aussi pour les dates : 5 ans d'écart en 1900, ce n'est pas « 99 % » */
function justesse(v,q){if(v==null)return 0;const d=Math.abs(v-q.a);return Math.max(0,Math.min(100,q.u==="année"?100-d*1.5:q.a===0?(d?40:100):100-d/Math.abs(q.a)*100))}
function rangHTML(s,r,k,q){const t=s.teams[r.i];return `<div class="rang ${k===0&&r.v!=null?"un1":""}" style="--c:${t.c};animation-delay:${CALME?0:.7+(s.teams.length-1-k)*.35}s"><i>${k+1}</i><div><b><span>${esc(t.n)}</span></b><u><s style="width:${justesse(r.v,q)}%"></s></u></div><p>${r.v==null?"—":fmt(r.v,q.u)}<small>${r.v==null?"trop tard":r.x?"exact !":"à "+fmt(r.d)+(q.u==="année"?(r.d>1?" ans":" an"):"")}</small></p></div>`}
function ecRevele(s,moi){
 const q=question(s),o=s.sort,c=esc(CATS[s.cat].n),n=i=>`<b>${esc(s.teams[i].n)}</b>`;
 const txt=o.etat==="rien"?`Personne n’a répondu à temps : la médaille ${c} reste chez ${n(o.de)}.`:o.exact?`Réponse exacte ! ${n(o.a)} : la médaille ${c} est <b>bloquée</b> tout de suite.`:o.etat==="ferme"?`${n(o.a)} : la médaille ${c}, déjà chez vous, est maintenant <b>bloquée</b>.`:`La médaille ${c} passe de ${n(o.de)} à ${n(o.a)}. À regagner pour la bloquer !`;
 poser(tete("RÉVÉLATION")+points(s)+`<div class="deuxcol"><div><div class="verite"><small>La bonne réponse</small>${tient("rep",104,`<span class="dore" id="vrai">${fmt(q.a,q.u)}</span>${q.u==="année"?"":`<em>${esc(q.u)}</em>`}`)}</div>${tient("explq",23,`<b>${esc(q.q)}</b><br>${esc(q.e)}`)}</div>
 <div><div class="rangs">${s.rangs.map((r,k)=>rangHTML(s,r,k,q)).join("")}</div><div class="sort">${medaille(s.cat,o.etat==="ferme"?"ferme neuf":o.etat==="vole"?"vole":"")}<span>${txt}</span></div></div></div>
 ${moi===-1?`<button class="bouton" onclick="suite()">${s.der?"Voir le résultat":"Manche suivante"} <span class="jouer-i">▶</span></button>`:'<p class="expl">La suite se lance sur le téléphone principal.</p>'}`,"jeu");
 compteur($("vrai"),q);const g=document.querySelector(".rang.un1");
 if(g&&!CALME){const de=document.querySelector(".sort .medb");setTimeout(()=>{if(g.isConnected&&de.isConnected)voler(s.cat,g,de)},700+s.teams.length*350)}
}
/* Le nombre défile avant de s'arrêter sur la bonne réponse */
function compteur(el,q){if(CALME||!el)return;const t0=performance.now(),dep=q.u==="année"?q.a-120:0,ent=Number.isInteger(q.a);(function pas(t){if(!el.isConnected)return;const k=Math.min(1,(t-t0)/750),v=dep+(q.a-dep)*(1-Math.pow(1-k,3));el.textContent=k<1?fmt(ent?Math.round(v):Math.round(v*10)/10,q.u):fmt(q.a,q.u);if(k<1)requestAnimationFrame(pas)})(t0)}
function ecFin(s,moi){
 const c=classement(s),ex=exaequo(c),g=c[0],pod=[c[3],c[1],c[0],c[2]].filter(Boolean),but=s.med.map((m,i)=>({m,i})).filter(x=>x.m.o===g.i);
 poser(tete("FIN DE LA PARTIE")+`<div class="deuxcol"><div><div class="vict dore">VICTOIRE !</div>${tient("nomv",50,esc(ex.map(r=>s.teams[r.i].n).join(" & ")))}<div class="trophee"><img src="images/trophee.webp" alt="Trophée doré"></div></div>
 <div style="justify-content:flex-end"><p class="expl">${ex.length>1?"Égalité parfaite : la revanche s’impose !":`<b>${pl(g.b,"médaille")} bloquée${g.b>1?"s":""}</b>, ${g.t} au total, ${pl(g.w,"manche")} gagnée${g.w>1?"s":""}.`}</p><div class="butin">${but.slice(0,9).map(x=>medaille(x.i,x.m.b?"ferme":"")).join("")}</div>
 <div class="podium">${pod.map(r=>{const p=c.indexOf(r)+1;return `<div class="marche p${p}" style="animation-delay:${.15*(5-p)}s"><i>${p}</i><b>${esc(s.teams[r.i].n)}</b>🔒 ${r.b} sur ${r.t}</div>`}).join("")}</div></div></div>
 ${moi===-1?'<div class="duo"><button class="bouton" onclick="rejouer()">Rejouer <span class="jouer-i">⟳</span></button><button class="nuitb" onclick="quitter()">Retour au menu</button></div>':'<p class="expl">La revanche se lance sur le téléphone principal.</p>'}`,"jeu");
}
function rejouer(){lancer(S.teams.map(t=>({n:t.n,ia:t.ia})),S.max,S.sab)}
/* ----- effets : la médaille avance vers l'écran, ou vole jusqu'au gagnant ----- */
function volante(c,etapes,ms,fin){const w=150,el=document.createElement("div");el.className="volante";el.style.cssText=`width:${w}px;height:${w*1.66}px`;el.innerHTML=`<img src="images/medaille-${CATS[c].id}.webp" alt="">`;document.body.appendChild(el);
 const a=el.animate(etapes(w,w*1.66),{duration:ms,easing:"cubic-bezier(.3,.7,.3,1)",fill:"both"});let fait=false;const f=()=>{if(fait)return;fait=true;el.remove();if(fin)fin()};a.onfinish=f;setTimeout(f,ms+200)}
const pos=(r,w,h,x)=>`translate(${r.left+r.width/2-w/2}px,${r.top+r.height/2-h/2}px) ${x}`;
function zoomer(c,el,fin){if(CALME||!el)return fin();const r=el.getBoundingClientRect();volante(c,(w,h)=>{const m=`translate(${innerWidth/2-w/2}px,${innerHeight/2-h/2}px) perspective(900px) `;return[{transform:pos(r,w,h,`perspective(900px) rotateY(0) scale(${r.width/w})`)},{transform:m+"rotateY(360deg) scale(1.5)",offset:.65,opacity:1},{transform:m+"rotateY(360deg) scale(2)",opacity:0}]},720,fin)}
function voler(c,de,a){const r=de.getBoundingClientRect(),b=a.getBoundingClientRect();volante(c,(w,h)=>[{transform:pos(r,w,h,"perspective(800px) rotateY(0) scale(.4)"),opacity:0},{transform:`translate(${innerWidth/2-w/2}px,${Math.min(r.top,b.top)-h*.7}px) perspective(800px) rotateY(400deg) scale(1.1)`,opacity:1,offset:.5},{transform:pos(b,w,h,`perspective(800px) rotateY(720deg) scale(${b.width/w})`),opacity:1,offset:.92},{transform:pos(b,w,h,`perspective(800px) rotateY(720deg) scale(${b.width/w})`),opacity:0}],1000)}
function confettis(){if(CALME)return;for(let i=0;i<80;i++){const p=Math.random(),e=document.createElement("i");e.className="conf";e.style.cssText=`left:${Math.random()*98}vw;width:${7+p*10}px;height:${12+p*16}px;background:${auHasard(["#f5b921","#ffe89a","#ff8a00","#fff","#e30613"])};animation-duration:${2.4+Math.random()*2.4}s;animation-delay:${Math.random()*1.2}s`;document.body.appendChild(e);setTimeout(()=>e.remove(),6200)}}

/* =================== 5. L'ARDOISE ET SON CLAVIER =================== */
let K=null; // l'ardoise en cours : ce qui est écrit, et le sablier
function arreterK(){if(K){clearInterval(K.t);K=null}}
function joli(x){if(!x)return"?";if(K&&K.q.u==="année")return x;const p=x.split(",");return p[0].replace(/\B(?=(\d{3})+$)/g,"\u00a0")+(p.length>1?","+p[1]:"")}
function clavier(o){
 const q=o.q;
 poser(tete(o.titre)+`<div class="deuxcol moitie"><div><div class="banniere"><i style="background:${o.c}">${esc(o.nom.trim()[0]||"?").toUpperCase()}</i><b>${esc(o.nom)}</b><span id="k-info">${esc(o.info)}</span></div>${tient("rappel",o.grand?30:25,esc(q.q))}<div class="sablier" id="k-sab"><div><i></i></div><span></span></div><div class="ardoise">${tient("nb",92,"?")}<div class="un">${esc(q.u==="année"?"année":q.u)}</div></div></div>
 <div><div class="pave">${["1","2","3","4","5","6","7","8","9",",","0","⌫"].map(k=>`<button class="touche" data-k="${k}" ${k===","&&q.u==="année"?'disabled style="opacity:.3"':""} aria-label="${k==="⌫"?"Effacer":k===","?"Virgule":k}">${k}</button>`).join("")}</div><button class="bouton" id="k-ok" disabled>Valider <span class="jouer-i">✓</span></button>${o.lien||""}</div></div>`,"clavier");
 K={x:"",q,fin:o.fin,t:null};document.querySelectorAll(".touche").forEach(b=>b.onpointerdown=e=>{e.preventDefault();toucher(b.dataset.k)});document.querySelectorAll(".touche").forEach(b=>b.onclick=e=>{if(e.detail===0)toucher(b.dataset.k)}); // detail 0 : clavier ou lecteur d'écran
 $("k-ok").onclick=()=>validerK(false);if(o.sab)presser(o.sab);
}
function toucher(k){
 if(!K||K.fini)return;let x=K.x;if(k==="⌫")x=x.slice(0,-1);else if(k===","){if(!x.includes(",")&&K.q.u!=="année")x=(x||"0")+","}else if(x.replace(",","").length<11)x=x==="0"?k:x+k;
 K.x=x;bruit("touche");const b=document.querySelector(".nb");b.firstElementChild.textContent=joli(x);ajuster(b);$("k-ok").disabled=!x;
}
function validerK(auto){
 if(!K||K.fini)return;const k=K;if(!auto&&!k.x)return;k.fini=true;clearInterval(k.t);const v=k.x?parseFloat(k.x.replace(",",".")):null;bruit(v==null?"faux":"ok");
 const a=document.querySelector(".ardoise");if(CALME||v==null)return k.fin(v);a.classList.add("part");setTimeout(()=>k.fin(v),460);
}
/* Le sablier : il part pour les équipes qui n'ont pas encore répondu */
function presser(s){
 if(!K||K.t||K.fini||!s)return;const f=Date.now()+s*1000,z=$("k-sab");z.classList.add("on");$("k-info").textContent="Vite !";ajusterTout();let der=99;
 const va=()=>{const r=Math.max(0,f-Date.now());z.querySelector("i").style.width=r/s/10+"%";z.querySelector("span").textContent=(r/1000).toFixed(1).replace(".",",")+" s";const n=Math.ceil(r/1000);if(n<der){der=n;if(n<=3&&n>0){bruit("tic");vibrer(25)}}if(!r)validerK(true)};
 K.t=setInterval(va,90);va();
}
addEventListener("keydown",e=>{if(!K||$("voile").classList.contains("on"))return;if(/^[0-9]$/.test(e.key))toucher(e.key);else if(e.key===","||e.key===".")toucher(",");else if(e.key==="Backspace")toucher("⌫");else if(e.key==="Enter"&&e.target===document.body)validerK(false)});

/* =================== 6. LE MODE CIBLE : 10 QUESTIONS SEUL =================== */
function lancerCible(){salon=false;T={n:0,pts:0,serie:0,best:0,theme:R.theme,l:[]};questionCible()}
function questionCible(){
 T.c=T.theme==="alea"?Math.floor(Math.random()*9):CATS.findIndex(c=>c.id===T.theme);T.q=CATS[T.c].qs[tirer(T.c)];
 clavier({nom:CATS[T.c].n,c:CATS[T.c].c,cat:T.c,q:T.q,titre:`CIBLE <b>${T.n+1} / 10</b>`,info:pl(T.pts,"point"),grand:true,fin:revelerCible,lien:""});
}
function pointsCible(v,q){const d=Math.abs(v-q.a);if(d<1e-9)return 100;const r=q.u==="année"?[3,10,25,50]:[.05,.1,.25,.5].map(x=>x*Math.abs(q.a)),i=r.findIndex(x=>d<=x);return i<0?0:[50,30,15,5][i]}
function revelerCible(v){
 const q=T.q,p=v==null?0:pointsCible(v,q),d=Math.abs(v-q.a);T.n++;T.pts+=p;T.l.push(p);if(p>=15){T.serie++;T.best=Math.max(T.best,T.serie)}else T.serie=0;bruit(p===100?"fanfare":p>=15?"gagne":"faux");
 const mot={100:"Exact, incroyable !",50:"Brûlant !",30:"Très proche !",15:"Pas mal du tout !",5:"Dans le bon ordre de grandeur",0:"Loin du compte…"}[p];
 poser(tete(`CIBLE <b>${T.n} / 10</b>`)+`<div class="deuxcol"><div><div class="verite"><small>La bonne réponse</small>${tient("rep",104,`<span class="dore" id="vrai">${fmt(q.a,q.u)}</span>${q.u==="année"?"":`<em>${esc(q.u)}</em>`}`)}</div>${tient("explq",23,`<b>${esc(q.q)}</b><br>${esc(q.e)}`)}</div>
 <div><h2 class="h2">${esc(mot)}</h2><div class="rangs"><div class="rang ${p>=15?"un1":""}" style="--c:${CATS[T.c].c}"><i>◎</i><div><b><span>Ton ardoise</span></b><u><s style="width:${justesse(v,q)}%"></s></u></div><p>${fmt(v,q.u)}<small>${p===100?"exact !":"à "+fmt(d)+(q.u==="année"?(d>1?" ans":" an"):"")}</small></p></div></div>
 <div class="pastilles"><span class="etiq"><b>+${p}</b> points</span><span class="etiq">Total <b>${T.pts}</b></span><span class="etiq">Série <b>${T.serie}</b></span></div></div></div><button class="bouton" onclick="${T.n<10?"questionCible()":"finCible()"}">${T.n<10?"Question suivante":"Voir mon score"} <span class="jouer-i">▶</span></button>`,"jeu");compteur($("vrai"),q);if(p===100)confettis();
}
function finCible(){
 const rec=lire("app_records",{}),av=rec[T.theme]||0,neuf=T.pts>av;if(neuf){rec[T.theme]=T.pts;ecrire("app_records",rec);confettis()}bruit("fanfare");const th=T.theme==="alea"?"Tous les thèmes":CATS.find(c=>c.id===T.theme).n,t=T;
 poser(tete("MODE CIBLE","accueil()")+`<div class="deuxcol"><div><div class="vict dore">${neuf?"RECORD !":"BRAVO !"}</div>${tient("nomv",50,t.pts+" points")}<div class="trophee"><img src="images/trophee.webp" alt=""></div></div><div style="justify-content:center"><p class="expl"><b>${esc(th)}</b> · meilleure série : ${t.best}<br>${neuf?(av?"Ancien record : "+av+" points":"Premier score enregistré !"):"Ton record : "+av+" points"}</p><div class="pastilles">${t.l.map(p=>`<span class="etiq"><b>${p}</b></span>`).join("")}</div></div></div><div class="duo"><button class="bouton" onclick="lancerCible()">Rejouer <span class="jouer-i">⟳</span></button><button class="nuitb" onclick="accueil()">Retour au menu</button></div>`,"jeu");T=null;
}

/* =================== 7. LES TÉLÉPHONES, CÔTÉ PRINCIPAL =================== */
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.innerHTML=ICO.tel+(NET.actif?` ${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:" Relier les téléphones (QR code)");
 if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(S&&S.ph==="ardoise"&&NET.hote&&!S.pret){const r=humains().filter(i=>!S.est[i]&&!aTel(i))[0];if((r==null?-1:r)!==S.j)ecArdoise()} // un téléphone vient d'arriver ou de partir
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;fermer.tel=true;htmlTel();$("voile").classList.add("on");majTel()}
function htmlTel(){
 const ids=Object.keys(NET.invites),noms=S?S.teams.map(t=>t.n):Array.from({length:R.teams},(_,i)=>nomEq(i));
 $("fen").innerHTML=`<h3>Une ardoise par téléphone</h3><p style="text-align:center">Chaque équipe scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><div class="puces">${ids.map(k=>{const i=NET.invites[k];return `<span style="${i.eq>=0?`--c:${COUL[i.eq]}`:""}">${esc(i.nom)}${noms[i.eq]?" · "+esc(noms[i.eq]):" · choisit…"}</span>`}).join("")||"<span>Personne pour l’instant</span>"}</div><button class="nuitb" onclick="partager()">Envoyer le lien</button><button class="bouton" onclick="fermer()">C’est bon</button>${S?"":'<button class="lien" style="width:100%;justify-content:center" onclick="fermerCanal(\'ferme\');fermer();majTel()">Finalement, un seul téléphone</button>'}`;
}
function placeChoisie(){}
function secretPour(){return null}
/* Ce que reçoivent les autres téléphones : ni les ardoises ni la réponse avant la révélation */
function vuePublique(){
 if(!S)return{ec:"salon",noms:salon?Array.from({length:R.teams},(_,i)=>nomEq(i)):[]};
 const s=JSON.parse(JSON.stringify(S));delete s.forces;
 if(s.cat!=null&&s.ph!=="theme"&&s.ph!=="fin"){const q=question(S);s.Q=s.ph==="revele"?q:{q:q.q,u:q.u}}delete s.q;
 if(s.ph!=="revele"){delete s.rangs;for(const i in s.est)s.est[i]=1}return{ec:"jeu",s};
}
function demandeRecue(id,a){
 const eq=NET.invites[id].eq;if(!S||a.m!==S.round||!S.teams[eq])return;
 if(a.k==="theme"&&S.ph==="theme"&&eq===S.active)choisirTheme(+a.i);
 if(a.k==="est"&&S.ph==="ardoise"&&!S.est[eq]&&(a.v===null||typeof a.v==="number"&&isFinite(a.v)&&a.v>=0)){
  bruit("bon");const ici=S.pret&&S.j!==eq;poserArdoise(eq,a.v);
  if(S.ph==="ardoise"){if(ici)presser(S.sab);else{S.pret=false;ecArdoise()}} // l'équipe qui écrit ici garde son ardoise, mais le sablier part
 }
}

/* =================== 8. L'ÉCRAN D'UN INVITÉ =================== */
let sigI="";
function demanderCode(){fenetre('<h3>Le code de la partie</h3><form id="f-code"><input id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="bouton">Continuer</button></form><button class="nuitb" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h3>Ton prénom ?</h3><form id="f-nom"><input id="c-nom" maxlength="14" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("app_nom",""))}"><button class="bouton">Rejoindre</button></form><button class="nuitb" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("app_nom",n);fermer();rejoindre(code,n,null)};
}
async function rejoindre(code,nom,rep){
 S=T=null;salon=false;sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("app_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();ecAttente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function ecAttente(t,p,plus){poser(tete("AU PLUS PRÈS")+`<div class="passe">${tient("qui",50,esc(t))}<p>${esc(p)}</p></div>${plus||""}`,"attente")}
function quitterInvite(){fermerCanal("aurevoir");ecrire("app_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("app_invite",{});m.eq=i;ecrire("app_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i});bruit("ok");sigI="";rendreInvite()}
function rendreInvite(){
 const v=NET.vue;if(!v||!NET.actif||NET.hote)return;const moi=NET.eq,s=v.s,noms=s?s.teams.map(t=>t.ia?null:t.n):v.noms;let sig,f;
 if(noms.length&&!noms[moi]){sig="place"+noms;f=()=>poser(tete("AU PLUS PRÈS")+`<h2 class="h2">${esc(NET.nom)}, ton équipe ?</h2><div class="passe">${noms.map((n,i)=>n?`<button class="nuitb" style="min-height:calc(var(--e)*64);border-color:${COUL[i]};border-width:3px" onclick="prendrePlace(${i})">${esc(n)}</button>`:"").join("")}</div>`,"place")}
 else if(!s){sig="salon"+noms[moi];f=()=>ecAttente(noms[moi]||"Bienvenue","Tu es dans la partie. Ton ardoise apparaîtra ici.",noms.length?'<button class="nuitb" onclick="prendrePlace(-1)">Changer d’équipe</button>':"")}
 else if(s.ph==="ardoise"){
  const fait=s.est[moi]||NET.file.some(x=>x.a.k==="est"&&x.a.m===s.round),reste=s.teams.filter((t,i)=>!t.ia&&!s.est[i]).map(t=>t.n);
  sig="ard"+s.round+(fait?"f"+reste:"");f=()=>fait?ecAttente("C’est noté !","On attend : "+(reste.join(", ")||"la révélation")):clavier({nom:s.teams[moi].n,c:s.teams[moi].c,cat:s.cat,q:question(s),titre:"ARDOISE",info:"À toi de jouer",sab:0,fin:x=>{demander({k:"est",m:s.round,v:x});sigI="";rendreInvite()}});
 }else{sig=JSON.stringify([s.ph,s.round,s.active,s.med,s.cat]);f=()=>{({theme:ecTheme,question:ecQuestion,revele:ecRevele,fin:ecFin})[s.ph](s,moi);if(s.ph==="revele")bruit(s.sort.a===moi?"gagne":"clic");if(s.ph==="fin"){bruit("fanfare");confettis()}}}
 if(sig!==sigI){sigI=sig;f()}
 if(s&&s.ph==="ardoise"&&K&&s.sab&&Object.keys(s.est).length)presser(s.sab); // une autre équipe a validé : mon sablier part
}

/* =================== 9. RÈGLES, SCORES ET DÉMARRAGE =================== */
function regles(){fenetre(`<h3>Comment on joue ?</h3><p>Toutes les réponses sont des nombres. Pas besoin de savoir : il faut être <b>le plus proche</b>.</p>
<h4>Une manche</h4><p>1. L’équipe dont c’est le tour choisit un thème parmi les 9.<br>2. On lit la question à voix haute.<br>3. Chaque équipe écrit son estimation en secret. Dès que la première a validé, le <b>sablier</b> part pour les autres.<br>4. On révèle : la plus proche gagne la médaille du thème. À écart égal, la première ardoise l’emporte.</p>
<h4>Voler et bloquer</h4><p>Au départ, les 9 médailles sont partagées entre les équipes. Gagner un thème qui appartient à un adversaire <b>vole</b> sa médaille. Gagner un thème qu’on possède déjà la <b>bloque</b> 🔒 : plus personne ne peut la prendre. Une <b>réponse exacte</b> bloque tout de suite.</p>
<h4>La fin</h4><p>La partie s’arrête après le nombre de manches choisi, ou quand tout est bloqué. Le plus de médailles bloquées gagne, puis le plus de médailles, puis le plus de manches gagnées.</p>
<h4>Une ardoise par téléphone</h4><p>Dans « Duel d’équipes », affichez le QR code : chaque équipe le scanne et répond sur son écran, dans la même pièce ou à distance. Sinon, le téléphone passe de main en main.</p>
<h4>Mode cible</h4><p>Seul, 10 questions. Exact : 100 points. À 5 % près : 50, à 10 % : 30, à 25 % : 15, à 50 % : 5. Pour une date, c’est à 3, 10, 25 ou 50 ans près.</p><button class="bouton" onclick="fermer()">Compris</button>`)}
function scores(){
 const h=lire("app_histoire",[]),r=lire("app_records",{}),k=Object.keys(r);
 fenetre(`<h3>Les scores</h3><h4>Dernières parties</h4>${h.length?h.map(x=>`<p><b>🏆 ${esc(x.g)}</b><br>${new Date(x.d).toLocaleDateString("fr-FR",{day:"numeric",month:"long"})} · médailles bloquées : ${esc(x.t)}</p>`).join(""):"<p>Aucune partie terminée pour l’instant.</p>"}<h4>Records du mode cible</h4>${k.length?k.map(i=>`<p>${i==="alea"?"Tous les thèmes":esc((CATS.find(c=>c.id===i)||{n:i}).n)} : <b>${r[i]} points</b></p>`).join(""):"<p>Pas encore de record : à toi de jouer !</p>"}<button class="bouton" onclick="fermer()">Fermer</button>`);
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(S||T||NET.actif)){resterAllume();if(NET.actif)battre()}});
(function demarrer(){
 accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("app_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
