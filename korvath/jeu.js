"use strict";
/* =====================================================================
   KORVATH — l'affichage et le déroulement
   1. outils                2. dessiner une carte     3. menus et pages
   4. campagne et arsenal   5. faire avancer la partie 6. dessiner le duel
   7. les gestes            8. animations             9. fin, succès
   10. téléphones reliés    11. règles et démarrage
   ===================================================================== */

/* =================== 1. OUTILS =================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"’"}[c]));
/* R : les réglages ; Q : la progression (campagne, crédits, arsenal, succès) */
const R=Object.assign({niveau:"normal",marche:3,noms:["",""],son:true,anim:true,vite:false},lire("krv_reglages",{}));
const Q=Object.assign({credits:0,et:{},modules:[],equipe:[],ok:{},parties:0,victoires:0,record:0},lire("krv_progres",{}));
const garderR=()=>{ecrire("krv_reglages",R);document.body.classList.toggle("calme",!R.anim)},garderQ=()=>ecrire("krv_progres",Q);
const calme=()=>!R.anim||matchMedia("(prefers-reduced-motion: reduce)").matches;
let tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(()=>$("toast").classList.remove("on"),ms||2500)}
/* Une fenêtre. fixe : on doit répondre, toucher à côté ne la ferme pas */
function fenetre(h,cl,fixe){$("fen").className="fen "+(cl||"");$("fen").innerHTML=h;$("fen").dataset.fixe=fixe?1:"";$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false;if(P&&P.r&&P.r.q!=="agir")setTimeout(()=>{if(P&&P.r&&P.r.q!=="agir"&&!$("voile").classList.contains("on"))dessiner()},0)}
$("voile").onclick=e=>{if(e.target===$("voile")&&!$("fen").dataset.fixe)fermer()};
/* Les sons sont fabriqués par le téléphone */
let AC=null;function note(f,q,d,type,v){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+q;o.type=type||"triangle";o.frequency.setValueAtTime(f,t);if(type==="sawtooth")o.frequency.exponentialRampToValueAtTime(f/3,t+d);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
function bruit(s){if(!R.son)return;
 if(s==="clic")note(520,0,.1);if(s==="carte"){note(420,0,.08);note(620,.05,.1)}if(s==="achat"||s==="bon"){note(880,0,.12);note(1320,.09,.16)}if(s==="alliance")[523,784,1046].forEach((f,i)=>note(f,i*.07,.18));
 if(s==="tir"){note(900,0,.25,"sawtooth",.07);note(700,.1,.3,"sawtooth",.07);note(110,.2,.5,"square",.06)}if(s==="faux")note(170,0,.16,"square",.05);if(s==="gagne")[523,659,784,1046].forEach((f,i)=>note(f,i*.14,.3));if(s==="perdu")[392,330,262].forEach((f,i)=>note(f,i*.2,.35))}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
async function resterAllume(){try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}}
function confettis(){if(calme())return;for(let i=0;i<70;i++){const d=document.createElement("i");d.className="conf";d.style.cssText=`left:${Math.random()*100}vw;background:${["#f5c542","#ffe9a8","#4fb0f0","#b45ae0","#f0414b"][i%5]};animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.5}s`;document.body.appendChild(d);setTimeout(()=>d.remove(),4300)}}
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CROIX=svg('<path d="M6 6l12 12M18 6L6 18"/>'),PAUSE=svg('<path d="M9 5v14M15 5v14"/>'),RETOUR=svg('<path d="M15 5l-7 7 7 7"/>'),ANNULE=svg('<path d="M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-2"/>');
/* Les pictogrammes des effets */
const IC={t:'<circle cx="12" cy="12" r="9.5" fill="#f5c542" stroke="#8a5c06" stroke-width="2"/><path d="M12 7v10M9 9.500h4.500a2 2 0 0 1 0 5H9" fill="none" stroke="#6b4703" stroke-width="2"/>',c:'<circle cx="12" cy="12" r="7" fill="none" stroke="#ff5a4e" stroke-width="2.6"/><path d="M12 1.500v6M12 16.500v6M1.5 12h6M16.5 12h6" stroke="#ff5a4e" stroke-width="2.6" stroke-linecap="round"/>',a:'<path d="M12 2l8.5 3v6.500c0 5-3.7 8.8-8.5 11-4.8-2.2-8.5-6-8.5-11V5z" fill="#3f9fe0" stroke="#d8efff" stroke-width="1.8"/>',dw:'<rect x="4" y="5" width="11" height="16" rx="2" fill="#24396f" stroke="#ffe9a8" stroke-width="2"/><path d="M9 2.500h9a2 2 0 0 1 2 2V18" fill="none" stroke="#ffe9a8" stroke-width="2"/>',di:'<rect x="4" y="3" width="12" height="17" rx="2" fill="#5a1420" stroke="#ff9a8a" stroke-width="2"/><path d="M19 9v10m-3-3l3 3 3-3" fill="none" stroke="#ff9a8a" stroke-width="2.4" stroke-linecap="round"/>',sh:'<path d="M12 3a9 9 0 0 1 8.7 6.700M21 4v6h-6M12 21a9 9 0 0 1-8.7-6.700M3 20v-6h6" fill="none" stroke="#9be07a" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>',def:'<path d="M4 21V9l3-2V4h3v3h4V4h3v3l3 2v12z" fill="#5b8ff0" stroke="#d8efff" stroke-width="1.5"/>'};IC.sm=IC.sh;
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* =================== 2. DESSINER UNE CARTE =================== */
/* Une case de planche, sans jamais déformer l'image */
function im(a){const z=a[2]||1.08,n=a[1],S=`max(100cqw,100cqh)*${z}`,x=(a[3]==null?50:a[3])/100,y=(a[4]==null?50:a[4])/100;return `<span class="im" style="container-type:size"><i style="inset:auto;width:calc(${S});height:calc(${S});left:calc((100cqw - ${S})*${x});top:calc((100cqh - ${S})*${y});background-image:url(images/planche-${a[0]}.webp);background-position:${n%3*50}% ${Math.floor(n/3)*50}%${a[5]?";transform:scaleX(-1)":""}"></i></span>`}
const port=a=>`<span class="port">${im([a[0],a[1],1.25,50,30])}</span>`;
const effets=e=>["t","c","a","dw","di","sh","sm"].filter(k=>e[k]).map(k=>`<span>${ic(k)}${k==="sh"||k==="sm"?"":e[k]}</span>`).join("");
/* La carte telle qu'on la voit sur la table. p : le joueur qui la paierait (pour le prix) */
function carteH(k,o){
 o=o||{};const c=CARTES[k],prix=o.prix==null?c.cout:o.prix;
 return `<button class="carte ${o.cl||""}" style="--fc:${FACTIONS[c.f].coul};${o.st||""}" ${o.at||""} data-k="${k}" aria-label="${esc(c.nom)}, coût ${prix}. ${esc(phrases(c))}${c.ally?". Alliance : "+esc(phrases(c.ally)):""}">${im(c.img)}<span class="om"></span>${c.cout||o.prix!=null?`<span class="px ${prix<c.cout?"moins":""}">${prix}</span>`:""}${c.def?`<span class="df ${c.out?"av":""}">${c.def}</span>`:""}<span class="bas"><span class="nm">${c.nom}</span><span class="ef">${effets(c)}</span>${c.ally?`<span class="al">${effets(c.ally)}</span>`:""}</span></button>`;
}
function baseH(b,at,cl){const c=C(b);return `<button class="base ${cl||""}" style="--fc:${FACTIONS[c.f].coul}" ${at} data-k="${b.k}" aria-label="${c.out?"Avant-poste":"Base"} ${esc(c.nom)}, résistance ${c.def}">${im([c.img[0],c.img[1],1.05,50,45,c.img[5]])}<span class="om"></span><span class="nm">${c.nom}</span><span class="ef">${effets(c)}</span><span class="df ${c.out?"av":""}">${c.def}</span></button>`}
/* La carte en grand, avec tout son texte */
function grande(k,prix){const c=CARTES[k],F=FACTIONS[c.f],p=phrases(c);return `<div class="grande" style="--fc:${F.coul}">${im(c.img)}<span class="om"></span><span class="px">${prix==null?c.cout:prix}</span><div class="tt">${c.nom}<small>${c.def?(c.out?"Avant-poste":"Base"):"Vaisseau"} · ${F.court}</small></div><div class="tx">${c.def?`<p>${ic("def")} Résistance <b>${c.def}</b>${c.out?". À détruire avant tout le reste.":""}</p>`:""}<p>${c.def?"À chaque tour : ":""}${p}.</p>${c.ally?`<p class="al"><b>Alliance ${F.court}</b> : ${phrases(c.ally)}.</p>`:""}${c.scrap?`<p>En la sacrifiant : ${phrases(c.scrap)}.</p>`:""}</div></div>`}

