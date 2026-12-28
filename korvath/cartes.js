"use strict";
/* =====================================================================
   KORVATH — les cartes, les factions, la campagne et l'arsenal
   Effets d'une carte :
     t  commerce      c  combat        a  boucliers rendus
     dw cartes piochées                di cartes que l'adversaire défausse
     sh cartes à recycler (main ou défausse)   sm carte du marché à recycler
     def  résistance (c'est une base)  out  avant-poste (à détruire en premier)
     ally effet d'Alliance             scrap effet si on sacrifie la carte
   Image : [planche, case de 0 à 8, agrandissement, cadrage horizontal, cadrage vertical, miroir]
   ===================================================================== */
const FACTIONS={
 consortium:{nom:"Consortium d’Or",court:"Consortium",coul:"#e8a91c",texte:"La richesse : du commerce pour acheter les plus grands vaisseaux, et des boucliers réparés.",img:["a",8]},
 royaume:{nom:"Royaume de Korvath",court:"Royaume",coul:"#b45ae0",texte:"La force : un combat brutal, et l’adversaire qui perd ses cartes.",img:["b",8]},
 ferraille:{nom:"Ferrailleurs",court:"Ferrailleurs",coul:"#f08a3c",texte:"Le recyclage : ils éliminent les cartes faibles et piochent davantage.",img:["b",6]},
 legion:{nom:"Légion Écarlate",court:"Légion",coul:"#f0414b",texte:"L’assaut : la flotte rouge et or de Voss ne connaît que la conquête.",img:["a",0]},
 ligue:{nom:"Ligue Solaire",court:"Ligue",coul:"#4fb0f0",texte:"L’équilibre : commerce, pioche et beaucoup de boucliers.",img:["a",3]},
 neutre:{nom:"Neutre",court:"Neutre",coul:"#c9c9c9",texte:"",img:["a",6]}};
