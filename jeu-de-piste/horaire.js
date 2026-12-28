"use strict";
/* =====================================================================
   JEU DE PISTE À DEUX — le temps
   Tout ce qui concerne les dates : l'ouverture de chaque enveloppe entre
   l'envoi et le rendez-vous, la pause de la nuit, et les mots qui changent
   tout seuls (« ce soir », « demain matin »…). Aucun affichage ici.
   Une date est écrite « 2026-12-29 » et une heure « 10:00 ».
   ===================================================================== */
var MINUTE=60000;
var deux=function(n){return String(n).padStart(2,"0")};
function versJour(d){return d.getFullYear()+"-"+deux(d.getMonth()+1)+"-"+deux(d.getDate())}
function versHeure(d){return deux(d.getHours())+":"+deux(d.getMinutes())}
function moment(jour,heure){var d=String(jour||"").split("-"),t=String(heure||"0:0").split(":");return new Date(+d[0],+d[1]-1,+d[2],+t[0]||0,+t[1]||0,0)}
/* L'aperçu peut avancer dans le temps : « decalage » s'ajoute à la vraie heure */
var decalage=0;
function maintenant(){return new Date(Date.now()+decalage)}

function rdv(m){return moment(m.date,m.time)}
/* Quand s'ouvre l'enveloppe i ? */
function ouvreA(m,i){var s=m.steps[i];return moment(s.jour||m.date,s.time)}
/* L'heure de la première enveloppe : dès l'envoi, ou à une date choisie */
function depart(m){
  if(m.debut==="date"&&m.debutJour&&m.debutHeure)return moment(m.debutJour,m.debutHeure);
  if(m.parti)return new Date(m.parti); // déjà envoyé : le départ ne bouge plus
  return new Date(Math.floor(Date.now()/MINUTE)*MINUTE);
}
/* Au plus tard, à quel moment le secret se dévoile-t-il même si tout n'est pas trouvé ? */
function filet(m){return m.filet==null||m.filet<0?null:new Date(+rdv(m)-m.filet*MINUTE)}

/* Les moments où une enveloppe a le droit de s'ouvrir, entre a et b : tout, sauf la nuit */
function plages(m,a,b){
  if(b<=a)return[];if(!m.nuit)return[[+a,+b]];
  var l=[],j=new Date(a.getFullYear(),a.getMonth(),a.getDate()-1),de=m.nuitDe||"22:30",fin=m.nuitA||"08:00",passe=fin<=de; // passe : la nuit franchit minuit
  var debut=+a;
  for(var k=0;k<400&&+j<=+b;k++,j=new Date(j.getFullYear(),j.getMonth(),j.getDate()+1)){
    var n0=+moment(versJour(j),de),n1=+moment(versJour(new Date(j.getFullYear(),j.getMonth(),j.getDate()+(passe?1:0))),fin);
    if(n1<=debut)continue;if(n0>=+b)break;
    if(n0>debut)l.push([debut,n0]);debut=Math.max(debut,n1);
  }
  if(debut<+b)l.push([debut,+b]);
  return l.length?l:[[+a,+b]]; // tout tombe la nuit : on oublie la pause plutôt que de bloquer le jeu
}
/* Répartit les enveloppes entre le départ et le rendez-vous.
   Celles dont tu as fixé l'heure ne bougent pas ; les autres se placent entre elles. */
function repartir(m,figees){
  var n=m.steps.length,a=depart(m),r=rdv(m);if(!n||isNaN(a)||isNaN(r)||r<=a)return false;
  var b=new Date(Math.max(+a,+r-(m.marge==null?60:m.marge)*MINUTE)),P=plages(m,a,b);
  // la position dans le temps « éveillé », et l'inverse
  var total=P.reduce(function(x,p){return x+p[1]-p[0]},0);
  var pos=function(t){var x=0;for(var k=0;k<P.length;k++){if(t<=P[k][0])return x;if(t<P[k][1])return x+t-P[k][0];x+=P[k][1]-P[k][0]}return x};
  var inv=function(x){for(var k=0;k<P.length;k++){var d=P[k][1]-P[k][0];if(x<=d)return P[k][0]+x;x-=d}return P.length?P[P.length-1][1]:+a};
  var fixe=function(i){return m.steps[i].fixe||figees&&figees.indexOf(i)>=0};
  var A=[];if(!fixe(0))A.push([0,0]);
  for(var i=0;i<n;i++)if(fixe(i))A.push([i,pos(+ouvreA(m,i))]);
  if(n>1&&!fixe(n-1))A.push([n-1,total]);
  for(i=0;i<n;i++){
    if(fixe(i))continue;
    var g=A.filter(function(x){return x[0]<=i}).pop(),d=A.find(function(x){return x[0]>=i}),x=g===d?g[1]:g[1]+(d[1]-g[1])*(i-g[0])/(d[0]-g[0]);
    var t=inv(x),pas=total/Math.max(1,n-1)>=20*MINUTE?5*MINUTE:MINUTE; // à 5 minutes près, ou à la minute si c'est serré
    if(i>0||m.debut==="date")t=Math.round(t/pas)*pas;
    if(i>0)t=Math.max(t,+a);if(i===0)t=+a; // la première s'ouvre exactement au départ
    var D=new Date(t);m.steps[i].jour=versJour(D);m.steps[i].time=versHeure(D);
  }
  return true;
}
/* Ce qui cloche dans les horaires, en clair */
function alertesHoraires(m){
  var l=[],r=rdv(m),a=depart(m);
  if(isNaN(r))return["Choisis la date et l’heure du rendez-vous."];
  if(r<=new Date())l.push("Le rendez-vous est déjà passé : change sa date ou son heure.");
  else if(r<=a)l.push("Le rendez-vous est avant la première enveloppe.");
  m.steps.forEach(function(s,i){var t=ouvreA(m,i),nom="L’enveloppe "+(i+1)+" (« "+(s.title||"sans titre")+" »)";
    if(isNaN(t))l.push(nom+" n’a pas d’heure.");
    else{if(t>r)l.push(nom+" s’ouvre après le rendez-vous.");if(i&&t<ouvreA(m,i-1))l.push(nom+" s’ouvre avant la précédente.")}});
  return l;
}

