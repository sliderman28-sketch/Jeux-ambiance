/* =====================================================================
   YAMS 3D — LE PLATEAU ET LES DÉS EN 3D
   Un tapis de feutre dans un cadre en bois, 5 dés à coins arrondis,
   une lumière qui fait des ombres douces.
   Tout le monde voit le même lancer : les positions viennent d'un nombre
   « graine » choisi par l'hôte, donc chaque téléphone calcule la même chose.
   Si le téléphone ne sait pas faire de 3D, on affiche des dés en 2D.
   ===================================================================== */
import * as T from './lib/trois.js';

/* ----- Les couleurs de dés au choix ----- */
export const THEMES = {
  ivoire: { corps: '#f6f0e2', point: '#1c1c22', un: '#c8102e', nom: '🤍' },
  rubis: { corps: '#c8102e', point: '#ffffff', nom: '❤️' },
  saphir: { corps: '#1f4fd1', point: '#ffffff', nom: '💙' },
  jade: { corps: '#0f8a5f', point: '#ffffff', nom: '💚' },
  onyx: { corps: '#18181e', point: '#f4c95d', nom: '🖤' },
  rose: { corps: '#ff7fa8', point: '#ffffff', nom: '🩷' },
  soleil: { corps: '#f5b42a', point: '#3a2400', nom: '💛' },
  lavande: { corps: '#8b6cf0', point: '#ffffff', nom: '💜' }
};

/* Un petit générateur de hasard « répétable » : même graine = mêmes nombres sur tous les téléphones */
function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* Où se posent les 5 dés après un lancer (sans se chevaucher) */
export function positionsDe(graine, nb = 5) {
  const r = hasard(graine || 1), pts = [];
  for (let i = 0; i < nb; i++) {
    let x = 0, z = 0;
    for (let k = 0; k < 300; k++) { x = -3.3 + r() * 6.6; z = -2.5 + r() * 3.6; if (pts.every(p => Math.hypot(p.x - x, p.z - z) > 1.5)) break; }
    pts.push({ x, z, yaw: r() * Math.PI * 2, axe: [r() - .5, r() - .5, r() - .5], tours: 3 + r() * 3, depart: -2 + r() * 4, duree: 1050 + r() * 450 });
  }
  return pts;
}
// la place d'un dé gardé : en ligne devant le joueur, centrée (5 dés : de −2,9 à +2,9)
let NB_DES = 5;
const PLACE_GARDE = i => ({ x: (i - (NB_DES - 1) / 2) * 1.45, z: 2.45 });

