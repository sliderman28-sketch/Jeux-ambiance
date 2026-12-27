"use strict";
/* =====================================================================
   ON SE CONNAÎT ? — le jeu
   1. outils   2. accueil (deux zones)   3. zone 1 « Qui me connaît ? »
   4. zone 2 « On se raconte »   5. téléphones   6. écran d'un invité   7. règles, départ
   ===================================================================== */

/* =================== 1. OUTILS =================== */
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]}).replace(/'/g,"’").replace(/ ([?!:;»])/g,"\u202f$1").replace(/« /g,"«\u202f")}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function copie(o){return JSON.parse(JSON.stringify(o))}
/* Met les prénoms dans une phrase : « de Alex » devient « d'Alex », « que Inès » devient « qu'Inès » */
function prenom(t,cle,n){var v=/^[aeiouyàâäéèêëîïôöùûü]/i.test(n);return t.replace(new RegExp("\\b([DdQq])(e|ue) \\{"+cle+"\\}","g"),function(_,l,r){return v?l+(r==="ue"?"u":"")+"'"+n:l+r+" "+n}).split("{"+cle+"}").join(n)}
function ecran(id){document.querySelectorAll(".ecran").forEach(function(e){e.classList.toggle("on",e.id===id)});if(ecran.der!==id){ecran.der=id;scrollTo(0,0);document.querySelectorAll(".confetti").forEach(function(c){c.remove()})}}
var tToast;function toast(t,ms){$("toast").textContent=t;$("toast").classList.add("on");clearTimeout(tToast);tToast=setTimeout(function(){$("toast").classList.remove("on")},ms||2300)}
function fenetre(h){$("fen").innerHTML=h;$("voile").classList.add("on");$("fen").scrollTop=0}
function fermer(){$("voile").classList.remove("on");fermer.tel=false}
$("voile").onclick=function(e){if(e.target===this)fermer()};
function demanderOui(titre,texte,oui,cb){fenetre("<h3>"+esc(titre)+"</h3><p>"+esc(texte)+'</p><button class="btn" id="f-oui">'+esc(oui)+'</button><button class="lien" onclick="fermer()">Annuler</button>');$("f-oui").onclick=function(){fermer();cb()}}
function ico(cat,cl){return '<svg class="'+(cl||"")+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+CAT_ICONS[CAT_MAP[cat]||cat]+'"/></svg>'}
var FLECHE='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',CROIX='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',POUCE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 12V5.5a1.8 1.8 0 0 1 3.6 0V11l5 1.2a2.4 2.4 0 0 1 1.8 2.7l-.7 4A3 3 0 0 1 15.8 21H12a4 4 0 0 1-3.2-1.6L5.5 15a1.7 1.7 0 0 1 2.6-2.1z"/></svg>';
function glisse(t){return '<div class="glisse">'+POUCE+"<span>"+esc(t||"Glisse pour retourner")+"</span></div>"}
/* Les petits bonshommes : [position, taille, couleur, cheveux gris ?] */
function gens(sorte){
 var C={couple:[[34,1,"#fff0da"],[68,.92,"#2b1013"]],amis:[[26,.88,"#ffc31f"],[52,1,"#fff0da"],[80,.84,"#ff8db4"]],famille:[[24,1,"#ffc31f"],[82,.95,"#fff0da"],[45,.6,"#ff8db4"],[63,.5,"#ff7f1f"]],grands:[[38,1,"#ffc31f",1],[76,.62,"#ff8db4"]]}[sorte];
 return '<svg viewBox="0 0 108 80" aria-hidden="true">'+C.map(function(p){var x=p[0],k=p[1],r=11*k,y=80-44*k-r;return '<path d="M'+(x-19*k)+" 80a"+19*k+" "+36*k+" 0 0 1 "+38*k+' 0z" fill="'+p[2]+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+p[2]+'"/>'+(p[3]?'<g fill="none" stroke="#2b1013" stroke-width="1.8"><circle cx="'+(x-4.5)+'" cy="'+y+'" r="3.6"/><circle cx="'+(x+4.5)+'" cy="'+y+'" r="3.6"/></g>':"")}).join("")+"</svg>";
}
/* Chaque thématique garde toujours la même couleur */
var PALETTE=["tomate","soleil","cobalt","rose","menthe","orange","prune"];
function categories(th){var o=[];THEMES[th].q.forEach(function(q){if(o.indexOf(q.cat)<0)o.push(q.cat)});return o}
function couleur(th,cat){return PALETTE[categories(th).indexOf(cat)%7]||"tomate"}
var veille=null;async function resterAllume(){try{if(navigator.wakeLock)veille=await navigator.wakeLock.request("screen")}catch(e){}}
/* Les questions déjà vues : on tire toujours les nouvelles d'abord */
var VUES=lire("osc_vues",{});
function piocher(th,cats,sauf){
 var d=THEMES[th].q,v=VUES[th]=VUES[th]||[],tous=d.map(function(_,i){return i}).filter(function(i){return(!cats||cats.indexOf(d[i].cat)>=0)}),libres=tous.filter(function(i){return v.indexOf(i)<0&&sauf.indexOf(i)<0});
 if(!libres.length){VUES[th]=v.filter(function(i){return tous.indexOf(i)<0});libres=tous.filter(function(i){return sauf.slice(-Math.floor(tous.length/2)).indexOf(i)<0})}
 return libres[Math.floor(Math.random()*libres.length)];
}
function vue(th,i){var v=VUES[th]=VUES[th]||[];if(v.indexOf(i)<0){v.push(i);ecrire("osc_vues",VUES)}}

/* =================== 2. L'ACCUEIL =================== */
var P=null,C=null,salon="",R=Object.assign({noms:["","","",""],nb:3,cible:10,mode:"ecrit",cats:{}},lire("osc_reglages",{}));
function garderR(){ecrire("osc_reglages",R)}
function tuile(k){var t=THEMES[k];return '<button class="theme k-'+t.c+'" onclick="ouvrir(\''+k+'\')">'+gens(t.gens)+"<b>"+t.n+"</b><span>"+esc(t.l)+"</span></button>"}
function accueil(){
 P=C=null;salon="";arreterMin();var s=lire("osc_partie",null),ok=s&&Date.now()-s.maj<864e5;
 $("ec-accueil").innerHTML='<div class="zone un k-tomate"><div class="ligne-h"><a class="rond" href="../" aria-label="Tous les jeux">'+CROIX+'</a><button class="rond" onclick="regles()">Règles</button></div>'+
 (ok?'<div class="reprise"><p>Partie en cours :<br><b>'+esc(s.P.joueurs.map(function(j){return j.n}).join(", "))+'</b></p><button onclick="reprendre()">Reprendre</button><button class="x" aria-label="Oublier la partie" onclick="ecrire(\'osc_partie\',null);accueil()">✕</button></div>':"")+
 '<h2>Qui me connaît ?</h2><p class="quoi">On devine les réponses des autres. Un point par bonne réponse.</p><div class="themes">'+["qc","qa"].map(tuile).join("")+'</div></div>'+
 '<div class="zone deux k-soleil"><h2>On se raconte</h2><p class="quoi">On pioche une question et on parle. Personne ne gagne.</p><div class="themes quatre">'+["sc","sa","sf","sg"].map(tuile).join("")+'</div><button class="lien" onclick="demanderCode()">Un ami a lancé la partie ? J\'ai un code</button></div>';
 ecran("ec-accueil");
}
function ouvrir(k){if(THEMES[k].zone===1)prepQ(k);else menuS(k)}
function tete(k,titre){var t=THEMES[k];return '<div class="tete k-'+t.c+'"><button class="rond" onclick="quitterPrep()" aria-label="Retour">'+FLECHE+"</button><h2>"+esc(t.n)+"</h2><p>"+esc(titre)+"</p>"+gens(t.gens)+"</div>"}
function quitterPrep(){if(NET.actif&&NET.hote)fermerCanal("ferme");accueil()}
function sortir(){
 if(NET.actif&&!NET.hote)return demanderOui("Quitter la partie ?","Tu pourras revenir avec le même code.","Quitter",function(){quitterInvite()});
 if(C){var k=C.th;C=null;arreterMin();menuS(k);diffuser();return}
 if(P&&P.ph==="fin"){if(NET.actif)fermerCanal("ferme");return accueil()}
 demanderOui("Quitter la partie ?","Elle est gardée : tu pourras la reprendre depuis l'accueil.","Quitter",function(){garder();if(NET.actif)fermerCanal("ferme");accueil()});
}

/* =================== 3. ZONE 1 : QUI ME CONNAÎT ? =================== */
/* ----- la préparation ----- */
function nomJ(i){return(R.noms[i]||"").trim()||"Joueur "+(i+1)}
function prepQ(k){salon=k;if(!R.cats[k]||!R.cats[k].length)R.cats[k]=categories(k);dessinerPrepQ();ecran("ec-prep")}
function dessinerPrepQ(){
 var k=salon,cs=categories(k),on=R.cats[k],i,h="";
 for(i=0;i<R.nb;i++)h+='<div class="nom"><input data-nom="'+i+'" maxlength="14" autocomplete="off" aria-label="Prénom du joueur '+(i+1)+'" placeholder="Joueur '+(i+1)+'" value="'+esc(R.noms[i]||"")+'">'+(R.nb>2?'<button aria-label="Retirer ce joueur" onclick="oterJ('+i+')">✕</button>':"")+"</div>";
 $("ec-prep").innerHTML=tete(k,"Qui me connaît ?")+'<div class="contenu"><div><h3>Qui joue ?</h3><div class="noms">'+h+(R.nb<10?'<button class="plus" onclick="R.nb++;garderR();dessinerPrepQ();diffuser()">+ Ajouter</button>':"")+'</div></div>'+
 '<div><h3>On répond comment ?</h3><div class="choix">'+[["ecrit","En secret","on écrit, puis on révèle"],["voix","À voix haute","plus rapide, idéal à table"]].map(function(m){return '<button class="'+(R.mode===m[0]?"on":"")+'" onclick="choisirMode(\''+m[0]+"')\">"+m[1]+"<small>"+m[2]+"</small></button>"}).join("")+'</div></div>'+
 '<div><h3>On joue jusqu\'à</h3><div class="choix">'+[[5,"éclair"],[10,"classique"],[15,"longue"]].map(function(c){return '<button class="'+(R.cible===c[0]?"on":"")+'" onclick="R.cible='+c[0]+';garderR();dessinerPrepQ()">'+c[0]+" points<small>"+c[1]+"</small></button>"}).join("")+'</div></div>'+
 '<div><h3>Les thématiques</h3><div class="cases trois">'+cs.map(function(c,n){var o=on.indexOf(c)>=0;return '<button class="case k-'+couleur(k,c)+(o?"":" off")+'" aria-pressed="'+o+'" onclick="basculerCat('+n+')">'+ico(c,"ico")+"<b>"+esc(c)+"</b></button>"}).join("")+'</div><p class="note">Touche une case pour l\'enlever ou la remettre. '+on.length*10+" questions choisies.</p>"+'<button class="lien" onclick="toutesCats()">'+(on.length===cs.length?"Tout enlever sauf la première":"Tout remettre")+'</button></div>'+
 '<div class="telbloc" id="bloc-tel"></div></div><div class="fixe"><button class="btn" onclick="lancerQ()">C\'est parti !</button></div>';
 document.querySelectorAll("[data-nom]").forEach(function(c){c.oninput=function(){R.noms[+c.dataset.nom]=c.value;garderR();clearTimeout(dessinerPrepQ.t);dessinerPrepQ.t=setTimeout(diffuser,400)}});majTel();
}
function choisirMode(m){R.mode=m;garderR();if(m==="voix"&&NET.actif){fermerCanal("ferme");toast("À voix haute, un seul téléphone suffit")}dessinerPrepQ()}
function oterJ(i){R.noms.splice(i,1);R.noms.push("");R.nb--;garderR();dessinerPrepQ();diffuser()}
function basculerCat(n){var k=salon,c=categories(k)[n],o=R.cats[k],i=o.indexOf(c);if(i>=0){if(o.length===1)return toast("Garde au moins une thématique");o.splice(i,1)}else o.push(c);garderR();dessinerPrepQ()}
function toutesCats(){var cs=categories(salon);R.cats[salon]=R.cats[salon].length===cs.length?[cs[0]]:cs;garderR();dessinerPrepQ()}
function lancerQ(){
 var noms=[],i;for(i=0;i<R.nb;i++)noms.push(nomJ(i));
 if(noms.some(function(n,i){return noms.map(function(x){return x.toLowerCase()}).indexOf(n.toLowerCase())!==i}))return toast("Deux joueurs ont le même prénom");
 P=manche({th:salon,cats:R.cats[salon].slice(),mode:R.mode,cible:R.cible,joueurs:noms.map(function(n){return{n:n,s:0}}),n:-1,faites:[],dep:Math.floor(Math.random()*noms.length)});
 salon="";resterAllume();ecran("ec-carte");brancher(moteurQ,P);moteurQ.aller(P);
}
function rejouerQ(){var a=P;P=manche({th:a.th,cats:a.cats,mode:a.mode,cible:a.cible,joueurs:shuffle(a.joueurs.map(function(j){return j.n})).map(function(n){return{n:n,s:0}}),n:-1,faites:a.faites,dep:0});
 // les joueurs changent d'ordre : chaque téléphone relié garde son prénom
 Object.keys(NET.invites).forEach(function(k){var i=NET.invites[k],nom=a.joueurs[i.eq]&&a.joueurs[i.eq].n;P.joueurs.forEach(function(j,x){if(j.n===nom)i.eq=x})});retourner(P,1)}
/* ----- la partie est une suite d'états ; chaque fonction rend un nouvel état -----
   ph : carte (question) → rep (réponses secrètes) → juge (on révèle) → points
        ou carte → voix (à voix haute) → points ; et fin quand quelqu'un gagne */
function manche(p){
 p=copie(p);p.n++;p.sujet=(p.dep+p.n)%p.joueurs.length;var i=piocher(p.th,p.cats,p.faites);p.faites.push(i);if(p.faites.length>80)p.faites.shift();
 p.q=i;p.ph="carte";p.montre=false;p.rep={};p.ok={};p.k=0;p.ordre=[];p.avant=null;return p;
}
function devineurs(p){return p.joueurs.map(function(_,i){return i}).filter(function(i){return i!==p.sujet})}
function aTel(i){return NET.actif&&NET.hote&&presents(i).length>0}
/* À qui passer le téléphone ? -1 : tout le monde restant répond sur le sien */
function prochain(p){var r=devineurs(p).filter(function(i){return p.rep[i]==null});p.j=r.filter(function(i){return !aTel(i)||p.ici===i})[0];if(p.j==null)p.j=-1;if(!r.length){p.ph="juge";p.ordre=shuffle(devineurs(p));p.k=0}p.montre=false;return p}
function gagnant(p){var m=Math.max.apply(null,p.joueurs.map(function(j){return j.s})),l=p.joueurs.filter(function(j){return j.s===m});return m>=p.cible&&l.length===1&&(p.n+1)%p.joueurs.length===0?l[0].n:null}
function compter(p){p.avant=p.joueurs.map(function(j){return j.s});devineurs(p).forEach(function(i){if(p.ok[i])p.joueurs[i].s++});p.ph="points";return p}
function suiteQ(p0){
 var p=copie(p0);
 if(p.ph==="carte"){if(!p.montre){p.montre=true;return p}if(p.mode==="voix"){p.ph="voix";return p}p.ph="rep";return prochain(p)}
 if((p.ph==="rep"&&p.j>=0||p.ph==="juge")&&!p.montre){p.montre=true;return p}
 if(p.ph==="points"){if(gagnant(p)){p.ph="fin";p.g=gagnant(p);return p}return manche(p)}
 return null;
}
function texteQ(p){return prenom(THEMES[p.th].q[p.q].text,"s",p.joueurs[p.sujet].n)}
/* ----- ce que montre la carte ; moi = -1 sur le téléphone principal, sinon le numéro du joueur ----- */
function carteH(cat,droite,corps,pied,fond){return '<div class="cat"><span>'+ico(cat)+esc(cat)+"</span><em style=\"font-style:normal\">"+esc(droite||"")+"</em></div>"+(fond===false?"":ico(cat,"fond"))+'<div class="corps"><div class="bloc">'+corps+'</div></div><div class="pied">'+(pied||"")+"</div>"}
function petit(t){return '<p class="petit">'+esc(t)+"</p>"}
function grand(t){return '<div class="t">'+esc(t)+"</div>"}
function faceQ(p,moi){
 var hote=moi===-1,cat=p.cat||THEMES[p.th].q[p.q].cat,col=couleur(p.th,cat),suj=p.joueurs[p.sujet].n,q=p.texte||texteQ(p),m="Manche "+(p.n+1),rep,i;
 function f(c,corps,pied,apres,droite){return{c:c,h:carteH(cat,droite||m,corps,pied),apres:apres}}
 if(p.ph==="carte"&&!p.montre)return f(col,petit("Une question sur")+grand(suj),hote?glisse():"");
 if(p.ph==="carte")return f("creme",grand(q),hote?'<button class="btn k-'+col+'" style="background:var(--f);color:var(--e)" onclick="passer(1)">'+(p.mode==="voix"?"Voir qui a juste":"À vos réponses !")+'</button><button class="lien" onclick="autreQuestion()">Changer de question</button>':petit("Prépare ta réponse…"));
 if(p.ph==="rep"){
  if(hote&&p.j<0)return f("soleil",petit("On attend la réponse de")+grand(devineurs(p).filter(function(x){return p.rep[x]==null}).map(function(x){return p.joueurs[x].n}).join(", ")),'<button class="btn clair" onclick="repondreIci()">Répondre plutôt sur ce téléphone</button>');
  if(hote&&!p.montre)return f(PALETTE[p.j%7],petit("Passe le téléphone à")+grand(p.joueurs[p.j].n)+petit("Les autres ne regardent pas !"),glisse("C'est moi : je glisse"));
  i=hote?p.j:moi;
  if(!hote&&i===p.sujet)return f(col,grand("On écrit sur toi…")+petit("Bientôt, tu diras qui a juste."));
  if(!hote&&p.rep[i]!=null)return f("menthe",grand("C'est noté !")+petit("On attend les autres."));
  return f(hote?PALETTE[p.j%7]:col,grand(q),'<textarea id="ma-rep" maxlength="120" rows="2" aria-label="Ta réponse" placeholder="'+esc(p.joueurs[i].n)+', ta réponse…"></textarea><div class="deux"><button class="btn clair" onclick="envoyerRep(true)">Aucune idée</button><button class="btn" onclick="envoyerRep()">Valider</button></div>');
 }
 if(p.ph==="juge"){
  i=p.ordre[p.k];rep=p.rep[i];var juge=hote||moi===p.sujet,d=(p.k+1)+" / "+p.ordre.length;
  if(!p.montre)return f(PALETTE[i%7],petit(suj+", voici la réponse de")+grand(p.joueurs[i].n),juge?(hote?glisse("Glisse pour la voir"):'<button class="btn" onclick="demander({k:\'voir\',m:'+p.n+",i:"+p.k+'})">Voir la réponse</button>'):"",null,d);
  return f("creme",petit(q)+grand(rep===""?"Aucune idée !":rep)+petit("Réponse de "+p.joueurs[i].n),juge?(rep===""?'<button class="btn" onclick="juger(false)">Suivant</button>':'<div class="deux"><button class="btn r" onclick="juger(false)">Raté</button><button class="btn v" onclick="juger(true)">Juste !</button></div>'):petit(suj+" décide…"),null,d);
 }
 if(p.ph==="voix")return{c:col,h:'<div class="cat"><span>'+ico(cat)+esc(suj+", qui a juste ?")+'</span></div><div class="corps"><div class="defile">'+devineurs(p).map(function(x){return '<button class="rang'+(p.ok[x]?" on":"")+'" aria-pressed="'+!!p.ok[x]+'" onclick="cocher('+x+',this)">'+esc(p.joueurs[x].n)+"<i>"+(p.ok[x]?"✓":"")+"</i></button>"}).join("")+'</div></div><div class="pied"><button class="btn" onclick="validerVoix()">Compter les points</button></div>'};
 var tri=p.joueurs.map(function(j,x){return{n:j.n,s:j.s,x:x,plus:p.ok[x]}}).sort(function(a,b){return b.s-a.s}),der=tri[0].s>=p.cible;
 if(p.ph==="fin")return{c:"soleil",cl:"fin",h:'<div class="corps"><div class="bloc">'+grand(p.g+" gagne !")+petit(p.g+" vous connaît mieux que personne.")+'</div></div><div class="defile" style="max-height:42%">'+tri.map(function(j){return '<div class="rang" style="min-height:52px;font-size:1.35rem">'+esc(j.n)+"<i>"+j.s+"</i></div>"}).join("")+'</div><div class="pied">'+(hote?'<button class="btn" onclick="rejouerQ()">Rejouer</button>':"")+"</div>"};
 return{c:"creme",h:'<div class="cat"><span>'+ico("crown")+(der?(gagnant(p)?"Et c'est fini !":tri[1].s===tri[0].s&&(p.n+1)%p.joueurs.length===0?"Égalité, on continue !":"Dernier tour !"):"Les points")+"</span><em style=\"font-style:normal\">sur "+p.cible+'</em></div><div class="corps"><div class="defile">'+tri.map(function(j){return '<div class="rang'+(j.plus?" on":"")+'">'+esc(j.n)+(j.plus?"<small>+1</small>":"")+"<i>"+j.s+"</i></div>"}).join("")+'</div></div><div class="pied">'+(hote?glisse(gagnant(p)?"Glisse : le résultat":"Glisse : question suivante")+'<button class="lien" onclick="corrigerPoints()">Corriger les points</button>':"")+"</div>"};
}
var moteurQ={face:function(p){return faceQ(p,-1)},suite:function(p){return suiteQ(p)},
 aller:function(p){var fin=p.ph==="fin"&&(!P||P.ph!=="fin");P=p;if(p.ph==="carte"&&p.montre)vue(p.th,p.q);if(fin){confettis();bruit("fin")}bandeau();garder();diffuser()},
 refus:function(){if(P.ph==="rep"&&P.montre)toast("Écris ta réponse, puis valide");if(P.ph==="juge")toast("Juste ou raté ?");if(P.ph==="voix")toast("Touche ceux qui ont juste, puis compte les points")}};
function bandeauDe(p,noms){$("scores").innerHTML=p.joueurs.map(function(j,i){return '<span class="'+(i===p.sujet&&p.ph!=="fin"?"sujet":"")+'">'+esc(j.n)+" <b>"+j.s+"</b></span>"}).join("")+(NET.actif&&NET.hote?'<button class="rond" onclick="fenTel()" aria-label="Téléphones reliés">QR</button>':"")}
function bandeau(){bandeauDe(P);$("outils").innerHTML="";$("outils").style.display="none"}
/* ----- les boutons ----- */
function envoyerRep(rien){var c=$("ma-rep"),x=rien?"":c.value.trim();if(!rien&&!x){c.focus();return toast("Écris ta réponse, ou touche « Aucune idée »")}c.blur();if(NET.actif&&!NET.hote){demander({k:"rep",m:NET.vue.p.n,x:x});return}var p=copie(P);p.rep[p.j]=x;retourner(prochain(p),1)}
function repondreIci(){var p=copie(P);p.ici=devineurs(p).filter(function(i){return p.rep[i]==null})[0];retourner(prochain(p),1)}
function juger(ok){if(NET.actif&&!NET.hote)return demander({k:"juge",m:NET.vue.p.n,i:NET.vue.p.k,ok:ok});if(Carte.occupe)return;var p=copie(P);if(p.ph!=="juge"||!p.montre)return;p.ok[p.ordre[p.k]]=ok;bruit(ok?"bon":"faux");p.k++;p.montre=false;if(p.k>=p.ordre.length){p.k=0;p=compter(p)}retourner(p,ok?1:-1)}
function cocher(i,b){P.ok[i]=!P.ok[i];Carte.etat=P;Carte.prevu={};b.classList.toggle("on",P.ok[i]);b.setAttribute("aria-pressed",P.ok[i]);b.querySelector("i").textContent=P.ok[i]?"✓":"";bruit(P.ok[i]?"bon":"");garder()}
function validerVoix(){retourner(compter(copie(P)),1)}
function corrigerPoints(){var p=copie(P);p.joueurs.forEach(function(j,i){j.s=p.avant[i]});if(p.mode==="voix")p.ph="voix";else{p.ph="juge";p.k=0;p.montre=false}retourner(p,-1)}
function autreQuestion(){var p=copie(P);p.n--;p=manche(p);p.montre=true;retourner(p,-1)}
function confettis(){if(CALME)return;for(var i=0;i<80;i++){var d=document.createElement("i");d.className="confetti";d.style.cssText="left:"+Math.random()*100+"%;background:var(--"+PALETTE[i%7]+");animation-duration:"+(1.8+Math.random()*1.8)+"s;animation-delay:"+Math.random()*.6+"s";document.body.appendChild(d);setTimeout(d.remove.bind(d),4500)}}
function garder(){if(P)ecrire("osc_partie",P.ph==="fin"?null:{P:P,maj:Date.now(),net:NET.actif&&NET.hote?{code:NET.code,id:NET.id,invites:NET.invites}:null})}
async function reprendre(){var s=lire("osc_partie",null);if(!s)return accueil();if(s.net&&!NET.actif)await entrer(s.net.code,true,s.net);P=s.P;resterAllume();ecran("ec-carte");brancher(moteurQ,P);bandeau();diffuser()}

/* =================== 4. ZONE 2 : ON SE RACONTE =================== */
var SO=lire("osc_social",{}); // par thème : prénoms, favoris, activités faites
function so(k){var t=THEMES[k];return SO[k]=SO[k]||{noms:t.noms.slice(),fav:[],fait:[]}}
function garderS(){ecrire("osc_social",SO)}
function menuS(k){salon=k;dessinerMenuS();ecran("ec-prep")}
function dessinerMenuS(){
 var k=salon,s=so(k),t=THEMES[k],v=VUES[k]||[],groupe=k==="sa"||k==="sf"||k==="sg";
 $("ec-prep").innerHTML=tete(k,"On se raconte")+'<div class="contenu" style="padding-bottom:calc(var(--bas) + 30px)"><div><h3>Qui parle ?</h3><div class="noms">'+s.noms.map(function(n,i){return '<div class="nom"><input data-ns="'+i+'" maxlength="14" autocomplete="off" aria-label="Prénom" placeholder="'+(k==="sg"&&!i?"Grand-parent":"Prénom")+'" value="'+esc(n)+'">'+(groupe&&s.noms.length>2&&!(k==="sg"&&!i)?'<button aria-label="Retirer ce prénom" onclick="oterN('+i+')">✕</button>':"")+"</div>"}).join("")+(groupe&&s.noms.length<8?'<button class="plus" onclick="so(salon).noms.push(\'\');garderS();dessinerMenuS()">+ Ajouter</button>':"")+'</div>'+(k==="sg"?'<p class="note">Le premier prénom est celui du grand-parent.</p>':groupe?'<p class="note">À chaque carte, le jeu désigne deux personnes au hasard.</p>':"")+'</div>'+
 '<div><h3>On parle de quoi ?</h3><div class="cases"><button class="case large k-tomate" onclick="jouerS(null)">'+ico("spark","ico")+"<b>Surprenez-nous</b><span>Toutes les thématiques mélangées</span></button>"+categories(k).map(function(c,i){var q=t.q.map(function(x,n){return x.cat===c?n:-1}).filter(function(n){return n>=0}),n=q.filter(function(x){return v.indexOf(x)>=0}).length;return '<button class="case k-'+PALETTE[(i+1)%7]+'" onclick="jouerS('+i+')">'+ico(c,"ico")+"<b>"+esc(c)+"</b><span>"+(n?n+" sur "+q.length+" vues":q.length+" questions")+"</span></button>"}).join("")+'</div></div>'+
 '<div><h3>On fait quoi ensemble ?</h3><div class="cases"><button class="case large k-orange" onclick="jouerA(null)">'+ico("camera","ico")+"<b>Tirer une activité</b><span>"+s.fait.length+" sur "+t.act.length+' vécues</span></button><button class="case k-creme" onclick="listeA()">'+ico("book","ico")+'<b>La liste des 30</b></button><button class="case k-creme" onclick="listeF()">'+ico("heart","ico")+"<b>Nos favorites</b><span>"+s.fav.length+" question"+(s.fav.length>1?"s":"")+"</span></button></div></div>"+
 '<div class="telbloc" id="bloc-tel"></div></div>';
 document.querySelectorAll("[data-ns]").forEach(function(c){c.oninput=function(){so(k).noms[+c.dataset.ns]=c.value;garderS()}});majTel();
}
function oterN(i){so(salon).noms.splice(i,1);garderS();dessinerMenuS()}
function deuxNoms(k,tour){
 var s=so(k),d=THEMES[k].noms,n=s.noms.map(function(x){return x.trim()}).filter(Boolean);
 if(k==="sg"){var gp=s.noms[0].trim()||d[0],r=s.noms.slice(1).map(function(x){return x.trim()}).filter(Boolean);return[gp,r.length?r[Math.floor(Math.random()*r.length)]:d[1]]}
 if(n.length<2)n=[n[0]||d[0],n[0]===d[1]?d[0]:d[1]];
 return n.length===2?(tour%2?[n[1],n[0]]:n):shuffle(n).slice(0,2);
}
/* C : la pioche en cours. file = cartes déjà tirées ; on peut revenir en arrière */
function cartePlus(c){
 if(c.type==="fav")return null;
 if(c.type==="act"){var n=THEMES[c.th].act.length,f=so(c.th).fait,l=[],i,d=c.file.slice(-8).map(function(x){return x.i});for(i=0;i<n;i++)if(d.indexOf(i)<0)l.push(i);var r=l.filter(function(x){return f.indexOf(x)<0});l=r.length?r:l;return{i:l[Math.floor(Math.random()*l.length)]}}
 var no=deuxNoms(c.th,c.file.length);return{i:piocher(c.th,c.cat?[c.cat]:null,c.file.map(function(x){return x.i})),a:no[0],b:no[1]};
}
function suiteS(c0,sens){
 var c=copie(c0);if(c.type==="act"&&sens>0&&!c.dos){c.dos=true;return c}if(c.type==="act"&&sens<0&&c.dos){c.dos=false;return c}
 var n=c.n+sens;if(n<0)return null;if(n>=c.file.length){var x=cartePlus(c);if(!x)return null;c.file.push(x)}c.n=n;c.dos=c.type==="act"&&sens<0;return c;
}
function euros(b){return b?"€".repeat(b):"Gratuit"}
function faceS(c,moi){
 var x=c.file[c.n],t=THEMES[c.th],hote=moi===-1,pied=hote?glisse(c.type==="act"&&!c.dos?"Glisse pour en savoir plus":"Glisse pour la suivante"):'<button class="btn clair" onclick="demander({k:\'suiv\',v:NET.vue.v})">Retourner la carte</button>';
 if(c.type==="act"){var a=t.act[x.i],col=PALETTE[x.i%7];
  if(!c.dos)return{c:col,h:carteH("camera","",grand(a[0]),pied).replace("</svg>camera","</svg>À vivre ensemble")};
  var f=hote&&so(c.th).fait.indexOf(x.i)>=0;return{c:"creme",h:carteH("camera","",'<div class="t">'+esc(a[1])+'</div>','<div class="infos"><span>'+euros(a[2])+"</span><span>"+esc(a[3])+"</span></div>"+(hote?'<button class="btn '+(f?"clair":"v")+'" onclick="fait('+x.i+')">'+(f?"Fait ✓ (annuler)":"C'est fait !")+"</button>":"")+pied).replace("</svg>camera","</svg>"+esc(a[0]))}}
 var q=t.q[x.i],cols=categories(c.th).indexOf(q.cat);
 return{c:c.cat&&(c.n%2||c.pair)?"creme":PALETTE[(cols+1)%7],h:carteH(q.cat,"",grand(prenom(prenom(q.text,"a",x.a),"b",x.b)),pied)};
}
var moteurS={face:function(c){return faceS(c,-1)},suite:suiteS,
 aller:function(c){C=c;c.v=(c.v||0)+1;if(c.type==="q")vue(c.th,c.file[c.n].i);if(NET.actif)diffuser();outilsS()},
 refus:function(s){toast(s<0?"C'est la première carte":"C'était la dernière favorite")}};
function lancerS(c){C=c;salon="";resterAllume();$("scores").innerHTML="";ecran("ec-carte");$("outils").style.display="";outilsS();brancher(moteurS,C);moteurS.aller(C)}
function jouerS(i){var k=salon,c={th:k,type:"q",cat:i==null?null:categories(k)[i],file:[],n:0};c.file.push(cartePlus(c));lancerS(c)}
function jouerA(i){fermer();var c={th:salon,type:"act",file:[],n:0,dos:false};c.file.push(i==null?cartePlus(c):{i:i});lancerS(c)}
function jouerF(n){fermer();var k=salon;lancerS({th:k,type:"fav",n:n,file:so(k).fav.map(function(i,x){var no=deuxNoms(k,x);return{i:i,a:no[0],b:no[1]}})})}
function outilsS(){
 var c=C,x=c.file[c.n],f=c.type!=="act"&&so(c.th).fav.indexOf(x.i)>=0;
 $("scores").innerHTML='<span>'+esc(THEMES[c.th].n)+(c.cat?" · "+esc(c.cat):"")+"</span>"+(NET.actif?'<button class="rond" onclick="fenTel()" aria-label="Téléphones reliés">QR</button>':"");
 $("outils").innerHTML='<button onclick="sortir()">'+ico("chat")+'Thématiques</button><button class="'+(MIN.reste?"on":"")+'" onclick="fenMin()">'+ico("clock")+'<span id="mn">'+(MIN.reste?minTxt():"Minuteur")+"</span></button>"+(c.type==="act"?'<button onclick="salon=C.th;listeA()">'+ico("book")+"Les 30</button>":'<button class="'+(f?"on":"")+'" aria-pressed="'+f+'" onclick="favori()">'+ico("heart")+(f?"Gardée":"Garder")+"</button>");
}
function favori(){var s=so(C.th),i=C.file[C.n].i,p=s.fav.indexOf(i);if(p>=0)s.fav.splice(p,1);else{s.fav.push(i);bruit("bon")}garderS();outilsS()}
function fait(i,liste){var k=C&&!liste?C.th:salon,s=so(k),p=s.fait.indexOf(i);if(p>=0)s.fait.splice(p,1);else{s.fait.push(i);bruit("bon");toast(s.fait.length===30?"Les 30 activités sont vécues, bravo !":s.fait.length+" sur 30")}garderS();if(liste)listeA();if(C)poser(C)}
function listeA(){var s=so(salon),haut=$("voile").classList.contains("on")?$("fen").scrollTop:0;fenetre("<h3>30 activités</h3><p>"+s.fait.length+" déjà vécue"+(s.fait.length>1?"s":"")+". Touche un titre pour l'ouvrir, le rond pour cocher.</p>"+THEMES[salon].act.map(function(a,i){var f=s.fait.indexOf(i)>=0;return '<div class="item"><button onclick="jouerA('+i+')"><b>'+esc(a[0])+"</b><br>"+euros(a[2])+" · "+esc(a[3])+'</button><button class="c'+(f?" on":"")+'" aria-label="Fait" aria-pressed="'+f+'" onclick="fait('+i+',1)">'+(f?"✓":"")+"</button></div>"}).join("")+'<button class="btn" onclick="fermer()">Fermer</button>');$("fen").scrollTop=haut}
function listeF(){var s=so(salon),k=salon;if(!s.fav.length)return toast("Pendant les questions, touche « Garder » : elles arriveront ici",3500);fenetre("<h3>Nos favorites</h3>"+s.fav.map(function(i,n){var no=deuxNoms(k,0);return '<div class="item"><button onclick="jouerF('+n+')">'+esc(prenom(prenom(THEMES[k].q[i].text,"a",no[0]),"b",no[1]))+'</button><button class="c" aria-label="Retirer" onclick="so(salon).fav.splice('+n+",1);garderS();dessinerMenuS();so(salon).fav.length?listeF():fermer()\">✕</button></div>"}).join("")+'<button class="btn" onclick="fermer()">Fermer</button>')}
/* ----- le minuteur de parole ----- */
var MIN={reste:0,fin:0,t:null};
function minTxt(){return Math.floor(MIN.reste/60)+":"+String(MIN.reste%60).padStart(2,"0")}
function fenMin(){fenetre('<h3>Temps de parole</h3><div class="choix">'+[1,2,3,5].map(function(m){return '<button onclick="lancerMin('+m+')">'+m+" min</button>"}).join("")+"</div>"+(MIN.reste?'<button class="btn r" onclick="arreterMin();fermer();outilsS()">Arrêter le minuteur</button>':"")+'<button class="lien" onclick="fermer()">Fermer</button>')}
function lancerMin(m){fermer();arreterMin();bruit("");MIN.fin=Date.now()+m*60000;MIN.reste=m*60;MIN.t=setInterval(function(){MIN.reste=Math.max(0,Math.ceil((MIN.fin-Date.now())/1000));var e=$("mn");if(e)e.textContent=minTxt();if(!MIN.reste){arreterMin();bruit("temps");vibrer([200,100,200]);toast("Temps écoulé !");if(C)outilsS()}},250);outilsS()}
function arreterMin(){clearInterval(MIN.t);MIN.reste=0}

/* =================== 5. LES TÉLÉPHONES, CÔTÉ PRINCIPAL =================== */
function htmlTel(){
 var q=P||THEMES[salon||C.th].zone===1,ids=Object.keys(NET.invites);
 return "<h3>Scannez pour rejoindre</h3>"+qr()+'<div class="code">'+NET.code+'</div><button class="btn j" onclick="partager()">Envoyer le lien</button>'+(ids.length?'<div class="puces">'+ids.map(function(k){var i=NET.invites[k];return '<span class="'+(Date.now()-i.vu>12000?"off":"")+'">'+esc(i.nom)+(q&&i.eq<0?" · choisit…":"")+"</span>"}).join("")+"</div>":'<p class="note">Personne pour l\'instant.</p>');
}
function majTel(){
 var z=$("bloc-tel");
 if(z&&salon){var q=THEMES[salon].zone===1;z.style.display=q&&R.mode==="voix"?"none":"";z.innerHTML=NET.actif?htmlTel()+'<button class="lien" onclick="fermerCanal(\'ferme\');majTel()">Finalement, un seul téléphone</button>':"<h3>Chacun son téléphone ?</h3><p>"+(q?"Autour de la table ou à distance, chacun écrit sa réponse sur son écran.":"À distance, la même carte s'affiche sur les autres téléphones.")+'</p><button class="btn" onclick="ouvrirSalon()">Relier les téléphones</button>'}
 if(fermer.tel&&NET.actif)fenTel();
 if(P&&P.ph==="rep"&&Carte.moteur===moteurQ&&!Carte.occupe&&P.j<0){var p=prochain(copie(P));if(p.j>=0)poser(P=p)} // quelqu'un s'est déconnecté : on lui passe ce téléphone
}
async function ouvrirSalon(){if(await entrer(nouveauCode(),true))majTel()}
function fenTel(){fenetre('<div style="text-align:center">'+htmlTel()+'<button class="btn" onclick="fermer()">Fermer</button></div>');fermer.tel=true}
/* Un invité vient de choisir sa place : elle prend son prénom si elle n'en avait pas */
function placeChoisie(inv){
 var i=inv.eq;if(i<0)return;
 if(P&&P.joueurs[i]&&/^Joueur \d+$/.test(P.joueurs[i].n)){P.joueurs[i].n=inv.nom;bandeau()}
 if(!P&&salon&&THEMES[salon].zone===1&&i<R.nb&&!(R.noms[i]||"").trim()){R.noms[i]=inv.nom;garderR();var c=document.querySelector('[data-nom="'+i+'"]');if(c)c.value=inv.nom}
}
/* Ce que reçoivent les autres téléphones : une réponse secrète n'est envoyée qu'au moment où on la révèle */
function vuePublique(){
 var v={ec:"attente",noms:[]},p,i;
 if(P){p=copie(P);v.ec="q";v.noms=p.joueurs.map(function(j){return j.n});p.cat=THEMES[p.th].q[p.q].cat;p.texte=texteQ(P);if(p.ph==="carte"&&!p.montre)p.texte="…";
  for(i in p.rep)if(!(p.ph==="juge"&&p.montre&&+i===p.ordre[p.k]))p.rep[i]=1;delete p.faites;delete p.cats;delete p.avant;v.p=p}
 else if(C){v.ec="s";var x=C.file[C.n];v.v=C.v;v.c={th:C.th,type:C.type,cat:C.cat,n:0,pair:C.n%2,dos:C.dos,file:[x]}}
 else if(salon&&THEMES[salon].zone===1){v.ec="salon";for(i=0;i<R.nb;i++)v.noms.push(nomJ(i))}
 return v;
}
function secretPour(){return null}
/* Une demande arrive d'un invité : on vérifie qu'elle est permise avant de l'appliquer */
function demandeRecue(id,a){
 // si une carte est en train de tourner, on attend qu'elle soit posée
 if(Carte.occupe)return setTimeout(function(){if(NET.invites[id])demandeRecue(id,a)},120);
 var eq=NET.invites[id].eq,p;
 if(P&&a.m===P.n){
  if(a.k==="rep"&&P.ph==="rep"&&eq!==P.sujet&&P.joueurs[eq]&&P.rep[eq]==null&&typeof a.x==="string"){
   var x=a.x.trim().slice(0,120);
   if(P.j===eq&&!P.montre||P.j<0){p=copie(P);p.rep[eq]=x;p=prochain(p);bruit("bon");if(p.ph==="juge"||p.j>=0)retourner(p,1);else poser(P=p)}
   else{P.rep[eq]=x;Carte.etat=P;Carte.prevu={}}
  }
  if(eq===P.sujet&&P.ph==="juge"&&a.i===P.k&&!Carte.occupe){if(a.k==="voir"&&!P.montre)passer(1);if(a.k==="juge"&&P.montre)juger(!!a.ok)}
 }
 if(C&&a.k==="suiv"&&a.v===C.v)passer(1);
}

/* =================== 6. L'ÉCRAN D'UN INVITÉ =================== */
var sigI="",moteurI={face:function(v){return v.f},suite:function(){return null},aller:function(){},refus:function(){}};
function demanderCode(){fenetre('<h3>Le code de la partie</h3><form id="f-code"><input class="champ" id="c-code" maxlength="6" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:.2em;text-align:center"><button class="btn">Continuer</button></form><button class="lien" onclick="fermer()">Annuler</button>');$("f-code").onsubmit=function(e){e.preventDefault();demanderNom($("c-code").value)}}
function demanderNom(code){
 code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(code.length!==6)return toast("Le code fait 6 lettres ou chiffres");
 fenetre('<h3>Ton prénom ?</h3><form id="f-nom"><input class="champ" id="c-nom" maxlength="14" autocomplete="given-name" value="'+esc(lire("osc_nom",""))+'"><button class="btn">Rejoindre</button></form><button class="lien" onclick="fermer()">Annuler</button>');
 $("f-nom").onsubmit=function(e){e.preventDefault();var n=$("c-nom").value.trim();if(!n)return toast("Écris ton prénom");ecrire("osc_nom",n);fermer();rejoindre(code,n,null)};
}
async function rejoindre(code,nom,rep){
 P=C=null;salon="";sigI="";NET.nom=nom;NET.eq=rep?rep.eq:-1;if(!await entrer(code,false,rep))return;
 ecrire("osc_invite",{code:code,id:NET.id,nom:nom,eq:NET.eq,maj:Date.now()});history.replaceState(null,"","#partie="+code);resterAllume();
 $("scores").innerHTML="";$("outils").style.display="none";ecran("ec-carte");brancher(moteurI,{f:{c:"soleil",h:'<div class="corps"><div class="bloc">'+grand("Connexion…")+petit("Le téléphone qui a lancé la partie doit rester ouvert sur le jeu.")+"</div></div>"}});
}
function quitterInvite(silence){fermerCanal("aurevoir");ecrire("osc_invite",null);history.replaceState(null,"",location.pathname);accueil()}
function liaison(){var p=NET.vu&&Date.now()-NET.vu>9000;if(p&&!liaison.p)toast("Connexion perdue, on réessaie…",4000);liaison.p=p}
function prendrePlace(i){NET.eq=i;var m=lire("osc_invite",{});m.eq=i;ecrire("osc_invite",m);envoyer({t:"bonjour",nom:NET.nom,eq:i});sigI="";rendreInvite()}
function rendreInvite(){
 var v=NET.vue;if(!v||!NET.actif||NET.hote)return;var moi=NET.eq,f;
 if((v.ec==="q"||v.ec==="salon")&&!v.noms[moi])f={c:"tomate",h:'<div class="cat"><span>Qui es-tu, '+esc(NET.nom)+' ?</span></div><div class="corps"><div class="defile">'+v.noms.map(function(n,i){return '<button class="rang" onclick="prendrePlace('+i+')">'+esc(n)+"</button>"}).join("")+"</div></div>"};
 else if(v.ec==="q")f=faceQ(v.p,moi);
 else if(v.ec==="s")f=faceS(v.c,0);
 else f={c:"soleil",h:'<div class="corps"><div class="bloc">'+grand("Tu es là !")+petit("La partie va commencer. Garde ton téléphone en main.")+"</div></div>"+(v.ec==="salon"?'<div class="pied"><button class="lien" onclick="prendrePlace(-1)">Changer de place</button></div>':"")};
 if(v.ec==="q")bandeauDe(v.p);else $("scores").innerHTML="";
 var sig=f.c+f.h;if(sig===sigI)return;
 if(Carte.occupe){clearTimeout(rendreInvite.t);rendreInvite.t=setTimeout(rendreInvite,200);return}
 var premier=!sigI;sigI=sig;if(!$("ec-carte").classList.contains("on"))ecran("ec-carte");
 if(v.ec==="q"&&v.p.ph==="fin"&&!premier)confettis();
 if(premier||Carte.moteur!==moteurI)brancher(moteurI,{f:f});else retourner({f:f},1);
}

/* =================== 7. LES RÈGLES ET LE DÉPART =================== */
function regles(){fenetre('<h3>Les règles</h3><p>Une carte à la fois, en grand. <b>Fais glisser ton pouce</b> sur la carte, ou touche-la, pour la retourner.</p>'+
'<h4>Qui me connaît ?</h4><p>De 2 à 10 joueurs. À chaque manche, la question porte sur une personne. Les autres devinent ce qu\'elle répondrait.</p><p><b>En secret :</b> le téléphone passe de main en main et chacun écrit. On révèle ensuite les réponses une par une, et la personne dit « Juste » ou « Raté ».</p><p><b>À voix haute :</b> chacun annonce sa réponse, puis on touche ceux qui ont juste.</p><p>Une bonne réponse vaut 1 point. On joue jusqu\'à 5, 10 ou 15 points, et on finit toujours le tour pour que chacun ait été le sujet autant de fois. Égalité en tête : on refait un tour.</p>'+
'<h4>On se raconte</h4><p>Choisissez une thématique, lisez la question, parlez. Glissez vers la gauche pour la suivante, vers la droite pour revenir. « Garder » met une question dans vos favorites. Les 30 activités se vivent en vrai : cochez-les au fur et à mesure.</p>'+
'<h4>Plusieurs téléphones</h4><p>Touchez « Relier les téléphones » et faites scanner le QR code, ou envoyez le lien. Dans « Qui me connaît ? », chacun écrit sur son écran. Dans « On se raconte », la même carte s\'affiche partout.</p>'+
'<button class="btn" onclick="fermer()">Compris</button><button class="lien" onclick="ecrire(\'osc_muet\',!lire(\'osc_muet\',false));regles()">'+(lire("osc_muet",false)?"Remettre les sons":"Couper les sons")+"</button>")}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&(P||C||NET.actif)){resterAllume();if(NET.actif)battre()}});
(function demarrer(){
 accueil();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if($("ec-carte").classList.contains("on"))ajuster($("avant"))});
 var m=location.hash.match(/partie=([A-Z0-9]{6})/i),i=lire("osc_invite",null);if(!m)return;var c=m[1].toUpperCase();
 if(i&&i.code===c&&Date.now()-i.maj<864e5)rejoindre(c,i.nom,i);else demanderNom(c);
})();
