"use strict";
/* =====================================================================
   RUSÉ RENARD — l'affichage et le déroulement
   1. outils            2. menu                 3. faire avancer la partie
   4. dessiner          5. les gestes du joueur 6. animations
   7. fin, scores       8. téléphones reliés    9. règles et démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
const pl=(n,mot)=>n+" "+mot+(n>1?"s":"");
const R=Object.assign({mode:"solo",robots:1,niveau:"normal",joueurs:2,noms:["","","",""],son:true,anim:true,aide:true},lire("rr_reglages",{}));
const garderR=()=>{ecrire("rr_reglages",R);document.body.classList.toggle("calme",!R.anim)};
const calme=()=>!R.anim||matchMedia("(prefers-reduced-motion: reduce)").matches;
let tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(()=>$("toast").classList.remove("on"),ms||2400)}
function fenetre(h){$("fen").innerHTML=h;$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false}
$("voile").onclick=e=>{if(e.target===$("voile")&&!$("fen").querySelector(".finh"))fermer()};
/* Les sons sont fabriqués par le téléphone */
let AC=null;function note(f,q,d,type,v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+q;o.type=type||"sine";o.frequency.value=f;g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function bruit(s){if(!R.son)return;
 if(s==="des")[180,240,300,210,270].forEach((f,i)=>note(f,i*.07,.08,"square",.045));if(s==="prend"||s==="clic")note(660,0,.12);if(s==="bon"||s==="bonus")[880,1174,1568].forEach((f,i)=>note(f,i*.08,.16));
 if(s==="renard")[523,659,784,1046].forEach((f,i)=>note(f,i*.1,.22,"triangle",.14));if(s==="faux")note(160,0,.18,"sawtooth",.07);if(s==="fin")[523,659,784,1046,1318].forEach((f,i)=>note(f,i*.13,.3,"triangle",.14))}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
let veille=null;async function resterAllume(){try{if(navigator.wakeLock)veille=await navigator.wakeLock.request("screen")}catch(e){}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO={croix:svg('<path d="M6 6l12 12M18 6L6 18"/>'),pause:svg('<path d="M9 5v14M15 5v14"/>'),annule:svg('<path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2"/>'),reg:svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>'),livre:svg('<path d="M12 6c-2-1.6-4.5-2-8-2v14c3.5 0 6 .4 8 2 2-1.6 4.5-2 8-2V4c-3.5 0-6 .4-8 2zM12 6v14"/>'),coupe:svg('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>'),tel:svg('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.500h2"/>')};
const FOX='<img class="fox" src="images/renard.png" alt="">',mot=(z,t)=>`<b class="cz ${z}">${t||NOMZ[z]}</b>`;
const nomBonus=b=>b.t==="renard"?"Tête de renard":b.t==="relance"?"Une relance":b.t==="plus"?"Une action +1":b.t==="choix"?"Bonus au choix":b.t==="croix"?{yellow:"Croix jaune",blue:"Croix bleue",green:"Croix verte"}[b.c]:`Un ${b.v} en ${NOMZ[b.c]}`;

/* =================== 2. LE MENU =================== */
const MODES={solo:["SOLO","Bats ton record",'<g fill="#4da3ff"><circle cx="24" cy="15" r="8"/><path d="M6 42c2-10 9-15 18-15s16 5 18 15z"/></g>'],robots:["DÉFI","1 à 3 robots",'<g fill="#b06bff"><circle cx="24" cy="13" r="7"/><circle cx="10" cy="19" r="5.5"/><circle cx="38" cy="19" r="5.5"/><path d="M10 42c1.5-9 7-13 14-13s12.5 4 14 13z"/><path d="M1 40c1-7 4.5-10.5 9-11.500C8.5 33 8 36.5 8.5 40zM47 40c-1-7-4.5-10.5-9-11.5 1.5 4.5 2 8 1.5 11.500z"/></g>'],amis:["AMIS","2 à 4 joueurs",'<g fill="#ff9a3a"><circle cx="17" cy="14" r="7"/><circle cx="33" cy="16" r="6"/><path d="M3 42c1.5-9.5 7-14 14-14s12.5 4.5 14 14z"/><path d="M33 28c6 .5 10.5 5 12 14h-9c-.5-6-1.5-10.5-3-14z"/></g>']};
const ROBOTS=["Véra","Hugo","Léa"],nomAmi=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
let salon=false;
function accueil(){
 P=null;$("fx").classList.remove("on");salon=R.mode==="amis"&&NET.actif&&NET.hote;const s=lire("rr_partie",null),ok=s&&Date.now()-s.maj<6048e5;
 $("app").className="menu";$("app").innerHTML=`<a class="rond sortie" href="../" aria-label="Tous les jeux">${ICO.croix}</a><div class="haut">${FOX}<div class="kicker">LE JEU DE DÉS</div><h1 class="titre"><span class="t1">RUSÉ</span><span class="t2">RENARD</span></h1><span class="devise">Six dés, cinq couleurs, un renard</span></div>
 <img class="photo" src="images/des.webp" alt="Les six dés translucides sur le plateau d’argent">
 <div class="modes">${Object.keys(MODES).map(m=>`<button class="mode ${R.mode===m?"on":""}" aria-pressed="${R.mode===m}" onclick="choisirMode('${m}')"><svg viewBox="0 0 48 48" aria-hidden="true">${MODES[m][2]}</svg><b>${MODES[m][0]}</b><span>${MODES[m][1]}</span></button>`).join("")}</div>
 <div class="opts" id="opts"></div>
 <button class="grosb" onclick="commencer()"><i>▶</i>JOUER</button>${ok?`<button class="nuitb" onclick="reprendre()">↻ Reprendre la partie en cours (manche ${s.m||1})</button>`:""}
 <nav class="pied"><button onclick="reglages()"><span class="rond">${ICO.reg}</span>Réglages</button><button onclick="regles()"><span class="rond">${ICO.livre}</span>Règles</button><button onclick="succes()"><span class="rond">${ICO.coupe}</span>Succès</button><button onclick="demanderCode()"><span class="rond">${ICO.tel}</span>Rejoindre</button></nav>`;
 options();
}
/* Le menu rétrécit un peu, si besoin, pour tenir entier sur l'écran */
function tenirMenu(){const a=$("app"),f=a.querySelector(".photo");if(!f)return;let k=1;a.style.setProperty("--k",1);f.classList.remove("cache");const large=matchMedia("(min-aspect-ratio:11/10)").matches;if(!large&&f.offsetHeight<46)f.classList.add("cache");while(a.scrollHeight>a.clientHeight+1&&k>.6){k-=.03;a.style.setProperty("--k",k)}}
function choisirMode(m){R.mode=m;garderR();bruit("clic");if(m!=="amis"&&NET.actif)fermerCanal("ferme");accueil();diffuser()}
const seg=(cle,l)=>`<div class="seg">${l.map(([v,t])=>`<button class="${R[cle]===v?"on":""}" onclick="regler('${cle}',${typeof v==="string"?`'${v}'`:v})">${t}</button>`).join("")}</div>`;
function regler(c,v){R[c]=v;garderR();bruit("clic");options();diffuser()}
function options(){
 const o=$("opts"),n=R.mode==="robots"?R.robots+1:R.joueurs,rec=STATS().record;if(!o)return;
 if(R.mode==="solo")o.innerHTML=`<p>6 manches. ${rec?`Ton record : <b>${rec} points</b>`:"À partir de <b>200 points</b>, c’est un superbe résultat."}</p>`;
 else if(R.mode==="robots")o.innerHTML=`<div class="li">Robots ${seg("robots",[[1,"1"],[2,"2"],[3,"3"]])}</div><div class="li">Niveau ${seg("niveau",[["facile","Facile"],["normal","Moyen"],["expert","Fort"]])}</div><p>${MANCHES[n]} manches à ${n} joueurs</p>`;
 else{o.innerHTML=`<div class="li">Joueurs ${seg("joueurs",[[2,"2"],[3,"3"],[4,"4"]])}</div><div class="noms">${Array.from({length:R.joueurs},(_,i)=>`<input data-nom="${i}" maxlength="12" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}">`).join("")}</div><button class="nuitb" id="btel" onclick="fenTel()"></button>`;
  o.querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(options.t);options.t=setTimeout(diffuser,400)});majTel()}
 tenirMenu();
}
function commencer(){
 const m=R.mode,n=m==="solo"?1:m==="robots"?R.robots+1:R.joueurs,moi=(R.noms[0]||"").trim()||"Toi";
 const noms=m==="amis"?Array.from({length:n},(_,i)=>nomAmi(i)):[moi].concat(ROBOTS.slice(0,n-1));if(new Set(noms.map(x=>x.toLowerCase())).size<n)return toast("Deux joueurs ont le même prénom");
 lancerPartie({id:Date.now(),mode:m,n,niveau:m==="robots"?R.niveau:null,noms,graine:Math.floor(Math.random()*4294967295)});
}
function lancerPartie(cfg){bruit("clic");resterAllume();fermer();P=nouvelle(cfg,[],1);avancer()}
async function reprendre(){const s=lire("rr_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);resterAllume();P=nouvelle(s.cfg,s.J,s.ver||1);avancer()}

/* =================== 3. FAIRE AVANCER LA PARTIE ===================
   P.J est le journal : la liste des réponses données depuis le début.
   Pour reprendre ou annuler, on rejoue simplement le journal, sans animation. */
let P=null;
function nouvelle(cfg,J,ver){salon=false;return{cfg,J:J.slice(),ver,pas:0,direct:!J.length,hist:[],G:null,r:null,vue:0,msg:"",sel:null,vite:false,forces:{},dernier:-1,gen:partie(cfg)}}
const robotJ=j=>P.cfg.mode==="robots"&&j>0,invite=()=>NET.actif&&!NET.hote;
/* Qui répond pour ce joueur : ce téléphone, un robot, ou un téléphone relié ? */
const aTel=j=>NET.actif&&NET.hote&&presents(j).length>0&&!P.forces[j];
const ici=j=>!robotJ(j)&&(invite()?NET.eq===j:!aTel(j));
const nomJ=j=>P.cfg.noms[j],moiSeul=()=>P.cfg.mode!=="amis"||invite();
let reveil=null;function passerPause(){if(reveil)reveil()}
function attendre(ms){if(calme())ms*=.35;if(P&&P.vite)ms=Math.min(ms,60);return new Promise(ok=>{const t=setTimeout(fin,ms);function fin(){clearTimeout(t);if(reveil===fin)reveil=null;ok()}reveil=fin})}
async function avancer(val){
 const p=P;p.r=null;p.sel=null;
 for(;;){
  const x=p.gen.next(val);val=undefined;
  if(x.done){terminer();return}
  const y=x.value;
  if(y.ev){if(y.ev==="debut"){p.G=y.G;continue}if(y.ev==="fin")continue;if(!p.direct)continue;await animer(y);if(P!==p)return;continue}
  p.r=y;
  if(p.pas<p.J.length){const a=verifier(p.G,y,p.J[p.pas]);if(a==null)return erreurPartie();p.hist.push({j:y.j,jets:p.G.jets});p.pas++;val=a;p.r=null;continue}
  // le journal est entièrement rejoué : à partir d'ici, tout s'anime
  for(const k in p.forces)if(+k!==y.j)delete p.forces[k];
  p.direct=true;if(ici(y.j))p.vite=false;p.vue=invite()&&NET.eq>=0&&y.j!==NET.eq&&p.G.phase!=="passif"?p.G.acteur:y.j;p.msg=question(y);dessiner();
  if(robotJ(y.j)){await attendre(y.q==="lancer"?550:850);if(P!==p)return;repondre(robot(p.G,y,p.cfg.niveau))}
  return;
 }
}
function erreurPartie(){ecrire("rr_partie",null);toast("Cette partie n’est plus lisible, désolé",4000);accueil()}
/* Une réponse est donnée : on la note au journal et la partie continue */
function repondre(a){
 if(!P||!P.r)return;const ok=verifier(P.G,P.r,a);if(ok==null)return;const c=typeof ok==="object"?{d:ok.d,z:ok.z,c:ok.c}:ok;
 if(invite()){P.attendu=P.r;P.r=null;P.sel=null;P.msg="C’est envoyé…";dessiner();demander({k:"coup",i:P.pas,ver:P.ver,a:c});return}
 P.J.push(c);P.hist.push({j:P.r.j,jets:P.G.jets});P.pas++;garder();diffuser();avancer(ok);
}
function garder(){if(P&&!invite()&&P.G)ecrire("rr_partie",P.fini?null:{cfg:P.cfg,J:P.J,ver:P.ver,m:P.G.manche,maj:Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
/* Annuler : permis tant qu'aucun dé n'a été lancé depuis, et seulement pour son propre choix */
function annulable(j){if(!P||!P.r||!P.hist.length)return false;const h=P.hist[P.hist.length-1];return h.jets===P.G.jets&&!robotJ(h.j)&&(j==null?ici(h.j):h.j===j)}
function annuler(){if(!annulable())return;bruit("clic");if(invite())return demander({k:"annuler",ver:P.ver,i:P.pas});retour()}
function retour(){const v=P;P=nouvelle(v.cfg,v.J.slice(0,-1),v.ver+1);P.dernier=v.dernier;P.forces=v.forces;garder();diffuser();avancer()}

/* =================== 4. DESSINER =================== */
const POINTS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]},TOURNE={1:"rotateY(0deg)",2:"rotateX(-90deg)",3:"rotateY(-90deg)",4:"rotateY(90deg)",5:"rotateX(90deg)",6:"rotateY(180deg)"};
const face=v=>`<span class="fa f${v}">${Array.from({length:9},(_,i)=>POINTS[v].includes(i)?'<span class="pt"></span>':"<span></span>").join("")}</span>`;
const CUBE=[1,2,3,4,5,6].map(face).join("");
const permis=d=>{const r=P.r;return r&&r.permis&&r.permis.includes(d)};
const options1=d=>P.r.q==="egalite"?[1]:optionsDe(P.G.joueurs[P.r.j],d,P.G.des);
function deHTML(d){
 const G=P.G,v=G.des[d],e=G.etat[d],r=P.r,act=r&&r.permis&&ici(r.j);let c="dw "+d+" "+e;
 if(act)c+=P.sel===d?" choisi":permis(d)&&options1(d).length?" prend":" terne";
 const t=P.sel===d?"Où ?":e==="garde"?(G.mode==="solo"&&G.phase==="passif"?"Réserve":"★ Gardé"):e==="plateau"?"Plateau":"";
 return `<div class="${c}"><button class="de ${d}" data-de="${d}" aria-label="Dé ${NOMZ[d]} : ${v}${t?", "+t:""}">${d==="blue"?`<span class="so">= ${G.des.blue+G.des.white}</span>`:""}<span class="pen"><span class="cube" style="transform:${TOURNE[v]}">${CUBE}</span></span></button><small>${t}</small></div>`;
}
const bonus=(b,ok)=>`<span class="bo ${b.t==="renard"?"rn":b.c||""} ${ok?"ok":""}" title="${esc(nomBonus(b))}">${b.t==="renard"?FOX:b.t==="relance"?"↻":b.t==="plus"?"+1":b.t==="croix"?"✕":b.v}</span>`;
/* Les cases que le joueur peut toucher maintenant : « cible » (il doit choisir) ou « peut » (aide) */
function casesPermises(){
 const r=P.r,m={};if(!r||!ici(r.j)||P.vue!==r.j)return m;
 if(r.q==="bonus")r.l.forEach(o=>m[o.z+o.c]="cible");
 else if(r.q==="de"||r.q==="plus"){if(P.sel)optionsDe(P.G.joueurs[r.j],P.sel,P.G.des).forEach(o=>m[o.z+o.c]="cible");else if(R.aide)optionsDes(P.G.joueurs[r.j],r.permis,P.G.des).forEach(o=>m[o.z+o.c]="peut")}
 return m;
}
function feuilleHTML(p,j){
 const f=p.f,s=scores(f),m=casesPermises();
 const cel=(z,c,t,cl,plus)=>`<button class="c ${cl||""} ${m[z+c]||""} ${p.der&&p.der.z===z&&p.der.c===c&&P.neuf===j?"neuf":""}" data-z="${z}" data-c="${c}">${t}${plus||""}</button>`;
 const ent=z=>`<button class="ent" data-aide="${z}" aria-label="Zone ${NOMZ[z]}, ${s[z]} points, voir la règle"><span class="zd"></span><b>${{yellow:"JAUNE",blue:"BLEU",green:"VERT",orange:"ORANGE",purple:"VIOLET"}[z]}</b><span>★ ${s[z]}</span></button>`;
 let y="",b="";for(let r=0;r<4;r++){for(let c=0;c<4;c++){const i=r*4+c,g=JAUNE[i];y+=g?cel("yellow",i,g,f.yellow[i]?"ok x":""):'<span class="c fixe">✕</span>'}y+=bonus(JAUNE_LIGNES[r],[0,1,2,3].every(c=>f.yellow[r*4+c]))}
 y+=JAUNE_PTS.map((v,c)=>`<span class="pts ${colJaune(f,c)?"ok":""}">${v}</span>`).join("")+bonus(JAUNE_DIAG,[0,5,10,15].every(i=>f.yellow[i]));
 const a=x=>x===null||f.blue.includes(x);BLEU.forEach((l,r)=>{l.forEach(v=>b+=v===null?'<span class="c vide"></span>':cel("blue",v,v,f.blue.includes(v)?"ok x":""));b+=bonus(BLEU_LIGNES[r],l.every(a))});b+=BLEU_COLS.map((x,c)=>bonus(x,BLEU.every(l=>a(l[c])))).join("")+"<span></span>";
 const nb=f.blue.length;b+=`<span class="info">${nb>10?"Zone complète !":`${nb+1}ᵉ croix : ${pl(BLEU_PTS[nb+1],"point")}`.replace("1ᵉ croix",nb?(nb+1)+"ᵉ croix":"1ʳᵉ croix")}</span>`;
 const piste=z=>{const n=longueur(f,z);let h="";for(let i=0;i<11;i++){const ok=i<n,cl=(ok?"ok":"")+(i===n?" suiv":"");h+=z==="green"?cel(z,i,"≥"+VERT[i],cl+(ok?" x":"")):z==="orange"?cel(z,i,ok?f.orange[i]*FOIS[i]:"",cl,FOIS[i]>1?`<em>×${FOIS[i]}</em>`:""):cel(z,i,ok?f.purple[i]:"",cl)}
  for(let i=0;i<11;i++)h+=PISTE[z][i]?bonus(PISTE[z][i],i<n):"<span></span>";return `<div class="zone ligne ${z}">${ent(z)}<div class="pi">${h}</div></div>`};
 return `<div class="duo"><div class="zone yellow">${ent("yellow")}<div class="gr">${y}</div></div><div class="zone blue">${ent("blue")}<div class="gr">${b}</div></div></div>${["green","orange","purple"].map(piste).join("")}`;
}
function dessiner(){
 if(!P||!P.G)return;const G=P.G,p=G.joueurs[P.vue],t=total(p),r=P.r,moi=r&&ici(r.j),multi=G.n>1,q=r?G.joueurs[r.j]:G.joueurs[G.acteur];
 $("app").className="";$("app").style.removeProperty("--k");
 const etape={bonus:"BONUS DE MANCHE",actif:G.lancer?`LANCER ${G.lancer} / 3`:"À TOI",passif:"PLATEAU D’ARGENT",plus:"ACTION +1",fin:"FIN"}[G.phase]||"";
 $("app").innerHTML=`<div id="jeu" class="${multi?"multi":""}"><div id="gauche"><div class="barre"><button class="rond" onclick="pause()" aria-label="Pause">${ICO.pause}</button><div class="mi"><b>Manche ${G.manche} / ${G.manches}</b><small>${etape}</small></div><button class="rond" onclick="annuler()" aria-label="Annuler mon dernier choix" ${annulable()?"":"disabled"}>${ICO.annule}</button><div class="score" aria-label="${t.total} points, ${pl(p.renards,"renard")}"><i>★</i>${t.total}${FOX}<small>${p.renards}</small></div></div>
 ${multi?`<div class="jetons">${G.joueurs.map((x,i)=>`<button class="jeton ${i===P.vue?"vu":""} ${i===G.acteur?"joue":""}" data-vue="${i}"><span>${esc(nomJ(i))}</span><b>${total(x).total}</b></button>`).join("")}</div>`:""}
 <div class="argent"><div class="des">${DES.map(deHTML).join("")}</div></div><div id="msg" role="status"><span>${P.msg}</span></div>${boutons(r,moi,q)}</div>
 <div id="feuille">${feuilleHTML(p,P.vue)}</div></div>${passage(r,moi)}`;
 // sur un écran debout, les boutons vont tout en bas, sous la feuille
 if(!matchMedia("(min-aspect-ratio:11/10)").matches)$("jeu").appendChild($("bas"));
 if(r&&r.q==="ordre")demanderOrdre();
}
let largeAvant=null;addEventListener("resize",()=>{const l=matchMedia("(min-aspect-ratio:11/10)").matches;if(l!==largeAvant){largeAvant=l;if(P&&P.G&&$("jeu"))dessiner()}if(!P)tenirMenu()});
function boutons(r,moi,q){
 let main="…",dis=true,doux=false;
 if(r&&!moi){if(robotJ(r.j)){main="Accélérer ▶▶";dis=false;doux=true}else{main=invite()?"Au tour de "+esc(nomJ(r.j)):"Jouer pour "+esc(nomJ(r.j));dis=invite();doux=true}}
 else if(!r&&P.anime){main="Passer ▶▶";dis=false;doux=true}
 else if(r){if(r.q==="lancer"){main=r.l.length===6?"Lancer les 6 dés":r.l.length===1?"Lancer le dernier dé":`Lancer les ${r.l.length} dés`;dis=false}
  else if(P.sel){main="Autre dé";dis=false;doux=true}
  else if(r.q==="plus"){main="Garder mes +1";dis=false;doux=true}
  else if(r.q==="de"){main=r.passif?"Ne rien prendre":r.t<3?"Perdre ce lancer":"Ne rien garder";dis=false;doux=optionsDes(q,r.permis,P.G.des).length>0}
  else main="Touche la feuille"}
 const rel=r&&moi&&r.q==="de"&&r.relance;
 return `<div id="bas"><button class="act ${rel?"":"off"}" onclick="relancer()"><span>Relancer</span><b>↻ ${q.relances}</b></button><button id="main" class="${doux?"doux":""}" ${dis?"disabled":""} onclick="principal()">${main}</button><button class="act v ${q.plus?"":"off"}" onclick="infoPlus()"><span>Dé en plus</span><b>+1 × ${q.plus}</b></button></div>`;
}
/* « Passe le téléphone » : seulement quand plusieurs personnes partagent ce téléphone */
function passage(r,moi){
 if(!r||!moi||P.cfg.mode!=="amis"||invite()||P.dernier===r.j)return"";const n=P.cfg.noms.filter((_,j)=>ici(j)).length;if(n<2){P.dernier=r.j;return""}
 return `<div class="passe">${FOX}<p>Passe le téléphone à</p><h2>${esc(nomJ(r.j))}</h2><p>${P.G.phase==="passif"?`${esc(nomJ(P.G.actif))} a fini : choisis un dé laissé sur le plateau d’argent.`:P.G.phase==="bonus"?"C’est l’heure du bonus de la 4ᵉ manche.":P.G.phase==="plus"?"Tu peux utiliser une action +1.":"À toi de lancer les dés !"}</p><button class="grosb" onclick="P.dernier=${r.j};dessiner()">C’est moi</button></div>`;
}
/* La phrase affichée pour chaque question */
function question(r){
 const G=P.G,p=G.joueurs[r.j],n=esc(nomJ(r.j)),a=ici(r.j);
 if(!a)return robotJ(r.j)?`<b>${n}</b> réfléchit…`:`Au tour de <b>${n}</b>.`;
 if(r.q==="lancer")return r.solo?"Au plateau d’argent : lance les 6 dés, les <b>3 plus faibles</b> seront à prendre.":r.t===1?(moiSeul()?"À toi de jouer !":`<b>${n}</b>, à toi de jouer !`)+" Lance les 6 dés.":`${r.t===2?"Deuxième":"Dernier"} lancer avec ${r.l.length>1?"les dés restants":"le dé restant"}.`;
 if(r.q==="ordre")return "Plusieurs bonus ! Lequel places-tu <b>en premier</b> ?";
 if(r.q==="egalite")return `Égalité à ${G.des[r.permis[0]]} : choisis ${r.reste>1?r.reste+" dés":"le dé"} à poser sur le <b>plateau d’argent</b>.`;
 if(r.q==="bonus")return r.b.t==="choix"?"Bonus de manche : une <b>croix</b> en jaune, bleu ou vert, ou un <b>6</b> en orange ou violet. Touche la case.":`${nomBonus(r.b)} : touche la case de ton choix.`;
 if(!optionsDes(p,r.permis,G.des).length)return "Aucun dé ne peut servir. "+(r.relance?"Relance, ou perds ce lancer.":r.t<3?"Ce lancer est perdu, mais pas le suivant.":"Le tour est fini.");
 if(r.q==="plus")return `Action <b>+1</b> : reprends n’importe quel dé, ou garde-la pour plus tard.`;
 if(r.passif)return r.secours?"Rien d’utile sur le plateau : prends un dé <b>gardé"+(G.mode==="solo"?" en réserve":" par "+esc(nomJ(G.actif)))+"</b>.":"Prends un dé du <b>plateau d’argent</b>.";
 return `Garde un dé. Les dés <b>plus faibles</b> partiront sur le plateau.`;
}

/* =================== 5. LES GESTES DU JOUEUR =================== */
function pourquoi(d){
 const G=P.G,f=G.joueurs[P.r.j].f,v=G.des[d];if(!permis(d))return G.etat[d]==="plateau"&&!P.r.passif?"Ce dé est déjà sur le plateau d’argent":G.etat[d]==="garde"?"Ce dé est déjà pris":"Ce dé ne peut pas servir ici";
 if(d==="yellow")return `Les deux ${v} jaunes sont déjà cochés`;if(d==="blue")return `Bleu + blanc = ${G.des.blue+G.des.white}, déjà coché`;if(d==="green")return f.green>10?"La zone verte est pleine":`En vert, il faut au moins ${VERT[f.green]}`;
 if(d==="purple")return f.purple.length>10?"La zone violette est pleine":`En violet, il faut plus que ${f.purple[f.purple.length-1]}`;return d==="orange"?"La zone orange est pleine":"Le blanc ne va nulle part pour l’instant";
}
function toucherDe(d){
 const r=P.r;if(!r||!r.permis||!ici(r.j))return;P.vue=r.j;
 if(r.q==="egalite"){if(permis(d)){bruit("prend");repondre(d)}return}
 const l=permis(d)?optionsDe(P.G.joueurs[r.j],d,P.G.des):[];
 if(!l.length){toast(pourquoi(d));bruit("faux");const e=document.querySelector(`[data-de="${d}"]`);e.classList.remove("non");e.offsetWidth;e.classList.add("non");return}
 bruit("prend");vibrer(10);if(l.length===1)return repondre(l[0]);
 if(P.sel===d){P.sel=null;P.msg=question(r)}else{P.sel=d;P.msg=d==="white"?`Le blanc est un joker : touche une <b>case dorée</b>, dans la couleur de ton choix.`:"Touche la <b>case dorée</b> à cocher."}dessiner();
}
function toucherCase(z,c){
 const r=P.r;if(!r||!ici(r.j)||P.vue!==r.j)return;let l=[];
 if(r.q==="bonus")l=r.l.filter(o=>o.z===z&&o.c===c);
 else if(r.q==="de"||r.q==="plus"){l=optionsDes(P.G.joueurs[r.j],P.sel?[P.sel]:r.permis,P.G.des).filter(o=>o.z===z&&o.c===c);if(l.length>1)return toast(z==="blue"?"Avec le dé bleu ou le blanc ? Touche d’abord le dé.":"Deux dés vont ici : touche d’abord le dé.")}
 if(l.length){bruit("prend");vibrer(10);repondre(l[0])}
}
function principal(){
 const r=P.r;if(!r||robotJ(r.j)){P.vite=true;passerPause();return}
 if(!ici(r.j)){if(!invite()){const n=esc(nomJ(r.j));fenetre(`<h2>Jouer pour ${n} ?</h2><p style="text-align:center">À utiliser si son téléphone ne répond plus. Son prochain tour reviendra sur son téléphone.</p><button class="grosb" onclick="jouerPour(${r.j})">Jouer ce tour</button><button class="nuitb" onclick="fermer()">Attendre ${n}</button>`)}return}
 if(r.q==="lancer")return repondre(1);if(P.sel){P.sel=null;P.msg=question(r);return dessiner()}if(r.q==="plus"||r.q==="de")repondre("non");
}
function jouerPour(j){fermer();if(!P||!P.r||P.r.j!==j)return;P.forces[j]=true;P.msg=question(P.r);dessiner()}
function relancer(){const r=P.r;if(r&&ici(r.j)&&r.q==="de"&&r.relance)return repondre("relance");toast("Une relance sert pendant ton tour, juste après un lancer. Tu en gagnes avec les cases ↻.",3400)}
function infoPlus(){toast("À la fin d’un tour, chaque +1 permet de reprendre un dé, même du plateau. Tu en gagnes avec les cases +1.",3800)}
document.addEventListener("click",e=>{
 if(!P||!P.G)return;let x;if(x=e.target.closest("[data-de]"))return toucherDe(x.dataset.de);if(x=e.target.closest(".c[data-z]"))return toucherCase(x.dataset.z,+x.dataset.c);
 if(x=e.target.closest("[data-vue]")){P.vue=+x.dataset.vue;return dessiner()}if(x=e.target.closest("[data-aide]"))aideZone(x.dataset.aide);
});
/* Quand plusieurs bonus tombent ensemble, on choisit l'ordre dans une petite fenêtre */
function demanderOrdre(){const r=P.r;if(!r||r.q!=="ordre"||!ici(r.j)||$("app").querySelector(".passe"))return;fenetre(`<h2>${r.choix.length} bonus à placer !</h2><p style="text-align:center">Lequel en premier ?</p>${r.choix.map((b,i)=>`<button class="grosb" data-ordre="${i}">${esc(nomBonus(b))}</button>`).join("")}`);$("fen").querySelectorAll("[data-ordre]").forEach(b=>b.onclick=()=>{fermer();repondre(+b.dataset.ordre)})}

/* =================== 6. LES ANIMATIONS =================== */
async function animer(y){
 const p=P,G=p.G,j=y.j,n=j!=null?esc(nomJ(j)):"",moi=j!=null&&ici(j)&&moiSeul();p.r=null;p.sel=null;p.anime=true;if(j!=null)p.vue=j;p.neuf=-1;const dit=(a,b)=>moi?a:`<b>${n}</b> ${b}`;
 if(y.ev==="manche"){const b=y.m===2?"Chacun gagne une action +1":y.m<4?"Chacun gagne une relance":y.m===4?"Chacun place un bonus au choix":y.m===G.manches?"La dernière !":"";p.msg=`<b>Manche ${y.m}</b>${b?". "+b+".":""}`;if(p.r==null&&P.cfg.n===1)p.vue=0;dessiner();bruit("bonus");await effet("Manche "+y.m,b||"C’est parti !",1500)}
 else if(y.ev==="tour"){G.lancer=1;p.msg=dit("À toi de jouer !","prend les dés.");if(!moi&&!ici(j)){dessiner();await attendre(500)}}
 else if(y.ev==="des"){p.msg=y.relance?dit("Tu relances !","relance !"):dit("Les dés roulent…","lance les dés…");dessiner();bruit("des");vibrer(20);rouler(y.l);await attendre(calme()?50:900)}
 else if(y.ev==="note"){
  const o=y.o,v=o.z==="orange"&&FOIS[o.c]>1?`${o.v} × ${FOIS[o.c]} = ${o.v*FOIS[o.c]}`:o.v,quoi=o.z==="yellow"||o.z==="blue"?`le ${o.v} ${mot(o.z)}`:o.z==="green"?`une case ${mot("green","verte")}`:`${v} en ${mot(o.z)}`,vb=o.z==="orange"||o.z==="purple"?["Tu inscris","inscrit"]:["Tu coches","coche"];
  p.msg=(y.b?"Bonus ! ":"")+dit(vb[0]+" "+quoi+".",vb[1]+" "+quoi+".");p.neuf=j;dessiner();const z=document.querySelector("#feuille .zone."+o.z);if(z)z.classList.add("bat");bruit(y.b?"bonus":"prend");await attendre(ici(j)?650:1150)}
 else if(y.ev==="bonus"){const b=y.b;p.msg=dit("Bonus : ","gagne : ")+`<b>${esc(nomBonus(b).toLowerCase())}</b>.`;dessiner();bruit(b.t==="renard"?"renard":"bonus");
  if(ici(j)){const c=G.joueurs[j].chaine;await effet(b.t==="renard"?"RENARD !":c>1?"EN CHAÎNE !":"BONUS !",b.t==="renard"?"Il vaudra ta zone la plus faible":nomBonus(b),b.t==="choix"?1:950)}else await attendre(900)}
 else if(y.ev==="perdu"){p.msg=`${esc(nomBonus(y.b))} : aucune case possible, bonus perdu.`;dessiner();bruit("faux");await attendre(1300)}
 else if(y.ev==="perduLancer"){p.msg=dit("Lancer perdu.","ne garde aucun dé.");dessiner();await attendre(700)}
 else if(y.ev==="rien"){p.msg=dit("Aucun dé ne peut te servir cette fois.","ne peut prendre aucun dé.");dessiner();await attendre(1500)}
 else if(y.ev==="plateau"){p.msg="Les 3 plus faibles sont sur le <b>plateau d’argent</b>.";dessiner();await attendre(600)}
 p.anime=false;
}
function rouler(l){if(calme())return;l.forEach((d,i)=>{const b=document.querySelector(`[data-de="${d}"]`),c=b&&b.querySelector(".cube");if(!c||!c.animate)return;const x=400+Math.random()*360,y=400+Math.random()*360;
 c.animate([{transform:`rotateX(${x}deg) rotateY(${y}deg)`},{transform:`rotateX(${x*.4}deg) rotateY(${y*.45}deg)`,offset:.55},{transform:TOURNE[P.G.des[d]]}],{duration:720,delay:i*35,easing:"cubic-bezier(.15,.85,.25,1)",fill:"backwards"});b.animate([{transform:"translateY(0)"},{transform:"translateY(-18px) scale(1.07)",offset:.38},{transform:"translateY(0)"}],{duration:720,delay:i*35})})}
async function effet(g,s,ms){if(calme()||P.vite||ms<50)return attendre(Math.min(ms,500));$("fx-g").textContent=g;$("fx-s").textContent=s;const f=$("fx");f.querySelector(".p").textContent=/^Manche/.test(g)?"RUSÉ RENARD":"";f.classList.remove("on");f.offsetWidth;f.classList.add("on");await attendre(ms);f.classList.remove("on")}
function confettis(){if(calme())return;for(let i=0;i<70;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#ffd93c","#4da3ff","#3fe08a","#ffb03a","#b06bff","#ff3b30"][i%6]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}

/* =================== 7. FIN DE PARTIE, SCORES ET SUCCÈS =================== */
const STATS=()=>Object.assign({parties:0,record:0,victoires:0,renards:0,ok:{},derniers:[]},lire("rr_stats",{}));
const RANGS=[[280,"Le roi des renards !"],[260,"Un coup de maître !"],[240,"Quel flair !"],[220,"Chapeau bas !"],[200,"Superbe résultat !"],[180,"Très beau score !"],[160,"Pas mal du tout !"],[140,"Bien joué !"],[0,"Le renard attend ta revanche…"]];
const rang=t=>RANGS.find(r=>t>=r[0])[1];
const SUCCES=[["premier","🎲","Première partie","Terminer une partie",()=>true],["tanniere","🦊","La tanière","Récolter 4 renards dans une partie",p=>p.renards>3],["chaine","🔗","Réaction en chaîne","Enchaîner 4 bonus d’un seul coup",p=>p.record>3],["jaune","💛","Tout jaune","Finir les 4 colonnes jaunes",(p,t)=>t.z.yellow===60],["bleu","💙","Grand bleu","Cocher les 11 cases bleues",(p,t)=>t.z.blue===56],["piste","🏁","Au bout de la piste","Remplir une piste verte, orange ou violette",p=>["green","orange","purple"].some(z=>longueur(p.f,z)>10)],["equilibre","⚖️","L’équilibre","Au moins 25 points dans chaque zone",(p,t)=>t.min>24],["deuxcents","🌟","Le cap des 200","Marquer 200 points ou plus",(p,t)=>t.total>199],["fort","🤖","Plus rusé que la machine","Battre un robot de niveau Fort",(p,t,g,c)=>g&&c.mode==="robots"&&c.niveau==="expert"]];
function terminer(){
 const p=P,G=p.G,l=G.joueurs.map((x,j)=>({j,...total(x)})),o=l.slice().sort((a,b)=>b.total-a.total||b.mieux-a.mieux),g=o.filter(x=>x.total===o[0].total&&x.mieux===o[0].mieux),deja=p.fini;p.fini=true;p.r=null;p.vue=o[0].j;p.msg="La partie est terminée.";garder();dessiner();
 let neufs=[],rec=false;const s=STATS(),miens=invite()?[NET.eq]:p.cfg.mode==="amis"?[]:[0];
 if(!deja&&!p.compte){p.compte=true;s.parties++;for(const j of miens)if(G.joueurs[j]){const x=l[j],gg=g.length===1&&g[0].j===j&&G.n>1;s.renards+=G.joueurs[j].renards;if(gg)s.victoires++;if(G.n===1&&x.total>s.record){rec=s.record>0;s.record=x.total}SUCCES.forEach(q=>{if(!s.ok[q[0]]&&q[4](G.joueurs[j],x,gg,p.cfg)){s.ok[q[0]]=1;neufs.push(q)}})}
  s.derniers.unshift({d:Date.now(),t:o.map(x=>nomJ(x.j)+" "+x.total).join(" · ")});s.derniers=s.derniers.slice(0,10);ecrire("rr_stats",s)}
 const gagne=miens.length&&g.some(x=>miens.includes(x.j)),titre=G.n===1?o[0].total+" points":g.length>1?"Égalité !":miens.includes(g[0].j)&&P.cfg.mode==="robots"?"Tu gagnes !":esc(nomJ(g[0].j))+" gagne !";
 const lig=(z,t,f)=>`<div class="${z}"><span>${t}</span>${l.map(f).join("")}</div>`;
 fenetre(`<div class="finh"><div class="kicker">PARTIE TERMINÉE</div><h2>${titre}</h2><p>${G.n===1?(rec?"Nouveau record ! ":"")+rang(o[0].total):g.length>1?"Victoire partagée, même à la meilleure zone.":gagne||p.cfg.mode==="amis"?(o[0].total>139?rang(o[0].total):"Avec "+o[0].total+" points"):"La revanche ?"}</p></div><img class="coupe" src="images/trophee.webp" alt="Trophée doré au renard">
 <div class="tab ${G.n>2?"serre":""}" style="--n:${G.n}">${G.n>1?`<div class="nm"><span></span>${l.map(x=>`<span class="${g.includes(x)?"g":""}">${esc(nomJ(x.j))}</span>`).join("")}</div>`:""}${ZONES.map(z=>lig(z,{yellow:"Jaune",blue:"Bleu",green:"Vert",orange:"Orange",purple:"Violet"}[z],x=>`<span>${x.z[z]}</span>`)).join("")}<div style="--zc:#ff5040"><span>Renards</span>${l.map(x=>`<span>${G.n>2?x.renards:`${G.joueurs[x.j].renards} × ${x.min} = ${x.renards}`}</span>`).join("")}</div><div class="tt"><span>Total</span>${l.map(x=>`<span>${x.total}</span>`).join("")}</div></div>
 ${neufs.length?`<h3>Succès débloqué${neufs.length>1?"s":""}</h3>${neufs.map(q=>`<div class="succes"><i>${q[1]}</i><span><b>${q[2]}</b>${q[3]}</span></div>`).join("")}`:""}
 ${invite()?'<p style="text-align:center;margin-top:12px">La revanche se lance sur le téléphone principal.</p>':'<button class="grosb" onclick="rejouer()">Rejouer</button>'}<button class="nuitb" onclick="fermer()">Voir les feuilles</button><button class="nuitb" onclick="quitter()">Retour au menu</button>`);
 bruit("fin");if(gagne||p.cfg.mode==="amis")confettis();
}
function rejouer(){const c=P.cfg;lancerPartie(Object.assign({},c,{id:Date.now(),graine:Math.floor(Math.random()*4294967295)}));diffuser()}
function quitter(){fermer();if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}
function pause(){
 if(P&&P.fini)return fenetre(`<h2>Partie terminée</h2>${invite()?"":'<button class="grosb" onclick="rejouer()">Rejouer</button>'}<button class="nuitb" onclick="fermer()">Voir les feuilles</button><button class="nuitb" onclick="quitter()">Retour au menu</button>`);
 fenetre(`<h2>Pause</h2><button class="grosb" onclick="fermer()">Reprendre</button>${P.cfg.mode==="amis"&&!invite()?'<button class="nuitb" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="nuitb" onclick="regles()">Règles du jeu</button><button class="nuitb" onclick="reglages()">Réglages</button><button class="nuitb" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`);
}
function succes(){
 const s=STATS();fenetre(`<h2>Succès</h2><div class="stats"><div><b>${s.record||"—"}</b>record en solo</div><div><b>${s.victoires}</b>victoire${s.victoires>1?"s":""}</div><div><b>${s.parties}</b>partie${s.parties>1?"s":""}</div><div><b>${s.renards}</b>renard${s.renards>1?"s":""}</div></div><h3>À débloquer</h3>${SUCCES.map(q=>`<div class="succes ${s.ok[q[0]]?"":"non"}"><i>${q[1]}</i><span><b>${q[2]}</b>${q[3]}</span></div>`).join("")}<h3>Échelle des scores</h3>${RANGS.slice(0,-1).map(r=>`<div class="regl" style="padding:6px 0"><span>${r[1]}</span><b>${r[0]}</b></div>`).join("")}${s.derniers.length?`<h3>Dernières parties</h3>${s.derniers.map(x=>`<p>${new Date(x.d).toLocaleDateString("fr-FR",{day:"numeric",month:"short"})} : ${esc(x.t)}</p>`).join("")}`:""}<button class="grosb" onclick="fermer()">Fermer</button>`);
}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="bas-c ${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();if(P&&P.G)dessiner();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("son","Sons")}${l("anim","Animations")}${l("aide","Montrer les cases possibles")}<button class="grosb" onclick="fermer()">Fermer</button>`)}

/* =================== 8. PLUSIEURS TÉLÉPHONES ===================
   Le téléphone principal envoie le journal ; chaque téléphone rejoue la même partie chez lui. */
const listeNoms=()=>P?P.cfg.noms:Array.from({length:R.joueurs},(_,i)=>nomAmi(i));
function majTel(){
 const n=NET.actif?presents().length:0,b=$("btel");if(b)b.innerHTML=NET.actif?`${pl(n,"téléphone")} relié${n>1?"s":""} · QR code`:"Relier les téléphones (QR code)";if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(P&&P.G&&P.r&&NET.hote&&!robotJ(P.r.j)){const x=ici(P.r.j);if(x!==majTel.x){majTel.x=x;P.msg=question(P.r);dessiner()}}
}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;salon=!P;fermer.tel=true;htmlTel();$("voile").classList.add("on");majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun sa feuille</h2><p style="text-align:center">Chaque joueur scanne ce code et choisit sa place. À distance, envoie le lien.</p>${qr()}<div class="code">${NET.code}</div><div class="puces">${ids.map(k=>{const i=NET.invites[k];return `<span>${esc(i.nom)}${noms[i.eq]?noms[i.eq]===i.nom?" ✓":" · "+esc(noms[i.eq]):" · choisit…"}</span>`}).join("")||"<span>Personne pour l’instant</span>"}</div><button class="nuitb" onclick="partager()">Envoyer le lien</button><button class="grosb" onclick="fermer()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;if(P){P.forces[i]=false;if(/^Joueur \d$/.test(P.cfg.noms[i]||""))P.cfg.noms[i]=inv.nom}else if(i<R.joueurs&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();options()}}
function secretPour(){return null}
function vuePublique(){return P?{ec:"jeu",cfg:P.cfg,J:P.J,ver:P.ver}:{ec:"salon",noms:salon?listeNoms():[]}}
function demandeRecue(id,a){const eq=NET.invites[id].eq;if(!P||a.ver!==P.ver)return;
 if(a.k==="coup"&&P.r&&P.r.j===eq&&a.i===P.pas)repondre(a.a);
 else if(a.k==="coup"&&!P.r&&a.i===P.pas)setTimeout(()=>{if(NET.invites[id])demandeRecue(id,a)},200); // ce téléphone finit son animation
 if(a.k==="annuler"&&a.i===P.pas&&annulable(eq))retour()}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input class="gd" id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="grosb">Continuer</button></form><button class="nuitb" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input class="gd" id="c-nom" maxlength="12" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("rr_nom",""))}"><button class="grosb">Rejoindre</button></form><button class="nuitb" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("rr_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 P=null;salon=false;sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("rr_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){$("app").className="";$("app").style.removeProperty("--k");$("app").innerHTML=`<div class="passe" style="background:none">${FOX}<h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="nuitb" onclick="quitterInvite()">Quitter</button></div>`}
function quitterInvite(silence){fermer();fermerCanal("aurevoir");ecrire("rr_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("rr_invite",{});m.eq=i;ecrire("rr_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i});bruit("clic");sigI="";P=null;rendreInvite()}
function rendreInvite(){
 const v=NET.vue;if(!v||!invite())return;const noms=v.cfg?v.cfg.noms:v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;P=null;fermer();
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place ?","Touche ton prénom ou une place libre.",noms.map((n,i)=>`<button class="grosb" onclick="prendrePlace(${i})">${esc(n)}</button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La partie va commencer. Ta feuille apparaîtra ici.",noms.length?'<button class="nuitb" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 sigI="";
 if(!P||P.cfg.id!==v.cfg.id||P.ver!==v.ver||v.J.length<P.pas){fermer();const d=P&&P.compte&&P.cfg.id===v.cfg.id;P=nouvelle(v.cfg,v.J,v.ver);P.compte=d;avancer();return}
 P.cfg.noms=noms;P.J=v.J.slice();if(P.r&&P.pas<P.J.length||!P.r&&!P.anime&&!P.fini&&P.pas<P.J.length)suivreJournal();
}
/* Une nouvelle réponse est arrivée du téléphone principal : on la joue ici aussi */
function suivreJournal(){const r=P.attendu||P.r;if(!r)return;const a=verifier(P.G,r,P.J[P.pas]);if(a==null){P=nouvelle(P.cfg,P.J,P.ver);return avancer()}P.hist.push({j:r.j,jets:P.G.jets});P.pas++;P.attendu=null;avancer(a)}

/* =================== 9. RÈGLES ET DÉMARRAGE =================== */
const AIDE={yellow:"Coche une case de la même valeur que le dé. Une colonne pleine rapporte 10, 14, 16 ou 20 points. Une ligne pleine ou la diagonale donne un bonus.",
 blue:"Additionne toujours le dé bleu et le dé blanc, où qu’ils soient, et coche la somme. Plus il y a de croix, plus la suivante vaut cher : 1, 2, 4, 7, 11, 16, 22, 29, 37, 46, 56 points. Lignes et colonnes donnent des bonus.",
 green:"De gauche à droite. Le dé doit atteindre le nombre de la case (≥3 : au moins 3). Les points montent vite : 1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66.",
 orange:"De gauche à droite, on écrit n’importe quelle valeur. Les cases ×2 et ×3 la multiplient. On additionne tout.",
 purple:"De gauche à droite, chaque nombre doit être plus grand que le précédent. Après un 6, on repart de n’importe où. On additionne tout."};
function aideZone(z){fenetre(`<h2 class="cz ${z}">Zone ${{green:"verte",orange:"orange",purple:"violette",yellow:"jaune",blue:"bleue"}[z]}</h2><p>${AIDE[z]}</p><button class="grosb" onclick="fermer()">Compris</button>`)}
function regles(){fenetre(`<h2>Les règles</h2><p>Remplis ta feuille avec des dés de couleur, déclenche des bonus en chaîne et récolte des renards.</p>
<h3>Ton tour</h3><p>Lance les 6 dés et gardes-en un, à noter dans sa couleur. Le <b>blanc</b> est un joker : il va dans la couleur de ton choix. Tous les dés <b>plus faibles</b> que celui gardé partent sur le plateau d’argent. Relance le reste. Tu as 3 lancers. Si aucun dé ne te plaît, tu peux perdre un lancer.</p>
<h3>Le plateau d’argent</h3><p>Quand un joueur a fini, chaque autre joueur prend <b>un dé</b> du plateau (le même dé peut servir à plusieurs). Si aucun ne convient, on prend un dé gardé par le joueur actif. En solo, tu relances les 6 dés et tu en prends un parmi les 3 plus faibles.</p>
<h3>Les 5 zones</h3>${ZONES.map(z=>`<p>${mot(z,{yellow:"Jaune",blue:"Bleu",green:"Vert",orange:"Orange",purple:"Violet"}[z])} : ${AIDE[z]}</p>`).join("")}
<h3>Les bonus</h3><p><b>✕ ou un chiffre</b> : une case gratuite dans la couleur indiquée, tout de suite. Elle peut déclencher un autre bonus.<br><b>↻ Relance</b> : pendant ton tour, relance tous les dés du lancer.<br><b>+1</b> : à la fin d’un tour, reprends n’importe quel dé. Chaque dé une seule fois.<br><b>🦊 Renard</b> : chaque renard rapporte autant que ta zone la plus faible. Ne néglige aucune couleur !</p>
<h3>Les manches</h3><p>6 manches à 1 ou 2 joueurs, 5 à trois, 4 à quatre. Chacun reçoit une relance (manches 1 et 3), un +1 (manche 2) et un bonus au choix (manche 4).</p>
<h3>Pratique</h3><p>Touche un dé, puis une case dorée s’il y a un choix. Tu peux aussi toucher directement une case claire. La flèche annule ton dernier choix tant que les dés n’ont pas été relancés. Touche le nom d’une zone pour revoir sa règle.</p>
<h3>Plusieurs téléphones</h3><p>En mode Amis, touche « Relier les téléphones » : chacun scanne le QR code et joue sur sa feuille, sur place ou à distance.</p><button class="grosb" onclick="fermer()">Compris</button>`)}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(P||NET.actif)){resterAllume();if(NET.actif)battre()}});
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("rr_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
