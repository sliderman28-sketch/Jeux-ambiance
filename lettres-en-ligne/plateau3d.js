/* =====================================================================
   GRILLE DE LETTRES — LE PLATEAU 3D
   Des dés de lettres posés dans les alvéoles d'une boîte en bois.
   Au début de chaque manche, les dés sautent, tournent et retombent.
   On glisse le doigt d'un dé à son voisin (même en diagonale) pour former un mot,
   ou on touche les dés un par un.
   Si le téléphone ne sait pas faire de 3D, on affiche une grille en 2D.
   ===================================================================== */
import * as T from '../yams-en-ligne/lib/trois.js';

const ESP = 1.16; // l'écart entre deux dés
const voisins = (a, b, n) => a !== b && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 && Math.abs((a % n) - (b % n)) <= 1;

/* Dessiner une lettre sur une face de dé */
const cacheTex = {};
function texteLettre(l) {
  if (cacheTex[l]) return cacheTex[l];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const f = g.createRadialGradient(110, 100, 20, 128, 128, 190);
  f.addColorStop(0, '#fffaf0'); f.addColorStop(1, '#e9dcc2');
  g.fillStyle = f; g.fillRect(0, 0, 256, 256);
  const txt = l === 'QU' ? 'Qu' : l;
  g.fillStyle = '#1d2433'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${txt.length > 1 ? 118 : 158}px 'Archivo Black', 'Arial Black', sans-serif`;
  g.fillText(txt, 128, 140);
  // un petit trait sous les lettres qu'on pourrait lire à l'envers
  if ('MWNZ'.includes(l)) g.fillRect(88, 214, 80, 10);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return (cacheTex[l] = tx);
}
const douce = t => 1 - Math.pow(1 - t, 3);
function hauteurSaut(t) { // deux rebonds avant de se poser
  const arcs = [[0, .55, 2.6], [.55, .82, .5], [.82, 1, .12]];
  for (const [a, b, h] of arcs) if (t <= b) { const s = (t - a) / (b - a); return .5 + 4 * h * s * (1 - s); }
  return .5;
}

/* =====================================================================
   Le plateau. Renvoie un objet avec :
   - el : l'élément à mettre dans la page ; monter(conteneur)
   - afficher(grille, taille, melanger) : pose les lettres (melanger = jolie animation)
   - actif(oui/non) : autorise ou non à toucher les dés
   - surChange(cb(chemin)) : le chemin en cours change ; surMot(cb(chemin)) : un mot est proposé
   - valider(), effacer(), eclairer(chemin, 'ok'|'non'|'deja'), montrerChemin(chemin)
   - surRebond(cb(force)) : pour le bruit des dés
   ===================================================================== */
export function creerPlateau() {
  let rendu;
  try {
    const essai = document.createElement('canvas');
    if (!(essai.getContext('webgl2') || essai.getContext('webgl'))) throw new Error('pas de webgl');
    rendu = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return plateau2D(); }
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  rendu.toneMapping = T.ACESFilmicToneMapping; rendu.outputColorSpace = T.SRGBColorSpace;
  const el = document.createElement('div'); el.className = 'plateau3d';
  const toile = rendu.domElement; toile.className = 'toile3d'; el.appendChild(toile);
  const calque = document.createElement('canvas'); calque.className = 'calque'; el.appendChild(calque); // le trait du doigt
  const cx = calque.getContext('2d');

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, .1, 100);
  scene.add(new T.HemisphereLight(0xfff4e6, 0x1a1a2a, 1.15));
  const soleil = new T.DirectionalLight(0xffffff, 2.2);
  soleil.position.set(3, 12, 6); soleil.castShadow = true; soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.radius = 4; soleil.shadow.bias = -0.0005;
  Object.assign(soleil.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  scene.add(soleil);
  const boite = new T.Group(); scene.add(boite);
  const bois = new T.MeshStandardMaterial({ color: 0x5b3218, roughness: .55 });
  const fondMat = new T.MeshStandardMaterial({ color: 0x1b2340, roughness: .9 });
  const alvMat = new T.MeshStandardMaterial({ color: 0x10162b, roughness: 1 });
  const geoDe = new T.RoundedBoxGeometry(1, 1, 1, 4, .17);

  let n = 0, des = [], centres = [], rayon = 30, cbChange = null, cbMot = null, cbRebond = null, peutToucher = false;
  let chemin = [], glisse = false, bouge = false, anims = [], boucle = false, eclairage = null, lettres = [];

  /* Construire la boîte et les dés pour une grille n×n */
  function construire(taille) {
    n = taille;
    boite.clear(); des.forEach(d => scene.remove(d)); des = [];
    const L = n * ESP + .5;
    const fond = new T.Mesh(new T.PlaneGeometry(L, L), fondMat); fond.rotation.x = -Math.PI / 2; fond.receiveShadow = true; boite.add(fond);
    for (let i = 0; i < n * n; i++) { // les alvéoles
      const a = new T.Mesh(new T.PlaneGeometry(1.06, 1.06), alvMat); a.rotation.x = -Math.PI / 2; const p = place(i); a.position.set(p.x, .003, p.z); a.receiveShadow = true; boite.add(a);
    }
    for (const [w, d, x, z] of [[L + 1, .5, 0, -(L / 2 + .25)], [L + 1, .5, 0, L / 2 + .25], [.5, L, -(L / 2 + .25), 0], [.5, L, L / 2 + .25, 0]]) {
      const m = new T.Mesh(new T.RoundedBoxGeometry(w, .8, d, 3, .2), bois); m.position.set(x, .35, z); m.castShadow = m.receiveShadow = true; boite.add(m);
    }
    for (let i = 0; i < n * n; i++) {
      const mats = Array.from({ length: 6 }, () => new T.MeshStandardMaterial({ roughness: .4, emissive: 0x000000 }));
      const m = new T.Mesh(geoDe, mats); m.castShadow = true; m.userData.i = i; scene.add(m); des.push(m);
      const p = place(i); m.position.set(p.x, .5, p.z);
    }
    redimensionner();
  }
  const place = i => ({ x: ((i % n) - (n - 1) / 2) * ESP, z: (Math.floor(i / n) - (n - 1) / 2) * ESP });

  function redimensionner() {
    const w = el.parentElement ? el.parentElement.clientWidth : 360, h = Math.round(w * .98);
    rendu.setSize(w, h, false); toile.style.width = calque.style.width = w + 'px'; toile.style.height = calque.style.height = h + 'px'; el.style.height = h + 'px';
    calque.width = w * devicePixelRatio; calque.height = h * devicePixelRatio;
    camera.aspect = w / h;
    const demi = (n * ESP + 1.2) / 2, d = demi / Math.tan(32 * Math.PI / 360) * 1.24;
    camera.position.set(0, d * Math.cos(.24), d * Math.sin(.24)); camera.lookAt(0, 0, .15);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // où se trouve le dessus de chaque dé à l'écran (pour savoir quel dé le doigt touche)
    centres = []; for (let i = 0; i < n * n; i++) { const p = place(i), v = new T.Vector3(p.x, 1, p.z).project(camera); centres.push({ x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h }); }
    rayon = n > 1 ? Math.hypot(centres[1].x - centres[0].x, centres[1].y - centres[0].y) * .43 : 30;
    dessiner();
  }
  addEventListener('resize', () => { if (el.isConnected) redimensionner(); });

  function dessiner() {
    // dés choisis : soulevés et dorés ; éclairage vert/rouge/orange après un mot
    des.forEach((m, i) => {
      const dedans = chemin.includes(i), ec = eclairage && eclairage.chemin.includes(i) ? eclairage.couleur : null;
      const col = ec || (dedans ? 0xf5b42a : 0x000000), force = ec ? .6 : dedans ? .45 : 0;
      m.material.forEach(mt => { mt.emissive.setHex(col); mt.emissiveIntensity = force; });
      if (!anims.some(a => a.i === i)) m.position.y = .5 + (dedans ? .14 : 0);
    });
    rendu.render(scene, camera);
    // le trait qui relie les lettres
    const r = devicePixelRatio; cx.clearRect(0, 0, calque.width, calque.height);
    if (chemin.length) {
      cx.lineJoin = cx.lineCap = 'round'; cx.strokeStyle = 'rgba(245,180,42,.55)'; cx.lineWidth = 12 * r;
      cx.beginPath(); chemin.forEach((i, k) => { const c = centres[i]; k ? cx.lineTo(c.x * r, c.y * r) : cx.moveTo(c.x * r, c.y * r); }); cx.stroke();
    }
  }
  function animer() {
    const now = performance.now();
    anims = anims.filter(a => {
      const t = Math.min(1, (now - a.t0) / a.dur); if (t < 0) return true;
      const m = des[a.i], e = douce(t);
      m.position.set(a.p0.x + (a.p1.x - a.p0.x) * e, hauteurSaut(t), a.p0.z + (a.p1.z - a.p0.z) * e);
      m.quaternion.copy(a.q1).multiply(new T.Quaternion().setFromAxisAngle(a.axe, a.tours * (1 - e)));
      while (a.chocs.length && t >= a.chocs[0][0]) { const c = a.chocs.shift(); if (cbRebond) cbRebond(c[1]); }
      return t < 1;
    });
    dessiner();
    if (anims.length || eclairage) requestAnimationFrame(animer); else boucle = false;
  }
  function lancerBoucle() { if (!boucle) { boucle = true; requestAnimationFrame(animer); } }

  /* Afficher une grille (tableau de lettres) ; melanger = les dés sautent avant de se poser */
  function afficher(grille, taille, melanger) {
    if (taille !== n) construire(taille);
    const memes = grille.join() === lettres.join();
    lettres = grille.slice();
    const autres = grille.filter(Boolean);
    des.forEach((m, i) => {
      // la face du dessus montre la lettre ; les autres faces, des lettres au hasard
      m.material.forEach((mt, k) => { mt.map = texteLettre(k === 2 ? grille[i] : autres[(i * 7 + k * 3) % autres.length]); mt.needsUpdate = true; });
    });
    chemin = []; eclairage = null;
    const t0 = performance.now();
    des.forEach((m, i) => {
      const p = place(i), yaw = (Math.random() - .5) * .16, q1 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw);
      if (melanger && !memes) {
        anims.push({ i, t0: t0 + Math.random() * 250, dur: 1400 + Math.random() * 500, p0: { x: (Math.random() - .5) * n, z: (Math.random() - .5) * n }, p1: p, q1,
          axe: new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), tours: (2 + Math.random() * 3) * Math.PI * 2, chocs: [[.55, .8], [.82, .35]] });
      } else if (!memes) { m.position.set(p.x, .5, p.z); m.quaternion.copy(q1); }
    });
    if (anims.length) lancerBoucle(); else dessiner();
  }

  /* ----- Le doigt sur les dés ----- */
  function deSous(e) {
    const r = toile.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bd = rayon;
    centres.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  const changer = () => { dessiner(); if (cbChange) cbChange(chemin.slice()); };
  toile.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    if (!peutToucher) return;
    const i = deSous(e); if (i < 0) return;
    e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {}
    glisse = true; bouge = false;
    const der = chemin[chemin.length - 1];
    if (!chemin.length) chemin = [i];
    else if (i === der) { glisse = false; proposer(); return; } // toucher la dernière lettre = valider
    else if (chemin.includes(i)) chemin = chemin.slice(0, chemin.indexOf(i) + 1);
    else if (voisins(der, i, n)) chemin.push(i);
    else chemin = [i];
    changer();
  });
  el.addEventListener('pointermove', e => {
    if (!glisse || !peutToucher) return;
    const i = deSous(e); if (i < 0) return;
    const der = chemin[chemin.length - 1];
    if (i === der) return;
    if (chemin.length > 1 && i === chemin[chemin.length - 2]) { chemin.pop(); bouge = true; changer(); return; } // on revient en arrière
    if (!chemin.includes(i) && voisins(der, i, n)) { chemin.push(i); bouge = true; changer(); }
  });
  const lacher = () => { if (!glisse) return; glisse = false; if (bouge && chemin.length > 1) proposer(); };
  el.addEventListener('pointerup', lacher); el.addEventListener('pointercancel', lacher);
  function proposer() { const c = chemin.slice(); chemin = []; changer(); if (cbMot && c.length) cbMot(c); }

  return {
    el, redimensionner, afficher,
    monter(c) { c.appendChild(el); redimensionner(); },
    actif(oui) { peutToucher = oui; if (!oui && chemin.length) { chemin = []; changer(); } },
    surChange(cb) { cbChange = cb; }, surMot(cb) { cbMot = cb; }, surRebond(cb) { cbRebond = cb; },
    valider() { if (chemin.length) proposer(); }, effacer() { chemin = []; changer(); },
    eclairer(ch, type) {
      eclairage = { chemin: ch, couleur: type === 'ok' ? 0x2bb673 : type === 'deja' ? 0xff8b24 : 0xe8344e };
      lancerBoucle(); clearTimeout(this._e); this._e = setTimeout(() => { eclairage = null; dessiner(); }, 450);
    },
    montrerChemin(ch) { chemin = ch.slice(); dessiner(); },
    centresEcran() { return centres.slice(); }, // où sont les dés à l'écran (sert aux tests)
    oublier() { lettres = []; }
  };
}

/* ----- Plan B : une grille en 2D (téléphone sans 3D) ----- */
function plateau2D() {
  const el = document.createElement('div'); el.className = 'plateau2d';
  let n = 0, chemin = [], glisse = false, bouge = false, peutToucher = false, cbChange = null, cbMot = null, lettres = [];
  const dessiner = (ec, type) => {
    el.style.gridTemplateColumns = `repeat(${n},1fr)`;
    el.innerHTML = lettres.map((l, i) => `<div class="d2 ${chemin.includes(i) ? 'sel' : ''} ${ec && ec.includes(i) ? 'ec-' + type : ''}" data-i="${i}">${l === 'QU' ? 'Qu' : l}</div>`).join('');
  };
  const sous = e => { const d = document.elementFromPoint(e.clientX, e.clientY); return d && d.closest('.d2') ? +d.closest('.d2').dataset.i : -1; };
  const changer = () => { dessiner(); if (cbChange) cbChange(chemin.slice()); };
  function proposer() { const c = chemin.slice(); chemin = []; changer(); if (cbMot && c.length) cbMot(c); }
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    if (!peutToucher) return; const i = sous(e); if (i < 0) return;
    e.preventDefault(); glisse = true; bouge = false; const der = chemin[chemin.length - 1];
    if (!chemin.length) chemin = [i]; else if (i === der) { glisse = false; return proposer(); }
    else if (chemin.includes(i)) chemin = chemin.slice(0, chemin.indexOf(i) + 1); else if (voisins(der, i, n)) chemin.push(i); else chemin = [i];
    changer();
  });
  el.addEventListener('pointermove', e => {
    if (!glisse) return; const i = sous(e); if (i < 0) return; const der = chemin[chemin.length - 1]; if (i === der) return;
    if (chemin.length > 1 && i === chemin[chemin.length - 2]) { chemin.pop(); bouge = true; return changer(); }
    if (!chemin.includes(i) && voisins(der, i, n)) { chemin.push(i); bouge = true; changer(); }
  });
  const lacher = () => { if (!glisse) return; glisse = false; if (bouge && chemin.length > 1) proposer(); };
  el.addEventListener('pointerup', lacher); el.addEventListener('pointercancel', lacher);
  return {
    el, redimensionner() {}, monter(c) { c.appendChild(el); },
    afficher(g, taille) { n = taille; lettres = g.slice(); chemin = []; dessiner(); },
    actif(o) { peutToucher = o; }, surChange(cb) { cbChange = cb; }, surMot(cb) { cbMot = cb; }, surRebond() {},
    valider() { if (chemin.length) proposer(); }, effacer() { chemin = []; changer(); },
    eclairer(ch, type) { dessiner(ch, type); setTimeout(() => dessiner(), 450); }, montrerChemin(ch) { chemin = ch.slice(); dessiner(); }, oublier() {}
  };
}
