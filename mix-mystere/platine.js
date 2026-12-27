"use strict";
/* =====================================================================
   MIX MYSTÈRE — la platine : le vinyle qui tourne, le son, le scratch
   Sur iPhone, un son ne peut partir que pendant un toucher : l'extrait est donc
   préparé dès que l'écran s'affiche, et lancé sans attente quand on touche ▶.
   ===================================================================== */
function $(id){return document.getElementById(id)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

/* ===== Platine tourne-disque + moteur audio ===== */
var audio=$("audio");
audio.volume=1;audio.muted=false;audio.preload="auto";
try{audio.setAttribute("playsinline","");audio.setAttribute("webkit-playsinline","")}catch(e){}
var previewCache={},jsonpSeq=0,debutLimite=0;
Object.keys(PREVIEW_URLS).forEach(function(k){previewCache[k]=PREVIEW_URLS[k]});
var currentSong=null,currentPrefix=null,currentOpts={},pendingPlay=false,playStarted=false,limitArmed=false,triedAlt=false,visualDeck=null;
var LABEL_COLORS={"c-cyan":"#1aa7dd","c-pink":"#ff4d84","c-yellow":"#ffb703","c-green":"#22c55e","c-violet":"#7c5cff","c-orange":"#ff7b33"};
var NOTE_COLORS=["#25c7f2","#ff5d8f","#ffc93c","#3ddc84","#b79cff","#ff8a3d"];
var REDUCED=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function deckHTML(prefix,num){
 var lights="",i;for(i=0;i<12;i++)lights+="<i></i>";
 var bars="";for(i=0;i<18;i++){var h=(0.45+0.55*Math.abs(Math.sin(i*1.7))).toFixed(2);
  bars+='<i style="--h:'+h+';--d:-'+(i*0.055).toFixed(2)+'s;--dur:'+(0.34+(i%5)*0.07).toFixed(2)+'s"></i>'}
 return '<div class="deck" id="'+prefix+'-deck">'+
  '<div class="deck-lights" aria-hidden="true">'+lights+'</div>'+
  '<div class="platter-wrap"><div class="platter"></div>'+
   '<div class="vinyl" id="'+prefix+'-disc" role="button" tabindex="0" aria-label="Vinyle : toucher pour écouter ou mettre en pause, glisser pour scratcher">'+
    '<div class="label" id="'+prefix+'-label"><span class="num" id="'+prefix+'-num">'+num+'</span><span class="label-sub">MIX</span></div></div>'+
   '<svg class="tonearm" viewBox="0 0 200 200" aria-hidden="true">'+
    '<line x1="176" y1="24" x2="164" y2="128" stroke="#c7d4f2" stroke-width="8" stroke-linecap="round"/>'+
    '<line x1="176" y1="24" x2="164" y2="128" stroke="#7d90bd" stroke-width="3" stroke-linecap="round"/>'+
    '<rect x="152" y="124" width="26" height="13" rx="4" transform="rotate(74 165 130)" fill="#ff5d8f" stroke="#fff" stroke-width="2"/>'+
    '<circle cx="162" cy="137" r="4.5" fill="#ffc93c" stroke="#fff" stroke-width="1.5"/>'+
    '<circle cx="176" cy="24" r="17" fill="#2b3c68" stroke="#c7d4f2" stroke-width="4"/>'+
    '<circle cx="176" cy="24" r="6.5" fill="#ffc93c"/></svg>'+
   '<div class="notes" id="'+prefix+'-notes"></div></div>'+
  '<div class="eq" aria-hidden="true">'+bars+'</div>'+
  '<div class="deck-status" id="'+prefix+'-status">💿 Platine prête</div>'+
  '<div class="player"><button type="button" class="playbtn" id="'+prefix+'-play">▶ Écouter l\'extrait</button>'+
  '<button type="button" class="replay" id="'+prefix+'-replay" title="Recommencer l\'extrait" aria-label="Recommencer l\'extrait">↺</button></div>'+
  '<div class="progress-wrap"><div class="progress"><i id="'+prefix+'-bar"></i></div>'+
  '<div class="ptime" id="'+prefix+'-time">0:00 / 0:30</div></div>'+
  '<div class="audiostate" id="'+prefix+'-audiostate"></div>'+
  '<div class="fallback" id="'+prefix+'-fallback"></div>'+
  '<button type="button" class="autre" onclick="autreExtrait()">Mauvaise chanson ? Chercher un autre extrait</button>'+
  '<div class="scratch-hint">Touche le vinyle : pause · fais-le tourner : scratch 🎚️</div>'+
 '</div>';
}
$("g-deck-mount").innerHTML=deckHTML("g","1");
$("solo-deck-mount").innerHTML=deckHTML("solo","1");

function norm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function songKey(song){return norm(song.title+"|"+song.artist)}
function knownPreview(song){return song.preview||previewCache[songKey(song)]||null}
function fmtTime(sec){if(!isFinite(sec)||sec<0)sec=0;var m=Math.floor(sec/60),r=Math.floor(sec%60);return m+":"+(r<10?"0":"")+r}
function deckEl(prefix){return prefix?$(prefix+"-deck"):null}
function stateEl(){return currentOpts.state||(currentPrefix?$(currentPrefix+"-audiostate"):null)}
function setState(txt){var el=stateEl();if(el)el.textContent=txt}
function setStatus(txt){var el=currentPrefix?$(currentPrefix+"-status"):null;if(el)el.textContent=txt}
function setDeckLabel(prefix,song,num){
 var lab=$(prefix+"-label"),n=$(prefix+"-num");
 if(n)n.textContent=num;
 if(lab)lab.style.setProperty("--label",LABEL_COLORS[song.themeColor]||"#ff5d8f");
}
function itunesSearch(term,cb,country){
 var name="__itunes_cb_"+(++jsonpSeq);
 var script=document.createElement("script");
 var done=false;
 var timer=setTimeout(function(){finish(null)},9000);
 function finish(data){if(done)return;done=true;clearTimeout(timer);try{delete window[name]}catch(e){window[name]=undefined}if(script.parentNode)script.parentNode.removeChild(script);cb(data)}
 window[name]=function(data){finish(data)};
 script.onerror=function(){finish(null)};
 script.src="https://itunes.apple.com/search?term="+encodeURIComponent(term)+"&media=music&entity=song&limit=10"+(country?"&country="+country:"")+"&callback="+name;
 document.head.appendChild(script);
}
function pickPreview(results,song){
 var want=norm(song.title),wa=norm(song.artist),best=null,bestScore=-1;
 (results||[]).forEach(function(r){
  if(!r.previewUrl)return;
  var tn=norm(r.trackName||""),an=norm(r.artistName||""),score=0;
  if(tn===want)score+=10;else if(tn.indexOf(want)===0||want.indexOf(tn)===0)score+=6;else if(tn.indexOf(want)>=0||want.indexOf(tn)>=0)score+=3;
  if(an===wa)score+=6;else if(wa&&(an.indexOf(wa)>=0||wa.indexOf(an)>=0))score+=4;
  if(score>bestScore){bestScore=score;best=r}
 });
 return best?best.previewUrl:null;
}
/* Recherche de secours (chanson hors catalogue ou aperçu cassé) : plusieurs formulations */
function findPreview(song,cb){
 var known=knownPreview(song);
 if(known){cb(known);return}
 var queries=[[song.title+" "+song.artist,"FR"],[song.title+" "+song.artist,null],[song.title,"FR"],[song.artist+" "+song.title,null]];
 var i=0;
 (function next(){
  if(i>=queries.length){previewCache[songKey(song)]=null;cb(null);return}
  var q=queries[i++];
  itunesSearch(q[0],function(data){
   var url=data?pickPreview(data.results,song):null;
   if(url){previewCache[songKey(song)]=url;cb(url)}else next();
  },q[1]);
 })();
}
function fallbackLinks(song){
 var q=encodeURIComponent(song.title+" "+song.artist);
 return '<a href="https://www.youtube.com/results?search_query='+q+'" target="_blank" rel="noopener">▶ YouTube</a>'+
        '<a href="https://open.spotify.com/search/'+q+'" target="_blank" rel="noopener">🎧 Spotify</a>';
}
function highlightFallback(on){
 if(!currentPrefix)return;
 var fb=$(currentPrefix+"-fallback");if(fb)fb.classList.toggle("attention",!!on);
 var deck=deckEl(currentPrefix);if(deck)deck.classList.toggle("error",!!on);
}
/* --- Rotation du vinyle, notes, progression : boucle unique --- */
var spinVel=0,spinAngle={},spinRaf=null,spinLast=0,lastNote=0;
function spinLoop(ts){
 spinRaf=null;
 var playing=(!audio.paused&&!audio.ended)||pendingPlay||visualDeck;
 var target=(playing&&!REDUCED)?155:0;
 var dt=spinLast?Math.min(0.05,(ts-spinLast)/1000):0.016;spinLast=ts;
 spinVel+=(target-spinVel)*Math.min(1,dt*2.6); /* montée / descente en douceur, comme une vraie platine */
 var prefix=visualDeck||currentPrefix;
 var vinyl=prefix?$(prefix+"-disc"):null;
 if(vinyl&&Math.abs(spinVel)>0.4&&!vinyl.dataset.scratching){
  spinAngle[prefix]=(spinAngle[prefix]||0)+spinVel*dt;
  vinyl.style.transform="rotate("+spinAngle[prefix].toFixed(1)+"deg)";
 }
 if(playing&&!REDUCED&&ts-lastNote>520){lastNote=ts;spawnNote(prefix)}
 updateProgress();
 if(playing||Math.abs(spinVel)>1.5)spinRaf=requestAnimationFrame(spinLoop);
 else{spinVel=0;spinLast=0}
}
function ensureSpin(){if(!spinRaf)spinRaf=requestAnimationFrame(spinLoop)}
function spawnNote(prefix){
 var box=prefix?$(prefix+"-notes"):null;if(!box)return;
 var n=document.createElement("span");n.className="note-fly";
 n.textContent=["♪","♫","♩","♬"][Math.floor(Math.random()*4)];
 n.style.left=(30+Math.random()*38)+"%";
 n.style.color=NOTE_COLORS[Math.floor(Math.random()*NOTE_COLORS.length)];
 n.style.setProperty("--dx",((Math.random()*90)-45).toFixed(0)+"px");
 box.appendChild(n);
 setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n)},2400);
}
function updateProgress(){
 verifierLimite();
 if(!currentPrefix)return;
 var bar=$(currentPrefix+"-bar"),time=$(currentPrefix+"-time");
 var dur=isFinite(audio.duration)&&audio.duration>0?audio.duration:30;
 if(bar)bar.style.width=Math.min(100,(audio.currentTime||0)/dur*100)+"%";
 if(time)time.textContent=fmtTime(audio.currentTime||0)+" / "+fmtTime(dur);
}
function syncAudioUI(){
 var playing=(!audio.paused&&!audio.ended)||pendingPlay;
 document.querySelectorAll(".deck").forEach(function(d){
  var isCurrent=currentPrefix&&d.id===currentPrefix+"-deck";
  var isVisual=visualDeck&&d.id===visualDeck+"-deck";
  d.classList.toggle("playing",!!((isCurrent&&playing)||isVisual));
  if(isCurrent)d.classList.toggle("cued",playing||((audio.currentTime||0)>0.05&&!audio.ended&&!!audio.getAttribute("src")));
  else if(!isVisual)d.classList.remove("cued");
 });
 if(currentPrefix){
  var btn=$(currentPrefix+"-play");
  if(btn){
   btn.classList.toggle("playing",playing);
   btn.textContent=playing?"⏸ Pause"
     :audio.ended?"▶ Réécouter l'extrait"
     :((audio.currentTime||0)>0.05&&audio.getAttribute("src"))?"▶ Reprendre l'extrait"
     :"▶ Écouter l'extrait";
  }
 }
 updateProgress();
 if(playing)ensureSpin();
}
/* Extrait limité (5, 10 ou 12 secondes) : on compte le temps de musique réellement écouté,
   donc une pause ou un buzz n'en fait pas perdre. */