const CARTES={};
function carte(cle,f,nom,cout,img,o){CARTES[cle]=Object.assign({cle,f,nom,cout,img},o)}
/* Consortium d'Or */
carte("dockeur","consortium","Dockeur d’Or",1,["b",5,1.15,60,45],{t:2,ally:{t:1}});
carte("navette","consortium","Navette Marchande",2,["a",8,1.35,30,55,1],{t:2,a:2,ally:{a:2}});
carte("courtier","consortium","Courtier Stellaire",2,["c",4,1.5,85,20],{t:1,dw:1,ally:{t:1}});
carte("comptoir","consortium","Comptoir Orbital",3,["b",4,1.45,85,60],{def:4,t:1,ally:{a:3}});
carte("convoi","consortium","Convoi Blindé",3,["b",5,1.35,40,60,1],{t:2,c:2,ally:{c:2}});
carte("banque","consortium","Banque Orbitale",4,["b",4,1.1,50,30],{def:5,t:2,ally:{t:1}});
carte("guildes","consortium","Frégate des Guildes",4,["a",8,1.12,55,60],{t:3,a:3,ally:{dw:1}});
carte("port","consortium","Port Franc",5,["c",4,1.45,60,15],{def:6,out:1,t:1,a:2,ally:{t:1}});
carte("amiralor","consortium","Amiral Marchand",6,["c",4,1.1,45,60],{t:3,c:3,a:4,ally:{t:2}});
carte("flotteor","consortium","Flotte du Consortium",8,["c",4,1.25,35,40,1],{t:4,c:4,a:6,dw:1,ally:{a:4}});
/* Royaume de Korvath */
carte("eclat","royaume","Chasseur Éclat",2,["b",8,1.7,85,70],{c:3,ally:{c:2}});
carte("lancier","royaume","Lancier Pourpre",2,["b",8,1.5,75,85,1],{c:2,di:1,ally:{c:1}});
carte("garde","royaume","Garde du Trône",3,["c",5,1.6,90,75],{def:4,c:1,ally:{c:2}});
carte("souveraine","royaume","Frégate Souveraine",3,["b",8,1.25,45,45],{c:4,ally:{di:1}});
carte("bastionp","royaume","Bastion Pourpre",4,["c",5,1.35,65,30],{def:5,out:1,c:1,ally:{c:1}});
carte("cour","royaume","Croiseur de la Cour",5,["b",8,1.12,50,55,1],{c:5,di:1,ally:{c:2}});
carte("palais","royaume","Palais Orbital",5,["c",5,1.1,50,40],{def:6,t:1,c:1,ally:{dw:1}});
carte("cuirasse","royaume","Cuirassé Royal",6,["b",8,1.4,30,30],{c:7,ally:{c:3}});
carte("citadelle","royaume","Citadelle de Korvath",7,["c",5,1.5,55,10,1],{def:8,out:1,c:2,ally:{di:1}});
carte("souverain","royaume","Souverain de Guerre",8,["b",8,1.08,60,60],{c:8,di:1,dw:1,ally:{c:4}});
/* Ferrailleurs */
carte("rat","ferraille","Rat d’Épave",1,["b",6,1.7,15,90],{c:2,sh:1,ally:{c:1}});
carte("chaloupe","ferraille","Chaloupe Rouillée",2,["b",6,1.45,70,60,1],{t:2,sh:1,ally:{t:1}});
carte("brouteur","ferraille","Brouteur de Coques",2,["b",3,1.35,55,60],{c:3,sm:1,ally:{c:1}});
carte("atelier","ferraille","Atelier Flottant",3,["b",7,1.4,60,75],{def:4,sh:1,ally:{dw:1}});
carte("meute","ferraille","Meute de Ferraille",3,["b",3,1.12,45,45,1],{c:3,dw:1,ally:{c:2}});
carte("forge","ferraille","Forge Nomade",4,["b",7,1.1,50,45],{def:5,out:1,c:1,ally:{sh:1}});
carte("devoreur","ferraille","Dévoreur d’Épaves",4,["b",1,1.12,50,50],{c:4,sh:1,ally:{dw:1}});
carte("ruche","ferraille","Ruche Sauvage",5,["b",2,1.12,50,45],{def:6,c:2,ally:{c:2}});
carte("leviathan","ferraille","Léviathan",6,["b",0,1.12,55,55],{c:6,sh:1,dw:1,ally:{c:3}});
carte("cite","ferraille","Cité des Épaves",7,["b",7,1.25,35,30,1],{def:8,out:1,t:1,c:2,ally:{dw:1}});
/* Légion Écarlate */
carte("chasseurl","legion","Chasseur de la Légion",1,["a",7,1.12,55,55],{c:2,ally:{c:1}});
carte("ecarlate","legion","Frégate Écarlate",2,["a",1,1.4,75,70],{c:3,ally:{di:1}});
carte("forgest","legion","Forge Stellaire",3,["a",2,1.5,85,45],{def:4,c:1,ally:{c:1}});
carte("bastionr","legion","Bastion Rouge",3,["a",2,1.3,40,30,1],{def:4,out:1,c:1});
carte("portev","legion","Porte-Vaisseaux",4,["a",0,1.4,35,30],{c:4,dw:1,ally:{c:2}});
carte("siege","legion","Station de Siège",5,["a",2,1.08,50,45],{def:6,out:1,c:2,ally:{di:1}});
carte("croiseurl","legion","Croiseur de Voss",6,["a",1,1.1,50,50],{c:5,t:1,dw:1,ally:{c:2}});
carte("cuirasser","legion","Cuirassé Écarlate",7,["a",0,1.2,60,60,1],{c:8,di:1,ally:{c:2}});
carte("forteresse","legion","Forteresse Rouge",7,["a",2,1.4,55,15],{def:9,out:1,c:2,ally:{c:2}});
carte("vaisseauv","legion","Vaisseau Amiral Voss",9,["a",0,1.06,50,50],{c:10,di:1,dw:1,ally:{c:4}});
/* Ligue Solaire */
carte("patrouille","ligue","Patrouilleur Bleu",1,["a",3,1.5,70,60],{t:1,c:1,ally:{a:2}});
carte("solaire","ligue","Frégate Solaire",2,["a",3,1.2,45,45,1],{t:2,a:2,ally:{t:1}});
carte("stationo","ligue","Station Orbitale",3,["a",5,1.4,75,45],{def:5,t:1,ally:{a:2}});
carte("transport","ligue","Transport Solaire",3,["a",4,1.4,75,60],{t:2,dw:1,ally:{a:2}});
carte("paix","ligue","Croiseur de la Paix",4,["a",4,1.1,50,50,1],{c:3,a:4,ally:{dw:1}});
carte("anneau","ligue","Anneau de Défense",5,["a",5,1.08,50,50],{def:7,out:1,a:2,ally:{c:1}});
carte("portenefs","ligue","Porte-Nefs",5,["a",4,1.25,30,40],{t:3,c:2,a:3,ally:{t:1}});
carte("commandement","ligue","Commandement Stellaire",6,["a",5,1.3,50,15,1],{def:7,t:1,c:1,dw:1,ally:{a:3}});
carte("cuirasseb","ligue","Cuirassé Solaire",7,["a",3,1.1,55,55],{c:6,a:6,dw:1,ally:{c:3}});
carte("arche","ligue","Arche de la Ligue",8,["c",8,1.12,55,45],{t:4,a:8,dw:2,ally:{a:4}});
/* Cartes de départ et vaisseau toujours disponible */
carte("sonde","neutre","Sonde",0,["a",6,1.15,50,50],{t:1});
carte("dard","neutre","Dard",0,["a",7,1.5,60,60,1],{c:1});
carte("prospecteur","neutre","Prospecteur",2,["a",6,1.4,60,60,1],{t:2,scrap:{c:2}});
carte("dardplus","neutre","Dard Renforcé",0,["a",7,1.3,40,50],{c:2});
const estBase=k=>!!CARTES[k].def,DEPART=["sonde","dard","dardplus"];

