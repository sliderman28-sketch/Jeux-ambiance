"use strict";
/* =====================================================================
   RUSÉ RENARD — les règles, sans aucun affichage
   La partie est une fonction* : elle avance pas à pas et s'arrête à chaque « yield » pour
     - raconter ce qui vient de se passer : {ev:"des"…}, {ev:"note"…}
     - poser une question à un joueur :    {q:"de"…}, {q:"bonus"…}
   Comme les dés viennent d'une « graine » fixe, rejouer les mêmes réponses redonne exactement
   la même partie. C'est ce qui permet de sauvegarder, d'annuler et de jouer à plusieurs téléphones.
   ===================================================================== */
const DES=["yellow","blue","green","orange","purple","white"],ZONES=["yellow","blue","green","orange","purple"];
const NOMZ={yellow:"jaune",blue:"bleu",green:"vert",orange:"orange",purple:"violet",white:"blanc"};
/* ----- la feuille : chiffres, points et bonus de chaque zone ----- */
const JAUNE=[3,6,5,0, 2,1,0,5, 1,0,2,4, 0,3,4,6],JAUNE_PTS=[10,14,16,20]; // 0 : case déjà cochée
const croix=c=>({t:"croix",c}),nombre=(c,v)=>({t:"nombre",c,v}),RELANCE={t:"relance"},PLUS={t:"plus"},RENARD={t:"renard"};
const JAUNE_LIGNES=[croix("blue"),nombre("orange",4),croix("green"),RENARD],JAUNE_DIAG=PLUS;
const BLEU=[[null,2,3,4],[5,6,7,8],[9,10,11,12]],BLEU_PTS=[0,1,2,4,7,11,16,22,29,37,46,56];
const BLEU_LIGNES=[nombre("orange",5),croix("yellow"),RENARD],BLEU_COLS=[RELANCE,croix("green"),nombre("purple",6),PLUS];
const VERT=[1,2,3,4,5,1,2,3,4,5,6],VERT_PTS=[0,1,3,6,10,15,21,28,36,45,55,66];
const FOIS=[1,1,1,2,1,1,2,1,2,1,3]; // multiplicateurs de la zone orange
const PISTE={green:{3:PLUS,5:croix("blue"),6:RENARD,9:nombre("purple",6),10:RELANCE},
 orange:{2:RELANCE,4:croix("yellow"),5:PLUS,7:RENARD,9:nombre("purple",6)},
 purple:{2:RELANCE,3:croix("blue"),4:PLUS,5:croix("yellow"),6:RENARD,7:RELANCE,8:croix("green"),9:nombre("orange",6),10:PLUS}};
const MANCHES={1:6,2:6,3:5,4:4};
const copie=o=>JSON.parse(JSON.stringify(o)),somme=a=>a.reduce((x,y)=>x+y,0);

