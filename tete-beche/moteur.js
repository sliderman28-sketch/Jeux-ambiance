"use strict";
/* =====================================================================
   TÊTE-BÊCHE — les règles et les robots (aucun affichage ici)
   Chaque carte porte deux valeurs : une en haut (active), une en bas, à l'envers.
   Une carte est notée par un nombre : 2 × son numéro, + 1 si elle est retournée.
   Retourner une carte, c'est donc juste passer de l'un à l'autre (k^1).
   ===================================================================== */

/* Le paquet : [valeur du haut, valeur du bas, nombre de joueurs minimum pour s'en servir].
   20 cartes à 2 joueurs, 30 à 3, 36 à 4 et 40 à 5. Chaque valeur existe 8 fois. */
const PAQUET=[[1,2,4],[1,3,0],[1,4,0],[1,5,0],[1,6,3],[1,7,3],[1,8,0],[1,9,4],[2,3,0],[2,4,0],[2,5,3],[2,6,3],[2,7,4],[2,8,0],[2,10,0],[3,4,3],[3,5,5],[3,6,0],[3,7,4],[3,9,0],[3,10,3],[4,5,3],[4,6,5],[4,8,5],[4,9,0],[4,10,0],[5,7,0],[5,8,0],[5,9,4],[5,10,0],[6,7,0],[6,8,0],[6,9,0],[6,10,4],[7,8,3],[7,9,0],[7,10,0],[8,9,3],[8,10,3],[9,10,5]];
const ETOILE=3; // la carte 1/5 : celui qui l'a commence la manche
const val=k=>PAQUET[k>>1][k&1],envers=k=>PAQUET[k>>1][1-(k&1)];
const paquetPour=n=>PAQUET.map((_,i)=>i).filter(i=>PAQUET[i][2]<=n);
function graineur(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function melange(l,h){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(h()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
/* Le nombre de cartes en main d'un joueur (chez un invité, la main des autres est juste un nombre) */
const nbC=(S,j)=>Array.isArray(S.h[j])?S.h[j].length:S.h[j];

/* =================== LA PARTIE ===================
   h : les mains        z : les séries posées, une zone par joueur (deux zones à 2 joueurs)
   out : déjà sorti de la manche    jetons : le score    der : le dernier coup    jrn : les derniers coups */
function nouvellePartie(o){
 const n=o.j.length,S={id:o.id||Date.now(),mode:o.mode,niveau:o.niveau,j:o.j,but:n===2?(o.court?1:2):(o.court?2:4),court:!!o.court,jetons:o.j.map(()=>0),vic:o.vic||o.j.map(()=>0),manche:0,n:0,gagnant:-1};
 nouvelleManche(S,o.h||Math.random);return S;
}
function nouvelleManche(S,h){
 const n=S.j.length;S.manche++;S.n++;S.ph="jeu";S.h=S.j.map(()=>[]);S.z=S.j.map(()=>n===2?[null,null]:[null]);S.out=S.j.map(()=>false);S.sortis=[];S.def=[];S.der=null;S.jrn=[];S.coups=0;
 melange(paquetPour(n),h).forEach((c,i)=>S.h[i%n].push(c*2+(h()<.5?0:1)));
 S.premier=S.tour=S.h.findIndex(m=>m.some(k=>k>>1===ETOILE));S.zone=n===2?1:0; // à 2, celui qui commence ne joue que sa zone 2
}
const series=S=>{const l=[];S.z.forEach((z,j)=>z.forEach((c,i)=>{if(c)l.push({j,z:i,c,v:val(c[0]),t:c.length})}));return l};
/* Peut-on avoir une série de t cartes de valeur v ? Il faut battre celle de même taille, s'il y en a une. */
function duel(S,v,t,j,z){for(const s of series(S))if(s.t===t&&!(s.j===j&&s.z===z))return v>s.v?{ok:true,bat:s}:{ok:false,mur:s};return{ok:true,bat:null}}
/* Tous les coups permis : A poser, B ajouter, C prendre, D retourner sa main */
function coups(S,j){
 const l=[],g={};S.h[j].forEach(k=>(g[val(k)]=g[val(k)]||[]).push(k));
 for(const v in g){const c=g[v].slice().sort((a,b)=>envers(a)-envers(b));for(let t=1;t<=c.length;t++)if(duel(S,+v,t,j,S.zone).ok)l.push({k:"A",c:c.slice(0,t)})}
 series(S).forEach(s=>{if(s.j===j)return;if(g[s.v]&&duel(S,s.v,s.t+1,s.j,s.z).ok)l.push({k:"B",c:[g[s.v].slice().sort((a,b)=>envers(a)-envers(b))[0]],j:s.j,z:s.z});l.push({k:"C",j:s.j,z:s.z})});
 l.push({k:"D"});return l;
}
/* Vérifie un coup demandé par un joueur (ou un téléphone invité) avant de l'accepter */
function permis(S,j,m){
 if(S.ph!=="jeu"||S.tour!==j||!m)return false;if(m.k==="D")return true;
 if(m.k==="A"||m.k==="B"){if(!Array.isArray(m.c)||!m.c.length||new Set(m.c).size!==m.c.length||!m.c.every(k=>S.h[j].includes(k)&&val(k)===val(m.c[0])))return false}
 if(m.k==="A")return duel(S,val(m.c[0]),m.c.length,j,S.zone).ok;
 const c=m.j!==j&&S.z[m.j]&&S.z[m.j][m.z];if(!c)return false;if(m.k==="C")return true;
 return m.k==="B"&&m.c.length===1&&val(m.c[0])===val(c[0])&&duel(S,val(c[0]),c.length+1,m.j,m.z).ok;
}
/* Joue un coup permis, puis passe la main */
function jouer(S,j,m){
 const d={j,k:m.k,zone:S.zone};S.n++;S.coups++;let bat=null;
 if(m.k==="A"){const v=val(m.c[0]);bat=duel(S,v,m.c.length,j,S.zone).bat;S.h[j]=S.h[j].filter(k=>!m.c.includes(k));S.z[j][S.zone]=m.c.slice();Object.assign(d,{v,t:m.c.length,c:m.c.slice()})}
 if(m.k==="B"){const c=S.z[m.j][m.z],v=val(c[0]);bat=duel(S,v,c.length+1,m.j,m.z).bat;S.h[j]=S.h[j].filter(k=>k!==m.c[0]);c.push(m.c[0]);Object.assign(d,{v,t:c.length,c:m.c.slice(),de:m.j,zd:m.z})}
 if(m.k==="C"){const c=S.z[m.j][m.z];S.z[m.j][m.z]=null;S.h[j]=S.h[j].concat(c.map(k=>k^1));Object.assign(d,{v:val(c[0]),t:c.length,c:c.slice(),de:m.j,zd:m.z})}
 if(m.k==="D"){S.h[j]=S.h[j].map(k=>k^1);d.t=S.h[j].length}
 // la série battue revient, retournée, dans la main de son propriétaire (ou à la défausse s'il est déjà sorti)
 if(bat){S.z[bat.j][bat.z]=null;d.bat={j:bat.j,z:bat.z,v:bat.v,t:bat.t,c:bat.c.slice(),def:S.out[bat.j]};if(S.out[bat.j])S.def.push(...bat.c);else S.h[bat.j]=S.h[bat.j].concat(bat.c.map(k=>k^1))}
 S.der=d;S.jrn.push(d);if(S.jrn.length>14)S.jrn.shift();
 if(!S.h[j].length)sortir(S,j,d);
 if(S.ph==="jeu")avancer(S);
}
/* Main vide : le premier gagne 2 jetons, le deuxième 1 et la manche s'arrête. À 2 joueurs, il gagne la manche. */
function sortir(S,j,d){
 S.out[j]=true;S.sortis.push(j);d.sort=S.sortis.length;d.gain=S.j.length===2?1:d.sort===1?2:1;S.jetons[j]+=d.gain;
 if(S.jetons[j]>=S.but){S.ph="fin";S.gagnant=j;S.vic[j]++}else if(S.j.length===2||S.sortis.length===2)S.ph="manche";
}
/* Au joueur suivant : la série qu'il avait posée au tour d'avant part à la défausse */
function avancer(S){
 const n=S.j.length;
 for(let k=0;k<n*2;k++){
  if(n===2){if(S.zone===0)S.zone=1;else{S.zone=0;S.tour=1-S.tour}}else S.tour=(S.tour+1)%n;
  const c=S.z[S.tour][S.zone];if(c){S.def.push(...c);S.z[S.tour][S.zone]=null}
  if(!S.out[S.tour])return; // un joueur déjà sorti ne fait que défausser sa série
 }
}

/* =================== LES ROBOTS ===================
   Un robot ne regarde que ce qu'un joueur a le droit de voir : sa main, la table,
   la défausse et le NOMBRE de cartes des autres. */
/* La qualité d'une main : de gros groupes et peu de cartes seules */
function qualite(m,sens){const g=new Array(11).fill(0);for(const k of m)g[sens?envers(k):val(k)]++;let s=0;for(let v=1;v<11;v++)if(g[v])s+=g[v]*g[v]*1.35+v*.12*g[v]-(g[v]===1?1.1:0);return s+Math.max(...g)*2.2}
const promesse=m=>{const a=qualite(m,0),b=qualite(m,1);return a+Math.max(0,b-a)*.35};
/* Une note pour chaque coup, d'après la situation juste après */
function noter(S,j,m){
 const h=S.h[j];let r=h,s=0,bat=null;
 if(m.k==="A"){const v=val(m.c[0]),t=m.c.length;r=h.filter(k=>!m.c.includes(k));bat=duel(S,v,t,j,S.zone).bat;s+=v*.45-(10-v)*.24*t}
 else if(m.k==="B"){const c=S.z[m.j][m.z];r=h.filter(k=>k!==m.c[0]);bat=duel(S,val(c[0]),c.length+1,m.j,m.z).bat;s+=5}
 else if(m.k==="C"){const c=S.z[m.j][m.z];r=h.concat(c.map(k=>k^1));s-=c.length*6.5+(h.length<=3?14:0)}
 else{r=h.map(k=>k^1);s-=6.5}
 if(bat){if(bat.j===j){r=r.concat(bat.c.map(k=>k^1));s-=bat.t*4}else s+=S.out[bat.j]?1:bat.t*5.5+(nbC(S,bat.j)<=2?6:0)}
 if(!r.length)return 500;
 const q=h.length-r.length;s+=q*13.2+(promesse(r)-promesse(h))*.85;
 if(q>0)for(let i=0;i<S.j.length;i++)if(i!==j&&!S.out[i]&&nbC(S,i)<=2){s+=q*3;break}
 return s;
}
function meilleur(S,j,bruit,h){let b=null,bs=-1e9;for(const m of coups(S,j)){const s=noter(S,j,m)+h()*bruit;if(s>bs){bs=s;b=m}}return b}
/* Le robot « Rusé » imagine des mains possibles pour les autres et joue la fin de la manche dans sa tête, plusieurs fois */
function imaginer(S,j,h){
 const vues=new Set(S.h[j].map(k=>k>>1));S.def.forEach(k=>vues.add(k>>1));S.z.forEach(z=>z.forEach(c=>c&&c.forEach(k=>vues.add(k>>1))));
 const r=melange(paquetPour(S.j.length).filter(c=>!vues.has(c)),h).map(c=>c*2+(h()<.5?0:1));let i=0;
 return{j:S.j,but:99,n:0,coups:0,ph:"jeu",tour:S.tour,zone:S.zone,h:S.h.map((m,k)=>k===j?m.slice():r.slice(i,i+=nbC(S,k))),z:S.z.map(z=>z.map(c=>c&&c.slice())),out:S.out.slice(),sortis:S.sortis.slice(),def:S.def.slice(),jetons:S.jetons.map(()=>0),vic:S.vic.map(()=>0),jrn:[]};
}
function robotExpert(S,j,h,essais){
 const av=S.jrn.filter(d=>d.j===j).pop(),tous=coups(S,j),l=tous.filter(m=>tous.length<2||m.k!=="D"||!av||av.k!=="D").map(m=>({m,s:noter(S,j,m),g:0})).sort((a,b)=>b.s-a.s);if(l[0].s>=500||l.length===1)return l[0].m;
 const c=l.slice(0,6);
 for(let e=0;e<essais;e++){const T=imaginer(S,j,h),t=JSON.stringify(T);for(const x of c){const U=JSON.parse(t);jouer(U,j,x.m);for(let k=0;k<70&&U.ph==="jeu";k++)jouer(U,U.tour,meilleur(U,U.tour,2.5,h));
  // gagner des jetons, sans en laisser aux autres (surtout à ceux qui sont près de la victoire)
  x.g+=U.jetons[j]*(S.jetons[j]+U.jetons[j]>=S.but?1.6:1);U.jetons.forEach((v,i)=>{if(i!==j&&v)x.g-=v*(S.jetons[i]+v>=S.but?1.1:.35)});if(U.ph==="jeu")x.g-=promesse(U.h[j])*.001}}
 return c.sort((a,b)=>b.g-a.g||b.s-a.s)[0].m;
}
/* Une manche qui s'éternise : les robots cessent de calculer et vident leur main, pour ne pas tourner en rond */
function robot(S,j,niv,h){if(S.coups>18*S.j.length)return meilleur(S,j,4,h);return niv==="facile"?meilleur(S,j,14,h):robotExpert(S,j,h,niv==="expert"?40:7)}
if(typeof module!=="undefined")module.exports={PAQUET,ETOILE,val,envers,paquetPour,graineur,melange,nbC,nouvellePartie,nouvelleManche,series,duel,coups,permis,jouer,robot,robotExpert,meilleur};
