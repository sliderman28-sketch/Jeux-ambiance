"use strict";
/* =====================================================================
   KORVATH — les règles et les robots (aucun affichage ici)
   La partie est une suite d'événements ({ev:…}) et de questions ({q:…}).
   Le hasard part d'une graine : les mêmes réponses redonnent toujours la même partie.
   C'est ce qui permet de reprendre, d'annuler et de jouer à deux téléphones.
   Une carte en jeu s'écrit {id, k} : un numéro unique et sa clé dans CARTES.
   ===================================================================== */
function graineur(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const C=x=>CARTES[x.k],trouve=(l,id)=>l.findIndex(x=>x.id===id),remparts=p=>p.bases.filter(b=>C(b).out);

function* partie(cfg){
 const h=graineur(cfg.graine);let num=1;const neuve=k=>({id:num++,k});
 const melange=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(h()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const ch=cfg.chap!=null?CHAPITRES[cfg.chap]:null,mod=(j,m)=>j===0&&!!cfg.modules&&cfg.modules.indexOf(m)>=0;
 const G={manche:1,actif:0,vu:0,log:[],fini:false,gagnant:-1,prosp:10,degats:[0,0],reserve:[],marche:[],j:[0,1].map(j=>{
  const dep=[];for(let i=0;i<8-(mod(j,"cale")?1:0);i++)dep.push("sonde");dep.push(...(mod(j,"canon")?["dardplus","dardplus"]:["dard","dard"]));
  return{pv:(cfg.pv?cfg.pv[j]:50)+(mod(j,"coque")?5:0),pioche:melange(dep.map(neuve)),main:[],defausse:[],bases:[],table:[],com:0,cbt:0,aDef:0,rabais:mod(j,"negoce")?2:0,allies:0}})};
 // le marché : 3 factions en double, ou les 5 factions
 const pres=cfg.marche===5?["consortium","royaume","ferraille","legion","ligue"]:["consortium","royaume","ferraille"];
 const lot=Object.keys(CARTES).filter(k=>pres.indexOf(CARTES[k].f)>=0);G.reserve=melange(lot.concat(cfg.marche===5?lot.filter(k=>CARTES[k].cout<5):lot).map(neuve));
 for(let i=0;i<5;i++)G.marche.push(G.reserve.pop());
 if(ch){if(ch.base)G.j[1].bases.push(neuve(ch.base));(ch.plus||[]).forEach(k=>G.j[0].defausse.push(neuve(k)));(ch.plusF||[]).forEach(k=>G.j[1].defausse.push(neuve(k)))}
 if(mod(0,"escorte"))G.j[0].bases.push(neuve("stationo"));
 G.actif=cfg.premier||0;
 const dire=(j,x)=>{G.log.push({m:G.manche,j,x});if(G.log.length>160)G.log.shift()};
 const piocher=(p,n)=>{let k=0;for(;k<n;k++){if(!p.pioche.length){if(!p.defausse.length)break;p.pioche=melange(p.defausse);p.defausse=[]}p.main.push(p.pioche.pop())}if(k)G.vu++;return k};
 const ranger=(p,x)=>{delete x.al;if(x.k==="prospecteur"&&x.rendu)return;p.defausse.push(x)};
 piocher(G.j[G.actif],mod(G.actif,"radar")?5:3);piocher(G.j[1-G.actif],5);G.vu=0;
 yield{ev:"debut",G};

 /* Appliquer un effet (celui de la carte, son Alliance, ou son sacrifice) */
 function* effet(j,e,x,genre){
  const p=G.j[j],o=G.j[1-j],g={};
  if(e.t){p.com+=e.t;g.t=e.t}if(e.c){p.cbt+=e.c;g.c=e.c}if(e.a){p.pv+=e.a;g.a=e.a}
  if(e.di){const n=Math.min(e.di,Math.max(0,3-o.aDef));o.aDef+=n;if(n)g.di=n}
  if(e.dw){const n=piocher(p,e.dw);if(n)g.dw=n}
  if(Object.keys(g).length){if(genre==="alliance")dire(j,`Alliance ${FACTIONS[C(x).f].court} : ${phrases(g)}`);yield{ev:"gain",j,x,g,genre}}
  for(let i=0;i<(e.sh||0);i++){
   const l=p.main.map(c=>({id:c.id,z:"main"})).concat(p.defausse.map(c=>({id:c.id,z:"defausse"})));if(!l.length)break;
   const a=yield{q:"recycler",j,l,x};if(a==="non")break;
   const z=l.find(c=>c.id===a).z,t=p[z],c=t.splice(trouve(t,a),1)[0];if(c.k==="prospecteur")G.prosp++;dire(j,`recycle ${C(c).nom}`);yield{ev:"recycle",j,c,z}}
  for(let i=0;i<(e.sm||0);i++){
   const l=G.marche.filter(Boolean);if(!l.length)break;const a=yield{q:"marche",j,l:l.map(c=>({id:c.id,z:"marche"})),x};if(a==="non")break;
   const c=remplacer(a);dire(j,`recycle ${C(c).nom} du marché`);yield{ev:"recycle",j,c,z:"marche"}}
 }
 /* La carte qui part est remplacée au même endroit du marché */
 function remplacer(id){const i=G.marche.findIndex(c=>c&&c.id===id),c=G.marche[i];G.marche[i]=G.reserve.pop()||null;G.vu++;return c}
 /* Deux cartes d'une même faction en jeu : chacune déclenche son Alliance, une fois par tour */
 function* alliances(j){
  const p=G.j[j];for(let tour=0;tour<40;tour++){const l=p.bases.concat(p.table),x=l.find(x=>!x.al&&C(x).ally&&l.some(y=>y!==x&&C(y).f===C(x).f));if(!x)return;x.al=1;p.allies++;yield*effet(j,C(x).ally,x,"alliance")}}
 function* jouer(j,id){const p=G.j[j],x=p.main.splice(trouve(p.main,id),1)[0];(estBase(x.k)?p.bases:p.table).push(x);dire(j,`joue ${C(x).nom}`);yield{ev:"joue",j,x};yield*effet(j,C(x),x,"carte");yield*alliances(j)}

 for(;;){
  const j=G.actif,p=G.j[j],o=G.j[1-j];p.com=0;p.cbt=0;
  yield{ev:"tour",j};
  for(let n=Math.min(p.aDef,p.main.length);n>0;n--){const a=yield{q:"defausser",j,n,l:p.main.map(c=>({id:c.id,z:"main"}))};const c=p.main.splice(trouve(p.main,a),1)[0];p.defausse.push(c);dire(j,`défausse ${C(c).nom}`);yield{ev:"defausse",j,c}}
  p.aDef=0;
  for(const b of p.bases.slice())if(p.bases.indexOf(b)>=0)yield*effet(j,C(b),b,"base");
  yield*alliances(j);
  /* Le joueur fait ce qu'il veut, dans l'ordre qu'il veut */
  for(;;){
   const a=yield{q:"agir",j};
   if(a==="fin")break;
   if(a==="tout"){while(p.main.length)yield*jouer(j,p.main[0].id);continue}
   const t=a[0],id=+a.slice(1);
   if(t==="j")yield*jouer(j,id);
   else if(t==="a"){const c=G.marche.find(c=>c&&c.id===id),prix=cout(p,c.k);p.com-=prix;p.rabais=0;remplacer(id);p.defausse.push(c);dire(j,`achète ${C(c).nom} (${prix})`);yield{ev:"achat",j,x:c}}
   else if(t==="p"){p.com-=cout(p,"prospecteur");p.rabais=0;G.prosp--;const c=neuve("prospecteur");p.defausse.push(c);dire(j,"achète un Prospecteur");yield{ev:"achat",j,x:c}}
   else if(t==="s"){const x=p.table.splice(trouve(p.table,id),1)[0];if(x.k==="prospecteur")G.prosp++;dire(j,`sacrifie ${C(x).nom}`);yield*effet(j,C(x).scrap,x,"sacrifice")}
   else if(t==="x"){const b=o.bases.splice(trouve(o.bases,id),1)[0];p.cbt-=C(b).def;ranger(o,b);dire(j,`détruit ${C(b).nom}`);yield{ev:"base",j,x:b}}
   else if(t==="f"){const n=p.cbt;p.cbt=0;o.pv-=n;G.degats[j]=Math.max(G.degats[j],n);dire(j,`tire : ${plur(n,"dégât")}`);yield{ev:"feu",j,n,reste:Math.max(0,o.pv)};if(o.pv<=0)break}
  }
  p.table.forEach(x=>ranger(p,x));p.table=[];p.main.forEach(x=>ranger(p,x));p.main=[];p.bases.forEach(b=>delete b.al);p.com=0;p.cbt=0;
  if(o.pv<=0){o.pv=0;G.fini=true;G.gagnant=j;yield{ev:"fin",g:j};return}
  piocher(p,5);G.vu++;yield{ev:"finTour",j};
  G.actif=1-j;if(G.actif===(cfg.premier||0))G.manche++;
 }
}
const cout=(p,k)=>Math.max(0,CARTES[k].cout-p.rabais);
/* Une réponse est-elle permise ? Renvoie la réponse propre, ou null */
function verifier(G,r,a){
 const p=G.j[r.j],o=G.j[1-r.j];
 if(r.q!=="agir"){if(a==="non")return r.q==="defausser"?null:a;return r.l.some(c=>c.id===+a)?+a:null}
 if(a==="fin")return a;if(a==="tout")return p.main.length?a:null;a=String(a);const t=a[0],id=+a.slice(1);
 if(t==="j")return trouve(p.main,id)>=0?a:null;
 if(t==="a"){const c=G.marche.find(c=>c&&c.id===id);return c&&cout(p,c.k)<=p.com?a:null}
 if(t==="p")return G.prosp>0&&p.com>=cout(p,"prospecteur")?a:null;
 if(t==="s"){const x=p.table[trouve(p.table,id)];return x&&C(x).scrap?a:null}
 if(t==="x"){const b=o.bases[trouve(o.bases,id)];return b&&C(b).def<=p.cbt&&(C(b).out||!remparts(o).length)?a:null}
 if(t==="f")return p.cbt>0&&!remparts(o).length?a:null;
 return null;
}

/* =================== LES ROBOTS =================== */
/* Combien vaut une carte pour ce joueur ? Au début le commerce compte, ensuite c'est le combat. */
function valeur(k,G,j){
 const c=CARTES[k],p=G.j[j],deck=p.pioche.concat(p.main,p.defausse,p.bases,p.table),tot=Math.max(0,1-(G.manche-1)/9),memes=deck.filter(x=>C(x).f===c.f).length,faibles=deck.filter(x=>DEPART.indexOf(x.k)>=0).length;
 const note=e=>(e.t||0)*(.55+1.15*tot)+(e.c||0)*(1.3-.45*tot)+(e.a||0)*.5+(e.dw||0)*2+(e.di||0)*1.5+(e.sh||0)*Math.min(2,faibles*.3)+(e.sm||0)*.3;
 let v=note(c)*(c.def?1.75:1)+(c.def||0)*.35+(c.out?1.2:0);if(c.ally&&c.f!=="neutre")v+=note(c.ally)*Math.min(.85,.1+.14*memes);if(c.scrap)v+=.8;return v}
/* Bruit : plus il est grand, plus le robot se trompe */
const NIVEAUX={facile:{bruit:5,seuil:.5,bases:false,sacre:false},normal:{bruit:1.6,seuil:1.6,bases:false,sacre:true},expert:{bruit:0,seuil:2.1,bases:true,sacre:true}};
function robot(G,r,niveau){
 const N=NIVEAUX[niveau]||NIVEAUX.normal,j=r.j,p=G.j[j],o=G.j[1-j],nz=()=>N.bruit*(Math.random()-.5);
 const de=c=>(c.z==="marche"?G.marche.filter(Boolean):p[c.z]).find(x=>x.id===c.id);
 if(r.q==="defausser")return r.l.map(c=>({c,v:valeur(de(c).k,G,j)+nz()})).sort((a,b)=>a.v-b.v)[0].c.id;
 if(r.q==="recycler"){const l=r.l.filter(c=>DEPART.indexOf(de(c).k)>=0);if(!l.length||niveau==="facile"&&Math.random()<.5)return"non";const rang=c=>(c.z==="defausse"?0:2)+(de(c).k==="sonde"?0:1)*(G.manche<5?1:-1);return l.sort((a,b)=>rang(a)-rang(b))[0].id}
 if(r.q==="marche"){const l=r.l.map(c=>({c,v:valeur(de(c).k,G,1-j)-(cout(p,de(c).k)<=p.com+2?99:0)})).sort((a,b)=>b.v-a.v)[0];return l.v>5?l.c.id:"non"}
 /* agir : jouer toutes ses cartes, acheter, puis attaquer */
 if(p.main.length){const x=p.main.slice().sort((a,b)=>(C(b).dw||0)-(C(a).dw||0)||(C(b).def?1:0)-(C(a).def?1:0))[0];return"j"+x.id}
 const l=G.marche.filter(c=>c&&cout(p,c.k)<=p.com).map(c=>({a:"a"+c.id,v:valeur(c.k,G,j)+nz()}));
 if(G.prosp>0&&p.com>=cout(p,"prospecteur")&&G.manche<7)l.push({a:"p",v:valeur("prospecteur",G,j)-.4+nz()});
 l.sort((a,b)=>b.v-a.v);if(l.length&&l[0].v>N.seuil)return l[0].a;
 const murs=remparts(o),sac=p.table.filter(x=>C(x).scrap),pot=p.cbt+sac.length*2,mur=murs.reduce((s,b)=>s+C(b).def,0);
 if(N.sacre&&sac.length&&(pot-mur>=o.pv||murs.some(b=>C(b).def>p.cbt&&C(b).def<=pot)||G.manche>7))return"s"+sac[0].id;
 if(murs.length){const b=murs.filter(b=>C(b).def<=p.cbt).sort((a,b)=>C(b).def-C(a).def)[0];if(b)return"x"+b.id;return"fin"}
 if(p.cbt>0){if(N.bases&&p.cbt<o.pv){const b=o.bases.filter(b=>C(b).def<=p.cbt).sort((a,b)=>valeur(b.k,G,1-j)-valeur(a.k,G,1-j))[0];if(b)return"x"+b.id}return"f"}
 return"fin";
}