/* ----- lire une feuille ----- */
const colJaune=(f,c)=>[0,1,2,3].every(r=>f.yellow[r*4+c]);
function scores(f){return{yellow:somme(JAUNE_PTS.filter((_,c)=>colJaune(f,c))),blue:BLEU_PTS[f.blue.length],green:VERT_PTS[f.green],orange:somme(f.orange.map((v,i)=>v*FOIS[i])),purple:somme(f.purple)}}
function total(p){const z=scores(p.f),v=ZONES.map(k=>z[k]),min=Math.min(...v);return{z,min,renards:p.renards*min,total:somme(v)+p.renards*min,mieux:Math.max(...v)}}
const longueur=(f,z)=>z==="green"?f.green:f[z].length;
function possible(f,z,v){
 if(z==="yellow")return JAUNE.some((g,i)=>g===v&&!f.yellow[i]);
 if(z==="blue")return !f.blue.includes(v);
 if(longueur(f,z)>=11)return false;
 if(z==="green")return v>=VERT[f.green];
 if(z==="purple"){const d=f.purple[f.purple.length-1];return d==null||d===6||v>d} // après un 6, tout repart
 return true;
}
/* Tout ce qu'un dé permet d'écrire : {d: dé, z: zone, v: valeur, c: case} */
function optionsDe(p,d,des){
 const l=[];for(const z of d==="white"?ZONES:[d]){const v=z==="blue"?des.blue+des.white:des[d];if(!possible(p.f,z,v))continue;
  if(z==="yellow")JAUNE.forEach((g,i)=>{if(g===v&&!p.f.yellow[i])l.push({d,z,v,c:i})});else l.push({d,z,v,c:z==="blue"?v:longueur(p.f,z)})}
 return l;
}
const optionsDes=(p,ds,des)=>ds.flatMap(d=>optionsDe(p,d,des));
/* Les cases où un bonus peut être placé. « choix » est le bonus de la 4e manche */
function placesBonus(p,b){
 const l=[],f=p.f,cr=b.t==="choix"?["yellow","blue","green"]:b.t==="croix"?[b.c]:[],nb=b.t==="choix"?["orange","purple"]:b.t==="nombre"?[b.c]:[];
 for(const z of cr){if(z==="yellow")JAUNE.forEach((g,i)=>{if(g&&!f.yellow[i])l.push({z,v:g,c:i})});else if(z==="blue"){for(let v=2;v<=12;v++)if(!f.blue.includes(v))l.push({z,v,c:v})}else if(f.green<11)l.push({z,v:VERT[f.green],c:f.green})}
 for(const z of nb){const v=b.v||6;if(possible(f,z,v))l.push({z,v,c:f[z].length})}
 return l;
}
/* Écrit sur la feuille et renvoie les bonus gagnés */
function ecrireFeuille(f,o){
 const g=[];
 if(o.z==="yellow"){const r=Math.floor(o.c/4),diag=()=>[0,5,10,15].every(i=>f.yellow[i]),avant=diag();f.yellow[o.c]=true;if([0,1,2,3].every(c=>f.yellow[r*4+c]))g.push(JAUNE_LIGNES[r]);if(!avant&&diag())g.push(JAUNE_DIAG)}
 else if(o.z==="blue"){f.blue.push(o.v);const a=x=>x===null||f.blue.includes(x),r=BLEU.findIndex(l=>l.includes(o.v)),c=BLEU[r].indexOf(o.v);if(BLEU[r].every(a))g.push(BLEU_LIGNES[r]);if(BLEU.every(l=>a(l[c])))g.push(BLEU_COLS[c])}
 else{const i=longueur(f,o.z);if(o.z==="green")f.green++;else f[o.z].push(o.v);if(PISTE[o.z][i])g.push(PISTE[o.z][i])}
 return g;
}
const estAction=b=>b.t==="renard"||b.t==="relance"||b.t==="plus";
function encaisser(p,b){if(b.t==="renard")p.renards++;if(b.t==="relance")p.relances++;if(b.t==="plus")p.plus++}