/* ================= les dates en français ================= */
function jourFr(d,court){return d.toLocaleDateString("fr-FR",court?{weekday:"short",day:"numeric",month:"short"}:{weekday:"long",day:"numeric",month:"long"})}
function heureFr(d){return d.getHours()+"\u00a0h"+(d.getMinutes()?"\u00a0"+deux(d.getMinutes()):"")}
function ecartJours(d,ref){return Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(ref.getFullYear(),ref.getMonth(),ref.getDate()))/864e5)}
function partie(d){var h=d.getHours();return h<5?"nuit":h<12?"matin":h<14?"midi":h<18?"après-midi":"soir"}
/* « ce soir », « demain matin », « mardi à midi », « mardi 5 janvier » */
function quandFr(d,ref){
  var e=ecartJours(d,ref),p=partie(d);
  if(e===0)return{nuit:"cette nuit",matin:"ce matin",midi:"ce midi","après-midi":"cet après-midi",soir:"ce soir"}[p];
  var j=e===1?"demain":e===-1?"hier":e>1&&e<7?d.toLocaleDateString("fr-FR",{weekday:"long"}):"";
  if(!j)return"le "+d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
  return p==="nuit"?j+" dans la nuit":p==="midi"?j+" midi":j+" "+p;
}
/* « aujourd'hui », « demain », « lundi », « lundi 4 janvier » */
function jourRel(d,ref){var e=ecartJours(d,ref);return e===0?"aujourd’hui":e===1?"demain":e===-1?"hier":e>1&&e<7?d.toLocaleDateString("fr-FR",{weekday:"long"}):jourFr(d)}
function heureRel(d,ref){var e=ecartJours(d,ref);return e===0?"à "+heureFr(d):jourRel(d,ref)+" à "+heureFr(d)}
function dureeFr(ms){var m=Math.max(0,Math.round(ms/MINUTE)),j=Math.floor(m/1440),h=Math.floor(m%1440/60),x=m%60;return[j?j+" jour"+(j>1?"s":""):"",h?h+" h":"",x&&!j?x+" min":""].filter(Boolean).join(" ")||"tout de suite"}

/* ================= les mots qui changent tout seuls ================= */
var MOTS=[["prénom","Son prénom"],["moi","Ton prénom"],["mot doux","Ton petit nom"],["salut","Bonjour ou bonsoir"],["quand","Ce soir, demain matin…"],["jour","Jour du rendez-vous"],["heure","Heure du rendez-vous"],["lieu","Lieu du rendez-vous"]];
function remplir(t,m,ref){
  ref=ref||maintenant();var r=rdv(m);
  return String(t==null?"":t).replace(/\{([^{}]{2,12})\}/g,function(x,k){
    var c=k.toLowerCase(),v={"prénom":m.to,"prenom":m.to,"moi":m.from,"mot doux":m.doux,"salut":ref.getHours()>=18||ref.getHours()<5?"bonsoir":"bonjour","quand":quandFr(r,ref),"jour":jourFr(r),"heure":heureFr(r),"lieu":m.place}[c];
    if(v==null)return x;return k[0]!==k[0].toLowerCase()?String(v).charAt(0).toUpperCase()+String(v).slice(1):v; // {Quand} donne une majuscule
  });
}
if(typeof module!=="undefined")module.exports={moment:moment,ouvreA:ouvreA,repartir:repartir,plages:plages,alertesHoraires:alertesHoraires,quandFr:quandFr,remplir:remplir,versJour:versJour,versHeure:versHeure,dureeFr:dureeFr,heureRel:heureRel};
