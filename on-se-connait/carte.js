"use strict";
/* =====================================================================
   ON SE CONNAÎT ? — la grande carte qu'on retourne du pouce
   La carte a deux côtés. Quand le pouce glisse, elle tourne avec lui ; au verso
   se trouve déjà la carte suivante. Si on lâche assez loin, elle finit son tour.
   Un « moteur » dit à la carte quoi montrer :
     face(etat)        → {c: couleur, h: contenu, apres: à faire une fois posée}
     suite(etat, sens) → l'état suivant, ou null si on n'a pas le droit d'avancer
     aller(etat)       → l'état est accepté, on le garde
     refus(sens)       → (facultatif) message quand la carte ne peut pas tourner
   ===================================================================== */
function $(id){return document.getElementById(id)}
var CALME=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var Carte={moteur:null,etat:null,occupe:false,prevu:{},numero:0};
function habiller(el,f){el.className="face "+el.dataset.cote+" k-"+f.c+(f.cl?" "+f.cl:"");el.innerHTML=f.h;ajuster(el)}
/* Le texte principal (.t) prend la plus grande taille possible sans déborder de la carte */
function ajuster(face){
 var corps=face.querySelector(".corps"),bloc=face.querySelector(".bloc"),t=face.querySelector(".t");if(!corps||!t)return;
 var haut=corps.clientHeight,large=t.clientWidth,bas=18,max=Math.min(large*.36,haut*.42,190);if(!haut||!large)return;
 function tient(n){t.style.fontSize=n+"px";return bloc.offsetHeight<=haut&&t.scrollWidth<=large+1}
 while(max-bas>1){var m=(bas+max)/2;if(tient(m))bas=m;else max=m}
 t.style.fontSize=Math.floor(bas)+"px";t.style.overflowWrap=bas<20?"anywhere":"";
}
function suivant(sens){ // la suite est calculée une seule fois, pour que le verso ne change pas en route
 if(!(sens in Carte.prevu))Carte.prevu[sens]=Carte.moteur.suite(Carte.etat,sens);return Carte.prevu[sens];
}
/* Pose un état sans animation */
function poser(etat){
 Carte.numero++;Carte.etat=etat;Carte.prevu={};Carte.occupe=false;
 var c=$("carte"),av=$("avant"),f=Carte.moteur.face(etat);c.style.transition="none";c.style.transform="";
 habiller(av,f);$("arriere").innerHTML="";c.setAttribute("aria-label","Carte");if(f.apres)f.apres(av);
}
function brancher(moteur,etat){Carte.moteur=moteur;poser(etat)}
/* Retourne la carte vers un nouvel état ; sens 1 : vers la gauche, -1 : vers la droite */
function retourner(etat,sens,depart){
 if(Carte.occupe)return;sens=sens||1;var c=$("carte"),n=++Carte.numero;Carte.occupe=true;bruit("carte");vibrer(12);
 habiller($("arriere"),Carte.moteur.face(etat));
 var fin=function(){if(n!==Carte.numero)return;Carte.moteur.aller(etat);if(n===Carte.numero)poser(etat)};
 if(CALME)return fin();
 var a=depart||0,reste=Math.abs(180-Math.abs(a))/180,ms=Math.round(150+230*reste);
 c.style.transition="none";c.style.transform="rotateY("+a+"deg)";c.offsetWidth;
 c.style.transition="transform "+ms+"ms cubic-bezier(.25,1.35,.45,1)";c.style.transform="rotateY("+(-180*sens)+"deg)";
 setTimeout(fin,ms+20);
}
/* Avance d'une carte (bouton, toucher ou clavier) */
function passer(sens){sens=sens||1;if(Carte.occupe||!Carte.moteur)return;var s=suivant(sens);if(s)retourner(s,sens);else refuser(sens)}
function refuser(sens){var c=$("carte");if(Carte.moteur.refus)Carte.moteur.refus(sens);if(CALME)return;c.style.transition="none";c.classList.remove("non");c.offsetWidth;c.classList.add("non")}
(function gestes(){
 var c=$("carte"),g=null;
 function bouge(e){
  if(!g||e.pointerId!==g.id)return;var dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.ok){if(Math.abs(dx)<9&&Math.abs(dy)<9)return;if(Math.abs(dy)>Math.abs(dx)){g=null;return}g.ok=true;c.classList.remove("non");c.style.transition="none";try{c.setPointerCapture(g.id)}catch(x){}}
  var sens=dx<0?1:-1;
  if(sens!==g.sens){g.sens=sens;g.s=suivant(sens);if(g.s)habiller($("arriere"),Carte.moteur.face(g.s))}
  // la carte suit le pouce ; si elle est bloquée, elle résiste
  g.a=g.s?Math.max(-178,Math.min(178,dx/c.clientWidth*190)):Math.max(-14,Math.min(14,dx*.07));
  c.style.transform="rotateY("+g.a+"deg)";var t=performance.now();g.v=(e.clientX-g.dx)/Math.max(1,t-g.t);g.dx=e.clientX;g.t=t;
 }
 function lache(e){
  if(!g||e.pointerId!==g.id)return;var h=g;g=null;
  if(!h.ok){if(e.type==="pointerup"&&!h.bouton&&Math.abs(e.clientX-h.x)<9)passer(1);return}
  var loin=Math.abs(h.a)>42||Math.abs(h.v)>.35&&(h.v<0)===(h.sens>0);
  h.s=suivant(h.sens); // l'état a pu changer pendant le geste (réponse reçue d'un autre téléphone)
  if(h.s&&loin&&e.type==="pointerup")return retourner(h.s,h.sens,h.a);
  c.style.transition="transform .22s cubic-bezier(.3,1.6,.5,1)";c.style.transform="rotateY(0deg)";if(!h.s&&Math.abs(e.clientX-h.x)>40)refuser(h.sens);
 }
 c.addEventListener("pointerdown",function(e){if(Carte.occupe||!Carte.moteur||g||e.target.closest("textarea,input"))return;g={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX,t:performance.now(),v:0,sens:0,bouton:!!e.target.closest("button,a")}});
 c.addEventListener("pointermove",bouge);c.addEventListener("pointerup",lache);c.addEventListener("pointercancel",lache);
 // un glissement qui commence sur un bouton ne doit pas l'appuyer
 c.addEventListener("click",function(e){if(Carte.occupe||c.style.transform&&c.style.transform!=="rotateY(0deg)"){e.preventDefault();e.stopPropagation()}},true);
 document.addEventListener("keydown",function(e){if(!$("ec-carte").classList.contains("on")||$("voile").classList.contains("on")||/TEXTAREA|INPUT|BUTTON/.test(e.target.tagName))return;if(e.key==="ArrowRight"||e.key==="Enter"||e.key===" "){e.preventDefault();passer(1)}if(e.key==="ArrowLeft"){e.preventDefault();passer(-1)}});
 var r;window.addEventListener("resize",function(){clearTimeout(r);r=setTimeout(function(){if($("ec-carte").classList.contains("on"))ajuster($("avant"))},120)});
})();
/* ----- petits sons fabriqués par le téléphone ----- */
var AC=null;
function bruit(sorte){
 if(lire("osc_muet",false))return;try{
  AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();var t=AC.currentTime;
  if(sorte==="carte"){var n=AC.sampleRate*.09|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=2100;g.gain.value=.35;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();return}
  ({bon:[[659,0,.14],[880,.1,.3]],faux:[[240,0,.16],[180,.13,.3]],fin:[[523,0,.16],[659,.14,.16],[784,.28,.16],[1047,.42,.5]],temps:[[880,0,.2],[880,.3,.2],[1175,.6,.5]]}[sorte]||[]).forEach(function(x){var o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.value=x[0];g.gain.setValueAtTime(.0001,t+x[1]);g.gain.exponentialRampToValueAtTime(.2,t+x[1]+.015);g.gain.exponentialRampToValueAtTime(.0001,t+x[1]+x[2]);o.connect(g);g.connect(AC.destination);o.start(t+x[1]);o.stop(t+x[1]+x[2]+.05)});
 }catch(e){}
}
function vibrer(x){try{if(navigator.vibrate)navigator.vibrate(x)}catch(e){}}