/* ----- le déroulement ----- */
function* partie(cfg){
 let s=cfg.graine>>>0;const alea=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const n=cfg.n,G={mode:cfg.mode,n,manches:MANCHES[n],manche:0,des:{yellow:6,blue:5,green:4,orange:3,purple:2,white:1},etat:{},gardes:[],plateau:[],actif:0,acteur:0,phase:"",jets:0,
  joueurs:Array.from({length:n},()=>({f:{yellow:JAUNE.map(v=>v===0),blue:[],green:0,orange:[],purple:[]},renards:0,relances:0,plus:0,file:[],pris:[],der:null,chaine:0,record:0}))};
 const J=G.joueurs,tout=e=>DES.forEach(d=>G.etat[d]=e);tout("repos");
 const versPlateau=l=>l.forEach(d=>{G.plateau.push(d);G.etat[d]="plateau"});
 const lancer=l=>{l.forEach(d=>{G.des[d]=1+Math.floor(alea()*6);G.etat[d]="libre"});G.jets++};
 function* resoudre(j){
  const p=J[j];
  while(p.file.length){
   // renards, relances et +1 ne se placent pas : on les encaisse tout de suite
   let k=p.file.findIndex(estAction);if(k<0)k=p.file.length>1?yield{q:"ordre",j,choix:p.file}:0;
   const b=p.file.splice(k,1)[0];p.chaine++;p.record=Math.max(p.record,p.chaine);
   if(estAction(b)){encaisser(p,b);yield{ev:"bonus",j,b,de:p.der};continue}
   const l=placesBonus(p,b);if(!l.length){yield{ev:"perdu",j,b};continue}
   yield{ev:"bonus",j,b,de:p.der};
   const o=l.length>1?yield{q:"bonus",j,b,l}:l[0];p.file.push(...ecrireFeuille(p.f,o));p.der={z:o.z,c:o.c};yield{ev:"note",j,o,b};
  }
 }
 function* noter(j,o){const p=J[j];p.chaine=0;p.file.push(...ecrireFeuille(p.f,o));p.der={z:o.z,c:o.c};yield{ev:"note",j,o};yield* resoudre(j)}
 /* Les actions +1, en fin de tour : n'importe quel dé, mais une seule fois chacun */
 function* actionsPlus(j){
  const p=J[j];while(p.plus>0){const permis=DES.filter(d=>!p.pris.includes(d)&&optionsDe(p,d,G.des).length);if(!permis.length)return;
   G.acteur=j;G.phase="plus";const o=yield{q:"plus",j,permis};if(o==="non")return;p.plus--;p.pris.push(o.d);yield* noter(j,o)}
 }
 function* tourActif(j){
  const p=J[j];G.actif=G.acteur=j;G.phase="actif";J.forEach(x=>x.pris=[]);G.gardes=[];G.plateau=[];tout("repos");yield{ev:"tour",j};let libres=DES.slice();
  for(let t=1;t<=3&&libres.length;t++){
   G.lancer=t;yield{q:"lancer",j,t,l:libres};lancer(libres);yield{ev:"des",j,l:libres};let r;
   while((r=yield{q:"de",j,permis:libres,relance:p.relances>0,t})==="relance"){p.relances--;lancer(libres);yield{ev:"des",j,l:libres,relance:true}}
   if(r==="non"){yield{ev:"perduLancer",j,t};continue} // ce lancer est perdu, mais pas les suivants
   const bas=libres.filter(d=>d!==r.d&&G.des[d]<G.des[r.d]);G.gardes.push(r.d);G.etat[r.d]="garde";versPlateau(bas);libres=libres.filter(d=>d!==r.d&&!bas.includes(d));
   yield* noter(j,r);
  }
  versPlateau(libres);
 }
 function* choixPassif(j){
  const p=J[j];G.acteur=j;G.phase="passif";let permis=G.plateau.filter(d=>optionsDe(p,d,G.des).length),secours=false;
  if(!permis.length){permis=G.gardes.filter(d=>optionsDe(p,d,G.des).length);secours=true}
  if(!permis.length){yield{ev:"rien",j};return}
  const o=yield{q:"de",j,permis,secours,passif:true};if(o!=="non")yield* noter(j,o);
 }
 /* Seul, on joue aussi le joueur passif : 6 dés, les 3 plus faibles vont sur le plateau */
 function* passifSolo(){
  G.acteur=0;G.phase="passif";J[0].pris=[];G.gardes=[];G.plateau=[];tout("repos");yield{q:"lancer",j:0,solo:true,l:DES};lancer(DES);yield{ev:"des",j:0,l:DES};
  const seuil=DES.map(d=>G.des[d]).sort()[2];versPlateau(DES.filter(d=>G.des[d]<seuil));let egaux=DES.filter(d=>G.des[d]===seuil);
  while(G.plateau.length<3){if(egaux.length<=3-G.plateau.length)versPlateau(egaux);else{const d=yield{q:"egalite",j:0,permis:egaux,reste:3-G.plateau.length};versPlateau([d]);egaux=egaux.filter(x=>x!==d)}}
  DES.forEach(d=>{if(!G.plateau.includes(d)){G.gardes.push(d);G.etat[d]="garde"}});yield{ev:"plateau",j:0};yield* choixPassif(0);
 }
 yield{ev:"debut",G};
 for(let m=1;m<=G.manches;m++){
  G.manche=m;G.phase="bonus";if(m<4)J.forEach(p=>encaisser(p,m===2?PLUS:RELANCE));yield{ev:"manche",m};
  if(m===4)for(let j=0;j<n;j++){G.acteur=j;J[j].chaine=0;J[j].file.push({t:"choix"});yield* resoudre(j)}
  for(let j=0;j<n;j++){
   yield* tourActif(j);yield* actionsPlus(j);
   if(n===1){yield* passifSolo();yield* actionsPlus(0)}
   else for(let k=1;k<n;k++){const i=(j+k)%n;yield* choixPassif(i);yield* actionsPlus(i)}
  }
 }
 G.phase="fin";yield{ev:"fin"};
}
/* Vérifie une réponse. Renvoie la réponse propre, ou null si elle n'est pas permise */
function verifier(G,r,a){
 const p=G.joueurs[r.j],meme=o=>a&&typeof a==="object"&&o.z===a.z&&o.c===a.c&&(o.d||"")===(a.d||"");
 if(r.q==="lancer")return a===1?1:null;
 if(r.q==="de"||r.q==="plus"){if(a==="non")return a;if(a==="relance")return r.relance?a:null;return optionsDes(p,r.permis,G.des).find(meme)||null}
 if(r.q==="bonus")return r.l.find(meme)||null;
 if(r.q==="ordre")return Number.isInteger(a)&&r.choix[a]?a:null;
 if(r.q==="egalite")return r.permis.includes(a)?a:null;
 return null;
}

/* =====================================================================
   LES ROBOTS
   Ils donnent une note à la feuille avant et après chaque coup possible, et gardent le meilleur.
   ===================================================================== */