function clearLimit(){limitArmed=false}
function armLimit(){if(!limitArmed&&currentOpts.limitSec){limitArmed=true;debutLimite=audio.currentTime||0}}
function verifierLimite(){
 if(!limitArmed||!currentOpts.limitSec||audio.paused||audio.currentTime-debutLimite<currentOpts.limitSec)return;
 limitArmed=false;pendingPlay=false;audio.pause();
 setStatus("⏹ Extrait terminé");setState("Extrait terminé — qui a trouvé ? Touche ▶ pour réécouter.");
 finExtrait=true;syncAudioUI();
 if(currentOpts.onEnd)currentOpts.onEnd();
}
var finExtrait=false;
audio.addEventListener("playing",function(){
 pendingPlay=false;
 setStatus("🎵 Lecture en cours…");
 highlightFallback(false);
 if(!playStarted){playStarted=true;if(currentOpts.onStart)currentOpts.onStart(true)}
 armLimit();syncAudioUI();sonChange();
});
audio.addEventListener("pause",function(){
 pendingPlay=false;
 if(!audio.ended&&!finExtrait&&(audio.currentTime||0)>0.05)setStatus("⏸ En pause");
 syncAudioUI();sonChange();
});
audio.addEventListener("ended",function(){
 pendingPlay=false;clearLimit();
 setStatus("⏹ Extrait terminé");
 setState("Extrait terminé — touche ▶ pour le réécouter, ou révèle la réponse !");
 syncAudioUI();
 if(currentOpts.onEnd)currentOpts.onEnd();
});
audio.addEventListener("waiting",function(){if(pendingPlay||!audio.paused)setStatus("⏳ Chargement de l'extrait…")});
audio.addEventListener("canplay",function(){
 if(audio.paused&&!pendingPlay&&(audio.currentTime||0)<=0.05)setStatus("💿 Extrait prêt — touche ▶ Écouter");
});
audio.addEventListener("timeupdate",updateProgress);
audio.addEventListener("durationchange",updateProgress);
audio.addEventListener("error",function(){
 if(!currentSong||!audio.getAttribute("src"))return;
 if(!pendingPlay&&audio.paused){
  /* Échec du préchargement avant tout tap : pas d'alerte, le tap réessaiera. */
  setStatus("💿 Extrait prêt — touche ▶ Écouter");
  return;
 }
 pendingPlay=false;
 handleAudioFailure();
});
function handleAudioFailure(){
 if(triedAlt||!currentSong){
  setStatus("⚠️ Extrait indisponible");
  setState("Impossible de jouer cet extrait ici — lance la chanson via YouTube ou Spotify ci-dessous, puis criez le mot caché !");
  highlightFallback(true);syncAudioUI();return;
 }
 triedAlt=true;
 setStatus("⏳ Nouvel essai…");
 setState("Cet aperçu ne répond pas, je cherche un autre extrait…");
 var song=currentSong,bad=audio.getAttribute("src");
 delete previewCache[songKey(song)];song.preview=null;
 findPreview(song,function(url){
  if(currentSong!==song)return;
  if(url&&url!==bad){
   audio.src=url;audio.load();
   setStatus("💿 Nouvel extrait prêt — touche ▶ Écouter");
   setState("Nouvel extrait trouvé ! Touche ▶ pour l'écouter.");
   highlightFallback(false);
  }else{
   setStatus("⚠️ Extrait indisponible");
   setState("Aucun aperçu disponible ici — lance la chanson via YouTube ou Spotify ci-dessous, puis criez le mot caché !");
   highlightFallback(true);
  }
  syncAudioUI();
 });
 syncAudioUI();
}
function tryPlay(){
 audio.volume=1;audio.muted=false;
 if(audio.error)audio.load(); /* préchargement raté : on retente, toujours dans le geste */
 pendingPlay=true;
 setStatus("🎵 Lecture…");
 syncAudioUI(); /* retour visuel immédiat : bras, égaliseur, lumières */
 var p;
 try{p=audio.play()}catch(e){pendingPlay=false;handlePlayError(e);return}
 if(p&&p.catch)p.catch(function(e){pendingPlay=false;handlePlayError(e)});
}
function handlePlayError(e){
 if(e&&e.name==="AbortError"){syncAudioUI();return} /* pause pendant le chargement : pas une erreur */
 if(e&&e.name==="NotAllowedError"){
  setStatus("👆 Touche ▶ pour lancer le son");
  setState("Le téléphone demande un toucher direct : touche encore ▶ Écouter l'extrait.");
  syncAudioUI();return;
 }
 handleAudioFailure();
}
/* Prépare la platine dès l'affichage de l'écran, AVANT tout tap :
   l'URL est déjà connue et l'audio commence à charger. */
