"use strict";
/* =====================================================================
   AU BOUT DU FIL — les règles et les robots (aucun affichage ici)
   Romy est enfermée. Il faut 4 clés, cachées dans 6 pièces, avant la fin des 60 minutes.
   Les Amis veulent la sauver, les Complices sabotent, la Diva veut la gloire pour elle seule.
   ===================================================================== */

/* Les pièces : duree en minutes ; grande = une personne de plus dans l'équipe */
const PIECES=[
 {id:"chambre",n:"Chambre",la:"la chambre",duree:5},{id:"bain",n:"Salle de bain",la:"la salle de bain",duree:10,grande:1},{id:"bureau",n:"Bureau",la:"le bureau",duree:10,grande:1},
 {id:"sejour",n:"Séjour",la:"le séjour",duree:5},{id:"cuisine",n:"Cuisine",la:"la cuisine",duree:10,grande:1},{id:"manger",n:"Salle à manger",la:"la salle à manger",duree:5}];
const piece=id=>PIECES.find(p=>p.id===id);
const ROLES={ami:"Ami",comp:"Complice",diva:"Diva"};
const nbComp=n=>n<=5?1:n<=8?2:3; // le nombre de Complices ; il y a toujours une Diva
const FINALE=900;                // le dernier quart d’heure, en secondes : l'heure de la Diva
function graineur(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function melange(l,h){l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(h()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}
const auHasard=(l,h)=>l[Math.floor(h()*l.length)];

/* =================== LA PARTIE ===================
   j : les joueurs   roles : leurs rôles secrets   connu : le Complice que connaît chaque Complice
   ph : l'étape en cours   temps : secondes restantes   fouil : pièces déjà fouillées
   hist : tout ce qui s'est passé (public)   secrets : les noms chuchotés au téléphone */
function nouvellePartie(o){
 const h=o.h||Math.random,n=o.j.length,c=nbComp(n),roles=melange(Array.from({length:n},(_,i)=>i<c?"comp":i===c?"diva":"ami"),h),l=roles.map((r,i)=>r==="comp"?i:-1).filter(i=>i>=0);
 return{id:o.id||Date.now(),mode:o.mode,rythme:o.rythme||0,j:o.j,roles,connu:roles.map((r,i)=>r==="comp"&&c>1?l[(l.indexOf(i)+1)%c]:null),cles:0,temps:3600,chef:-1,prec:-1,refus:false,fouil:{},out:o.j.map(()=>false),
  ph:"roles",vus:o.j.map(x=>!!x.ia),msg:null,eq:null,votes:[],codes:[],res:null,hist:[],accus:[],prive:null,secrets:[],cand:null,egalite:0,privFait:false,elimFait:false,gagnant:null,champ:-1,manche:0,n:0,vic:o.vic||o.j.map(()=>0),avis:o.j.map(()=>0)};
}
const vivants=S=>S.j.map((_,i)=>i).filter(i=>!S.out[i]);
const taille=(S,p)=>{return Math.min(vivants(S).length-(exclu(S)>=0?1:0),(S.j.length<5||S.j.length===6?2:3)+(p.grande?1:0))};
const finale=S=>S.temps<=FINALE;
const restantes=S=>PIECES.filter(p=>!S.fouil[p.id]);
/* L'ancien chef ne peut pas être dans l'équipe suivante, sauf si le vote vient d'être refusé */
const exclu=S=>S.refus||S.prec<0||S.out[S.prec]||S.prec===S.chef||vivants(S).length<=3?-1:S.prec;
function passer(S,min){S.temps=Math.max(0,S.temps-min*60)}
/* Le téléphone sonne : suite = l'étape qui vient quand on raccroche */
function appel(S,tag,txt,suite){S.ph="appel";S.msg={tag,txt,suite};S.n++}
const minutes=S=>{const m=Math.ceil(S.temps/60);return m+" minute"+(m>1?"s":"")};

/* =================== LE DÉROULEMENT =================== */
function commencer(S){appel(S,"Message reçu à 21 h 47","L’un de vous n’est pas ce qu’il prétend… Romy est enfermée quelque part dans cette maison. Trouvez les quatre clés avant la fin du compte à rebours. Et surtout, ne faites confiance à personne.","manche")}
function nouveauChef(S,h){
 const c=vivants(S).filter(i=>i!==S.chef),a=S.hist.filter(x=>x.k==="vote").map(x=>x.chef),nb=i=>a.filter(x=>x===i).length,m=Math.min(...c.map(nb)); // chacun son tour : on prend ceux qui ont le moins été chefs
 S.prec=S.chef;S.chef=auHasard(c.filter(i=>nb(i)===m),h);
}
/* Après un appel : la suite prévue */
function raccrocher(S,h){
 const s=S.msg.suite;S.msg=null;S.n++;
 if(s==="manche"){S.manche++;S.accus=[];nouveauChef(S,h);const p=S.j[S.chef].n;
  return appel(S,"Manche "+S.manche+" · Chef de fouille",auHasard([`${p}, à toi de jouer. Choisis une pièce, compose ton équipe… et prie pour qu’ils soient honnêtes.`,`Bonsoir ${p}. Tu es chef de fouille. Une pièce, une équipe. Choisis bien, ou Romy ne sortira jamais.`,`${p}, je t’ai choisi. Qui emmènes-tu avec toi derrière la porte ?`],h)+` Il reste ${minutes(S)}.`,"equipe")}
 if(s==="equipe"){S.ph="equipe";S.eq=null}
 if(s==="prive")S.ph="prive";
 if(s==="elim"){S.ph="elim";S.votes=[];S.cand=vivants(S)}
 if(s==="champion"){S.ph="champion";S.votes=[];S.cand=S.cand||vivants(S)}
 if(s==="fintemps")finir(S,"comp","Le temps s’est écoulé avant la quatrième clé.");
 if(s==="finpieces")finir(S,"comp","Il ne reste plus assez de pièces pour réunir les quatre clés.");
}
function proposer(S,r,t){S.eq={r,t};S.votes=[];S.ph="vote";S.n++}
/* Tous les pouces sont là : on les montre */
function compterVote(S){
 const v=vivants(S),pour=v.filter(i=>S.votes[i]===1),ok=pour.length*2>v.length;S.eq.ok=ok;S.ph="votes";S.n++;
 S.hist.push({k:"vote",m:S.manche,chef:S.chef,r:S.eq.r,t:S.eq.t,pour,contre:v.filter(i=>!pour.includes(i)),ok});if(!ok)passer(S,5);
}
function apresVote(S,h){
 S.n++;if(S.eq.ok){S.refus=false;S.codes=[];S.ph="fouille";return}
 if(S.temps<=0)return finTemps(S);S.refus=true;nouveauChef(S,h);const p=S.j[S.chef].n;
 appel(S,"Équipe refusée · 5 minutes perdues",`${auHasard(["Vous ne savez pas vous décider ?","Quelle belle entente.","Pendant que vous discutez, Romy attend."],h)} ${p}, à toi de proposer une équipe. Il reste ${minutes(S)}.`,"equipe");
}
/* Les codes secrets : ok = honnête, tard = clé trouvée mais 5 minutes de plus, non = sabotage */
function codePermis(S,j,c){return c==="ok"||c==="tard"&&S.roles[j]!=="ami"||c==="non"&&S.roles[j]==="comp"}
function resultat(S){
 const p=piece(S.eq.r),t=S.eq.t,non=t.filter(i=>S.codes[i]==="non").length,tard=t.filter(i=>S.codes[i]==="tard").length,min=p.duree+5*tard;
 S.fouil[p.id]=non?"non":"ok";if(!non)S.cles++;passer(S,min);S.res={r:p.id,t,non,tard,min};S.hist.push({k:"fouille",m:S.manche,r:p.id,t,non,tard,min,codes:t.map(i=>S.codes[i])});S.accus=[];S.ph="resultat";S.n++;
}
function accuser(S,j,c){S.accus=S.accus.filter(a=>a.j!==j);if(c>=0)S.accus.push({j,c});S.n++}
function finTemps(S){appel(S,"Temps écoulé","Ding. Le compte à rebours est terminé. Romy reste enfermée… et mes Complices ont gagné. C’était un plaisir de vous avoir au bout du fil.","fintemps")}
/* Après la discussion : champion, défaite, appel surprise ou nouvelle manche */
function apresFouille(S,h){
 S.n++;S.hist.push({k:"accus",m:S.manche,l:S.accus.slice()});const v=vivants(S),faites=Object.keys(S.fouil).length;
 if(S.cles>=4)return versChampion(S);
 if(S.temps<=0)return finTemps(S);
 if(S.cles+restantes(S).length<4)return appel(S,"Troisième sabotage","Trois fouilles sabotées. Il ne reste plus assez de pièces pour réunir les quatre clés. Beau travail, mes Complices.","finpieces");
 if(!S.privFait&&faites>=2){const c=v.filter(i=>S.roles[i]==="comp"),r=v.filter(i=>S.roles[i]!=="comp");S.privFait=true;
  if(c.length&&r.length){S.prive={j:auHasard(r,h),c:auHasard(c,h)};S.secrets.push(S.prive);return appel(S,"Appel surprise · Privé",`Un appel privé pour ${S.j[S.prive.j].n}. J’ai un secret pour toi, et rien que pour toi. Les autres, bouchez-vous les oreilles.`,"prive")}}
 if(!S.elimFait&&faites>=3&&v.length>4){S.elimFait=true;return appel(S,"Appel surprise · Élimination","Assez discuté. Vote secret : désignez la personne que vous ne voulez plus voir fouiller. La plus visée quitte l’enquête, et je garde son rôle pour moi.","elim")}
 S.msg={suite:"manche"};raccrocher(S,h);
}
function versChampion(S){S.cand=null;S.egalite=0;appel(S,"Les 4 clés sont réunies","Quatre clés. Romy peut sortir, si vous choisissez la bonne personne pour les porter. Un Complice champion, et tout est perdu."+(finale(S)?" Et l’heure de la Diva a sonné…":""),"champion")}
/* Dépouille un vote secret. Rend la liste des plus visés. */
function depouiller(S){const t={};vivants(S).forEach(i=>{const c=S.votes[i];t[c]=(t[c]||0)+1});const m=Math.max(...Object.values(t));return{t,tete:Object.keys(t).filter(k=>t[k]===m).map(Number)}}
function finElim(S,h){
 const d=depouiller(S);S.n++;if(d.tete.length>1){S.hist.push({k:"elim",c:-1});return appel(S,"Élimination · Égalité","Égalité. Personne ne sort. Vous êtes vraiment incapables de vous décider…","manche")}
 const c=d.tete[0];S.out[c]=true;S.hist.push({k:"elim",c});appel(S,"Élimination",`${S.j[c].n} quitte l’enquête. Son rôle reste secret… pour l’instant. Au travail, il reste ${minutes(S)}.`,"manche");
}
function finChampion(S,h){
 const d=depouiller(S);let c=d.tete[0];S.n++;
 if(d.tete.length>1){if(!S.egalite){S.egalite=1;S.cand=d.tete;return appel(S,"Champion · Égalité",`Égalité entre ${d.tete.map(i=>S.j[i].n).join(" et ")}. Revotez, et choisissez parmi eux. À la prochaine égalité, c’est le dernier chef qui tranche.`,"champion")}
  const v=S.votes[S.chef];c=d.tete.includes(v)?v:auHasard(d.tete,h)} // deuxième égalité : la voix du chef compte double
 S.champ=c;S.voix=d.t;const n=S.j[c].n,r=S.roles[c];
 if(r==="comp")finir(S,"comp",`${n} était Complice et vole les 4 clés sous vos yeux.`);else if(r==="diva"&&finale(S))finir(S,"diva",`${n} porte les clés pendant le dernier quart d’heure : toute la gloire est pour elle.`);
 else finir(S,"ami",r==="diva"?`${n} était la Diva, mais il restait plus d’un quart d’heure : Romy est sauvée et la gloire lui échappe.`:`${n} ouvre la porte : Romy est sauvée !`);
}
function finir(S,g,txt){S.ph="fin";S.gagnant=g;S.fin=txt;S.n++;S.roles.forEach((r,i)=>{if(r===g)S.vic[i]++})}
/* Une action demandée par un joueur : vérifiée avant d'être acceptée. Rend vrai si elle a servi. */
function action(S,j,a,h){
 if(!a||!S.j[j]||S.ph==="fin")return false;const v=vivants(S),dedans=v.includes(j);
 if(a.k==="vu"&&S.ph==="roles"&&!S.vus[j]){S.vus[j]=true;S.n++;if(S.vus.every(Boolean))commencer(S);return true}
 if(!dedans)return false;
 if(a.k==="equipe"&&S.ph==="equipe"&&j===S.chef){const p=restantes(S).find(x=>x.id===a.r),t=a.t;if(!p||!Array.isArray(t)||new Set(t).size!==t.length||t.length!==taille(S,p)||!t.includes(j)||!t.every(i=>v.includes(i)&&i!==exclu(S)))return false;proposer(S,p.id,t.slice());return true}
 if(a.k==="vote"&&S.ph==="vote"&&S.votes[j]==null&&(a.v===0||a.v===1)){S.votes[j]=a.v;S.n++;if(v.every(i=>S.votes[i]!=null))compterVote(S);return true}
 if(a.k==="code"&&S.ph==="fouille"&&S.eq.t.includes(j)&&!S.codes[j]&&codePermis(S,j,a.c)){S.codes[j]=a.c;S.n++;if(S.eq.t.every(i=>S.codes[i]))resultat(S);return true}
 if(a.k==="accuse"&&S.ph==="resultat"&&a.c!==j&&(a.c===-1||v.includes(a.c))){accuser(S,j,a.c);return true}
 if(a.k==="secret"&&S.ph==="prive"&&S.prive.j===j){S.prive=null;S.msg={suite:"manche"};raccrocher(S,h);return true}
 if(a.k==="choix"&&(S.ph==="elim"||S.ph==="champion")&&S.votes[j]==null&&S.cand.includes(a.c)&&!(S.ph==="elim"&&a.c===j)){S.votes[j]=a.c;S.n++;if(v.every(i=>S.votes[i]!=null))S.ph==="elim"?finElim(S,h):finChampion(S,h);return true}
 return false;
}

/* =================== CE QU'ON PEUT DÉDUIRE ===================
   On essaie toutes les répartitions de rôles possibles et on regarde lesquelles expliquent
   le mieux ce qui s'est passé. Un joueur ajoute ce qu'il sait : son rôle, un secret entendu.
   j = -1 : quelqu'un qui ne connaît que les informations publiques. */
const CODE={ami:{ok:1,tard:0,non:0},comp:{ok:.17,tard:.08,non:.75},diva:{ok:.4,tard:.6,non:0}};
function hypotheses(n){const r=[],c=nbComp(n);(function f(i,l){if(l.length===c){for(let d=0;d<n;d++)if(!l.includes(d))r.push({c:l,d});return}for(;i<n;i++)f(i+1,l.concat(i))})(0,[]);return r}
const HYP={};
/* Le calcul est long à dix joueurs : on garde les derniers résultats */
let MEMO={cle:"",r:{}};
function croire(S,j){const c=[S.id,S.hist.length,S.secrets.length,JSON.stringify(S.accus)].join("|");if(MEMO.cle!==c)MEMO={cle:c,r:{}};return MEMO.r[j]=MEMO.r[j]||calculer(S,j)}
function calculer(S,j){
 const n=S.j.length,H=HYP[n]=HYP[n]||hypotheses(n),P=new Array(n).fill(0),D=new Array(n).fill(0),R=S.roles||[],sec=S.secrets.find(x=>x.j===j);let T=0;
 const f=S.hist.filter(x=>x.k==="fouille"),vo=S.hist.filter(x=>x.k==="vote"),ac=S.hist.filter(x=>x.k==="accus").flatMap(x=>x.l).concat(S.accus);
 for(const q of H){
  const est=i=>q.c.includes(i)?"comp":q.d===i?"diva":"ami";
  if(j>=0&&(est(j)!==R[j]||S.connu[j]!=null&&!q.c.includes(S.connu[j])||sec&&!q.c.includes(sec.c)))continue;
  let w=1;
  for(const x of f){let g=[1];for(const i of x.t){const o=CODE[est(i)],m=[];g.forEach((p,k)=>{m[k]=(m[k]||0)+p*o.ok;if(o.tard)m[k+1]=(m[k+1]||0)+p*o.tard;if(o.non)m[k+8]=(m[k+8]||0)+p*o.non});g=m}w*=(g[x.non*8+x.tard]||0)+1e-6} // case = 8 × sabotages + retards
  // un Complice soutient plus souvent une équipe qui contient un Complice
  for(const x of vo){const av=x.t.some(i=>q.c.includes(i));for(const c of q.c)if(!S.out[c])w*=x.pour.includes(c)===av?1.12:.88}
  // une accusation vaut un peu plus quand elle ne vient pas d'un Complice
  for(const a of ac)if(!q.c.includes(a.j)&&a.j!==j)w*=q.c.includes(a.c)?1.35:.85;
  T+=w;q.c.forEach(i=>P[i]+=w);D[q.d]+=w;
 }
 return{comp:P.map(x=>T?x/T:0),diva:D.map(x=>T?x/T:0)};
}

/* =================== LES ROBOTS =================== */
const copains=(S,j)=>S.roles[j]==="comp"?[j,S.connu[j]].filter(i=>i!=null):[];
function robotEquipe(S,j,h){
 const B=croire(S,j),r=S.roles[j],v=vivants(S).filter(i=>i!==j&&i!==exclu(S)),l=restantes(S),petites=l.filter(p=>!p.grande),grandes=l.filter(p=>p.grande);
 const p=auHasard(r==="ami"?(petites.length?petites:l):(grandes.length?grandes:l),h),amis=copains(S,j),bruit=i=>h()*.12;
 const note=i=>r==="comp"?(amis.includes(i)?.45:croire(S,-1).comp[i])+bruit(i):B.comp[i]+(r==="diva"?0:B.diva[i]*.15)+bruit(i),o=v.map(i=>[note(i),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 return{k:"equipe",r:p.id,t:[j].concat(o.slice(0,taille(S,p)-1))};
}
const propre=(B,t,j)=>t.filter(i=>i!==j).reduce((a,i)=>a*(1-B.comp[i]),1);
function robotVote(S,j,h){
 const t=S.eq.t,r=S.roles[j],B=croire(S,j);
 if(r==="comp"){const c=copains(S,j);return t.some(i=>c.includes(i))?(h()<.92?1:0):(h()<.42?1:0)}
 if(r==="diva")return h()<(S.temps>1500?.45:.85)?1:0;
 const o=vivants(S).filter(i=>i!==j).sort((a,b)=>B.comp[a]-B.comp[b]),ici=propre(B,t,j),mieux=propre(B,o.slice(0,t.filter(i=>i!==j).length),j);
 return ici>=mieux*(S.temps<900?.35:.6)-h()*.1?1:0;
}
function robotCode(S,j,h){
 const r=S.roles[j];if(r==="ami")return"ok";
 if(r==="diva"){const d=piece(S.eq.r).duree*60;return S.temps-d-300>240&&S.temps>1500-S.cles*150&&h()<.9?"tard":"ok"}
 const pub=croire(S,-1).comp[j],autre=S.eq.t.some(i=>i!==j&&copains(S,j).includes(i));if(S.cles===3&&S.cles+restantes(S).length-1<4)return"non";
 if(autre&&h()<.45)return"ok"; // deux Complices dans l'équipe : un seul suffit
 return h()<(S.cles===3?.85:pub>.75?.5:.72)?"non":h()<.35?"tard":"ok";
}
function robotAccuse(S,j,h){
 const r=S.roles[j],v=vivants(S).filter(i=>i!==j);if(r==="comp"){const B=croire(S,-1),l=v.filter(i=>!copains(S,j).includes(i)).sort((a,b)=>B.comp[b]-B.comp[a]);return h()<.75?l[h()<.75?0:Math.min(1,l.length-1)]:-1}
 const B=croire(S,j),l=v.sort((a,b)=>B.comp[b]-B.comp[a]);return B.comp[l[0]]>.34&&h()<.9?l[0]:-1;
}
function robotChoix(S,j,h){
 const r=S.roles[j],l=S.cand.filter(i=>S.ph==="champion"||i!==j),c=copains(S,j),B=croire(S,r==="comp"?-1:j),pire=(a,b)=>b[0]-a[0];
 if(S.ph==="elim")return l.filter(i=>r!=="comp"||!c.includes(i)||l.every(x=>c.includes(x))).map(i=>[B.comp[i]+h()*.05,i]).sort(pire)[0][1];
 if(r==="comp"){const k=l.filter(i=>c.includes(i));if(k.length)return k.sort((a,b)=>B.comp[a]-B.comp[b])[0]}
 if(r==="diva"&&finale(S)&&l.includes(j))return j;
 return l.map(i=>[-(i===j?0:B.comp[i])-(finale(S)&&i!==j?B.diva[i]*.15:0)-h()*.03-(i===j?.22:0),i]).sort(pire)[0][1]; // un Ami évite de se proposer lui-même : personne ne le suivrait
}
if(typeof module!=="undefined")module.exports={PIECES,piece,graineur,nouvellePartie,vivants,taille,exclu,restantes,finale,raccrocher,apresVote,apresFouille,action,croire,robotEquipe,robotVote,robotCode,robotAccuse,robotChoix};