/* ---------- la phrase d'une carte ---------- */
const plur=(n,m)=>n+" "+m+(n>1?"s":"");
function phrases(e){const s=[];if(e.t)s.push(`+${e.t} commerce`);if(e.c)s.push(`+${e.c} combat`);if(e.a)s.push(`+${plur(e.a,"bouclier")}`);if(e.dw)s.push(`pioche ${plur(e.dw,"carte")}`);if(e.di)s.push(`l’adversaire défausse ${plur(e.di,"carte")}`);if(e.sh)s.push("tu peux recycler une carte de ta main ou de ta défausse");if(e.sm)s.push("tu peux recycler une carte du marché");return s.join(", ")}

/* ---------- la campagne : 8 batailles ---------- */
const CHAPITRES=[
 {foe:"Capitaine Rook",sub:"Pirate des épaves",img:["c",7],pv:[50,40],niv:"facile",base:null,but:12,texte:"Un pirate bloque la route de Korvath et rançonne les convois. Il est bruyant, mais sa coque prend l’eau.",regle:"Il commence avec 40 boucliers seulement."},
 {foe:"Amirale Senn",sub:"Ligue Solaire",img:["c",1],pv:[50,50],niv:"facile",plus:["prospecteur"],but:13,texte:"La Ligue veut savoir si tu mérites d’entrer dans le secteur. Son amirale vient te tester en personne.",regle:"Tu commences avec un Prospecteur dans ta défausse."},
 {foe:"Reine des Ruches",sub:"Ferrailleurs",img:["c",2],pv:[50,48],niv:"normal",base:null,plusF:["brouteur","rat"],but:13,texte:"Quelque chose de vivant dévore les épaves, puis les convois. La Reine a faim.",regle:"Un Brouteur de Coques et un Rat d’Épave l’attendent déjà dans sa défausse."},
 {foe:"Prophète de Fer",sub:"Culte des machines",img:["c",6],pv:[44,50],niv:"normal",base:null,but:14,texte:"Le culte a pris la forge de Sélène. Ton vaisseau est abîmé et tu n’as pas le temps de réparer.",regle:"Tu commences avec 44 boucliers."},
 {foe:"Duchesse Veyra",sub:"Royaume de Korvath",img:["c",5],pv:[50,52],niv:"normal",base:"bastionp",but:15,texte:"La cour pourpre revendique tout le secteur. Son palais est défendu par un bastion.",regle:"Elle commence avec un Bastion Pourpre."},
 {foe:"Amiral Kade",sub:"Consortium d’Or",img:["c",4],pv:[50,56],niv:"expert",base:null,plusF:["prospecteur","prospecteur"],but:16,texte:"Le Consortium n’aime pas perdre de l’argent. Kade arrive avec une flotte toute neuve.",regle:"Il a 56 boucliers et deux Prospecteurs dans sa défausse."},
 {foe:"Seigneur Voss",sub:"Légion Écarlate",img:["c",0],pv:[50,58],niv:"expert",base:"bastionr",but:17,texte:"La légion rouge est aux portes de Korvath. Voss t’offre une chance de te rendre. Une seule.",regle:"Il a 58 boucliers et un Bastion Rouge."},
 {foe:"Empereur Voss",sub:"Trône de Korvath",img:["c",0],pv:[50,60],niv:"expert",base:"bastionr",plusF:["ecarlate"],but:17,texte:"Voss s’est couronné lui-même. Tout le secteur regarde : c’est la dernière bataille.",regle:"Il a 60 boucliers, un Bastion Rouge et une Frégate Écarlate."}];
/* ---------- l'arsenal : s'achète avec les crédits, 2 modules par bataille de campagne ---------- */
const ARSENAL=[
 {id:"coque",ico:"a",nom:"Coque renforcée",prix:150,texte:"Tu commences avec 5 boucliers de plus."},
 {id:"canon",ico:"c",nom:"Canons jumelés",prix:150,texte:"Tes 2 Dards sont remplacés par des Dards Renforcés (combat 2)."},
 {id:"cale",ico:"sh",nom:"Cale légère",prix:200,texte:"Tu commences avec une Sonde de moins : tes bonnes cartes reviennent plus vite."},
 {id:"radar",ico:"dw",nom:"Radar longue portée",prix:200,texte:"Tu pioches 5 cartes au premier tour au lieu de 3."},
 {id:"negoce",ico:"t",nom:"Négociateur",prix:250,texte:"Ton premier achat de la bataille coûte 2 de moins."},
 {id:"escorte",ico:"def",nom:"Escorte",prix:350,texte:"Tu commences avec une Station Orbitale en jeu."}];