var nextPreload=null;
function prepareSong(song,prefix,opts){
 opts=opts||{};
 clearLimit();
 try{audio.pause()}catch(e){}
 pendingPlay=false;playStarted=false;limitArmed=false;triedAlt=false;visualDeck=null;finExtrait=false;
 currentSong=song;currentPrefix=prefix;
 currentOpts={limitSec:opts.limitSec||null,onStart:opts.onStart||null,onEnd:opts.onEnd||null,state:opts.state||null};
 audio.playbackRate=1;
 highlightFallback(false);
 var url=knownPreview(song);
 if(url){
  if(audio.getAttribute("src")!==url){audio.src=url;audio.load()}
  try{audio.currentTime=0}catch(e){}
  setStatus("💿 Extrait prêt — touche ▶ Écouter");
 }else{
  audio.removeAttribute("src");
  setStatus("⏳ Chargement de l'extrait…");
  findPreview(song,function(u){
   if(currentSong!==song)return;
   if(u){audio.src=u;audio.load();setStatus("💿 Extrait prêt — touche ▶ Écouter")}
   else{setStatus("⚠️ Extrait indisponible");setState("Aucun aperçu disponible ici — lance la chanson via YouTube ou Spotify ci-dessous !");highlightFallback(true)}
   syncAudioUI();
  });
 }
 if(opts.nextSong){
  var nu=knownPreview(opts.nextSong);
  if(nu){nextPreload=new Audio();nextPreload.preload="metadata";nextPreload.src=nu}
 }
 syncAudioUI();
}
/* Lecture SYNCHRONE dans le gestionnaire du tap : aucun await, aucun fetch
   entre le toucher et audio.play() — c'est ce qu'exige iOS. */
