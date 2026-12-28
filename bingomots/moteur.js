"use strict";
/* =====================================================================
   BINGOMOTS — les règles (aucun affichage ici)
   S est l'état complet de la partie. Chaque fonction le fait avancer d'un pas.
   La grille a 24 cases : 6 lignes de 4. Six cases sont « offertes » (déjà bonnes).
   ===================================================================== */
const OFFERTE=-1;
/* Thème de chaque case : 0 jaune, 1 vert, 2 bleu, -1 case offerte */
const PLAN=[0,2,1,-1, 1,-1,0,2, -1,0,2,1, 2,1,-1,0, 0,-1,1,-1, 1,2,0,2];
const DEFI_CASES=[4,21,22];        // les 3 cases « ! » : une par thème
const LIGNES_BONUS=[1,3,5];        // lignes qui donnent une coche bonus
const COLONNES=[0,1,2,3];
const dans=(l,x)=>l.indexOf(x)>=0,hasardDe=l=>l[Math.floor(Math.random()*l.length)];
function melange(l){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
/* Tirage au sort où les premiers de la liste ont plus de chances (force : 0 = tous pareils) */
function tirageRang(l,rang,force){const p=l.map(x=>Math.pow(1/(rang(x)+1),force)+.02);let r=Math.random()*p.reduce((a,b)=>a+b,0);for(let i=0;i<l.length;i++)if((r-=p[i])<=0)return l[i];return l[l.length-1]}

/* ---------- préparer ---------- */
const possibles=(t,c)=>THEMES[t].mots.filter(m=>respecte(c,m)).length;
/* Une carte : 3 thèmes pas vus récemment, et une contrainte qui a des réponses dans chacun */
function tirerCarte(vus){
 for(let e=0;e<200;e++){const c=Math.floor(Math.random()*CONTRAINTES.length),ok=THEMES.map((_,i)=>i).filter(i=>possibles(i,c)>1);if(ok.length<6)continue;
  const l=melange(ok.filter(i=>!dans(vus,i))).slice(0,3);if(l.length===3)return{t:l,c}}
 return{t:melange(THEMES.map((_,i)=>i)).slice(0,3),c:2};
}
function nouvellePartie(o){const S={id:Date.now(),mode:o.mode,manches:o.manches,minutes:o.minutes,niveau:o.niveau,j:o.j,tot:o.j.map(()=>0),m:0,vus:o.vus||[],nev:0};nouvelleManche(S);return S}
function nouvelleManche(S){S.m++;changerCarte(S);const n=S.j.length;
 Object.assign(S,{ph:'carte',g:S.j.map(()=>PLAN.map(()=>({w:'',x:0,b:0}))),fini:S.j.map(j=>!!j.ia),fins:S.j.map(()=>0),tour:(S.m-1)%n,prop:null,bonus:S.j.map(()=>0),lig:S.j.map(()=>[]),vit:S.j.map(()=>0),prem:{},bingo:-1,ev:null,n:0,tours:0})}
function changerCarte(S){S.carte=tirerCarte(S.vus);S.vus=S.vus.concat(S.carte.t).slice(-36)}
/* Les robots remplissent leur grille */
function remplirRobot(S,j){
 const g=S.g[j],force={facile:0,normal:.85,expert:1.7}[S.niveau],pris=[];
 DEFI_CASES.concat(PLAN.map((_,i)=>i).filter(i=>!dans(DEFI_CASES,i))).forEach(i=>{const t=PLAN[i];if(t<0)return;if(S.niveau==='facile'&&Math.random()<.12)return;
  const mots=THEMES[S.carte.t[t]].mots;let l=mots.filter(m=>!dans(pris,clef(m)));if(dans(DEFI_CASES,i))l=l.filter(m=>respecte(S.carte.c,m));if(!l.length)return;
  const m=tirageRang(l,x=>mots.indexOf(x),force);g[i].w=m;pris.push(clef(m))})}
function lancerManche(S){S.j.forEach((x,j)=>{if(x.ia)remplirRobot(S,j)});S.ph='remplir'}
/* Un mot est-il accepté dans cette case ? Renvoie '' si oui, sinon l'explication */
function refus(S,g,i,w){
 if(!brut(w))return'Écris un mot avec des lettres.';if(PLAN[i]<0)return'Case offerte.';
 const k=g.findIndex((c,x)=>x!==i&&c.w&&clef(c.w)===clef(w));if(k>=0)return`« ${w} » est déjà dans ta grille.`;
 if(dans(DEFI_CASES,i)&&!respecte(S.carte.c,w))return`Case défi : « ${CONTRAINTES[S.carte.c].t} ».`;return''}

/* ---------- jouer ---------- */
const coches=g=>g.filter(c=>c.x).length,pleine=g=>g.every((c,i)=>PLAN[i]<0||c.x);
const cochee=(g,i)=>PLAN[i]<0||g[i].x;
const ligneOk=(g,l)=>[0,1,2,3].every(c=>cochee(g,l*4+c)),colonneOk=(g,c)=>[0,1,2,3,4,5].every(l=>cochee(g,l*4+c)),nbColonnes=g=>COLONNES.filter(c=>colonneOk(g,c)).length;
const proposables=g=>g.map((c,i)=>i).filter(i=>g[i].w&&!g[i].x);
function commencerTours(S){S.ph='tour';S.n++;if(!proposables(S.g[S.tour]).length)suivant(S)}
/* Un joueur annonce un mot : on cherche qui l'a aussi */
function proposer(S,j,i){
 const mot=S.g[j][i].w,cases={};
 S.g.forEach((g,k)=>{if(k===j){cases[k]=i;return}const l=g.map((c,x)=>x).filter(x=>g[x].w&&!g[x].x);let x=l.find(x=>pareils(g[x].w,mot,false));if(x==null)x=l.find(x=>PLAN[x]===PLAN[i]&&pareils(g[x].w,mot,true));if(x!=null)cases[k]=x});
 S.prop={j,i,mot,cases,rev:{}};S.ph='revele';S.n++}
/* « J'ai pareil ! » : un joueur montre son mot qui veut dire la même chose (i = -1 pour annuler) */
function revendiquer(S,j,i){const p=S.prop;if(p.cases[j]!=null&&!p.rev[j])return;if(i<0){delete p.cases[j];delete p.rev[j];return}const c=S.g[j][i];if(!c||!c.w||c.x||PLAN[i]!==PLAN[p.i])return;p.cases[j]=i;p.rev[j]=1}
/* Le mot est refusé par la table : il est effacé et personne ne coche */
function refuser(S){const p=S.prop;S.g[p.j][p.i].w='';S.ev={n:++S.nev,l:[{t:'refus',j:p.j}]};S.prop=null;suivant(S)}
/* Tout le monde coche, puis on regarde les bonus gagnés */
function valider(S){
 const p=S.prop,l=Object.keys(p.cases).map(Number).sort((a,b)=>(b===p.j)-(a===p.j)),ev=[];
 l.forEach(j=>S.g[j][p.cases[j]].x=1);S.tours++;
 if(l.length===2)l.forEach(j=>{if(!pleine(S.g[j])){S.bonus[j]++;ev.push({t:'duo',j})}});
 evaluer(S,l,ev);S.prop=null;suiteBonus(S,ev)}
function evaluer(S,l,ev){
 l.forEach(j=>LIGNES_BONUS.forEach(r=>{if(!dans(S.lig[j],r)&&ligneOk(S.g[j],r)){S.lig[j].push(r);if(!pleine(S.g[j])){S.bonus[j]++;ev.push({t:'ligne',j})}}}));
 [[1,'c1',1],[2,'c2',2]].forEach(([nb,k,pts])=>{if(S.prem[k]!=null)return;const j=l.find(j=>nbColonnes(S.g[j])>=nb);if(j!=null){S.prem[k]=j;S.vit[j]+=pts;ev.push({t:k,j})}});
 if(S.bingo<0){const j=l.find(j=>pleine(S.g[j]));if(j!=null){S.bingo=j;S.vit[j]+=3;ev.push({t:'bingo',j})}}}
function placer(S,j,i,ev){const c=S.g[j][i];if(!S.bonus[j]||PLAN[i]<0||c.x)return false;c.x=1;c.b=1;S.bonus[j]--;evaluer(S,[j],ev);return true}
/* Les robots placent leurs coches tout de suite ; les humains choisissent */
function suiteBonus(S,ev){
 for(let tour=0;tour<80;tour++){const j=S.j.findIndex((x,j)=>x.ia&&S.bonus[j]>0);if(j<0||S.bingo>=0)break;const i=meilleureCase(S.g[j]);if(i<0)S.bonus[j]=0;else placer(S,j,i,ev)}
 S.j.forEach((_,j)=>{if(pleine(S.g[j]))S.bonus[j]=0});
 if(ev.length)S.ev={n:++S.nev,l:ev};
 if(S.bingo>=0){S.ph='bingo';S.n++;return}
 if(S.bonus.some(b=>b>0)){S.ph='bonus';S.n++;return}
 suivant(S)}
function placerBonus(S,j,i){const ev=[];if(placer(S,j,i,ev))suiteBonus(S,ev)}
/* Joueur suivant qui a encore un mot à annoncer ; s'il n'y en a plus, la manche est finie */
function suivant(S){const n=S.j.length;for(let k=1;k<=n;k++){const j=(S.tour+k)%n;if(proposables(S.g[j]).length){S.tour=j;S.ph='tour';S.n++;return}}finir(S)}
function finir(S){S.ph='fin';S.n++;S.pts=S.g.map((g,j)=>coches(g)+S.vit[j]);S.pts.forEach((p,j)=>S.tot[j]+=p);S.dernier=S.m>=S.manches}

/* ---------- les choix des robots ---------- */
function meilleureCase(g){let b=-1,s=-1;g.forEach((c,i)=>{if(PLAN[i]<0||c.x)return;const l=i>>2,k=i%4,nl=[0,1,2,3].filter(x=>cochee(g,l*4+x)).length,nc=[0,1,2,3,4,5].filter(x=>cochee(g,x*4+k)).length;
 const v=Math.random()+nl*2+nc*1.5+(dans(LIGNES_BONUS,l)&&nl===3?26:0)+(nc===5?20:0)+(c.w?0:3);if(v>s){s=v;b=i}});return b}
function choixRobot(S,j,niveau){const g=S.g[j],l=proposables(g);return tirageRang(l,i=>{const m=THEMES[S.carte.t[PLAN[i]]].mots,r=m.findIndex(x=>clef(x)===clef(g[i].w));return r<0?20:r},{facile:0,normal:1.1,expert:2.2}[niveau||S.niveau])}
