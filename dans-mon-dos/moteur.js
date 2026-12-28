"use strict";
/* =====================================================================
   DANS MON DOS ! — les tuiles, les règles, la déduction et les robots
   (aucun affichage ici). S est l'état complet de la partie.
   60 tuiles de 1 à 60, 5 couleurs de 12 tuiles, chaque tuile a 1, 2 ou 3 points.
   ===================================================================== */
const COUL=[{id:"blue",nom:"bleue",pl:"bleues"},{id:"orange",nom:"orange",pl:"orange"},{id:"pink",nom:"rose",pl:"roses"},{id:"red",nom:"rouge",pl:"rouges"},{id:"green",nom:"verte",pl:"vertes"}];
/* Hasard « à graine » : la même graine redonne toujours la même suite (défi du jour, énigmes) */
function graineur(a){a=a>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function melange(l,h){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(h()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
/* La répartition des couleurs et des points : fixe, et équilibrée (4 tuiles de chaque valeur par couleur) */
const TUILE={},PAR_COUL=[[],[],[],[],[]];
(function(){const h=graineur(20261228),n=melange(Array.from({length:60},(_,i)=>i+1),h);COUL.forEach((_,c)=>{const p=melange([1,1,1,1,2,2,2,2,3,3,3,3],h);n.slice(c*12,c*12+12).forEach((x,i)=>{TUILE[x]={c,p:p[i]};PAR_COUL[c].push(x)});PAR_COUL[c].sort((a,b)=>a-b)})})();

/* =================== LA PARTIE ===================
   t : les 5 tuiles secrètes de chaque joueur    col : leurs couleurs (visibles)
   cen : les tuiles visibles au centre           res : la réserve, par couleur
   ind : les indices reçus. {k:'cl',t,p} : la tuile t va dans l'encoche p (0 à 5)
                            {k:'co',t,p,o} : même nombre de points que ma tuile p ? o = oui */
function nouvellePartie(o){
 const h=graineur(o.graine),res=PAR_COUL.map(l=>melange(l,h));
 const t=o.j.map(()=>res.map(l=>l.pop()).sort((a,b)=>a-b)),cen=res.map(l=>l.pop());
 return{id:o.id||Date.now(),graine:o.graine,mode:o.mode,niveau:o.niveau,jour:o.jour||0,num:o.num||0,j:o.j,t,col:t.map(x=>x.map(n=>TUILE[n].c)),cen,res,ind:o.j.map(()=>[]),out:o.j.map(()=>false),dit:o.j.map(()=>null),tour:o.premier||0,premier:o.premier||0,ph:"reveler",manche:1,n:1,rev:0,der:null,gagnant:-1,vic:o.vic||o.j.map(()=>0)};
}
const reste=S=>S.res.reduce((a,l)=>a+(Array.isArray(l)?l.length:l),0);
function reveler(S,c){const x=S.res[c].pop();S.cen.push(x);S.rev=x;S.der=null;S.ph="indice";S.n++;return x}
function repondre(S,j,a){const t=S.t[j];return a.k==="cl"?{k:"cl",t:a.t,p:t.filter(n=>n<a.t).length}:{k:"co",t:a.t,p:a.p,o:TUILE[t[a.p]].p===TUILE[a.t].p?1:0}}
function indice(S,a){const j=S.tour,r=repondre(S,j,a);S.ind[j].push(r);S.cen=S.cen.filter(x=>x!==a.t);S.der={j,rev:S.rev,r};S.ph="reponse";S.n++}
function suivant(S){
 const n=S.j.length;S.rev=0;S.n++;for(let k=1;k<=n;k++){const j=(S.tour+k)%n;if((S.tour+k)%n===S.premier)S.manche++;if(!S.out[j]){S.tour=j;break}}
 S.ph=reste(S)?"reveler":S.cen.length?"indice":"final"; // réserve vide : on demande encore un indice, puis il faut annoncer
}
/* Un joueur annonce ses 5 numéros. Juste : il gagne. Faux : il est éliminé. */
function annoncer(S,j,g){
 S.dit[j]=g.slice();S.n++;if(g.every((x,i)=>x===S.t[j][i]))return finir(S,j);
 S.out[j]=true;S.der={j,faux:g.slice()};const v=S.j.map((_,i)=>i).filter(i=>!S.out[i]);
 if(!v.length)return finir(S,-1);if(v.length===1&&S.j.length>1)return finir(S,v[0]);
 if(S.tour===j)suivant(S);
}
function finir(S,g){S.ph="fin";S.gagnant=g;S.n++;if(g>=0)S.vic[g]++}

/* =================== LA DÉDUCTION ===================
   Ce que le joueur j peut savoir : les tuiles vues, ses couleurs, ses indices, l'ordre croissant. */
function vues(S,j){const s=new Set(S.cen);S.t.forEach((t,i)=>{if(i!==j&&t)t.forEach(n=>s.add(n))});S.ind.forEach(l=>l.forEach(r=>s.add(r.t)));return s}
function listes(col,ind,vu){return col.map((c,p)=>PAR_COUL[c].filter(n=>!vu.has(n)&&ind.every(r=>r.k==="cl"?(p<r.p?n<r.t:n>r.t):r.p!==p||(TUILE[n].p===TUILE[r.t].p)===!!r.o)))}
/* Compte toutes les combinaisons sans les énumérer : a = débuts possibles, b = fins possibles */
function resoudre(col,ind,vu){
 const L=listes(col,ind,vu),a=[],b=[];
 for(let p=0;p<5;p++)a[p]=L[p].map(n=>p?L[p-1].reduce((s,m,i)=>s+(m<n?a[p-1][i]:0),0):1);
 for(let p=4;p>=0;p--)b[p]=L[p].map(n=>p<4?L[p+1].reduce((s,m,i)=>s+(m>n?b[p+1][i]:0),0):1);
 return{L,b,total:a[4].reduce((s,x)=>s+x,0),pos:L.map((l,p)=>l.filter((_,i)=>a[p][i]*b[p][i]>0))}
}
const savoir=(S,j)=>resoudre(S.col[j],S.ind[j],vues(S,j));
/* Des solutions : toutes s'il y en a peu, sinon un échantillon tiré au hasard */
function solutions(q,max,h){
 const s=[];if(q.total<=max){(function v(p,av,c){if(p===5)return s.push(c);q.L[p].forEach((n,i)=>{if(n>av&&q.b[p][i])v(p+1,n,c.concat(n))})})(0,0,[]);return s}
 for(let k=0;k<max;k++){const c=[];let av=0;for(let p=0;p<5;p++){const o=q.L[p].map((n,i)=>n>av?q.b[p][i]:0);let r=h()*o.reduce((x,y)=>x+y,0),i=0;while(i<o.length-1&&(r-=o[i])>0)i++;while(!o[i])i--;av=q.L[p][i];c.push(av)}s.push(c)}
 return s;
}

/* =================== LES ROBOTS =================== */
/* Combien de solutions resterait-il en moyenne après cet indice ? */
function apres(sols,a){const m={};sols.forEach(s=>{const r=a.k==="cl"?s.filter(n=>n<a.t).length:+(TUILE[s[a.p]].p===TUILE[a.t].p);m[r]=(m[r]||0)+1});return Object.values(m).reduce((x,n)=>x+n*n,0)/sols.length}
const demandes=t=>[{k:"cl",t}].concat([0,1,2,3,4].map(p=>({k:"co",t,p})));
function robotCouleur(S,j,niv,h){
 const dispo=[0,1,2,3,4].filter(c=>S.res[c].length);if(niv==="facile")return dispo[Math.floor(h()*dispo.length)];
 const q=savoir(S,j);if(niv==="normal"){const l=dispo.slice().sort((a,b)=>q.pos[S.col[j].indexOf(b)].length-q.pos[S.col[j].indexOf(a)].length);return l[0]}
 // le plus fort essaie toutes les tuiles qui pourraient sortir, couleur par couleur
 const vu=vues(S,j),sols=solutions(q,140,h);let m=dispo[0],best=1e9;
 dispo.forEach(c=>{const l=PAR_COUL[c].filter(n=>!vu.has(n));let t=0;l.forEach(x=>{const s=sols.filter(y=>!y.includes(x)),k=s.length?s:sols;t+=Math.min(...demandes(x).map(a=>apres(k,a)))*k.length/sols.length});t/=l.length||1;if(t<best){best=t;m=c}});return m;
}
function robotIndice(S,j,niv,h){
 const l=S.cen.flatMap(demandes);if(niv==="facile"&&h()<.55)return l[Math.floor(h()*l.length)];
 const sols=solutions(savoir(S,j),400,h),o=l.map(a=>({a,v:apres(sols,a)})).sort((x,y)=>x.v-y.v);return o[niv==="expert"?0:Math.floor(h()*h()*Math.min(7,o.length))].a;
}
/* Le robot tente-t-il sa chance ? Renvoie ses 5 numéros, ou null */
function robotAnnonce(S,j,niv,h){
 const q=savoir(S,j),seuil=S.ph==="final"?1e9:niv==="facile"?(S.manche>7?3:2):niv==="normal"?(S.manche>9?2:1):(S.manche>8?2:1);
 if(q.total>seuil)return null;const s=solutions(q,300,h);return s[Math.floor(h()*s.length)];
}
/* En combien d'indices le meilleur robot résout-il cette donne, seul ? (défi du jour) */
function reference(S0){const S=JSON.parse(JSON.stringify(S0)),h=graineur(S.graine^77);for(let k=1;k<40;k++){if(S.ph==="reveler")reveler(S,robotCouleur(S,0,"expert",h));indice(S,robotIndice(S,0,"expert",h));if(savoir(S,0).total===1)return k;suivant(S)}return 40}

/* Le défi du jour : la même donne pour tout le monde. k : nombre de jours depuis le 1er janvier 2026 */
function defiDuJour(k){for(let e=0;;e++){const S=nouvellePartie({graine:(k*99991+e*7907+13)>>>0,mode:"jour",jour:k,j:[{n:"Toi"}]}),r=reference(S);if(r<=9){S.par=r;return S}}}

/* =================== LES ÉNIGMES ===================
   Une énigme est une donne avec juste assez d'indices pour n'avoir qu'une seule solution. */
const EN={facile:{amis:3,plus:3},normal:{amis:2,plus:1},expert:{amis:1,plus:0}};
function nouvelleEnigme(num,niv){for(let e=0;;e++){const S=essaiEnigme(num,niv,e);if(S)return S}} // une donne trop longue est écartée
function essaiEnigme(num,niv,essai){
 const g=(num*7919+({facile:1,normal:2,expert:3})[niv]*104729+essai*15485863)>>>0,h=graineur(g^4242),E=EN[niv];
 const S=nouvellePartie({graine:g,mode:"enigme",niveau:niv,num,j:[{n:"Toi"}].concat(Array.from({length:E.amis},(_,i)=>({n:["Nova","Lix","Mio"][i],ia:1})))});
 for(let k=0;k<16&&savoir(S,0).total>1;k++){S.tour=0;if(reste(S))reveler(S,Math.floor(h()*5)%5===0||!S.res[0].length?S.res.findIndex(l=>l.length):[0,1,2,3,4].filter(c=>S.res[c].length)[Math.floor(h()*S.res.filter(l=>l.length).length)]);const l=S.cen.flatMap(demandes),sols=solutions(savoir(S,0),300,h),o=l.map(a=>({a,v:apres(sols,a)})).sort((x,y)=>x.v-y.v);const a=o[Math.floor(h()*Math.min(5,o.length))].a;S.ind[0].push(repondre(S,0,a));S.cen=S.cen.filter(x=>x!==a.t)}
 if(savoir(S,0).total>1)return null;
 // on retire les indices qui ne servent à rien, sauf quelques-uns pour aider
 let garde=E.plus;for(const r of melange(S.ind[0],h)){const l=S.ind[0].filter(x=>x!==r),vu=vues(S,0);if(resoudre(S.col[0],l,vu).total===1){if(garde-->0)continue;S.ind[0]=l;S.cen.push(r.t)}}
 if(S.ind[0].length>9)return null;
 S.ind[0].sort((a,b)=>a.t-b.t);S.ph="enigme";S.tour=0;S.der=null;S.rev=0;return S;
}