/* Les poids ci-dessous ont été réglés en faisant jouer le robot contre lui-même des milliers de fois */
const POIDS=[14.747,21.255,4.785,3.385,4.721,17.289,0.159,0.185,0.542,0.341,1.813,1.315,0.742,0.185,1.767,1.166,1.038,0.39,2.483,21.757,29.777,9.82,5.19,0.567,0.039,1.324,11.453,6.918,-5.15,3.087,7.206,-3.67,0.425,-0.007]; // réglés en faisant jouer les robots des milliers de fois
let W=POIDS;
const valeur=b=>W[{renard:0,plus:1,relance:2,croix:3,nombre:4}[b.t]];
function noteFeuille(p,part){
 const f=p.f,z=scores(f),v=ZONES.map(k=>z[k]),tri=v.slice().sort((a,b)=>a-b),min=tri[0];let e=somme(v)+p.renards*Math.max(min,part*W[5])+(min*W[32]+tri[1]*W[33])*part;
 // une colonne ou une ligne jaune presque finie vaut déjà quelque chose
 for(let c=0;c<4;c++){const n=[0,1,2,3].filter(r=>f.yellow[r*4+c]).length;if(n<4)e+=JAUNE_PTS[c]*[0,W[6],W[7],W[8]][n]*(.35+.65*part)}
 for(let r=0;r<4;r++){const n=[0,1,2,3].filter(c=>f.yellow[r*4+c]).length;if(n<4)e+=valeur(JAUNE_LIGNES[r])*[0,.1,.4,1][n]*W[9]*part}
 BLEU.forEach((l,r)=>{const n=l.filter(x=>x&&f.blue.includes(x)).length/l.filter(x=>x).length;if(n<1)e+=valeur(BLEU_LIGNES[r])*n*n*W[10]*part});
 for(let c=0;c<4;c++){const l=BLEU.map(x=>x[c]).filter(x=>x),n=l.filter(x=>f.blue.includes(x)).length/l.length;if(n<1)e+=valeur(BLEU_COLS[c])*n*n*W[10]*part}
 // sur les pistes, on compte les bonus qui approchent
 for(const k of["green","orange","purple"]){const n=longueur(f,k);for(const i in PISTE[k])if(+i>=n&&+i<n+3)e+=valeur(PISTE[k][i])*W[11+ +i-n]*part}
 e+=((BLEU_PTS[Math.min(11,f.blue.length+1)]-BLEU_PTS[f.blue.length])*W[14]+(f.green<11?(f.green+1)*W[15]:0))*part;
 // en violet, un 6 laisse la place libre ; en vert, un seuil haut bloque
 const d=f.purple[f.purple.length-1];if(d&&d<6)e-=(d-1)*W[16]*part;if(f.green<11)e-=(VERT[f.green]-1)*W[17]*part;
 e+=(f.orange.length*W[28]+f.purple.length*W[29]+f.blue.length*W[30]+f.yellow.filter(x=>x).length*W[31])*part;
 return e+(p.relances*W[18]+p.plus*W[19])*Math.min(1,part*2);
}
function gainCoup(p,o,part,prof){
 const q=copie(p);q.file=[];const avant=noteFeuille(p,part),g=ecrireFeuille(q.f,o);let plus=0;
 for(const b of g){if(estAction(b))encaisser(q,b);else if(prof>0){let m=0;for(const x of placesBonus(q,b))m=Math.max(m,gainCoup(q,x,part,prof-1));plus+=m}else plus+=6}
 return noteFeuille(q,part)-avant+plus;
}
function robot(G,r,niveau){
 const p=G.joueurs[r.j],reste=(G.manches-G.manche+(G.phase==="actif"?.6:.3))/G.manches,flou={facile:40,normal:11,expert:0}[niveau],prof=niveau==="facile"?0:1;
 const meilleur=(l,extra)=>{let b=null,s=-1e9;for(const o of l){const x=gainCoup(p,o,reste,prof)+(extra?extra(o):0)+(Math.random()-.5)*flou;if(x>s){s=x;b=o}}return[b,s]};
 if(r.q==="lancer")return 1;if(r.q==="egalite")return r.permis[0];
 if(r.q==="ordre")return 0;if(r.q==="bonus")return meilleur(r.l)[0];
 const l=optionsDes(p,r.permis,G.des);
 if(r.q==="plus"){const[o,s]=meilleur(l),der=G.manche===G.manches;return o&&s>(der?0:p.plus>2?W[26]*.65:W[26])?o:"non"}
 // le joueur actif pense aussi aux dés qu'il lui restera
 const garde=r.passif?null:o=>{if(r.t===3)return 0;const n=r.permis.filter(d=>d!==o.d&&G.des[d]>=G.des[o.d]).length;return -[W[20],W[21],W[22],W[23],W[24],0][n]*(r.t===1?1.5:1)};
 const[o,s]=meilleur(l,garde);
 if(!o)return r.relance?"relance":"non";
 if(r.relance&&niveau!=="facile"&&s<W[25]*(reste<.25?1.4:1))return "relance";
 return s<-W[27]?"non":o;
}
if(typeof module!=="undefined")module.exports={POIDS,regler:w=>{W=w},partie,verifier,robot,total,scores,DES,ZONES};