/* Dessiner une face de dé (une image 256×256 avec des points creusés) */
const POINTS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] };
function dessinerFace(v, th) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const fond = g.createRadialGradient(110, 100, 20, 128, 128, 190);
  fond.addColorStop(0, th.corps); fond.addColorStop(1, ombrer(th.corps, -.12));
  g.fillStyle = fond; g.fillRect(0, 0, 256, 256);
  for (const [px, py] of POINTS[v]) {
    const gros = v === 1 && th.un, r = gros ? 36 : 24, x = px * 256, y = py * 256, col = gros ? th.un : th.point;
    // le creux : un peu d'ombre en haut à gauche, un reflet en bas à droite
    g.beginPath(); g.arc(x + 1.5, y + 2, r + 2, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
    const p = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
    p.addColorStop(0, ombrer(col, -.35)); p.addColorStop(.75, col); p.addColorStop(1, ombrer(col, .15));
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = p; g.fill();
  }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
function ombrer(hex, k) { // éclaircir (k>0) ou assombrir (k<0) une couleur
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = x => Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
/* Le feutre vert du tapis, avec un léger grain */
function texturerFeutre() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const f = g.createRadialGradient(256, 230, 40, 256, 256, 380);
  f.addColorStop(0, '#1f8a55'); f.addColorStop(1, '#0b4a2c');
  g.fillStyle = f; g.fillRect(0, 0, 512, 512);
  const im = g.getImageData(0, 0, 512, 512), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(im, 0, 0);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx;
}

/* Les faces de la géométrie « boîte » : +x, −x, +y, −y, +z, −z → valeurs opposées qui font 7 */
const VALEURS_FACES = [3, 4, 1, 6, 2, 5];
const NORMALES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const HAUT = new T.Vector3(0, 1, 0);
/* L'orientation qui met la valeur v sur le dessus, tournée de « yaw » */
function orientation(v, yaw) {
  const k = VALEURS_FACES.indexOf(v), n = new T.Vector3(...NORMALES[k]);
  const qFace = new T.Quaternion().setFromUnitVectors(n, HAUT);
  const qYaw = new T.Quaternion().setFromAxisAngle(HAUT, yaw);
  return qYaw.multiply(qFace);
}
const douce = t => 1 - Math.pow(1 - t, 3);
const glisse = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/* La hauteur d'un dé qui rebondit trois fois avant de se poser */
function hauteur(t) {
  const arcs = [[0, .4, 2.2], [.4, .68, .75], [.68, .86, .25], [.86, 1, .06]];
  for (const [a, b, h] of arcs) if (t <= b) { const s = (t - a) / (b - a); return .5 + (a === 0 ? h * (1 - s * s) : 4 * h * s * (1 - s)); }
  return .5;
}

/* =====================================================================
   Le plateau 3D. Renvoie un objet avec :
   - el : l'élément à mettre dans la page
   - afficher(etat) : montre les dés (et anime si un lancer vient d'avoir lieu)
   - surTouche(cb) : cb(i) quand on touche le dé i
   - surRebond(cb) : cb(force) à chaque choc (pour le bruit)
   ===================================================================== */
/* nb = le nombre de dés (5 pour le Yams, 3 pour le 421) */
export function creerPlateau(nb = 5) {
  NB_DES = nb;
  let rendu;
  try {
    const essai = document.createElement('canvas');
    if (!(essai.getContext('webgl2') || essai.getContext('webgl'))) throw new Error('pas de webgl');
    rendu = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return plateau2D(); }
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.05;
  rendu.outputColorSpace = T.SRGBColorSpace;
  const el = rendu.domElement; el.className = 'toile3d';

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 4 / 3, .1, 100);
  // lumières
  scene.add(new T.HemisphereLight(0xfff6e8, 0x1a2a20, 1.1));
  const soleil = new T.DirectionalLight(0xffffff, 2.4);
  soleil.position.set(3.5, 11, 5); soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.radius = 4;
  Object.assign(soleil.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  soleil.shadow.bias = -0.0005;
  scene.add(soleil);
  // le tapis et le cadre en bois
  const tapis = new T.Mesh(new T.PlaneGeometry(9.2, 7.2), new T.MeshStandardMaterial({ map: texturerFeutre(), roughness: .95 }));
  tapis.rotation.x = -Math.PI / 2; tapis.receiveShadow = true; scene.add(tapis);
  const bois = new T.MeshStandardMaterial({ color: 0x6b3a1e, roughness: .55, metalness: .05 });
  for (const [w, d, x, z] of [[9.8, .5, 0, -3.85], [9.8, .5, 0, 3.85], [.5, 8.2, -4.85, 0], [.5, 8.2, 4.85, 0]]) {
    const m = new T.Mesh(new T.RoundedBoxGeometry(w, .7, d, 3, .2), bois); m.position.set(x, .3, z); m.castShadow = m.receiveShadow = true; scene.add(m);
  }
  // une ligne dorée pour la zone des dés gardés
  const ligne = new T.Mesh(new T.PlaneGeometry(8.2, .03), new T.MeshBasicMaterial({ color: 0xf5b42a, transparent: true, opacity: .45 }));
  ligne.rotation.x = -Math.PI / 2; ligne.position.set(0, .005, 1.75); scene.add(ligne);

  // les 5 dés
  const geo = new T.RoundedBoxGeometry(1, 1, 1, 5, .16);
  const cacheMat = {};
  const matsDe = nom => cacheMat[nom] || (cacheMat[nom] = VALEURS_FACES.map(v => new T.MeshStandardMaterial({ map: dessinerFace(v, THEMES[nom] || THEMES.ivoire), roughness: .32, metalness: 0 })));
  const anneauGeo = new T.RingGeometry(.6, .7, 48), anneauMat = new T.MeshBasicMaterial({ color: 0xf5b42a, transparent: true, opacity: .95 });
  const des = [], anneaux = [];
  for (let i = 0; i < nb; i++) {
    const m = new T.Mesh(geo, matsDe('ivoire')); m.castShadow = true; m.userData.i = i; scene.add(m); des.push(m);
    const a = new T.Mesh(anneauGeo, anneauMat); a.rotation.x = -Math.PI / 2; a.visible = false; scene.add(a); anneaux.push(a);
  }

  // taille de l'image : on recadre la caméra pour que tout le plateau soit visible
  function redimensionner() {
    const w = el.parentElement ? el.parentElement.clientWidth : 360, h = Math.round(w * .64);
    rendu.setSize(w, h, false); el.style.width = w + 'px'; el.style.height = h + 'px';
    camera.aspect = w / h;
    camera.position.set(0, 12.2, 4.3); camera.lookAt(0, 0, .3);
    camera.updateProjectionMatrix(); dessiner();
  }
  addEventListener('resize', () => { if (el.isConnected) redimensionner(); });

  // les animations en cours
  let anims = [], boucle = false, cbTouche = null, cbRebond = null, dernier = null, themeActuel = 'ivoire';
  function dessiner() { rendu.render(scene, camera); }
  function animer() {
    const now = performance.now();
    anims = anims.filter(a => {
      const t = Math.min(1, (now - a.t0) / a.dur); if (t < 0) return true;
      const m = des[a.i];
      if (a.type === 'lancer') {
        const e = douce(t);
        m.position.set(a.p0.x + (a.p1.x - a.p0.x) * e, hauteur(t), a.p0.z + (a.p1.z - a.p0.z) * e);
        const spin = new T.Quaternion().setFromAxisAngle(a.axe, a.tours * Math.PI * 2 * (1 - e));
        m.quaternion.copy(a.q1).multiply(spin);
        while (a.chocs.length && t >= a.chocs[0][0]) { const c = a.chocs.shift(); if (cbRebond) cbRebond(c[1]); }
      } else {
        const e = glisse(t);
        m.position.set(a.p0.x + (a.p1.x - a.p0.x) * e, .5 + Math.sin(Math.PI * e) * .35, a.p0.z + (a.p1.z - a.p0.z) * e);
        m.quaternion.slerpQuaternions(a.q0, a.q1, e);
      }
      const an = anneaux[a.i]; an.position.set(m.position.x, .012, m.position.z);
      return t < 1;
    });
    dessiner();
    if (anims.length) requestAnimationFrame(animer); else boucle = false;
  }
  function lancerBoucle() { if (!boucle) { boucle = true; requestAnimationFrame(animer); } }
  function poserDe(i, x, z, q) { des[i].position.set(x, .5, z); des[i].quaternion.copy(q); anneaux[i].position.set(x, .012, z); }

  /* etat = { des:[5 valeurs], gardes:[5 vrai/faux], lancerN, graine, theme } */
  function afficher(E) {
    if (E.theme !== themeActuel) { themeActuel = E.theme; const mats = matsDe(themeActuel); des.forEach(m => { m.material = mats; }); }
    const pos = positionsDe(E.graine, nb);
    const cible = i => E.gardes[i] ? Object.assign({}, PLACE_GARDE(i), { yaw: 0 }) : pos[i];
    if (!dernier || (E.lancerN !== dernier.lancerN && E.lancerN === 0)) { // première fois : on pose tout sans animer
      for (let i = 0; i < nb; i++) { const c = cible(i); poserDe(i, c.x, c.z, orientation(E.des[i], c.yaw)); anneaux[i].visible = !!E.gardes[i]; }
      anims = []; dessiner();
    } else if (E.lancerN !== dernier.lancerN) { // un nouveau lancer : les dés non gardés volent
      const t0 = performance.now();
      for (let i = 0; i < nb; i++) {
        anneaux[i].visible = !!E.gardes[i];
        if (E.gardes[i]) { if (!dernier.gardes[i]) glisser(i, PLACE_GARDE(i), orientation(E.des[i], 0), t0); continue; }
        const p = pos[i];
        anims = anims.filter(a => a.i !== i);
        anims.push({ type: 'lancer', i, t0: t0 + i * 40, dur: p.duree, p0: { x: p.depart * 1.2, z: 4.6 }, p1: p, q1: orientation(E.des[i], p.yaw),
          axe: new T.Vector3(...p.axe).normalize(), tours: p.tours, chocs: [[.4, 1], [.68, .55], [.86, .25]] });
      }
      lancerBoucle();
    } else { // des dés gardés ou libérés : ils glissent à leur place
      const t0 = performance.now();
      for (let i = 0; i < nb; i++) {
        anneaux[i].visible = !!E.gardes[i];
        if (!!E.gardes[i] !== !!dernier.gardes[i] || E.des[i] !== dernier.des[i]) { const c = cible(i); glisser(i, c, orientation(E.des[i], c.yaw), t0); }
      }
      lancerBoucle();
    }
    dernier = { lancerN: E.lancerN, gardes: E.gardes.slice(), des: E.des.slice() };
  }
  function glisser(i, c, q1, t0) {
    anims = anims.filter(a => a.i !== i);
    anims.push({ type: 'glisse', i, t0, dur: 380, p0: { x: des[i].position.x, z: des[i].position.z }, p1: c, q0: des[i].quaternion.clone(), q1 });
  }
  // toucher un dé
  const ray = new T.Raycaster(), souris = new T.Vector2();
  el.addEventListener('pointerdown', e => {
    if (!cbTouche) return;
    const r = el.getBoundingClientRect();
    souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(souris, camera);
    const hit = ray.intersectObjects(des)[0];
    if (hit) cbTouche(hit.object.userData.i);
  });
  return {
    el, afficher, redimensionner,
    monter(conteneur) { conteneur.appendChild(el); redimensionner(); },
    surTouche(cb) { cbTouche = cb; }, surRebond(cb) { cbRebond = cb; },
    oublier() { dernier = null; }
  };
}

/* ----- Plan B : des dés en 2D (téléphone sans 3D) ----- */
function plateau2D() {
  const el = document.createElement('div'); el.className = 'plateau2d';
  let cbTouche = null, dernier = null;
  const svg = (v, th, garde) => `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="20" fill="${th.corps}" stroke="${garde ? '#F5B42A' : 'rgba(0,0,0,.25)'}" stroke-width="${garde ? 7 : 2}"/>${POINTS[v].map(([x, y]) => `<circle cx="${x * 100}" cy="${y * 100}" r="${v === 1 && th.un ? 13 : 9}" fill="${v === 1 && th.un ? th.un : th.point}"/>`).join('')}</svg>`;
  el.addEventListener('click', e => { const b = e.target.closest('[data-de]'); if (b && cbTouche) cbTouche(+b.dataset.de); });
  return {
    el, redimensionner() {}, monter(c) { c.appendChild(el); },
    afficher(E) {
      const th = THEMES[E.theme] || THEMES.ivoire, roule = dernier && dernier.lancerN !== E.lancerN;
      el.innerHTML = E.des.map((v, i) => `<button data-de="${i}" class="${E.gardes[i] ? 'garde' : ''} ${roule && !E.gardes[i] ? 'roule' : ''}">${svg(v, th, E.gardes[i])}</button>`).join('');
      dernier = { lancerN: E.lancerN };
    },
    surTouche(cb) { cbTouche = cb; }, surRebond() {}, oublier() { dernier = null; }
  };
}