function playSong(song,opts){
 opts=opts||{};
 var prefix=opts.prefix||currentPrefix;
 if(currentSong!==song||currentPrefix!==prefix){
  prepareSong(song,prefix,opts);
 }else{
  if(opts.limitSec!==undefined)currentOpts.limitSec=opts.limitSec;
  if(opts.onStart)currentOpts.onStart=opts.onStart;
  if(opts.onEnd)currentOpts.onEnd=opts.onEnd;
  if(opts.state)currentOpts.state=opts.state;
 }
 if(!audio.paused&&!audio.ended&&!opts.restart){
  audio.pause();
  setState("En pause — touche ▶ pour reprendre l'extrait.");
  syncAudioUI();return;
 }
 var url=knownPreview(song);
 if(!url){
  setStatus("⏳ Recherche de l'extrait…");
  setState("Recherche de l'extrait…");
  findPreview(song,function(u){
   if(currentSong!==song)return;
   if(u){audio.src=u;audio.load();setStatus("💿 Extrait prêt — touche ▶ Écouter");setState("Extrait prêt ! Touche ▶ pour l'écouter.")}
   else{setStatus("⚠️ Extrait indisponible");setState("Aucun aperçu disponible ici — lance la chanson via YouTube ou Spotify ci-dessous !");highlightFallback(true)}
   syncAudioUI();
  });
  return;
 }
 if(audio.getAttribute("src")!==url){audio.src=url;audio.load()}
 if(opts.restart||audio.ended||finExtrait){
  finExtrait=false;
  try{audio.currentTime=0}catch(e){}
  playStarted=false;limitArmed=false;clearLimit();
 }
 tryPlay();
}
function stopAudio(){
 clearLimit();pendingPlay=false;visualDeck=null;
 try{audio.pause()}catch(e){}
 audio.playbackRate=1;
 try{if(audio.getAttribute("src"))audio.currentTime=0}catch(e){}
 playStarted=false;limitArmed=false;
 finExtrait=false;
 if(currentPrefix)setStatus("💿 Platine prête");
 syncAudioUI();
}
/* Quelqu'un répond : la musique se met en pause, et reprend au même endroit s'il se trompe */
function pauserSon(){pendingPlay=false;try{audio.pause()}catch(e){}syncAudioUI()}
/* « Mauvais extrait ? » : on oublie l'aperçu actuel et on en cherche un autre */
function autreExtrait(){if(!currentSong)return;var s=currentSong;pauserSon();triedAlt=false;handleAudioFailure();currentSong=s}
/* --- Scratch au toucher-glisser sur le vinyle --- */
var scratchCtx=null,scratchGain=null,scratchFilter=null;
function ensureScratchAudio(){
 try{
  if(!scratchCtx){
   var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
   scratchCtx=new AC();
   var len=scratchCtx.sampleRate,buf=scratchCtx.createBuffer(1,len,scratchCtx.sampleRate),d=buf.getChannelData(0);
   for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*0.7;
   var src=scratchCtx.createBufferSource();src.buffer=buf;src.loop=true;
   scratchFilter=scratchCtx.createBiquadFilter();scratchFilter.type="bandpass";scratchFilter.frequency.value=1400;scratchFilter.Q.value=0.9;
   scratchGain=scratchCtx.createGain();scratchGain.gain.value=0;
   src.connect(scratchFilter);scratchFilter.connect(scratchGain);scratchGain.connect(scratchCtx.destination);
   src.start();
  }
  if(scratchCtx.state==="suspended")scratchCtx.resume();
  return true;
 }catch(e){return false}
}
function scratchNoise(speed){
 if(!scratchCtx||!scratchGain)return;
 var t=scratchCtx.currentTime;
 scratchGain.gain.setTargetAtTime(Math.min(0.22,Math.abs(speed)/1400),t,0.03);
 scratchFilter.frequency.setTargetAtTime(700+Math.min(2400,Math.abs(speed)*2.2),t,0.03);
}
function attachVinyl(prefix){
 var vinyl=$(prefix+"-disc");if(!vinyl||vinyl.dataset.attached)return;
 vinyl.dataset.attached="1";
 var dragging=false,moved=false,lastAngle=0,lastT=0,totalMove=0,wasPlaying=false,scratchPaused=false;
 function angleOf(ev){
  var r=vinyl.getBoundingClientRect();
  return Math.atan2(ev.clientY-(r.top+r.height/2),ev.clientX-(r.left+r.width/2))*180/Math.PI;
 }
 vinyl.addEventListener("pointerdown",function(ev){
  dragging=true;moved=false;totalMove=0;scratchPaused=false;
  wasPlaying=!audio.paused&&!audio.ended&&currentPrefix===prefix;
  lastAngle=angleOf(ev);lastT=performance.now();
  try{vinyl.setPointerCapture(ev.pointerId)}catch(e){}
  ensureScratchAudio();
  ev.preventDefault();
 });
 vinyl.addEventListener("pointermove",function(ev){
  if(!dragging)return;
  var a=angleOf(ev),delta=a-lastAngle;
  if(delta>180)delta-=360;if(delta<-180)delta+=360;
  lastAngle=a;
  var now=performance.now(),dt=Math.max(1,now-lastT);lastT=now;
  totalMove+=Math.abs(delta);
  if(totalMove>7&&!moved){
   moved=true;vinyl.dataset.scratching="1";
   var deck=deckEl(prefix);if(deck)deck.classList.add("scratching");
   if(wasPlaying){audio.pause();scratchPaused=true}
  }
  if(moved){
   spinAngle[prefix]=(spinAngle[prefix]||0)+delta;
   vinyl.style.transform="rotate("+spinAngle[prefix].toFixed(1)+"deg)";
   scratchNoise(delta/dt*1000);
  }
  ev.preventDefault();
 });
 function endDrag(ev){
  if(!dragging)return;dragging=false;
  delete vinyl.dataset.scratching;
  var deck=deckEl(prefix);if(deck)deck.classList.remove("scratching");
  scratchNoise(0);
  if(moved){
   if(scratchPaused){scratchPaused=false;tryPlay()} /* reprise synchrone dans le geste */
   else syncAudioUI();
  }else{
   var btn=$(prefix+"-play");if(btn)btn.click(); /* simple toucher du vinyle = lecture / pause */
  }
 }
 vinyl.addEventListener("pointerup",endDrag);
 vinyl.addEventListener("pointercancel",endDrag);
 vinyl.addEventListener("keydown",function(ev){
  if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();var btn=$(prefix+"-play");if(btn)btn.click()}
 });
}
/* ----- petits bruitages : buzz, bonne réponse, erreur ----- */
function bruitage(sorte){
 if(!ensureScratchAudio())return;var c=scratchCtx,t=c.currentTime,N={buzz:[[196,0,.35,"square"]],bon:[[659,0,.18],[784,.12,.18],[1047,.24,.5]],faux:[[220,0,.25,"sawtooth"],[165,.2,.45,"sawtooth"]],tic:[[880,0,.07]]}[sorte]||[];
 N.forEach(function(n){var o=c.createOscillator(),g=c.createGain();o.type=n[3]||"triangle";o.frequency.value=n[0];g.gain.setValueAtTime(.0001,t+n[1]);g.gain.exponentialRampToValueAtTime(n[3]?.09:.2,t+n[1]+.015);g.gain.exponentialRampToValueAtTime(.0001,t+n[1]+n[2]);o.connect(g);g.connect(c.destination);o.start(t+n[1]);o.stop(t+n[1]+n[2]+.05)});
}
attachVinyl("g");attachVinyl("solo");