/* =================== 3. MENUS ET PAGES =================== */
const NIV={facile:"Recrue",normal:"Commandant",expert:"Amiral"};
const ICM={duel:svg('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l12 12M20 4L8 16M4 4v5M4 4h5M20 4v5M20 4h-5M14 18l3 3M10 18l-3 3"/></g>'),coll:svg('<rect x="4" y="5" width="11" height="15" rx="2"/><path d="M9 2.500h9a2 2 0 0 1 2 2V17"/>'),ars:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.800M16.2 16.200L19 19M19 5l-2.8 2.800M7.8 16.200L5 19"/>'),suc:svg('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>'),reg:svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>')};
const etoiles=n=>`<span class="et" aria-label="${n} étoile${n>1?"s":""} sur 3">${[1,2,3].map(i=>i<=n?"<b>★</b>":"★").join("")}</span>`;
let page="accueil";
function ecran(cl,h){$("app").className=cl;$("app").innerHTML=h;document.body.classList.toggle("menu",cl==="accueil")}
function accueil(){
 P=null;page="accueil";$("voile").classList.remove("on");$("tir").classList.remove("on");const s=lire("krv_partie",null),ok=s&&Date.now()-s.maj<6048e5,n=CHAPITRES.findIndex((_,i)=>!Q.et[i]);
 ecran("accueil",`<div class="haut"><a class="rond" href="../" aria-label="Tous les jeux">${CROIX}</a><button class="rond" onclick="regles()" aria-label="Règles du jeu">?</button><button class="credits" onclick="arsenal()" aria-label="${Q.credits} crédits, ouvrir l’arsenal">${ic("t")}${Q.credits}</button></div>
 <div class="titre"><h1>KORVATH</h1><p>LA GUERRE DES FLOTTES</p></div><div class="creux"></div>
 <div class="jeux">${ok?`<button class="bor" onclick="reprendre()">Reprendre<span style="font-size:.55em;display:block">manche ${s.m} contre ${esc(s.cfg.noms[1])}</span></button>`:`<button class="bor" onclick="duel()">JOUER</button>`}
 <button class="pan" onclick="campagne()"><span class="bic">★</span><span><b>Campagne</b><small>${n<0?"Terminée. Vise les 3 étoiles partout !":`Chapitre ${n+1} sur 8 : ${CHAPITRES[n].foe}`}</small></span><i>›</i></button>
 ${ok?`<button class="pan" onclick="duel()"><span class="bic">${ICM.duel}</span><span><b>Duel contre un robot</b><small>3 niveaux</small></span><i>›</i></button>`:""}
 <button class="pan" onclick="amis()"><span class="bic">2</span><span><b>À deux</b><small>Un seul téléphone, ou chacun le sien</small></span><i>›</i></button></div>
 <nav class="pied"><button onclick="collection()">${ICM.coll}Cartes</button><button onclick="arsenal()">${ICM.ars}Arsenal</button><button onclick="succes()">${ICM.suc}Succès</button><button onclick="reglages()">${ICM.reg}Réglages</button></nav>`);
}
const tete=(t,d)=>`<div class="tete"><button class="rond" onclick="retourPage()" aria-label="Retour">${RETOUR}</button><h2>${t}</h2>${d||""}</div>`;
function retourPage(){bruit("clic");if(page==="brief")return campagne();if(NET.actif)fermerCanal("ferme");accueil()}
const seg=(cle,l,f)=>`<div class="seg">${l.map(([v,t])=>`<button class="${R[cle]===v?"on":""}" onclick="R.${cle}=${typeof v==="string"?`'${v}'`:v};garderR();bruit('clic');${f}()">${t}</button>`).join("")}</div>`;
const MARCHES=[[3,"3 factions, en double"],[5,"Les 5 factions"]];
function duel(){page="duel";ecran("page",tete("Duel")+`<div class="liste deux"><div class="bloc"><div class="brief">${port(["c",0]).replace('class="port"','class="port" style="border-radius:16%"')}<div><h3>Seigneur Voss</h3><p>Il commande la Légion Écarlate et n’a jamais perdu une bataille. Enfin, pas encore.</p></div></div></div><div class="bloc"><h3>Son niveau</h3>${seg("niveau",Object.entries(NIV),"duel")}<p>${{facile:"Il achète un peu au hasard. Idéal pour apprendre.",normal:"Il choisit bien ses cartes, avec quelques erreurs.",expert:"Il cherche les alliances, trie son deck et détruit tes bases."}[R.niveau]}</p></div><div class="bloc"><h3>Le marché</h3>${seg("marche",MARCHES,"duel")}</div></div><button class="bor" onclick="lancer({mode:'duel',niveau:R.niveau,marche:R.marche,noms:['Toi','Seigneur Voss'],foe:['c',0],premier:0})">Au combat !</button>`)}
const nomA=i=>(R.noms[i]||"").trim()||"Joueur "+(i+1);
function amis(){page="amis";ecran("page",tete("À deux")+`<div class="liste deux"><div class="bloc"><h3>Les commandants</h3><div class="noms">${[0,1].map(i=>`<input class="nom" data-nom="${i}" maxlength="12" autocomplete="off" placeholder="Joueur ${i+1}" aria-label="Prénom du joueur ${i+1}" value="${esc(R.noms[i]||"")}">`).join("")}</div></div><div class="bloc"><h3>Le marché</h3>${seg("marche",MARCHES,"amis")}</div><div class="bloc"><h3>Deux téléphones ?</h3><p>L’autre joueur scanne un QR code, sur place, ou ouvre un lien, à distance. Sinon, vous vous passez ce téléphone.</p><button class="bs" id="btel" onclick="fenTel()"></button><button class="bs" onclick="demanderCode()">J’ai un code à saisir</button></div></div><button class="bor" onclick="lancerAmis()">Commencer</button>`);
 $("app").querySelectorAll("[data-nom]").forEach(c=>c.oninput=()=>{R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(amis.t);amis.t=setTimeout(diffuser,400)});majTel()}
function lancerAmis(){if(nomA(0).toLowerCase()===nomA(1).toLowerCase())return toast("Les deux joueurs ont le même prénom");lancer({mode:"amis",marche:R.marche,noms:[nomA(0),nomA(1)],premier:Math.random()<.5?0:1})}
let filtre="tout";
function collection(){page="coll";const l=Object.values(CARTES).filter(c=>filtre==="tout"||c.f===filtre);ecran("page",tete("Cartes")+`<div class="ruban">${[["tout","Toutes"]].concat(Object.keys(FACTIONS).map(f=>[f,FACTIONS[f].court])).map(([f,t])=>`<button class="${filtre===f?"on":""}" onclick="filtre='${f}';collection()">${t}</button>`).join("")}</div>${FACTIONS[filtre]&&FACTIONS[filtre].texte?`<p style="font-weight:600">${FACTIONS[filtre].texte}</p>`:""}<div class="liste"><div class="coll">${l.map(c=>carteH(c.cle,{at:"data-voir"})).join("")}</div></div>`)}
function reglages(){const l=(c,t)=>`<div class="regl"><span>${t}</span><button class="${R[c]?"on":""}" aria-pressed="${R[c]}" onclick="R.${c}=!R.${c};garderR();reglages()">${R[c]?"Oui":"Non"}</button></div>`;fenetre(`<h2>Réglages</h2>${l("son","Sons")}${l("anim","Animations")}${l("vite","Tour adverse rapide")}<button class="bor" onclick="fermer()">Fermer</button>`)}

/* =================== 4. CAMPAGNE ET ARSENAL =================== */
function campagne(){page="camp";ecran("page",tete("Campagne",`<span class="et"><b>★</b> ${Object.values(Q.et).reduce((a,b)=>a+b,0)}/24</span>`)+`<div class="liste deux">${CHAPITRES.map((c,i)=>{const clos=i>0&&!Q.et[i-1];return `<button class="pan chap ${clos?"clos":""}" ${clos?"disabled":""} onclick="brief(${i})">${port(c.img)}<span><b>${i+1}. ${c.foe}</b><small>${clos?"Gagne le chapitre précédent":c.sub}</small></span>${clos?"":etoiles(Q.et[i]||0)}</button>`}).join("")}</div>`)}
function brief(i){page="brief";const c=CHAPITRES[i];ecran("page",tete(`Chapitre ${i+1}`,etoiles(Q.et[i]||0))+`<div class="liste deux"><div class="bloc"><div class="brief">${port(c.img)}<div><h3>${c.foe}</h3><p>${c.texte}</p></div></div><p><b style="color:var(--or2)">Particularité :</b> ${c.regle}</p><p><b style="color:var(--or2)">Niveau :</b> ${NIV[c.niv]}</p></div>
 <div class="bloc"><h3>Les étoiles</h3><p>★ gagner la bataille<br>★ finir avec 20 boucliers ou plus<br>★ gagner en ${c.but} manches au maximum</p></div>
 <div class="bloc"><h3>Modules (${Q.equipe.length} sur 2)</h3>${Q.modules.length?ARSENAL.filter(m=>Q.modules.includes(m.id)).map(m=>`<button class="bs" style="${Q.equipe.includes(m.id)?"background:linear-gradient(180deg,#ffe9a8,#d99a1f);color:#3d2700":""}" onclick="equiper('${m.id}');brief(${i})">${ic(m.ico)}${m.nom}${Q.equipe.includes(m.id)?" ✓":""}</button>`).join(""):"<p>Aucun module pour l’instant. Gagne des crédits, puis passe à l’arsenal.</p>"}</div></div><button class="bor" onclick="lancerChap(${i})">Lancer la bataille</button>`)}
function equiper(id){const k=Q.equipe.indexOf(id);if(k>=0)Q.equipe.splice(k,1);else{if(Q.equipe.length>1)Q.equipe.shift();Q.equipe.push(id)}garderQ();bruit("clic")}
function lancerChap(i){const c=CHAPITRES[i];lancer({mode:"camp",chap:i,niveau:c.niv,marche:5,pv:c.pv,noms:["Toi",c.foe],foe:c.img,modules:Q.equipe.slice(),premier:0})}
function arsenal(){page="ars";ecran("page",tete("Arsenal",`<span class="credits">${ic("t")}${Q.credits}</span>`)+`<p style="font-weight:600">Des modules pour ton vaisseau. Tu peux en équiper 2 par bataille de campagne. Chaque victoire rapporte des crédits.</p><div class="liste deux">${ARSENAL.map(m=>{const a=Q.modules.includes(m.id),e=Q.equipe.includes(m.id);return `<button class="pan" style="${e?"border-color:#ffe9a8;box-shadow:0 0 14px rgba(245,197,66,.6)":""}" onclick="module('${m.id}')"><span class="bic">${ic(m.ico)}</span><span><b>${m.nom}</b><small>${m.texte}</small></span><span style="font-size:1.1em;text-align:right">${e?"Équipé ✓":a?"Équiper":ic("t")+" "+m.prix}</span></button>`}).join("")}</div>`)}
function module(id){const m=ARSENAL.find(x=>x.id===id);if(Q.modules.includes(id))equiper(id);else if(Q.credits<m.prix){bruit("faux");return toast(`Il te manque ${m.prix-Q.credits} crédits`)}else{Q.credits-=m.prix;Q.modules.push(id);if(Q.equipe.length<2)Q.equipe.push(id);garderQ();bruit("achat");toast(m.nom+" est à toi !")}arsenal()}

/* =================== 5. FAIRE AVANCER LA PARTIE ===================
   P.J est le journal : toutes les réponses données depuis le début.
   Pour reprendre ou annuler, on rejoue simplement le journal, sans animation. */
let P=null;
function nouvelle(cfg,J,ver){return{cfg,J:J.slice(),ver,pas:0,direct:!J.length,hist:[],G:null,r:null,msg:"",tient:-1,vite:false,auto:{},scene:[],vus:null,gen:partie(cfg)}}
const robotJ=j=>P.cfg.mode!=="amis"&&j===1,invite=()=>NET.actif&&!NET.hote;
const aTel=j=>NET.actif&&NET.hote&&presents(j).length>0;
const ici=j=>!robotJ(j)&&(invite()?NET.eq===j:!aTel(j)); // ce joueur répond-il sur ce téléphone ?
const partage=()=>P.cfg.mode==="amis"&&!invite()&&ici(0)&&ici(1);
/* Le joueur affiché en bas de l'écran */
const enBas=()=>P.cfg.mode!=="amis"?0:invite()?NET.eq:partage()?(P.r?P.r.j:P.G.actif):ici(0)?0:1;
const nomJ=j=>P.cfg.noms[j],moiSeul=j=>P.cfg.mode!=="amis"?j===0:!partage()&&ici(j);
let reveil=null;function passerPause(){if(reveil)reveil()}
function attendre(ms){if(calme())ms*=.4;if(R.vite)ms*=.5;if(P&&P.vite)ms=Math.min(ms,40);return new Promise(ok=>{const t=setTimeout(fin,ms);function fin(){clearTimeout(t);if(reveil===fin)reveil=null;ok()}reveil=fin})}
function lancer(cfg){bruit("alliance");resterAllume();$("voile").classList.remove("on");nouveaux=[];Object.assign(cfg,{id:Date.now(),graine:Math.floor(Math.random()*4294967295)});P=nouvelle(cfg,[],1);avancer()}
async function reprendre(){const s=lire("krv_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);resterAllume();P=nouvelle(s.cfg,s.J,s.ver||1);avancer()}
async function avancer(val){
 const p=P;p.r=null;
 for(;;){
  const x=p.gen.next(val);val=undefined;if(x.done){terminer();return}
  const y=x.value;
  if(y.ev){if(y.ev==="debut"){p.G=y.G;continue}if(y.ev==="fin")continue;if(!p.direct){if(y.ev==="tour")p.scene=[];if(y.ev==="joue")p.scene.push(y.x.k);continue}await animer(y);if(P!==p)return;continue}
  p.r=y;
  if(p.pas<p.J.length){const a=verifier(p.G,y,p.J[p.pas]);if(a==null){ecrire("krv_partie",null);toast("Cette partie n’est plus lisible, désolé",4000);return accueil()}p.hist.push({j:y.j,vu:p.G.vu,m:p.G.manche});p.pas++;val=a;p.r=null;continue}
  p.direct=true;if(ici(y.j)&&!p.auto[y.j])p.vite=false;p.msg=question(y);dessiner();
  if(robotJ(y.j)||p.auto[y.j]&&!invite()){await attendre(y.q==="agir"?260:420);if(P!==p||p.r!==y)return;repondre(robot(p.G,y,p.cfg.niveau||"normal"))}
  return;
 }
}
/* Une réponse est donnée : on la note au journal et la partie continue */
function repondre(a){
 if(!P||!P.r)return;const ok=verifier(P.G,P.r,a);if(ok==null)return;if($("voile").classList.contains("on")&&$("fen").dataset.fixe)$("voile").classList.remove("on");
 if(invite()){P.attendu=P.r;P.r=null;dessiner();demander({k:"coup",i:P.pas,ver:P.ver,a:ok});return}
 P.J.push(ok);P.hist.push({j:P.r.j,vu:P.G.vu,m:P.G.manche});P.pas++;garder();diffuser();avancer(ok);
}
function garder(){if(P&&!invite()&&P.G)ecrire("krv_partie",P.fini?null:{cfg:P.cfg,J:P.J,ver:P.ver,m:P.G.manche,maj:Date.now(),net:NET.actif?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
/* Annuler : seulement si aucune carte cachée n'a été dévoilée depuis */
function annulable(j){if(!P||!P.r||!P.hist.length||P.fini)return false;const h=P.hist[P.hist.length-1];return h.vu===P.G.vu&&!robotJ(h.j)&&h.j===P.r.j&&(j==null?ici(h.j):h.j===j)}
function annuler(){if(!annulable())return;bruit("clic");if(invite())return demander({k:"annuler",ver:P.ver,i:P.pas});retour()}
function retour(){const v=P;P=nouvelle(v.cfg,v.J.slice(0,-1),v.ver+1);P.tient=v.tient;P.auto=v.auto;P.vus=v.vus;garder();diffuser();$("voile").classList.remove("on");avancer()}

/* =================== 6. DESSINER LE DUEL =================== */
function question(r){
 const G=P.G,p=G.j[r.j],o=G.j[1-r.j];if(robotJ(r.j)||P.auto[r.j])return P.msgF||`<b>${esc(nomJ(r.j))}</b> réfléchit…`;if(!ici(r.j))return P.msgF||`<b>${esc(nomJ(r.j))}</b> joue.`;
 if(r.q!=="agir")return"Fais ton choix.";const murs=remparts(o),achat=G.marche.some(c=>c&&cout(p,c.k)<=p.com);
 if(p.main.length)return P.info||"Touche une carte pour la jouer. Appui long pour la lire.";
 if(murs.length&&p.cbt>0)return p.cbt>=Math.min(...murs.map(b=>C(b).def))?"Un <b>avant-poste</b> bloque le passage : touche-le pour le détruire.":`L’<b>avant-poste</b> résiste : il te faut ${Math.min(...murs.map(b=>C(b).def))} de combat.`;
 if(achat)return`Achète au marché : tu as <b>${p.com}</b> de commerce.`;if(p.cbt>0)return o.bases.some(b=>C(b).def<=p.cbt)?"Tire sur l’adversaire, ou détruis d’abord une base.":"Tire sur l’adversaire !";return"Plus rien à faire : termine ton tour.";
}
function dessiner(){
 if(!P||!P.G)return;const G=P.G,b=enBas(),me=G.j[b],fo=G.j[1-b],r=P.r,moi=!!r&&r.j===b&&ici(b)&&!P.auto[b],act=moi&&r.q==="agir",tour=G.actif===b,murs=remparts(fo);
 const vus=P.vus||{},neuf=x=>P.vus&&!vus[x.id]?" neuve":"",vise=x=>act&&me.cbt>=C(x).def&&(C(x).out||!murs.length);
 const img=P.cfg.foe||(1-b?["c",7]:["c",1]),n=me.main.length;
 const foe=`<div class="foe"><button class="rond" onclick="pause()" aria-label="Pause">${PAUSE}</button>${port(img)}<button class="qui" style="text-align:left" onclick="voirPiles(${1-b})" aria-label="Voir les cartes de ${esc(nomJ(1-b))}"><b>${esc(nomJ(1-b))}</b><small>Manche ${G.manche} · main ${fo.main.length} · deck ${fo.pioche.length+fo.main.length+fo.defausse.length+fo.bases.length+fo.table.length}</small></button><button class="rond" onclick="annuler()" aria-label="Annuler" ${annulable()?"":"disabled"}>${ANNULE}</button><button class="bou ${act&&me.cbt>0&&!murs.length?"vise":""}" id="b-foe" onclick="tirer()" aria-label="Boucliers adverses : ${fo.pv}. Tirer"><b>${fo.pv}</b><small>boucliers</small></button></div>`;
 const bases=(p,cle)=>`<div class="bases ${p.bases.length>2?"multi":p.bases.length?"":"rien"}">${p.bases.length?p.bases.map(x=>baseH(x,`data-${cle}="${x.id}"`,(cle==="fb"&&vise(x)?"vise":"")+neuf(x))).join(""):`<div class="rienb">${cle==="fb"?"Aucune base adverse":"Tes bases resteront ici"}</div>`}</div>`;
 const pj=G.j[G.actif],pp=cout(pj,"prospecteur"),mp=act&&G.prosp>0&&me.com>=pp;
 const marche=`<div class="lab"><b>MARCHÉ</b><span>${G.reserve.length} en réserve</span><button class="pro ${mp?"peut":""}" onclick="acheterProsp()">Prospecteur ${ic("t")}${pp} <small>(${G.prosp})</small></button></div><div class="marche">${G.marche.map(x=>x?carteH(x.k,{at:`data-m="${x.id}"`,prix:cout(pj,x.k),cl:(act?(me.com>=cout(me,x.k)?"peut":me.main.length?"":"terne"):"")+neuf(x)}):'<span class="carte vide"></span>').join("")}</div>`;
 const t=me.table,tapis=`<div class="tapis ${t.length>3?"serre":""}">${tour?t.slice(-9).map(x=>`<button class="jt ${act&&C(x).scrap?"sac":""}" style="--fc:${FACTIONS[C(x).f].coul}" data-t="${x.id}" aria-label="${esc(C(x).nom)}"><span class="p">${im(C(x).img)}</span><span>${C(x).nom}</span></button>`).join(""):""}</div>`;
 const haut=matchMedia("(max-aspect-ratio:54/100)").matches,w=n>3?Math.min(84,(374-(haut?118:108))/(n-1)):haut?102:84,main=tour||P.cfg.mode==="amis"&&!P.scene.length?`<div class="main">${n?me.main.map((x,i)=>{const d=i-(n-1)/2,a=n>1?Math.min(5,26/n):0;const vis=i<n-1?Math.min(98,Math.round(w/(haut?100:matchMedia("(min-aspect-ratio:11/10)").matches?74:88)*100)):98;return carteH(x.k,{at:`data-h="${x.id}"`,cl:(act?"peut":"")+(vis<60?" etroite":"")+neuf(x),st:`--vis:${vis}%;--x:calc(var(--e)*${(d*w).toFixed(1)});--r:${(d*a).toFixed(1)}deg;--y:calc(var(--e)*${(Math.abs(d)*Math.abs(d)*(n>5?.6:1.8)).toFixed(1)});z-index:${i+1}`})}).join(""):`<div class="vide">${tour?"Main vide":""}</div>`}</div>`:`<div class="scene">${P.scene.slice(-4).map((k,i,l)=>carteH(k,{at:"data-voir",cl:i===l.length-1&&P.sn?"neuve":""})).join("")||`<div class="dit"><p>${esc(nomJ(1-b))} prépare son attaque…</p></div>`}</div>`;
 const q=tour?me:fo;let lib="…",f="",dis=true,cl="";
 if(act){dis=false;const dd=murs.filter(x=>C(x).def<=me.cbt)[0];if(n){lib=`Tout jouer (${n})`;f="repondre('tout')"}else if(dd){lib="Détruire l’avant-poste";f=`detruire(${dd.id})`}else if(me.cbt>0&&!murs.length){lib=`Tirer : ${plur(me.cbt,"dégât")}`;f="tirer()"}else{lib="Fin du tour";f="finTour()";cl="doux"}}
 else if(r&&robotJ(r.j)||P.anime&&!tour||r&&P.auto[r.j]){lib="Accélérer ▸▸";f="P.vite=true;passerPause()";dis=false;cl="doux"}
 else if(r&&!moi){lib=invite()?"Tour adverse":"En attente…";f="absent()";dis=invite();cl="doux"}
 const bas=`<div class="dit"><p role="status">${P.msg.replace(/ ([:!?])/g,"\u00a0$1")}</p>${act&&lib!=="Fin du tour"?`<button class="pt" onclick="finTour()">Finir</button>`:""}</div>`;
 const fin=`<div class="fin"><button class="bou mien ${P.bat==="a"?"bat":""}" onclick="voirPiles(${b})" aria-label="Tes boucliers : ${me.pv}"><b>${me.pv}</b><small>${partage()?esc(nomJ(b)).slice(0,9):"boucliers"}</small></button><div class="pool t ${P.bat==="t"?"bat":""}"><b>${q.com}</b><small>commerce</small></div><div class="pool c ${P.bat==="c"?"bat":""}"><b>${q.cbt}</b><small>combat</small></div><button class="pile" onclick="voirPiles(${b})" aria-label="Pioche ${me.pioche.length}, défausse ${me.defausse.length}"><b>${me.pioche.length}</b><small>pioche</small></button><button class="bor ${cl}" ${dis?"disabled":""} onclick="${f}">${lib}</button></div>`;
 const large=matchMedia("(min-aspect-ratio:11/10)").matches,g1=bases(fo,"fb")+marche,g2=bases(me,"mb")+tapis+bas+main+fin;
 ecran("enjeu",`<div id="duel">${foe}${large?`<div id="gau">${g1}</div><div id="dro">${g2}</div>`:g1+g2}</div>${passage()}`);
 P.vus={};G.marche.concat(me.main,me.bases,fo.bases).forEach(x=>{if(x)P.vus[x.id]=1});P.bat="";P.sn=false;
 if(moi&&r.q!=="agir"&&!$("app").querySelector(".passe")&&!fermer.tel)choisir(r);
}
let largeA=null;addEventListener("resize",()=>{const l=matchMedia("(min-aspect-ratio:11/10)").matches;if(l!==largeA){largeA=l;if(P&&P.G)dessiner()}});
/* « Passe le téléphone » : quand les deux joueurs partagent ce téléphone */
function passage(){const r=P.r;if(!r||!partage()||P.tient===r.j)return"";return `<div class="passe">${port(r.j?["c",7]:["c",1])}<p>Passe le téléphone à</p><h2>${esc(nomJ(r.j))}</h2><p>${P.recap||"À toi de jouer, commandant."}</p><button class="bor" style="max-width:340px" onclick="P.tient=${r.j};bruit('clic');dessiner()">C’est moi</button></div>`}
/* Choisir une carte : recycler, défausser… */
function choisir(r){
 const G=P.G,p=G.j[r.j],z=c=>(c.z==="marche"?G.marche.filter(Boolean):p[c.z]).find(x=>x.id===c.id),l=r.l.map(c=>({c,x:z(c)})).sort((a,b)=>C(a.x).cout-C(b.x).cout);
 const T={recycler:["Recycler une carte","Elle quitte ton deck pour toujours. Les Sondes et les Dards sont de bons candidats."],marche:["Recycler au marché","Cette carte disparaît, une autre la remplace."],defausser:["Défausse une carte",`L’adversaire t’oblige à défausser${r.n>1?` (encore ${r.n})`:""}.`]}[r.q];
 fenetre(`<h2>${T[0]}</h2><p class="centre">${T[1]}</p><div class="choix">${l.map(({c,x})=>`<div>${carteH(x.k,{at:`data-c="${x.id}"`})}<small>${{main:"en main",defausse:"défausse",marche:"marché"}[c.z]}</small></div>`).join("")}</div>${r.q==="defausser"?"":'<button class="bs" onclick="repondre(\'non\')">Ne rien recycler</button>'}`,"",true);
}

/* =================== 7. LES GESTES =================== */
/* Appui long sur une carte : on la lit en grand */
let long=null,longFait=false;
document.addEventListener("pointerdown",e=>{longFait=false;clearTimeout(long);const k=e.target.closest(".carte[data-k],.base[data-k]");if(!k)return;if(k.dataset.h)k.classList.add("leve");long=setTimeout(()=>{longFait=true;vibrer(12);if(k.dataset.h)k.classList.remove("leve");if(!$("fen").dataset.fixe||!$("voile").classList.contains("on"))lireCarte(k.dataset.k)},420)});
["pointerup","pointercancel","scroll"].forEach(n=>document.addEventListener(n,()=>{clearTimeout(long);document.querySelectorAll(".leve").forEach(x=>x.classList.remove("leve"))},true));
document.addEventListener("contextmenu",e=>{if(e.target.closest(".carte,.base"))e.preventDefault()});
const monTour=()=>P&&P.r&&P.r.q==="agir"&&P.r.j===enBas()&&ici(P.r.j)&&!P.auto[P.r.j];
document.addEventListener("click",e=>{
 if(longFait){longFait=false;e.preventDefault();return}
 const k=e.target.closest("[data-k],[data-t]");if(!k)return;const d=k.dataset;
 if(d.voir!=null)return lireCarte(d.k);if(d.c){bruit("carte");return repondre(+d.c)}if(!P||!P.G)return;
 if(d.h){if(!monTour())return lireCarte(d.k);bruit("carte");vibrer(8);return repondre("j"+d.h)}
 if(d.m)return lireAchat(+d.m);if(d.mb)return lireCarte(d.k);
 if(d.fb)return monTour()&&P.G.j[P.r.j].cbt>0?detruire(+d.fb):lireCarte(d.k);
 if(d.t){const x=P.G.j[P.G.actif].table.find(x=>x.id===+d.t);if(!x)return;lireCarte(x.k,monTour()&&C(x).scrap?`<button class="bor" onclick="fermer();repondre('s${x.id}')">Sacrifier : ${phrases(C(x).scrap)}</button>`:"")}
});
function lireCarte(k,plus){fenetre(`${grande(k)}<div>${plus||""}<button class="bs" onclick="fermer()">Fermer</button></div>`,"nue duo")}
function lireAchat(id){
 const x=P.G.marche.find(c=>c&&c.id===id),j=enBas(),p=P.G.j[j],c=C(x),px=cout(p,x.k),ok=monTour()&&p.com>=px,n=p.pioche.concat(p.main,p.defausse,p.bases,p.table).filter(y=>C(y).f===c.f).length;
 fenetre(`${grande(x.k,px)}<div>${monTour()?`<button class="bor" ${ok?"":"disabled"} onclick="fermer();acheter(${id})">${ok?`Acheter (${px})`:`Il manque ${px-p.com} de commerce`}</button>`:""}<p class="centre" style="margin-top:10px">${n?`Tu as déjà ${plur(n,"carte")} de cette faction.`:"Ta première carte de cette faction."} Achetée, elle va dans ta défausse.</p><button class="bs" onclick="fermer()">Fermer</button></div>`,"nue duo");
}
function acheter(id){if(monTour())repondre("a"+id)}
function acheterProsp(){const G=P.G,p=G.j[enBas()],px=cout(p,"prospecteur"),ok=monTour()&&G.prosp>0&&p.com>=px;fenetre(`${grande("prospecteur",px)}<div>${monTour()?`<button class="bor" ${ok?"":"disabled"} onclick="fermer();repondre('p')">${G.prosp<1?"Il n’en reste plus":ok?`Acheter (${px})`:`Il manque ${px-p.com} de commerce`}</button>`:""}<p class="centre" style="margin-top:10px">Toujours disponible, il en reste ${G.prosp}.</p><button class="bs" onclick="fermer()">Fermer</button></div>`,"nue duo")}
function detruire(id){const G=P.G;if(!monTour())return;const p=G.j[P.r.j],b=G.j[1-P.r.j].bases.find(x=>x.id===id);if(!b)return;if(!C(b).out&&remparts(G.j[1-P.r.j]).length){bruit("faux");return toast("Détruis d’abord l’avant-poste (bouclier rouge)")}if(p.cbt<C(b).def){bruit("faux");return toast(`Il faut ${C(b).def} de combat, tu en as ${p.cbt}`)}repondre("x"+id)}
function tirer(){if(!monTour())return;const p=P.G.j[P.r.j];if(!p.cbt){bruit("faux");return toast("Joue d’abord des cartes de combat")}if(remparts(P.G.j[1-P.r.j]).length){bruit("faux");return toast("Un avant-poste protège l’adversaire")}repondre("f")}
/* Finir : on prévient s'il reste quelque chose d'utile à faire */
function finTour(){
 if(!monTour())return;const G=P.G,p=G.j[P.r.j],o=G.j[1-P.r.j],m=remparts(o),l=[];if(p.main.length)l.push(plur(p.main.length,"carte")+" en main");if(p.cbt>0&&(!m.length||m.some(b=>C(b).def<=p.cbt)))l.push(p.cbt+" de combat");if(G.marche.some(c=>c&&cout(p,c.k)<=p.com))l.push(p.com+" de commerce");
 if(!l.length)return repondre("fin");fenetre(`<h2>Finir le tour ?</h2><p class="centre">Il te reste ${l.join(", ")}. Tout ce qui n’est pas utilisé est perdu.</p><button class="bor" onclick="fermer()">Continuer à jouer</button><button class="bs" onclick="fermer();repondre('fin')">Finir quand même</button>`);
}
/* L'autre téléphone ne répond plus : un robot peut jouer son tour */
function absent(){const r=P.r;if(!r||invite())return;const n=esc(nomJ(r.j));fenetre(`<h2>${n} ne répond plus ?</h2><p class="centre">Un robot peut jouer ce tour à sa place. Son prochain tour reviendra sur son téléphone.</p><button class="bor" onclick="fermer();robotPour(${r.j})">Le robot joue ce tour</button><button class="bs" onclick="fermer()">Attendre ${n}</button>`)}
function robotPour(j){if(!P||!P.r||P.r.j!==j)return;P.auto[j]=true;repondre(robot(P.G,P.r,"normal"))}
function voirPiles(j){
 const p=P.G.j[j],mien=j===enBas()&&!P.cfg.x,grp=l=>{const m={};l.forEach(x=>m[x.k]=(m[x.k]||0)+1);return Object.keys(m).sort((a,b)=>CARTES[b].cout-CARTES[a].cout).map(k=>`<div>${carteH(k,{at:"data-voir"})}<small>× ${m[k]}</small></div>`).join("")||"<p>Aucune carte</p>"};
 fenetre(`<h2>${moiSeul(j)?"Ton deck":"Le deck de "+esc(nomJ(j))}</h2><p class="centre">${p.pioche.length+p.main.length+p.defausse.length+p.bases.length+p.table.length} cartes en tout</p><h3>Défausse (${p.defausse.length})</h3><div class="choix" style="max-height:none">${grp(p.defausse)}</div><h3>${mien?`Pioche (${p.pioche.length}), dans le désordre`:`Pioche et main (${p.pioche.length+p.main.length})`}</h3><div class="choix" style="max-height:none">${grp(mien?p.pioche:p.pioche.concat(p.main))}</div><button class="bor" onclick="fermer()">Fermer</button>`);
}
function journal(){let m=0;fenetre(`<h2>Journal</h2>${P.G.log.map(l=>{const s=l.m!==m?`<div class="jl sep">Manche ${m=l.m}</div>`:"";return s+`<div class="jl ${l.j===enBas()?"":"e"}"><b>${esc(nomJ(l.j))}</b> : ${esc(l.x)}</div>`}).join("")}<button class="bor" onclick="fermer()">Fermer</button>`);$("fen").scrollTop=1e6}
function pause(){if(P.fini)return finH();fenetre(`<h2>Pause</h2><button class="bor" onclick="fermer()">Reprendre</button><button class="bs" onclick="journal()">Journal de bataille</button>${P.cfg.mode==="amis"&&!invite()?'<button class="bs" onclick="fenTel()">Relier les téléphones (QR code)</button>':""}<button class="bs" onclick="regles()">Règles du jeu</button><button class="bs" onclick="reglages()">Réglages</button><button class="bs" onclick="quitter()">Quitter${invite()?"":" (la partie est gardée)"}</button>`)}
function quitter(){$("voile").classList.remove("on");if(invite())return quitterInvite();garder();if(NET.actif)fermerCanal("ferme");accueil()}

/* =================== 8. LES ANIMATIONS =================== */
async function animer(y){
 const p=P,G=p.G,j=y.j,b=enBas(),mien=j===b,n=moiSeul(j)?"Tu":`<b>${esc(nomJ(j))}</b>`,tu=moiSeul(j),nm=x=>`<b>${esc(C(x).nom)}</b>`;p.r=null;p.anime=true;p.info="";
 const dit=(ms,m)=>{p.msg=m;p.msgF=mien?"":m;dessiner();return attendre(ms)};
 if(y.ev==="tour"){p.scene=[];p.vite=false;p.auto={};p.recap="";if(!partage()||p.cfg.mode!=="amis"){bruit("clic");await dit(mien?250:650,tu?"À toi de jouer !":`Au tour de ${n}.`)}}
 else if(y.ev==="joue"){p.scene.push(y.x.k);p.sn=true;if(mien){p.msg="";dessiner();await attendre(60)}else{bruit("carte");await dit(620,`${n} joue ${nm(y.x)}.`)}}
 else if(y.ev==="gain"){const k=y.g.c?"c":y.g.t?"t":y.g.a?"a":"";p.bat=k&&(k!=="a"||mien)?k:"";dessiner();if(y.genre!=="carte"||y.g.di||y.g.dw){if(y.genre==="alliance")bruit("alliance");gain(y,mien);await attendre(y.genre==="alliance"?(mien?560:700):mien?300:420)}else if(!mien)await attendre(150)}
 else if(y.ev==="achat"){bruit("achat");if(tu)Q.achete=1;await dit(mien?260:950,`${n} ${tu?"achètes":"achète"} ${nm(y.x)}.`);if(!mien)p.recap+=""}
 else if(y.ev==="recycle"){bruit("carte");await dit(mien?320:700,`${n} ${tu?"recycles":"recycle"} ${nm(y.c)}.`)}
 else if(y.ev==="defausse"){await dit(mien?250:600,`${n} ${tu?"défausses":"défausse"} ${nm(y.c)}.`)}
 else if(y.ev==="base"){if(tu&&C(y.x).out)gagner("siege");dessiner();await tir(0,C(y.x).nom+" est en ruine",mien);p.msg="";p.recap=partage()?`Ton adversaire a détruit ${nm(y.x)}.`:""}
 else if(y.ev==="feu"){if(tu&&y.n>9)gagner("feu");p.recap=partage()?`Tu as perdu ${plur(y.n,"bouclier")}.`:"";await tir(y.n,tu?(y.reste?`Il lui reste ${plur(y.reste,"bouclier")}`:"Le coup de grâce !"):partage()?`${esc(nomJ(1-j))} : encore ${plur(y.reste,"bouclier")}`:`Il te reste ${plur(y.reste,"bouclier")}`,mien);dessiner()}
 else if(y.ev==="finTour"){if(!mien||partage())await attendre(partage()?100:350)}
 p.anime=false;
}
/* La bulle qui annonce un gain */
function gain(y,mien){const d=document.createElement("div");d.className="gain";d.innerHTML=(y.genre==="alliance"?"<em>Alliance</em>":y.genre==="base"?`<em>${esc(C(y.x).nom)}</em>`:"")+effets(y.g).replace(/<\/svg>(\d)/g,"</svg>+$1");document.querySelectorAll(".gain").forEach(x=>x.remove());$("app").appendChild(d);setTimeout(()=>d.remove(),1000)}
async function tir(n,txt,mien){
 bruit("tir");vibrer(mien?40:[60,40,90]);if(P.vite)return;const t=$("tir");t.className="on"+(mien?"":" bleu");t.innerHTML=im(["c",3,1.1])+Array.from({length:7},(_,i)=>`<s style="top:${12+i*12}%;--r:${-18+i*6}deg;animation-delay:${i*.06}s"></s>`).join("")+(n?`<b>−${n}</b>`:"")+`<p>${txt}</p>`;await attendre(1350);t.className=""}

/* =================== 9. FIN ET SUCCÈS =================== */
const SUCCES=[["achat","🛒","Premier vaisseau","Gagner une partie"],["siege","🧱","Briseur de siège","Détruire un avant-poste"],["feu","🔥","Feu nourri","Infliger 10 dégâts d’un seul tir"],["feu25","💥","Supernova","Infliger 25 dégâts d’un seul tir"],["fort","🛡️","Forteresse vivante","Gagner avec 60 boucliers ou plus"],["mince","🪶","Équipage réduit","Gagner sans Sonde ni Dard dans ton deck"],["eclair","⚡","Guerre éclair","Gagner en 9 manches ou moins"],["amiral","🎖️","Plus fort que l’Amiral","Battre un robot de niveau Amiral en duel"],["chap4","★","À mi-chemin","Terminer 4 chapitres"],["chap8","👑","Le trône de Korvath","Terminer la campagne"],["etoiles","✨","Légende du secteur","Obtenir les 24 étoiles"]];
let nouveaux=[];
function gagner(id){if(Q.ok[id])return;Q.ok[id]=1;garderQ();nouveaux.push(id);const s=SUCCES.find(x=>x[0]===id);toast(`Succès : ${s[2]} !`,3000)}
function terminer(){
 const p=P,G=p.G,g=G.gagnant,deja=p.fini;p.fini=true;p.r=null;p.anime=false;p.msg="La bataille est terminée.";garder();
 const moi=p.cfg.mode!=="amis"?0:partage()?-1:enBas(),win=g===moi;p.bilan=p.bilan||{credits:0,et:0};
 if(!deja&&!p.compte&&moi>=0){p.compte=true;Q.parties++;const me=G.j[moi],deck=me.pioche.concat(me.main,me.defausse,me.bases,me.table);
  if(win){Q.victoires++;if(!Q.record||G.manche<Q.record)Q.record=G.manche;gagner("achat");if(me.pv>59)gagner("fort");if(!deck.some(x=>DEPART.includes(x.k)))gagner("mince");if(G.manche<10)gagner("eclair")}
  if(G.degats[moi]>24)gagner("feu25");
  if(p.cfg.mode==="duel"){p.bilan.credits=win?{facile:40,normal:70,expert:110}[p.cfg.niveau]:15;if(win&&p.cfg.niveau==="expert")gagner("amiral")}
  if(p.cfg.mode==="camp"){const c=p.cfg.chap,av=Q.et[c]||0,e=win?1+(me.pv>19)+(G.manche<=CHAPITRES[c].but):0;p.bilan.et=e;p.bilan.credits=win?(av?40:120)+40*Math.max(0,e-Math.max(1,av)):15;if(e>av)Q.et[c]=e;const nb=Object.keys(Q.et).length;if(nb>3)gagner("chap4");if(nb>7)gagner("chap8");if(Object.values(Q.et).reduce((a,b)=>a+b,0)>23)gagner("etoiles")}
  Q.credits+=p.bilan.credits;garderQ();bruit(win?"gagne":"perdu");if(win)confettis()}
 else if(!deja&&moi<0){bruit("gagne");confettis()}
 $("toast").classList.remove("on");dessiner();finH();
}
function finH(){
 const p=P,G=p.G,g=G.gagnant,moi=p.cfg.mode!=="amis"?0:partage()?-1:enBas(),win=g===moi,camp=p.cfg.mode==="camp",c=p.cfg.chap,l=j=>G.j[j],suiv=camp&&win&&c<7;
 fenetre(`<div class="finb">${im(moi>=0&&!win?["c",3,1.1]:["c",8,1.1])}</div><h2>${moi<0?esc(nomJ(g))+" gagne !":win?(camp&&c===7?"Korvath est à toi !":"Victoire !"):"Défaite"}</h2>${camp&&win?`<p class="getoile" aria-label="${p.bilan.et} étoiles sur 3">${[1,2,3].map(i=>i<=p.bilan.et?"<b>★</b>":"★").join("")}</p>`:""}<p class="centre">${moi>=0?(win?`${esc(nomJ(1-moi))} se retire du secteur.`:`${esc(nomJ(g))} a brisé ta flotte. Il lui restait ${plur(l(g).pv,"bouclier")}.`):`Il lui restait ${plur(l(g).pv,"bouclier")}.`}</p>
 <div class="stats" style="margin-top:10px"><div><b>${G.manche}</b>manches</div><div><b>${moi<0?Math.max(...G.degats):G.degats[moi]}</b>plus gros tir</div>${p.bilan.credits?`<div><b>+${p.bilan.credits}</b>crédits</div>`:`<div><b>${l(g).pv}</b>boucliers</div>`}</div>
 ${nouveaux.length?`<p class="centre" style="margin-top:10px">Nouveau succès : ${nouveaux.map(i=>"<b>"+SUCCES.find(s=>s[0]===i)[2]+"</b>").join(", ")}</p>`:""}
 ${invite()?'<p class="centre" style="margin-top:12px">La revanche se lance sur l’autre téléphone.</p>':(suiv?`<button class="bor" onclick="$('voile').classList.remove('on');nouveaux=[];P=null;brief(${c+1})">Chapitre suivant</button>`:"")+`<button class="${suiv?"bs":"bor"}" onclick="revanche()">${suiv?"Rejouer ce chapitre":"Revanche"}</button>`}<button class="bs" onclick="journal2()">Voir le journal</button><button class="bs" onclick="nouveaux=[];quitter()">Retour au menu</button>`,"",true);
}
function journal2(){journal();$("fen").querySelector(".bor").onclick=finH}
function revanche(){nouveaux=[];const c=Object.assign({},P.cfg);if(c.mode==="camp")c.modules=Q.equipe.slice();else if(c.mode==="amis")c.premier=1-c.premier;lancer(c);diffuser()}
function succes(){fenetre(`<h2>Succès</h2><div class="stats"><div><b>${Q.victoires}</b>victoire${Q.victoires>1?"s":""}</div><div><b>${Q.parties}</b>bataille${Q.parties>1?"s":""}</div><div><b>${Q.record||"—"}</b>manches, victoire la plus rapide</div></div>${SUCCES.map(s=>`<div class="suc ${Q.ok[s[0]]?"":"non"}"><i>${s[1]}</i><span><b>${s[2]}</b>${s[3]}</span></div>`).join("")}<button class="bor" onclick="fermer()">Fermer</button>`)}

/* =================== 10. DEUX TÉLÉPHONES ===================
   Le téléphone principal envoie le journal ; l'autre rejoue la même partie chez lui. */
const listeNoms=()=>P?P.cfg.noms:[nomA(0),nomA(1)];
function majTel(){const n=NET.actif?presents().length:0,b=$("btel");if(b)b.textContent=NET.actif?`${n?"Téléphone relié":"En attente…"} · QR code`:"Relier un téléphone (QR code)";if(fermer.tel&&NET.actif&&NET.hote)htmlTel();
 if(P&&P.G&&P.cfg.mode==="amis"&&NET.hote){const x=[ici(0),ici(1)].join();if(majTel.x!==x){majTel.x=x;if(P.r){P.msg=question(P.r);if(!$("voile").classList.contains("on"))dessiner()}}}}
async function fenTel(){if(!NET.actif&&!await entrer(nouveauCode(),true))return;fenetre("");fermer.tel=true;htmlTel();majTel();garder();diffuser()}
function htmlTel(){const noms=listeNoms(),ids=Object.keys(NET.invites);$("fen").innerHTML=`<h2>Chacun son téléphone</h2><p class="centre">L’autre joueur scanne ce code et choisit sa place. À distance, envoie-lui le lien.</p>${qr()}<div class="code">${NET.code}</div><p class="centre">${ids.map(k=>{const i=NET.invites[k];return `<b>${esc(i.nom)}</b> ${noms[i.eq]?"est relié ✓":"choisit sa place…"}`}).join("<br>")||"Personne pour l’instant"}</p><button class="bs" onclick="partager()">Envoyer le lien</button><button class="bor" onclick="fermer();if(P)dessiner()">C’est bon</button>`}
function placeChoisie(inv){const i=inv.eq;if(i<0)return;if(P){if(/^Joueur \d$/.test(P.cfg.noms[i]||""))P.cfg.noms[i]=inv.nom}else if(i<2&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();if(page==="amis")amis()}}
function secretPour(){return null}
function vuePublique(){return P&&P.cfg.mode==="amis"?{ec:"jeu",cfg:P.cfg,J:P.J,ver:P.ver}:{ec:"salon",noms:page==="amis"?listeNoms():[]}}
function demandeRecue(id,a){const eq=NET.invites[id].eq;if(!P||a.ver!==P.ver)return;
 if(a.k==="coup"&&P.r&&P.r.j===eq&&a.i===P.pas)repondre(a.a);
 else if(a.k==="coup"&&!P.r&&a.i===P.pas)setTimeout(()=>{if(NET.invites[id])demandeRecue(id,a)},150); // ce téléphone finit son animation
 if(a.k==="annuler"&&a.i===P.pas&&annulable(eq))retour()}
/* ----- côté invité ----- */
function demanderCode(){fenetre('<h2>Le code de la partie</h2><form id="f-code"><input class="gd" id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" aria-label="Code" style="text-transform:uppercase;letter-spacing:.2em"><button class="bor">Continuer</button></form><button class="bs" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=e=>{e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre(`<h2>Ton prénom ?</h2><form id="f-nom"><input class="gd" id="c-nom" maxlength="12" autocomplete="given-name" aria-label="Prénom" value="${esc(lire("krv_nom",""))}"><button class="bor">Rejoindre</button></form><button class="bs" onclick="fermer()">Annuler</button>`);
 $("f-nom").onsubmit=e=>{e.preventDefault();const n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("krv_nom",n);fermer();rejoindre(code,n,null)};
}
let sigI="";
async function rejoindre(code,nom,rep){
 P=null;page="invite";sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("krv_invite",{code,id:NET.id,nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();attente("Connexion…","Le téléphone qui a créé la partie doit rester ouvert sur le jeu.");
}
function attente(t,p,plus){ecran("page",`<div class="passe" style="background:rgba(3,5,18,.55)">${port(["c",1])}<h2>${esc(t)}</h2><p>${esc(p)}</p>${plus||""}<button class="bs" onclick="quitterInvite()">Quitter</button></div>`)}
function quitterInvite(){$("voile").classList.remove("on");fermerCanal("aurevoir");ecrire("krv_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){const p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;const m=lire("krv_invite",{});m.eq=i;ecrire("krv_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i});bruit("clic");sigI="";P=null;rendreInvite()}
function rendreInvite(){
 const v=NET.vue;if(!v||!invite())return;const noms=v.cfg?v.cfg.noms:v.noms;
 if(!noms[NET.eq]||v.ec==="salon"){const s=JSON.stringify([noms,NET.eq,v.ec]);if(s===sigI)return;sigI=s;P=null;$("voile").classList.remove("on");
  if(noms.length&&!noms[NET.eq])attente(NET.nom+", quelle place\u00a0?","Touche ta place.",noms.map((n,i)=>`<button class="bor doux" onclick="prendrePlace(${i})">${esc(n)}</button>`).join(""));else attente(noms[NET.eq]||"Bienvenue","La bataille va commencer.",noms.length?'<button class="bs" onclick="prendrePlace(-1)">Changer de place</button>':"");return}
 sigI="";
 if(!P||P.cfg.id!==v.cfg.id||P.ver!==v.ver||v.J.length<P.pas){$("voile").classList.remove("on");const d=P&&P.compte&&P.cfg.id===v.cfg.id;P=nouvelle(v.cfg,v.J,v.ver);P.compte=d;avancer();return}
 P.cfg.noms=noms;P.J=v.J.slice();if(P.pas<P.J.length&&!P.fini&&(P.r||!P.anime))suivreJournal();
}
function suivreJournal(){const r=P.attendu||P.r;if(!r)return;const a=verifier(P.G,r,P.J[P.pas]);if(a==null){P=nouvelle(P.cfg,P.J,P.ver);return avancer()}P.hist.push({j:r.j,vu:P.G.vu,m:P.G.manche});P.pas++;P.attendu=null;avancer(a)}

/* =================== 11. RÈGLES ET DÉMARRAGE =================== */
function regles(){fenetre(`<h2>Les règles</h2><p>Deux flottes, 50 boucliers chacune. Le premier à zéro a perdu.</p>
<h3>Ton tour</h3><p>Tu as 5 cartes en main (3 au tout premier tour). Joue-les dans l’ordre que tu veux :</p><p>${ic("t")} <b>commerce</b> : pour acheter au marché.<br>${ic("c")} <b>combat</b> : pour tirer ou détruire des bases.<br>${ic("a")} <b>boucliers</b> : tu en récupères.<br>${ic("dw")} <b>pioche</b> des cartes en plus.<br>${ic("di")} l’adversaire <b>défausse</b> au début de son tour (3 au plus).<br>${ic("sh")} <b>recycle</b> : retire une carte pour toujours. C’est facultatif.</p><p>À la fin du tour, tout ce qui n’est pas utilisé est perdu. Tes cartes vont dans ta défausse et tu en pioches 5.</p>
<h3>Acheter</h3><p>La carte achetée va dans ta <b>défausse</b>. Quand ta pioche est vide, la défausse est mélangée : tes achats reviennent alors en main. Le Prospecteur est toujours en vente, et peut être sacrifié pour 2 de combat.</p>
<h3>Bases</h3><p>Une base reste en jeu et agit à chacun de tes tours. Pour la détruire, il faut autant de combat que sa résistance, en une fois.</p><p>Un <b>avant-poste</b> (résistance sur fond rouge) protège tout le reste : il faut le détruire en premier.</p>
<h3>Alliance</h3><p>Dès que tu as <b>deux cartes d’une même faction</b> en jeu, chacune déclenche son effet d’Alliance : c’est la ligne de couleur en bas de la carte. Une fois par tour et par carte, bases comprises.</p>
<h3>Conseils</h3><p>Au début, vise le commerce. Choisis ensuite une ou deux factions pour multiplier les alliances. Recycle tes Sondes et tes Dards : un petit deck fait revenir tes meilleures cartes plus vite.</p>
<h3>Pratique</h3><p>Touche une carte de ta main pour la jouer. Appui long sur n’importe quelle carte pour la lire. La flèche annule ton dernier choix, tant qu’aucune carte cachée n’a été dévoilée. Touche ton blason bleu pour voir ton deck.</p><button class="bor" onclick="fermer()">Compris</button>`)}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&(P||NET.actif)){resterAllume();if(NET.actif)battre()}});
(function demarrer(){
 garderR();accueil();const m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("krv_invite",null);if(!m)return;const c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c); // après un rechargement, on retrouve sa place
})();
