// Bússola de Fluxo Urbano · cena low poly noturna em escala real (Three.js r160)
// Geometria: San Martin a partir do OpenStreetMap (ODbL); Jaqueira a partir da Figura 13 (Prefeitura do Recife/BNDES).
// Pessoas e contagens simuladas. Radar FMCW e classificação embarcada a validar.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export const ROUTES = [
  { k: 'A', col: 0x3ed68c, css: '#3ed68c' },
  { k: 'B', col: 0x58c4f6, css: '#58c4f6' },
  { k: 'C', col: 0xb992ff, css: '#b992ff' },
];
const WINDOW = 40, LOOP = 30, V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[rnd() * a.length | 0];
const sm = x => x * x * (3 - 2 * x);
const C = c => new THREE.Color(c);

/* ---------- geometria low poly com cor por vértice ---------- */
function tint(g, color) { g = g.index ? g.toNonIndexed() : g; const c = C(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); if (g.attributes.normal) g.deleteAttribute('normal'); g.computeVertexNormals(); return g; }
function place(g, x, y, z, ry = 0) { return g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1))); }
function jitter(g, amt) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.abs(Math.sin(p.getX(i) * 12.9 + p.getY(i) * 78.2 + p.getZ(i) * 37.7) * 43758.5) % 1 - .5;
    p.setXYZ(i, p.getX(i) + k * amt, p.getY(i) + k * amt * .6, p.getZ(i) - k * amt); } return g; }
function ribbon(pts, w, y) { const parts = [];
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
    parts.push(place(new THREE.PlaneGeometry(w, L).rotateX(-Math.PI / 2), (ax + bx) / 2, y, (az + bz) / 2, Math.atan2(bx - ax, bz - az)).toNonIndexed()); }
  for (const [x, z] of pts) parts.push(new THREE.CircleGeometry(w / 2, 10).rotateX(-Math.PI / 2).translate(x, y + .001, z).toNonIndexed());
  parts.forEach(g => g.deleteAttribute('uv')); return parts.length ? mergeGeometries(parts) : null; }
const flatMat = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, flatShading: true, roughness: .92, metalness: 0 }, o));
function merged(arr, mat, shadow = [false, true]) { const m = new THREE.Mesh(mergeGeometries(arr), mat); m.castShadow = shadow[0]; m.receiveShadow = shadow[1]; return m; }
function along(pts, s) { let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > 0 && acc + L >= s) { const f = (s - acc) / L; return { p: V(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f), d: V((b[0] - a[0]) / L, 0, (b[1] - a[1]) / L) }; } acc += L; }
  const a = pts.at(-2), b = pts.at(-1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: V(b[0], 0, b[1]), d: V((b[0] - a[0]) / L, 0, (b[1] - a[1]) / L) }; }
const polyLen = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
// desloca uma polilinha para o lado (+ = esquerda da direção de percurso em x/z → normal (-dz, dx))
function offsetPts(pts, d) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [p[0] - (b[1] - a[1]) / L * d, p[1] + (b[0] - a[0]) / L * d]; }); }
function polyNearest(p, pts) { let best = { d: 1e9, q: [0, 0] };
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)), q = [ax + t * dx, az + t * dz], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < best.d) best = { d, q }; } return best; }
function insidePolygon(p, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
// Teste de polígonos inclui cruzamento de arestas, mesmo quando nenhum vértice fica dentro.
function polygonsOverlap(a, b) {
  if (a.some(p => insidePolygon(p,b)) || b.some(p => insidePolygon(p,a))) return true;
  const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  for(let i=0;i<a.length;i++) for(let j=0;j<b.length;j++) {
    const p=a[i],q=a[(i+1)%a.length],r=b[j],t=b[(j+1)%b.length];
    if(cross(p,q,r)*cross(p,q,t)<-1e-8 && cross(r,t,p)*cross(r,t,q)<-1e-8) return true;
  }
  return false;
}
// The same road ribbons draw a 2.3 m sidewalk on either side of the asphalt.
// Place the whole base in that band; never move the surveyed streets to fit it.
function sidewalkPlacement(s, junction) {
  const roads = s.roads || [], candidates = [];
  for (const road of roads) {
    const near = polyNearest(junction, road.pts);
    if (near.d > 18) continue;
    const dx = junction[0] - near.q[0], dz = junction[1] - near.q[1], distance = Math.hypot(dx, dz);
    if (distance < .001) continue;
    const offset = road.w / 2 + 1.15;
    const p = [near.q[0] + dx / distance * offset, near.q[1] + dz / distance * offset];
    const clear = Math.min(...roads.map(r => polyNearest(p, r.pts).d - r.w / 2));
    if (clear >= .65 && clear <= 1.65) candidates.push({ p, clear, d: Math.hypot(p[0] - junction[0], p[1] - junction[1]) });
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0];
}
// traços ao longo de uma polilinha (faixas pintadas)
function dashes(pts, len, gap, w, y, color) { const out = []; let s = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
    for (let t = s; t < L; t += len + gap) { const l = Math.min(len, L - t); if (l < .2) continue; const m = t + l / 2;
      out.push(tint(place(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), ax + (bx - ax) * m / L, y, az + (bz - az) * m / L, Math.atan2(bx - ax, bz - az)), color)); }
    s = 0; } return out; }

/* ---------- modelos do Blender (work/blender, blender-object-bundle) ---------- */
const MODEL_NAMES = ['poste', 'poste_globo', 'bodega', 'casa_nordeste', 'sobrado', 'casa_varanda', 'casuarina', 'casuarina_b', 'copa_larga', 'copa_larga_b',
  'arvore_sombra', 'coreto', 'barraca', 'barraca_b', 'banca', 'gradil', 'totem', 'sensor', 'carro'];
const GLOW = /^(Led|Lamp|Bulb|Lens)/;
function prepModel(root) {
  root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root), c = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0));
  const shift = new THREE.Matrix4().makeTranslation(-c.x, 0, -c.z), parts = [];
  root.traverse(o => { if (!o.isMesh) return; const m = o.material, glow = GLOW.test(m.name || '');
    const mat = new THREE.MeshStandardMaterial({ color: m.color, flatShading: true, roughness: .82, metalness: Math.min(.4, m.metalness || 0),
      emissive: glow ? m.color : 0x000000, emissiveIntensity: glow ? (/^Led/.test(m.name || '') ? .7 : 1.6) : 0 });
    mat.name = m.name || ''; parts.push({ geo: o.geometry, mat, mtx: shift.clone().multiply(o.matrixWorld) }); });
  return { parts, size };
}
function loadModels(base) {
  const dl = new DRACOLoader().setDecoderPath(new URL('assets/draco/', document.baseURI).href), gl = new GLTFLoader().setDRACOLoader(dl);
  return Promise.all(MODEL_NAMES.map(n => gl.loadAsync(base + n + '.gltf.json').then(g => [n, prepModel(g.scene)]))).then(Object.fromEntries);
}

/* ---------- pessoas low poly com rosto ---------- */
const SKIN = [0xf1c7a5, 0xd9a07a, 0xb97850, 0x8d5a3b, 0x5f3b26];
const HAIR = [0x1b1410, 0x3b2516, 0x6b4423, 0x151515, 0xa0692f];
const SHIRT = [0x2f6fb3, 0xd8573e, 0x3c9a6b, 0xe3b23c, 0x7a4fb0, 0xe8e2d6, 0x23395b, 0xc94f7c, 0x4f8f9a];
const PANTS = [0x2b3442, 0x3a2f2a, 0x1f2a3a, 0x50565e, 0x6b5a45];
let PERSON_ASSET = null;
function makePerson(child) {
  const g = new THREE.Group(), mats = [], bones = {};
  const palette = { skin: pick(SKIN), shirt: pick(SHIRT), pants: pick(PANTS), hair: pick(HAIR), shoe: 0x292a2c, sole: 0xa49c88, eye: 0x201b19, lip: 0x803e32, bag: pick([0x3b4d3c, 0x4d3d31, 0x313c50]) };
  const material = Object.fromEntries(Object.entries(palette).map(([key, color]) => { const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .86 }); mats.push(m); return [key, m]; }));
  if (PERSON_ASSET) {
    for (const [key, part] of Object.entries(PERSON_ASSET.parts)) { const bone = new THREE.Group(); bone.position.fromArray(part.pivot); bones[key] = bone; (part.parent ? bones[part.parent] : g).add(bone); }
    for (const item of PERSON_ASSET.meshes) {
      if (!item.geometry) { item.geometry = new THREE.BufferGeometry(); item.geometry.setAttribute('position', new THREE.Float32BufferAttribute(item.position, 3)); item.geometry.setAttribute('normal', new THREE.Float32BufferAttribute(item.normal, 3)); }
      const mesh = new THREE.Mesh(item.geometry, material[item.material]); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.shared = true; bones[item.part].add(mesh);
    }
  }
  g.scale.setScalar(child ? .72 : .98 + rnd() * .04);
  const joint = key => bones[key] || new THREE.Group();
  return { g, legs: [joint('legL'), joint('legR')], knees: [joint('shinL'), joint('shinR')], arms: [joint('armL'), joint('armR')], elbows: [joint('forearmL'), joint('forearmR')], mats };
}

function makeDog() {
  const g = new THREE.Group(), fur = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, flatShading: true, roughness: .9 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a2018, flatShading: true });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.26, .24, .62), fur); body.position.y = .42; g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .22), fur); head.position.set(0, .58, .38); g.add(head);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(.11, .09, .12), dark); snout.position.set(0, .54, .53); g.add(snout);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.05, .11, 4), dark); e.position.set(sx * .07, .72, .34); g.add(e); }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .3, 5), fur); tail.position.set(0, .55, -.38); tail.rotation.x = -.8; g.add(tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const p = new THREE.Group(); p.position.set(sx * .09, .32, sz * .22);
    p.add(new THREE.Mesh(new THREE.BoxGeometry(.07, .32, .07).translate(0, -.16, 0), fur)); g.add(p); return p; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, legs };
}

/* ---------- cena ---------- */
export function createScene(canvas, opts = {}) {
  const manual = !!opts.manual;
  const cinematic = manual || opts.quality === 'cinematic';
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: manual });
  ren.setPixelRatio(Math.min(devicePixelRatio, cinematic ? 1.75 : 1.25)); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.shadowMap.autoUpdate = cinematic;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 1, .9, 700);
  { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#010205'); gr.addColorStop(.5, '#04060c'); gr.addColorStop(.8, '#0c0f1a'); gr.addColorStop(1, '#22202a'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
  scene.fog = new THREE.FogExp2(0x06070c, .03);
  { const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = Math.random() * 6.283, u = .2 + Math.random() * .75, r = 420;
      pos[i * 3] = Math.cos(t) * Math.sqrt(1 - u * u) * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(t) * Math.sqrt(1 - u * u) * r; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.1, sizeAttenuation: false, fog: false }))); }
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(9, 24), new THREE.MeshBasicMaterial({ color: 0xfff2d6, fog: false })); moonDisc.visible = false; scene.add(moonDisc);

  const composer = new EffectComposer(ren); composer.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .85, .55, .72); composer.addPass(bloom); composer.addPass(new OutputPass());
  const hemi = new THREE.HemisphereLight(0x5a6a9a, 0x0a0a10, .16); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9fb0e0, .1); moon.castShadow = true;
  moon.shadow.mapSize.set(manual ? 4096 : cinematic ? 2048 : 1024, manual ? 4096 : cinematic ? 2048 : 1024); Object.assign(moon.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 300 }); moon.shadow.bias = -.0005;
  scene.add(moon, moon.target);
  const world = new THREE.Group(), dyn = new THREE.Group(); scene.add(world, dyn);

  /* totem com a rosa do SR1 */
  const totem = new THREE.Group(); scene.add(totem);
  const DY = 2.2, DZ = .09;                       // centro do mostrador no totem modelado no Blender
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x58c4f6, emissiveIntensity: .7 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.505, .014, 8, 64), ringMat); ring.position.set(0, DY, DZ + .005); totem.add(ring);
  const dialC = document.createElement('canvas'); dialC.width = dialC.height = 1024;
  const dialTex = new THREE.CanvasTexture(dialC); dialTex.colorSpace = THREE.SRGBColorSpace; dialTex.anisotropy = 8;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(.5, 64), new THREE.MeshStandardMaterial({ map: dialTex, emissiveMap: dialTex, emissive: 0xffffff, emissiveIntensity: .24, roughness: .45 }));
  dial.position.set(0, DY, DZ); totem.add(dial);
  const ns = new THREE.Shape(); ns.moveTo(0, .45); ns.lineTo(.036, .02); ns.lineTo(.02, -.1); ns.lineTo(-.02, -.1); ns.lineTo(-.036, .02); ns.closePath();
  const needle = new THREE.Mesh(new THREE.ExtrudeGeometry(ns, { depth: .018, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 }),
    new THREE.MeshStandardMaterial({ color: 0xf2f4f7, metalness: .55, roughness: .3, emissive: 0xffffff, emissiveIntensity: .08 }));
  const pivot = new THREE.Group(); pivot.position.set(0, DY, DZ + .012); pivot.add(needle); totem.add(pivot);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .05, 16), new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: .9, roughness: .2 })); hub.rotation.x = Math.PI / 2; hub.position.set(0, DY, DZ + .04); totem.add(hub);
  const totemLight = new THREE.PointLight(0xffe2b0, 1.4, 6, 2); totemLight.position.set(0, 1.9, 1.3); totem.add(totemLight);
  // O mostrador usa as posições fixas da arte do Atlas; ruas têm seus próprios rumos.
  const dialAngles = [-Math.PI / 2, 0, Math.PI / 2];
  let roseImg = null, routeTh = [-.9, 0, .9];
  function drawDial() { const g = dialC.getContext('2d'), c = 512; g.fillStyle = '#101318'; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3;
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r1 = i % 6 ? 480 : 462; g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * 498, c - Math.cos(a) * 498); g.stroke(); }
    if (roseImg) g.drawImage(roseImg, c - 350, c - 350, 700, 700);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px "Archivo", sans-serif';
    ROUTES.forEach((r, i) => { const radius = i === 1 ? 337 : 381, x = c + Math.sin(dialAngles[i]) * radius, y = c - Math.cos(dialAngles[i]) * radius; g.fillStyle = '#f5e8d0'; g.fillText(r.k, x, y); });
    dialTex.needsUpdate = true; }
  { const img = new Image(); img.onload = () => { roseImg = img; document.fonts.ready.then(drawDial); }; img.src = opts.rose || 'assets/rosa.png'; }

  const pool = Array.from({ length: 6 }, (_, i) => { const p = makePerson(i === 3); p.g.visible = false; scene.add(p.g); return p; });
  const dog = makeDog(); dog.g.visible = false; scene.add(dog.g);
  /* visão do sensor (radar mmWave, estudo): nuvem de pontos, zona, rastreamento e classificação, como no visualizador da TI */
  const SV_N = 220, svPos = new Float32Array(SV_N * 3), svCol = new Float32Array(SV_N * 3);
  const svGeo = new THREE.BufferGeometry(); svGeo.setAttribute('position', new THREE.BufferAttribute(svPos, 3)); svGeo.setAttribute('color', new THREE.BufferAttribute(svCol, 3));
  const svPts = new THREE.Points(svGeo, new THREE.PointsMaterial({ size: .11, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  svPts.frustumCulled = false; scene.add(svPts);
  const svRoot = new THREE.Group(); scene.add(svRoot);
  const labelTex = (txt, col) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(8,12,14,.82)'; g.fillRect(0, 22, 512, 84); g.fillStyle = col; g.fillRect(0, 22, 10, 84);
    g.font = '700 50px "Archivo", sans-serif'; g.fillStyle = '#f4f1ea'; g.textBaseline = 'middle'; g.fillText(txt, 30, 66); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  function svBox(w, h, l, col) { const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, l)), new THREE.LineBasicMaterial({ color: col, transparent: true, fog: false })); m.visible = false; return m; }
  const svObjs = [0, 1, 2].map(i => { const box = svBox(.62, 1.86, .62, 0x3ed68c), lab = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, fog: false }));
    lab.scale.set(1.6, .4, 1); lab.visible = false; const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 40 }, () => V())), new THREE.LineBasicMaterial({ color: 0x3ed68c, transparent: true, fog: false }));
    trail.visible = false; trail.frustumCulled = false; svRoot.add(box, lab, trail); return { box, lab, trail, hist: [], kind: '' }; });
  const labCache = {}, LABT = (t, c) => labCache[t] || (labCache[t] = labelTex(t, c));
  const dashMat = new THREE.LineDashedMaterial({ color: 0xc9c4b8, dashSize: .08, gapSize: .06, transparent: true, fog: false });
  const lampHeadM = new THREE.MeshStandardMaterial({ color: 0x23262f, flatShading: true, metalness: .5, roughness: .4 });
  const bulbOn = new THREE.MeshBasicMaterial({ color: C(0xffcf8a).multiplyScalar(3) }), bulbOff = new THREE.MeshStandardMaterial({ color: 0x3a3a3a });
  const glareCache = {};
  const glareM = c => glareCache[c] || (glareCache[c] = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,255,255,.65)'); gr.addColorStop(.4, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: C(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); })());
  const coneG = new THREE.CylinderGeometry(.14, 2.6, 4.4, 24, 1, true);
  const coneM = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#444'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    return new THREE.MeshBasicMaterial({ color: 0xdfe6f5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, alphaMap: new THREE.CanvasTexture(c), opacity: .045 }); })();

  /* ---------- construção do cenário ---------- */
  let foliage = [], hemiBase = .16;
  let site = null, sensors = [], tracks = [], walkers = [], routes = [], approach = [], J = V(), fwd = V(0, 0, -1), right = V(1, 0, 0);
  function clear(gr) { while (gr.children.length) { const o = gr.children.pop(); o.traverse?.(c => { if (!c.userData.shared) c.geometry?.dispose?.(); }); } }
  // instâncias de um modelo do Blender: list = [{ x, z, ry, s, y }]; frente do modelo = +Z local
  let MODELS = null, coherence = {};
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
  function inst(name, list, o = {}) { const M = MODELS?.[name]; if (!M || !list.length) return [];
    return M.parts.map(p => { const mat = o.off && p.mat.emissiveIntensity > 0 ? Object.assign(p.mat.clone(), { emissiveIntensity: 0 }) : p.mat;
      const im = new THREE.InstancedMesh(p.geo, mat, list.length); im.userData.shared = true;
      list.forEach((t, i) => { _q.setFromEuler(_e.set(0, t.ry || 0, 0)); const sc = t.s || 1; _m.compose(V(t.x, t.y || 0, t.z), _q, V(t.sx ?? sc, t.sy ?? sc, t.sz ?? sc)); im.setMatrixAt(i, _m.clone().multiply(p.mtx)); });
      im.castShadow = o.shadow !== false; im.receiveShadow = true; im.frustumCulled = false; (o.into || world).add(im);
      if (/^Leaf/.test(p.mat.name) && !foliage.includes(p.mat)) foliage.push(p.mat); return im; }); }
  const nearRoute = (p, d) => routes.some(r => { for (let i = 0; i < r.length - 1; i++) { const [ax, az] = r[i], [bx, bz] = r[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)); if (Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz) < d) return true; } return false; });
  function grassDetail(s) {
    const positions = [];
    const areas = (s.areas || []).filter(a => a.kind === 'grass' && (!a.circle || s.ground === 'grass'));
    if (s.ground === 'grass' && s.boundary) areas.push({ pts: s.boundary });
    for (const area of areas) {
      const points = area.pts, circle = area.circle;
      const x0 = circle ? circle[0] - circle[2] : Math.min(...points.map(p => p[0]));
      const x1 = circle ? circle[0] + circle[2] : Math.max(...points.map(p => p[0]));
      const z0 = circle ? circle[1] - circle[2] : Math.min(...points.map(p => p[1]));
      const z1 = circle ? circle[1] + circle[2] : Math.max(...points.map(p => p[1]));
      for (let x = x0; x < x1 && positions.length < 2200; x += .85) for (let z = z0; z < z1 && positions.length < 2200; z += .85) {
        const p = [x + rnd() * .7, z + rnd() * .7];
        if (Math.hypot(p[0] - J.x, p[1] - J.z) > 85 || nearRoute(p, 2.2)) continue;
        if (circle ? Math.hypot(p[0] - circle[0], p[1] - circle[1]) > circle[2] - .25 : !insidePolygon(p, points)) continue;
        if ((s.plazas || []).some(([px, pz, radius]) => Math.hypot(p[0] - px, p[1] - pz) < radius + .35)) continue;
        if ((s.roads || []).some(r => polyNearest(p, r.pts).d < r.w / 2 + .4)) continue;
        positions.push(p);
      }
    }
    if (!positions.length) return;
    const vertices = [];
    for (let blade = 0; blade < 3; blade++) {
      const a = blade * Math.PI / 3, dx = Math.cos(a) * .07, dz = Math.sin(a) * .07;
      vertices.push(-dx, 0, -dz, dx, 0, dz, .035, .25 + blade * .035, .02);
    }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.computeVertexNormals();
    const grass = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 1 }), positions.length);
    const transform = new THREE.Object3D();
    positions.forEach(([x, z], i) => { transform.position.set(x, s.ground === 'grass' ? .04 : .225, z); transform.rotation.y = rnd() * Math.PI; transform.scale.setScalar(.7 + rnd() * .8); transform.updateMatrix(); grass.setMatrixAt(i, transform.matrix); grass.setColorAt(i, C(pick([0x587534, 0x87994c, 0x668444, 0x98a461]))); });
    grass.name = 'grama_instanciada'; grass.receiveShadow = true; grass.computeBoundingSphere(); world.add(grass);
  }
  function build(s) {
    coherence = { surveyedBuildings: (s.bldgs || []).length, frontageLots: (s.lots || []).length, fullAssets: 0, preventedOverlaps: 0, detailedFacades: 0, roofClosures: 0, trees: 0, rejectedTrees: 0, benches: 0, people: pool.length, omittedUnsurveyedHouses: s.bldgs?.length ? (s.houses || []).length : 0 };
    seed = s.name.length * 97; clear(world); clear(dyn); site = s; routes = s.routes; approach = s.approach;
    J = V(approach.at(-1)[0], 0, approach.at(-1)[1]); const a0 = approach.at(-2); fwd = V(J.x - a0[0], 0, J.z - a0[1]).normalize(); right = V(-fwd.z, 0, fwd.x);
    const isPark = s.ground === 'grass'; hemiBase = isPark ? .34 : .18;
    world.add(merged([tint(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), isPark ? 0x4a4858 : 0x5f605b)], flatMat()));
    if (s.boundary) {
      world.add(merged([tint(new THREE.ShapeGeometry(new THREE.Shape(s.boundary.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, .03, 0), 0x2f5a44)], flatMat()));
      // Street View (Rua do Futuro): gradil verde ~1,9 m sobre mureta de concreto clara
      const fence = [], wall = [];
      for (let i = 0; i < s.boundary.length; i++) { const a = s.boundary[i], b = s.boundary[(i + 1) % s.boundary.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]);
        let run = null; const flush = t => { if (run !== null && t - run > .3) { const m = (run + t) / 2, cx = a[0] + (b[0] - a[0]) * m / L, cz = a[1] + (b[1] - a[1]) * m / L;
            wall.push(tint(place(new THREE.BoxGeometry(.3, .45, t - run).translate(0, .225, 0), cx, 0, cz, ry), 0xbdb6a4));
            for (const y of [.62, 1.86]) fence.push(tint(place(new THREE.BoxGeometry(.05, .05, t - run).translate(0, y, 0), cx, 0, cz, ry), 0x2d5a3c)); } run = null; };
        for (let t = 0; t < L; t += .5) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
          if (nearApproach(x, z)) { flush(t); continue; } if (run === null) run = t;
          fence.push(tint(new THREE.BoxGeometry(.035, 1.45, .035).translate(x, 1.18, z), 0x2d5a3c)); }
        flush(L); }
      world.add(merged(fence, flatMat({ metalness: .3, roughness: .6 }))); world.add(merged(wall, flatMat()));
      const gate = []; for (const sd of [-1, 1]) { const g0 = along(approach, polyLen(approach) - 20).p.addScaledVector(right, sd * 2.6); gate.push(tint(new THREE.BoxGeometry(.5, 2.4, .5).translate(g0.x, 1.2, g0.z), 0xd9d0b8)); }
      world.add(merged(gate, flatMat(), [true, true]));
      const gc = along(approach, polyLen(approach) - 20).p, gl = new THREE.SpotLight(0xffd9a8, 45, 22, Math.PI * .42, .6, 1.6); gl.position.set(gc.x, 4.2, gc.z); gl.target.position.set(gc.x, 0, gc.z); world.add(gl, gl.target);
      for (const sd of [-1, 1]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshBasicMaterial({ color: C(0xffe2b8).multiplyScalar(3) })); b.position.copy(gc).addScaledVector(right, sd * 2.6).setY(2.62); world.add(b); } }
    const asph = [], lanes = [], paths = [];
    for (const r of s.roads || []) { const g = ribbon(r.pts, r.w, .02); if (g) asph.push(g);
      if (r.w >= 8) for (let i = 0; i < r.pts.length - 1; i++) { const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1], L = Math.hypot(bx - ax, bz - az);
        for (let t = 1; t < L - 1; t += 6) lanes.push(tint(place(new THREE.PlaneGeometry(.14, 2.4).rotateX(-Math.PI / 2), ax + (bx - ax) * t / L, .035, az + (bz - az) * t / L, Math.atan2(bx - ax, bz - az)), 0xd8d4c4)); } }
    // Street View: na Jaqueira, as rotas são de piso intertravado cinza; a pista de cooper é asfalto com bordas brancas e eixo amarelo
    const track = [], paint = [];
    for (const p of (isPark ? [...s.routes, s.approach] : [])) { const g = ribbon(p, 3.2, .045); if (g) paths.push(g); }
    for (const p of s.paths || []) { const g = ribbon(p, 4, .04); if (g) track.push(g);
      for (const sd of [-1.8, 1.8]) paint.push(...dashes(offsetPts(p, sd), 40, 0, .1, .052, 0xd8d4c4));
      paint.push(...dashes(p, 1.6, 1.6, .1, .052, 0xd9a52b)); }
    // San Martin: calçadas estreitas de concreto entre as casas e a rua; Jaqueira: ciclofaixa vermelha na Rua do Futuro
    const walk = [];
    if (!isPark) for (const r of s.roads || []) { const g = ribbon(r.pts, r.w + 4.6, .012); if (g) walk.push(g); }
    if (isPark && s.roads?.[0]) paint.push(tint(ribbon(offsetPts(s.roads[0].pts, s.roads[0].w / 2 - 1.1), 1.8, .03), 0x8f2f2c));
    if (walk.length) world.add(merged([tint(mergeGeometries(walk), 0x5f5c57)], flatMat({ polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })));
    if (asph.length) world.add(merged([tint(mergeGeometries(asph), 0x353937)], flatMat({ roughness: .91 })));
    if (lanes.length) world.add(merged(lanes, flatMat()));
    if (paths.length) world.add(merged([tint(mergeGeometries(paths), 0x7f7c76)], flatMat()));
    if (track.length) world.add(merged([tint(mergeGeometries(track), 0x34353f)], flatMat({ roughness: .6 })));
    if (paint.length) world.add(merged(paint, flatMat()));
    const greens = [];
    // Street View: a ilha do giradouro é de chão batido/areia sob as árvores, com meio-fio, gradil baixo e um coreto de telha no meio
    for (const a of s.areas || []) greens.push(tint(a.circle ? new THREE.CylinderGeometry(a.circle[2], a.circle[2], .22, 48).translate(a.circle[0], .11, a.circle[1])
      : new THREE.ExtrudeGeometry(new THREE.Shape(a.pts.map(([x, z]) => new THREE.Vector2(x, z))), { depth: .22, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, .22, 0), a.circle && !isPark ? 0x5a5143 : 0x2f5a44));
    if (greens.length) world.add(merged(greens, flatMat()));
    const grassSeed = seed; grassDetail(s); seed = grassSeed;
    const gazebo = !isPark ? (s.gazebo || [3, -12, 1]) : null;
    if (!isPark) { world.add(merged([tint(ribbon(s.routes[1].slice(1, 5), 2.6, .24), 0x8f8576)], flatMat()));
      const isl = s.areas.find(a => a.circle)?.circle || [0, 0, 31];
      // Street View: gradil baixo verde em segmentos de 3 m na borda da ilha (aberto onde passam as rotas)
      const rr = isl[2] - .5, nSeg = Math.floor(2 * Math.PI * rr / 3.02), rails = [];
      for (let k = 0; k < nSeg; k++) { const a = (k + .5) / nSeg * 2 * Math.PI, x = isl[0] + Math.cos(a) * rr, z = isl[1] + Math.sin(a) * rr;
        if (nearRoute([x, z], 2.4)) continue; rails.push({ x, z, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
      inst('gradil', rails, { shadow: false });
      // Bancos de madeira/ferro sob a arborização, como nos enquadramentos de referência.
      const benches=[];
      for(const a of [2.5,3.6,.4,1.3]) {
        const x=isl[0]+Math.cos(a)*(isl[2]-7),z=isl[1]+Math.sin(a)*(isl[2]-7);
        if(nearRoute([x,z],3.1) || Math.hypot(x-gazebo[0],z-gazebo[1])<6) continue;
        const ry=Math.atan2(-Math.cos(a),-Math.sin(a));
        const part=(g,c)=>benches.push(tint(place(g,x,.23,z,ry),c));
        for(let k=0;k<4;k++) part(new THREE.BoxGeometry(1.8,.055,.10).translate(0,.46,-.18+k*.12),0x806f55);
        for(let k=0;k<3;k++) part(new THREE.BoxGeometry(1.8,.095,.055).translate(0,.72+k*.11,-.23),0x806f55);
        for(const side of [-.66,.66]) {part(new THREE.BoxGeometry(.065,.47,.46).translate(side,.235,0),0x343e36);part(new THREE.BoxGeometry(.055,.67,.055).translate(side,.64,-.23),0x343e36);}
        coherence.benches++;
      }
      if(benches.length)world.add(merged(benches,flatMat(),[true,true]));
      // coreto octogonal de telha (modelado no Blender a partir do Street View)
      inst('coreto', [{ x: gazebo[0], z: gazebo[1], ry: .2, y: .2, s: gazebo[2] || 1 }]);
      // largos circulares pavimentados da praça (satélite 2025)
      if (s.plazas) world.add(merged(s.plazas.map(([x, z, r]) => tint(new THREE.CylinderGeometry(r, r, .05, 28).translate(x, .245, z), 0x8f8a7e)), flatMat()));
      // barracas de zinco na borda da ilha, viradas para fora (comércio fechado à noite)
      const shacks = [];
      for (let k = 0; k < 24 && shacks.length < 3; k++) { const a = k / 24 * 6.283 + .3, x = isl[0] + Math.cos(a) * (isl[2] - 3.4), z = isl[1] + Math.sin(a) * (isl[2] - 3.4);
        if (nearRoute([x, z], 6) || Math.hypot(x - gazebo[0], z - gazebo[1]) < 9 || Math.hypot(x - J.x, z - J.z) < 14) continue; k += 5;
        shacks.push({ x, z, ry: Math.atan2(Math.cos(a), Math.sin(a)) + (rnd() - .5) * .2, y: .2 }); }
      inst('barraca', shacks.filter((_, i) => i % 2 === 0)); inst('barraca_b', shacks.filter((_, i) => i % 2 === 1));
      // banca de revista verde na esquina, ao lado do totem (Street View, oeste)
      { const aJ = Math.atan2(J.z - isl[1], J.x - isl[0]); let bk = null;
        for (let da = .45; da < 2.6 && !bk; da += .15) for (const sg of [1, -1]) { const a = aJ + sg * da, x = isl[0] + Math.cos(a) * (isl[2] - 2.4), z = isl[1] + Math.sin(a) * (isl[2] - 2.4);
          if (!nearRoute([x, z], 5) && !shacks.some(q => Math.hypot(q.x - x, q.z - z) < 7)) { bk = { x, z, ry: Math.atan2(Math.cos(a), Math.sin(a)), y: .2 }; break; } }
        if (bk) inst('banca', [bk]); }
      // carros estacionados do outro lado da rua de chegada
      const cars = [];
      for (const f of [.3, .55, .72]) { const { p, d } = along(approach, polyLen(approach) * f), n = V(-d.z, 0, d.x);
        const c = p.clone().addScaledVector(n, -8.2); cars.push({ x: c.x, z: c.z, ry: Math.atan2(d.x, d.z) + (f > .5 ? Math.PI : 0) }); }
      inst('carro', cars); }
    // árvores
    const trunks = [], crowns = [], fronds = [], dirt = [], spots = [...s.trees], casuL = [], broadA = [], broadB = [], hero = [];
    for (const z of s.treeZones || []) for (let i = 0; i < z.n; i++) { const a = rnd() * 6.283, r = z.ring[0] + rnd() * (z.ring[1] - z.ring[0]); spots.push([z.circle[0] + Math.cos(a) * r, z.circle[1] + Math.sin(a) * r]); }
    if (!isPark) for (const a of s.areas) if (a.pts) { const cx = a.pts.reduce((u, p) => u + p[0], 0) / a.pts.length, cz = a.pts.reduce((u, p) => u + p[1], 0) / a.pts.length; for (let i = 0; i < 3; i++) spots.push([cx + (rnd() - .5) * 8, cz + (rnd() - .5) * 8]); }
    // Street View: San Martin = casuarinas altas e finas + algumas copas largas; Jaqueira = gameleiras e mangueiras de copa larga, raízes aéreas, chão de terra embaixo
    for (const [x, z] of spots) {
      if (!isPark && ((s.bldgs || []).some(b => insidePolygon([x,z],b.pts)) || (s.roads || []).some(r => polyNearest([x,z],r.pts).d < r.w/2+.65))) { coherence.rejectedTrees++; continue; }
      if (nearRoute([x, z], 2.6) || Math.hypot(x - J.x, z - J.z) < 5) continue;
      if (gazebo && Math.hypot(x - gazebo[0], z - gazebo[1]) < 7.5) continue; if (s.plazas && s.plazas.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < pr + 1.5)) continue;
      coherence.trees++;
      const u = rnd(), palm = u < (isPark ? .08 : .025), casu = !isPark && !palm && u < .68;
      if (palm) { const h = 9 + rnd() * 5; trunks.push(tint(new THREE.CylinderGeometry(.14, .2, h, 5).translate(x, h / 2, z), 0x6b5a48));
        for (let k = 0; k < 7; k++) fronds.push(tint(place(new THREE.ConeGeometry(.5, 3.4, 3).rotateZ(Math.PI / 2).translate(1.7, 0, 0).rotateZ(-.35), x, h, z, k / 7 * 6.283 + rnd()), pick([0x3f7a4c, 0x4c8a52, 0x356b45])));
        continue; }
      if (casu && (nearRoute([x, z], 3.2) || Math.hypot(x - J.x, z - J.z) < 9)) { coherence.trees--; continue; }
      if (casu) { casuL.push({ x, z, ry: rnd() * 6.283, s: .85 + rnd() * .35 }); continue; }
      { const dJ = Math.hypot(x - J.x, z - J.z), near = nearRoute([x, z], 6.5);
        if (dJ < (isPark ? 120 : 95)) { if (dJ < (isPark ? 17 : 12)) { coherence.trees--; continue; }
          const sc = (isPark ? .78 + rnd() * .38 : .52 + rnd() * .14) * (near ? .72 : 1);
          if (isPark && hero.length < 5 && dJ < 45 && !near) hero.push({ x, z, ry: rnd() * 6.283, s: 1.05 + rnd() * .2 });
          else (rnd() < .5 ? broadA : broadB).push({ x, z, ry: rnd() * 6.283, s: sc });
          if (isPark) dirt.push(tint(new THREE.CircleGeometry(4.4 * sc, 7).rotateX(-Math.PI / 2).rotateY(rnd() * 3).translate(x, .036 + rnd() * .004, z), pick([0x55493a, 0x5d5040, 0x4e4436])));
          continue; } }
      const h = isPark ? 4.6 + rnd() * 2 : 3.5 + rnd() * 2, s2 = (isPark ? 3.6 + rnd() * 2.8 : 2.4 + rnd() * 1.6) * (nearRoute([x, z], 6.5) ? .7 : 1), tr = isPark ? .32 + s2 * .05 : .22;
      if (Math.hypot(x - J.x, z - J.z) < s2 * 1.5 + 12) { coherence.trees--; continue; }
      trunks.push(tint(jitter(new THREE.CylinderGeometry(tr * .7, tr, h + s2 * .3, 6), .08).translate(x, (h + s2 * .3) / 2, z), 0x4a3a2c));
      const base = pick([0x2f6a4c, 0x3a7a52, 0x285c46, 0x417f4f, 0x2d5f3f]);
      for (let k = 0; k < (isPark ? 5 : 3); k++) { const o = k ? [(rnd() - .5) * s2 * 1.3, (rnd() - .3) * s2 * .35, (rnd() - .5) * s2 * 1.3] : [0, 0, 0], sk = k ? .55 + rnd() * .3 : 1;
        crowns.push(tint(jitter(new THREE.IcosahedronGeometry(s2 * sk, 0), .3).scale(1, isPark ? .6 : .82, 1).translate(x + o[0], h + s2 * .5 + o[1], z + o[2]), C(base).offsetHSL(0, 0, (rnd() - .5) * .06))); }
      if (isPark) { dirt.push(tint(new THREE.CircleGeometry(s2 * .95, 7).rotateX(-Math.PI / 2).rotateY(rnd() * 3).translate(x, .036 + rnd() * .004, z), pick([0x55493a, 0x5d5040, 0x4e4436])));
        if (rnd() < .22) for (let k = 0; k < 5; k++) { const a = rnd() * 6.283, d = tr + .4 + rnd() * 1.3, rh = h + s2 * .1;
          trunks.push(tint(new THREE.CylinderGeometry(.04, .07, rh, 4).translate(x + Math.cos(a) * d, rh / 2, z + Math.sin(a) * d), 0x3e3126)); } } }
    foliage = []; for (const arr of [crowns, fronds]) if (arr.length) { const m = merged(arr, flatMat(), [true, true]); foliage.push(m.material); world.add(m); }
    inst('casuarina', casuL.filter((_, i) => i % 2 === 0)); inst('casuarina_b', casuL.filter((_, i) => i % 2 === 1));
    inst('copa_larga', broadA); inst('copa_larga_b', broadB); inst('arvore_sombra', hero);
    if (trunks.length) world.add(merged(trunks, flatMat(), [true, true]));
    if (dirt.length) world.add(merged(dirt, flatMat()));
    // casas, torres, quiosques
    const body = [], roofs = [], winLit = [], winDark = [];
    // Street View (entorno da San Martin): casas e lojas térreas coladas na calçada, platibanda reta, portas de enrolar, toldos de zinco, barrado escuro, cores saturadas e gastas
    const FAC = [0xc9c6af, 0x92af9d, 0xd6ccb4, 0xb8ad9e, 0xa2b5bb, 0xc4bdb0, 0x87a18d, 0xc5b49a, 0xe2ddd2, 0xb4b99c];
    const metal = [], HOUSE_GLB = ['casa_nordeste', 'sobrado', 'sobrado', 'bodega', 'casa_varanda', 'casa_nordeste'], hl = {}, assetFootprints = [];
    // Fachadas ilustrativas; o contorno e a altura das paredes continuam vindo do ESIG.
    for (const lo of s.lots || []) { if (!MODELS) break;
      const n = Math.max(1, Math.round(lo.w / 8.6)), wi = lo.w / n, fx = Math.cos(lo.rot), fz = -Math.sin(lo.rot), nv = V(Math.sin(lo.rot), 0, Math.cos(lo.rot));
      for (let k = 0; k < n; k++) {
        const nm = lo.pav >= 2 ? 'sobrado' : /MISTO|COMERCIAL|LOJA/.test(lo.tipo || '') ? 'bodega' : lo.depth > 14 ? 'casa_varanda' : 'casa_nordeste';
        const M = MODELS[nm]; if (!M) continue;
        const sx = Math.min(1.05, (wi - .15) / M.size.x), sz = Math.min(sx, Math.max(2, lo.depth - .4) / M.size.z), off = (k + .5) * wi - lo.w / 2;
        const c = V(lo.m[0] + fx * off, 0, lo.m[1] + fz * off).addScaledVector(nv, -M.size.z * sz / 2 + .2);
        // Não desenhar dois edifícios completos sobre a mesma implantação.
        const hx = M.size.x * sx / 2, hz = M.size.z * sz / 2;
        const corners = [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b]) => [c.x + fx*a*hx + nv.x*b*hz, c.z + fz*a*hx + nv.z*b*hz]);
        const parcel = [[-1,0],[-1,1],[1,1],[1,0]].map(([a,b]) => [lo.m[0]+fx*a*lo.w/2-nv.x*b*lo.depth,lo.m[1]+fz*a*lo.w/2-nv.z*b*lo.depth]);
        const overlaps = (s.bldgs || []).some(b => polygonsOverlap(parcel, b.pts)) || assetFootprints.some(p => polygonsOverlap(corners,p));
        if (overlaps) coherence.preventedOverlaps++; else coherence.fullAssets++;
        if (!overlaps) { assetFootprints.push(corners); (hl[nm] ||= []).push({ x: c.x, z: c.z, ry: lo.rot, sx, sy: sx, sz }); }
      }
    }
    if (s.bldgs) { const walls = [], tops = [];
      for (const [buildingIndex,b] of s.bldgs.entries()) {
        // x,-z seguido de -90 graus preserva o footprint e deixa a face superior voltada para cima.
        const sh = new THREE.Shape(b.pts.map(([x, z]) => new THREE.Vector2(x, -z)));
        walls.push(tint(new THREE.ExtrudeGeometry(sh, { depth: b.h, bevelEnabled: false }).rotateX(-Math.PI / 2), FAC[buildingIndex % FAC.length]));
        tops.push(tint(new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, b.h, 0), 0x858178)); coherence.roofClosures++;
        // Acabamento acompanha o perímetro real; fachadas genéricas, não levantamento individual dos imóveis.
        const centroid = b.pts.reduce((v,p) => [v[0]+p[0]/b.pts.length,v[1]+p[1]/b.pts.length],[0,0]);
        const lot = (s.lots || []).reduce((best,lo) => !best || Math.hypot(lo.m[0]-centroid[0],lo.m[1]-centroid[1]) < best.d ? {lo,d:Math.hypot(lo.m[0]-centroid[0],lo.m[1]-centroid[1])} : best, null)?.lo;
        const lotDistance = lot ? Math.hypot(lot.m[0]-centroid[0],lot.m[1]-centroid[1]) : Infinity;
        const floors = Math.max(1, Math.min(3, (lotDistance < 20 ? lot?.pav : 0) || Math.round(b.h / 3.2)));
        const commercial = lotDistance < 20 && /MISTO|COMERCIAL|LOJA/.test(lot?.tipo || '');
        for (let j = 0; j < b.pts.length; j++) {
          const a = b.pts[j], q = b.pts[(j+1)%b.pts.length], len = Math.hypot(q[0]-a[0],q[1]-a[1]); if (len < .4) continue;
          const x=(a[0]+q[0])/2,z=(a[1]+q[1])/2,ry=Math.atan2(-(q[1]-a[1]),q[0]-a[0]);
          const edge = (geo,col,arr=body) => arr.push(tint(place(geo,x,0,z,ry),col));
          edge(new THREE.BoxGeometry(len+.04,.26,.17).translate(0,b.h+.23,0),0xc5bba5,roofs);
          const road = (s.roads || []).reduce((best,r) => { const n=polyNearest([x,z],r.pts); return !best || n.d < best.d ? n : best; },null);
          if (!road || road.d > 17 || len < 2.2) continue;
          const normal=V(Math.sin(ry),0,Math.cos(ry)), side=(road.q[0]-x)*normal.x+(road.q[1]-z)*normal.z >= 0 ? 1 : -1;
          const facePoint=[x+normal.x*side*.3,z+normal.z*side*.3];
          if (insidePolygon(facePoint,b.pts)) continue;
          coherence.detailedFacades++;
          const face = side*.10, bays=Math.max(1,Math.floor(len/3)), spacing=len/bays;
          edge(new THREE.BoxGeometry(len,.19,.12).translate(0,.18,face),0x6b6c65);
          edge(new THREE.BoxGeometry(len,.13,.12).translate(0,Math.min(b.h-.2,2.65),face),0xd5cbb4);
          if (commercial && len > 3.5) {
            const aw=Math.min(len-.2,7.2), y=Math.min(2.65,b.h-.3);
            edge(new THREE.BoxGeometry(aw,.08,1.05).rotateX(side*.12).translate(0,y,face+side*.48),0x777e76,metal);
            edge(new THREE.BoxGeometry(aw,.25,.08).translate(0,y-.12,face+side*.98),0x738b7c,metal);
          }
          for (let k=0;k<bays;k++) {
            const px=(k+.5)*spacing-len/2, width=Math.min(1.4,spacing-.4);
            if (k===0) {
              edge(new THREE.BoxGeometry(Math.min(2.3,spacing-.35),2.12,.12).translate(px,1.18,face),0x505b59,metal);
              for(let rib=0;rib<8;rib++) edge(new THREE.BoxGeometry(Math.min(2.3,spacing-.35),.025,.035).translate(px,.30+rib*.24,face+side*.075),0x75807a,metal);
            }
            for(let floor=k===0?1:0;floor<floors;floor++) {
              const y=floor*(b.h/floors)+1.55;if(y+.7>b.h)continue;
              edge(new THREE.BoxGeometry(width+.16,1.48,.11).translate(px,y,face),0xe5ddc9);
              edge(new THREE.BoxGeometry(width,1.30,.13).translate(px,y,face+side*.02),0x344f50,winDark);
              edge(new THREE.BoxGeometry(.045,1.31,.15).translate(px,y,face+side*.04),0xa6b4aa,metal);
            }
          }
        }
      }
      if (walls.length) world.add(merged(walls, flatMat(), [true, true]));
      if (tops.length) world.add(merged(tops, flatMat(), [true, true]));
    }
    for (const hs of s.houses || []) { const [hx, hz] = hs.p, hry = hs.rot + (hs.side > 0 ? Math.PI / 2 : -Math.PI / 2);
      if (s.lots) continue;
      if (MODELS && Math.hypot(hx - J.x, hz - J.z) < 95) { const nm = pick(HOUSE_GLB), M = MODELS[nm], sc = Math.min(1, 8.4 / M.size.x), n = V(Math.sin(hry), 0, Math.cos(hry));
        const c = V(hx, 0, hz).addScaledVector(n, hs.d / 2 - M.size.z * sc / 2); (hl[nm] ||= []).push({ x: c.x, z: c.z, ry: hry, s: sc }); continue; } }
    for (const nm in hl) inst(nm, hl[nm]);
    for (const hs of s.houses || []) { if (s.bldgs?.length) continue; const [x, z] = hs.p; if (s.lots ? Math.hypot(x, z) < 118 : (MODELS && Math.hypot(x - J.x, z - J.z) < 95)) continue; const floors = rnd() < .22 ? 2 : 1, h = floors * 3.2, w = hs.w - .1, d = hs.d, ry = hs.rot + (hs.side > 0 ? Math.PI / 2 : -Math.PI / 2), col = pick(FAC);
      const fx=Math.cos(ry),fz=-Math.sin(ry),nx=Math.sin(ry),nz=Math.cos(ry),footprint=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+fx*a*w/2+nx*b*d/2,z+fz*a*w/2+nz*b*d/2]);
      if ((s.bldgs || []).some(b=>polygonsOverlap(footprint,b.pts))) { coherence.preventedOverlaps++; continue; }
      coherence.fullAssets++;
      const P = (g, c, arr = body) => arr.push(tint(place(g, x, 0, z, ry), c));
      P(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), col);
      if (rnd() < .5) P(new THREE.BoxGeometry(w + .02, .9, .04).translate(0, .45, d / 2 + .01), C(col).multiplyScalar(.55));
      if (rnd() < .72) P(new THREE.BoxGeometry(w, .7, d).translate(0, h + .35, 0), C(col).multiplyScalar(.88), roofs);
      else P(new THREE.BoxGeometry(w + .3, .07, d + 1).rotateX(-.12).translate(0, h + .45, .3), 0x7d8189, metal);
      const shop = rnd() < .55;
      if (shop) { const sw = Math.min(w - 1.2, 3 + rnd() * 2.5); P(new THREE.BoxGeometry(sw, 2.5, .07).translate(0, 1.25, d / 2 + .03), pick([0x6b7079, 0x7a7f86, 0x5e646c]), metal);
        for (let k = 1; k < 6; k++) P(new THREE.BoxGeometry(sw, .03, .02).translate(0, k * .42, d / 2 + .075), 0x40444b, metal);
        if (rnd() < .6) P(new THREE.BoxGeometry(w, .05, 1.5).rotateX(.22).translate(0, 2.75, d / 2 + .7), pick([0x878c93, 0x3c6e9e, 0xa9472f, 0x8a8f72]), metal); }
      else { P(new THREE.BoxGeometry(1, 2.1, .08).translate(-w / 4, 1.05, d / 2 + .02), 0x4a3426);
        const lit = rnd() < .14; P(new THREE.BoxGeometry(1.3, 1.2, .08).translate(w / 5, 1.6, d / 2 + .02), lit ? 0xffc77a : 0x22263a, lit ? winLit : winDark);
        for (let k = -2; k <= 2; k++) P(new THREE.BoxGeometry(.03, 1.3, .03).translate(w / 5 + k * .28, 1.6, d / 2 + .09), 0x2a2c31, metal); }
      if (floors === 2) for (const wx of [-w / 4, w / 4]) { const lit = rnd() < .12; P(new THREE.BoxGeometry(1.1, 1.2, .08).translate(wx, 4.9, d / 2 + .02), lit ? 0xffc77a : 0x22263a, lit ? winLit : winDark); }
      if (rnd() < .22) P(new THREE.BoxGeometry(w, 1.6, .16).translate(0, .8, d / 2 + 1.0), C(col).multiplyScalar(.82)); }
    if (metal.length) world.add(merged(metal, flatMat({ metalness: .18, roughness: .76 }), [true, true]));
    for (const b of s.buildings || []) { if (b.pts.length < 4) continue;
      body.push(tint(new THREE.ExtrudeGeometry(new THREE.Shape(b.pts.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, z))), { depth: b.h, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, b.h, 0), b.kind === 'church' ? 0xe9e3d2 : pick(FAC))); }
    for (const t of s.towers || []) { const [x, z] = t.p; body.push(tint(new THREE.BoxGeometry(t.w, t.h, t.d).translate(x, t.h / 2, z), pick([0x8d90a6, 0xb9b4a8, 0x7f8aa0, 0xa59e94])));
      roofs.push(tint(new THREE.BoxGeometry(t.w * .4, 3, t.d * .4).translate(x, t.h + 1.5, z), 0x5b5e70));
      for (let y = 4; y < t.h - 2; y += 3.1) for (const sd of [-1, 1]) {
        for (let k = -t.w / 2 + 2; k < t.w / 2 - 1; k += 3.2) { const lit = rnd() < .12; (lit ? winLit : winDark).push(tint(new THREE.BoxGeometry(1.6, 1.4, .1).translate(x + k, y, z + sd * (t.d / 2 + .05)), lit ? 0xffc77a : 0x2a2f45)); }
        for (let k = -t.d / 2 + 2; k < t.d / 2 - 1; k += 3.2) { const lit = rnd() < .1; (lit ? winLit : winDark).push(tint(new THREE.BoxGeometry(.1, 1.4, 1.6).translate(x + sd * (t.w / 2 + .05), y, z + k), lit ? 0xffc77a : 0x2a2f45)); } } }
    for (const [x, z] of s.kiosks || []) { body.push(tint(new THREE.BoxGeometry(3, 2.4, 2.4).translate(x, 1.2, z + 2), pick([0xd8573e, 0x2f6fb3, 0xe3b23c]))); roofs.push(tint(new THREE.BoxGeometry(3.8, .15, 3.4).translate(x, 2.6, z + 2), 0xf2ead8)); }
    if (body.length) world.add(merged(body, flatMat(), [true, true]));
    if (roofs.length) world.add(merged(roofs, flatMat(), [true, true]));
    if (winDark.length) world.add(merged(winDark, flatMat({ roughness: .63 })));
    if (winLit.length) world.add(merged(winLit, flatMat({ emissive: 0xffc27a, emissiveIntensity: .7 })));
    if (s.river) world.add(merged([tint(ribbon(s.river, 60, .01), 0x1c2c4a)], flatMat({ roughness: .15, metalness: .3 })));
    // totem
    routeTh = routes.map(r => { const q = along(r, 8).p.sub(J).normalize(); return THREE.MathUtils.clamp(Math.atan2(q.dot(right), q.dot(fwd)), -1.35, 1.35); });
    const pavement = !isPark && sidewalkPlacement(s, [J.x, J.z]);
    if (pavement) {
      totem.position.set(pavement.p[0], .016, pavement.p[1]);
      totem.userData.placement = { surface: 'calcada', asphaltClearance: pavement.clear };
    } else { totem.position.copy(J).addScaledVector(fwd, 1.0); totem.userData.placement = { surface: isPark ? 'caminho' : 'sem-calcada-identificada' }; }
    totem.rotation.y = Math.atan2(-fwd.x, -fwd.z); drawDial();
    if (!totem.userData.body && MODELS) { totem.userData.body = true; inst('totem', [{ x: 0, z: 0 }], { into: totem }); }
    // postes
    const lamps = s.lamps.map(l => ({ p: V(l[0], 0, l[1]), off: !!l[2] })).sort((a, b) => a.p.distanceTo(J) - b.p.distanceTo(J));
    // Street View: na San Martin a luz vem de braços em postes de concreto da rede elétrica (~9 m, com fiação);
    // na praça e na Jaqueira, postes baixos (~4 m) com globo branco
    const poles = [], heads = [], concrete = [], wirePts = [], tops = [], posteL = [], globoL = [], globoOff = [];
    let nearbyLights = 0;
    lamps.forEach((l, i) => { const { x, z } = l.p, util = !isPark && Math.hypot(x, z) > 30;
      let lx = x, lz = z, ly = 4.9;
      if (util) { let best = { d: 1e9, q: [x, z] }; for (const r of s.roads || []) { const n = polyNearest([x, z], r.pts); if (n.d < best.d) best = n; }
        const ux = (best.q[0] - x) / (best.d || 1), uz = (best.q[1] - z) / (best.d || 1), ry = Math.atan2(ux, uz);
        // poste de concreto da rede com braço pescoço de cisne (blender-object-bundle, street_pole)
        posteL.push({ x, z, ry }); lx = x + ux * 1.36; lz = z + uz * 1.36; ly = 7.4; tops.push({ x, z, ry }); }
      else if (isPark || !util) { (l.off ? globoOff : globoL).push({ x, z, ry: rnd() * 6.283 }); ly = 4.2; }
      if (l.off || l.p.distanceTo(J) > 75) return;
      const led = util ? (i * 7) % 10 < 7 : (i * 3) % 10 < 8, lc = util ? (led ? 0xe8f0ff : 0xffb46a) : (led ? 0xfff0dc : 0xffc58a);
      const sp = new THREE.SpotLight(lc, util ? 75 : 55, util ? 24 : 18, Math.PI * (util ? .36 : .44), .6, 1.7);
      const gl = new THREE.Sprite(glareM(lc)); gl.position.set(lx, ly, lz); gl.scale.set(util ? 3.4 : 2.8, util ? 3.4 : 2.8, 1); world.add(gl); sp.position.set(lx, ly - .05, lz); sp.target.position.set(lx, 0, lz);
      sp.castShadow = i < (cinematic ? 3 : 1); if (sp.castShadow) { sp.shadow.mapSize.set(manual ? 2048 : cinematic ? 1024 : 512, manual ? 2048 : cinematic ? 1024 : 512); sp.shadow.bias = -.001; }
      if (cinematic || nearbyLights < 8) world.add(sp, sp.target);
      nearbyLights++;
      const cn = new THREE.Mesh(coneG, coneM); cn.scale.setScalar(ly / 4.9); cn.position.set(lx, ly - 2.2 * ly / 4.9, lz); world.add(cn); });
    // fiação: cada poste liga aos dois vizinhos mais próximos, três cabos com catenária
    const seen = new Set();
    tops.forEach((a, i) => { tops.map((b, j) => ({ j, d: Math.hypot(b.x - a.x, b.z - a.z) })).filter(o => o.j !== i && o.d < 48).sort((p, q) => p.d - q.d).slice(0, 2).forEach(({ j, d }) => {
        const key = Math.min(i, j) + '-' + Math.max(i, j); if (seen.has(key)) return; seen.add(key); const b = tops[j];
        for (const off of [-.8, 0, .8]) { const ax = a.x + Math.cos(a.ry) * off, az = a.z - Math.sin(a.ry) * off, bx = b.x + Math.cos(b.ry) * off, bz = b.z - Math.sin(b.ry) * off;
          for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, sag = t => 7.95 - Math.sin(t * Math.PI) * d * .016;
            wirePts.push(ax + (bx - ax) * t0, sag(t0), az + (bz - az) * t0, ax + (bx - ax) * t1, sag(t1), az + (bz - az) * t1); } } }); });
    if (wirePts.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3)); world.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x15161c }))); }
    inst('poste', posteL); inst('poste_globo', globoL); inst('poste_globo', globoOff, { off: true });
    // Placas físicas: suporte termina abaixo da face, com frente e verso legíveis.
    routes.forEach((r, i) => { const { p, d } = along(r, 8), candidate = p.clone().addScaledVector(V(-d.z, 0, d.x), -2.1);
      const pavement = sidewalkPlacement(s, [candidate.x, candidate.z]);
      const at = pavement ? V(pavement.p[0], 0, pavement.p[1]) : candidate;
      const sign = new THREE.Group(); sign.name = 'Sinalizacao_rota_' + ROUTES[i].k;
      sign.position.copy(at); sign.rotation.y = Math.atan2(J.x - at.x, J.z - at.z); world.add(sign);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.025, .032, 1.84, 10), lampHeadM); post.position.y = .92; sign.add(post);
      const base = new THREE.Mesh(new THREE.BoxGeometry(.18, .04, .18), lampHeadM); base.position.y = .04; sign.add(base);
      const shell = new THREE.Mesh(new THREE.BoxGeometry(.46, .64, .065), lampHeadM); shell.position.y = 2.15; sign.add(shell);
      const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 704; const x = c2.getContext('2d');
      x.fillStyle = '#f2efe6'; x.fillRect(0, 0, 512, 704); x.fillStyle = ROUTES[i].css; x.fillRect(0, 0, 512, 30); x.fillRect(0, 644, 512, 60);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#182322'; x.font = '600 60px "Archivo", sans-serif'; x.fillText('ROTA', 256, 130);
      x.font = '800 340px "Archivo", sans-serif'; x.fillText(ROUTES[i].k, 256, 385);
      const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(4, ren.capabilities.getMaxAnisotropy());
      const faceMat = new THREE.MeshBasicMaterial({ map: t });
      for (const side of [-1, 1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(.425, .6), faceMat); face.position.set(0, 2.15, side * .034); face.rotation.y = side < 0 ? Math.PI : 0; sign.add(face); }
      for (const y of [1.93, 2.37]) { const fixing = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .072, 6), lampHeadM); fixing.rotation.x = Math.PI / 2; fixing.position.set(.19, y, 0); sign.add(fixing); }
    });
    // Escala real em estudo: A na curva esquerda, B no trecho central, C na curva direita.
    // Estações medidas ao longo de cada percurso, não uma distância comum aos três ramos.
    sensors = routes.map((r, i) => {
      const firstBend = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]);
      const secondSegment = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]);
      const station = isPark ? s.sensorD : firstBend + secondSegment + (i === 1 ? 6 : 3);
      const { p, d } = along(r, station), lateral = V(-d.z, 0, d.x);
      const candidates = [-1, 1].map(side => {
        const q = p.clone().addScaledVector(lateral, side * 3.2);
        const pavement = !isPark && sidewalkPlacement(s, [q.x, q.z]);
        const base = pavement ? V(pavement.p[0], 0, pavement.p[1]) : q;
        const clear = Math.min(...(s.roads || []).map(road => polyNearest([base.x, base.z], road.pts).d - road.w / 2));
        return { base, clear, distance: base.distanceTo(p) };
      }).filter(q => isPark || q.clear >= .65).sort((a, b) => a.distance - b.distance);
      const base = candidates[0]?.base || p.clone().addScaledVector(lateral, 3.2), n = base.clone().sub(p).normalize();
      const g = new THREE.Group(); g.position.copy(base); dyn.add(g);
      inst('sensor', [{ x: 0, z: 0, ry: Math.atan2(p.x - base.x, p.z - base.z) }], { into: g });
      g.name = 'Radar_mmWave_em_estudo_rota_' + ROUTES[i].k;
      const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 256;
      const label = signCanvas.getContext('2d'); label.fillStyle = '#172322'; label.fillRect(0, 0, 512, 256);
      label.fillStyle = ROUTES[i].css; label.fillRect(0, 0, 512, 16); label.textAlign = 'center'; label.textBaseline = 'middle';
      label.fillStyle = '#f2efe6'; label.font = '800 78px "Archivo", sans-serif'; label.fillText('RADAR ' + ROUTES[i].k, 256, 100);
      label.font = '600 40px "Archivo", sans-serif'; label.fillText('EM ESTUDO', 256, 190);
      const signTex = new THREE.CanvasTexture(signCanvas); signTex.colorSpace = THREE.SRGBColorSpace;
      const identifier = new THREE.Group(); identifier.position.y = 1.95; identifier.rotation.y = Math.atan2(p.x - base.x, p.z - base.z); g.add(identifier);
      identifier.add(new THREE.Mesh(new THREE.BoxGeometry(.7, .36, .2), lampHeadM));
      const idMaterial = new THREE.MeshBasicMaterial({ map: signTex });
      for (const side of [-1, 1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(.68, .34), idMaterial); face.position.z = side * .101; face.rotation.y = side < 0 ? Math.PI : 0; identifier.add(face); }
      // Anotação de apresentação, em tamanho de tela; não aumenta o equipamento físico.
      const calloutCanvas = document.createElement('canvas'); calloutCanvas.width = 768; calloutCanvas.height = 192;
      const cg = calloutCanvas.getContext('2d'); cg.fillStyle = '#111b1d'; cg.fillRect(0, 0, 768, 192);
      cg.fillStyle = ROUTES[i].css; cg.fillRect(0, 0, 14, 192); cg.textAlign = 'center'; cg.textBaseline = 'middle';
      cg.fillStyle = '#f2efe6'; cg.font = '800 88px "Archivo", sans-serif'; cg.fillText(ROUTES[i].k + ' · RADAR', 392, 96);
      const calloutTex = new THREE.CanvasTexture(calloutCanvas); calloutTex.colorSpace = THREE.SRGBColorSpace;
      const callout = new THREE.Sprite(new THREE.SpriteMaterial({ map: calloutTex, depthTest: false, depthWrite: false, fog: false }));
      callout.position.copy(base).setY(5.2); callout.renderOrder = 30; callout.visible = false; dyn.add(callout);
      const leader = new THREE.Line(new THREE.BufferGeometry().setFromPoints([base.clone().setY(2.8), callout.position.clone()]), new THREE.LineBasicMaterial({ color: ROUTES[i].col, transparent: true, opacity: .8, depthTest: false, depthWrite: false, fog: false }));
      leader.renderOrder = 29; leader.visible = false; dyn.add(leader);
      const led = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(4) })); led.position.y = 2.78; g.add(led);
      const fanMat = new THREE.MeshBasicMaterial({ color: ROUTES[i].col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const fan = new THREE.Mesh(new THREE.CircleGeometry(Math.max(5, base.distanceTo(p) + 3), 40, Math.PI / 2 - Math.PI * .25, Math.PI * .5).rotateX(-Math.PI / 2), fanMat);
      fan.position.y = .08 - 0; fan.rotation.y = Math.atan2(-n.x, -n.z) - Math.PI; g.add(fan);
      const lineMat = new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(2), transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
      const line = new THREE.Mesh(new THREE.PlaneGeometry(3.8, .08).rotateX(-Math.PI / 2), lineMat); line.position.set(p.x, .09, p.z); line.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2; dyn.add(line);
      const pulse = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: C(ROUTES[i].col).multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      pulse.position.set(p.x, .1, p.z); dyn.add(pulse); return { fanMat, lineMat, led, pulse, callout, leader, pt: 9, p, d, n, base, station }; });
    // passagens: históricas (rastro) e ao vivo (pessoa caminhando)
    tracks = []; walkers = [];
    const sc = s.script, evs = [...sc.hist, ...sc.live].map(([r, t]) => ({ r, t }));
    for (const e of evs) { const pts = [], station = sensors[e.r].station; for (let q = station - 9; q <= station + 9; q += 1.5) { const { p } = along(routes[e.r], q); pts.push([p.x, p.z]); }
      const m = new THREE.Mesh(tint(ribbon(pts, .35, .07), ROUTES[e.r].col), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); dyn.add(m); tracks.push({ ...e, m }); }
    pool.forEach(p => p.g.visible = false);
    sc.live.forEach(([r, t], i) => walkers.push({ p: pool[i], r, t, v: 1.15 + i * .12 }));
    // visão do sensor: rota em foco = a das passagens ao vivo; zona delimitada (boundary box), grade do chão e feixe do radar
    focus = sc.live[0]?.[0] ?? 1; clear(svRoot); svObjs.forEach(o => svRoot.add(o.box, o.lab, o.trail));
    { const S = sensors[focus], ry = Math.atan2(S.d.x, S.d.z), head = S.base.clone().setY(2.5);
      const zone = svBox(3.6, 2.4, 14, 0xf4f1ea); zone.material.opacity = .55; zone.position.copy(S.p).setY(1.2); zone.rotation.y = ry; svRoot.add(zone); zone.visible = true;
      const grid = new THREE.GridHelper(22, 22, 0x58c4f6, 0x2d4a52); grid.material.transparent = true; grid.material.opacity = .5; grid.material.fog = false; grid.position.copy(S.p).setY(.06); grid.rotation.y = ry; svRoot.add(grid);
      const fp = []; for (const a of [-7, 7]) for (const b of [-1.8, 1.8]) { const q = S.p.clone().addScaledVector(S.d, a).addScaledVector(S.n, b); fp.push(head.x, head.y, head.z, q.x, 0.05, q.z); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
      svRoot.add(new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: 0x58c4f6, transparent: true, opacity: .45, fog: false })));
      svRoot.userData = { zone, grid }; }
    svRoot.visible = false;
    moon.position.set(J.x - 60, 80, J.z - 90); moon.target.position.copy(J);
    moonDisc.position.set(J.x - 160, 170, J.z - 260); moonDisc.lookAt(J);
  }
  function nearApproach(x, z) { for (let i = 0; i < approach.length - 1; i++) { const [ax, az] = approach[i], [bx, bz] = approach[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); if (Math.hypot(x - ax - t * dx, z - az - t * dz) < 3) return true; } return false; }

  /* ---------- estado, câmeras e ciclo ---------- */
  let focus = 1, sv = 0, svStats = { pessoas: 0, ignorados: 0 };
  let loopT = 0, cur = -1, nA = Math.PI, nV = 0, radar = 0, mode = opts.mode || 'ped', playing = true, active = true, last = performance.now(), counts = [0, 0, 0];
  const stateAt = t => { const n = [0, 0, 0]; for (const e of tracks) if (e.t <= t && t - e.t <= WINDOW) n[e.r]++; return n; };
  const decide = n => { const mx = Math.max(...n); if (mx === 0) return -1; if (cur >= 0 && n[cur] === mx) return cur; return n.filter(v => v === mx).length > 1 ? cur : n.indexOf(mx); };
  function reset() { loopT = 0; cur = -1; cur = decide(stateAt(0)); nA = cur < 0 ? Math.PI : dialAngles[cur]; nV = 0; }
  function pedCam(t) {
    const th = cur < 0 ? 1 : cur, rt = routes[th], dial = totem.position.clone().setY(DY), stop = polyLen(approach) - 4.4;
    if (t < 7) { const f = sm(t / 7) * .9 + t / 7 * .1, { p } = along(approach, stop * f); return [p.setY(1.62 + Math.sin(t * 7) * .025), J.clone().setY(1.9).lerp(dial, sm(t / 7))]; }
    const P0 = along(approach, stop).p.setY(1.62), P1 = P0.clone().addScaledVector(fwd, .3), look = i => along(routes[i], 24).p.setY(1.3);
    const side = routeTh[th] < -.2 ? -1 : 1, by = J.clone().addScaledVector(right, side * 1.6).addScaledVector(fwd, 1.4).setY(1.62);
    const K = [[7, P0, dial], [11.5, P1, dial], [13.5, P1, look(0)], [15.5, P1, look(2)], [17.5, P1, dial], [19.5, P1.clone().addScaledVector(fwd, .3), along(rt, 20).p.setY(1.4)],
      [22, by, along(rt, 26).p.setY(1.4)], [30, along(rt, 14).p.setY(1.62), along(rt, 44).p.setY(2.1)]];
    let i = 1; while (i < K.length - 1 && K[i][0] < t) i++;
    const [t0, p0, q0] = K[i - 1], [t1, p1, q1] = K[i], f = sm(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    const pos = p0.clone().lerp(p1, f); if (p0.distanceTo(p1) > .5) pos.y += Math.sin(t * 7) * .025 * Math.sin(f * Math.PI); return [pos, q0.clone().lerp(q1, f)]; }
  let seekT = 0;   // ponto de partida do slide: define o ângulo de cada plano aberto; durante o slide a câmera só deriva devagar
  const orb = t => seekT * .1 + (((t - seekT) % LOOP) + LOOP) % LOOP * .012;
  const networkFrame = () => { const bounds = new THREE.Box3().setFromPoints([J, ...sensors.map(s => s.p)]), center = bounds.getCenter(V()), size = bounds.getSize(V()); return { center, span: Math.max(size.x, size.z) }; };
  const radarCam = t => { const a = .6 + orb(t), { center: c, span } = networkFrame(), radius = Math.max(36, span * 1.15); return [V(c.x + Math.sin(a) * radius, Math.max(28, span * .8), c.z + Math.cos(a) * radius), c]; };
  // Chegada do pedestre: a projeção conserva A à esquerda, B ao centro, C à direita.
  // Reserva horizontal para a placa de texto, usando o mesmo deslocamento da UI.
  const zonasCam = t => {
    const center = sensors.reduce((sum, s) => sum.add(s.base), V()).multiplyScalar(1 / Math.max(1, sensors.length)).setY(1.8);
    const lateral = sensors.map(s => s.base.clone().sub(center).dot(right));
    const forward = sensors.map(s => s.base.clone().sub(center).dot(fwd));
    const width = Math.max(...lateral) - Math.min(...lateral) + 30, depth = Math.max(...forward) - Math.min(...forward) + 10;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), freeWidth = cam.aspect > 1.2 ? .48 : .70;
    const distance = Math.max(50, width / (2 * tan * cam.aspect * freeWidth), depth / (2 * tan * .62));
    const drift = Math.sin((t - seekT) * .1) * .3;
    return [center.clone().addScaledVector(fwd, -distance * .82).addScaledVector(right, drift).setY(center.y + distance * .57), center];
  };
  // mostrador de frente: câmera no eixo do mostrador, na altura do centro, só um respiro mínimo (sem ângulo de baixo nem de lado)
  const _dw = V(0, 0, 0), _dn = V(0, 0, 0);
  const totemCam = t => { dial.getWorldPosition(_dw); dial.getWorldDirection(_dn); _dn.y = 0; _dn.normalize();
    const d = 1.75 + Math.sin(t * .2) * .08; return [_dw.clone().addScaledVector(_dn, d).setY(_dw.y), _dw.clone()]; };
  // plano aberto da esquina, de grua: gira devagar em volta do cruzamento; t diferente = ângulo diferente (planos distintos entre slides)
  const altoCam = t => { const c = J.clone().addScaledVector(fwd, 5), a = Math.atan2(-fwd.x, -fwd.z) + .35 + seekT * .2 + (t - seekT) * .007;
    return [V(c.x + Math.sin(a) * 24, 12, c.z + Math.cos(a) * 24), c.setY(0)]; };
  // planta: a esquina vista quase de cima, as três rotas como num mapa
  const plantaCam = t => { const { center: c, span } = networkFrame(), a = (t - seekT) * .01;
    return [c.clone().addScaledVector(fwd, -9).addScaledVector(right, Math.sin(a) * 3).setY(Math.max(46, span * 1.5)), c.setY(0)]; };
  // três-quartos alto, pela frente do totem: mostrador e placas de frente (nunca o verso), de um ângulo que nenhum outro slide usa
  const contraCam = t => { dial.getWorldPosition(_dw); dial.getWorldDirection(_dn); _dn.y = 0; _dn.normalize();
    const a = .85 + Math.sin((t - seekT) * .15) * .05, c = Math.cos(a), sn = Math.sin(a), dx = _dn.x * c - _dn.z * sn, dz = _dn.x * sn + _dn.z * c;
    return [V(_dw.x + dx * 7.5, 3.6, _dw.z + dz * 7.5), V(_dw.x, 1.7, _dw.z)]; };
  const sensorCam = t => { const S = sensors[focus]; if (!S) return radarCam(t); const sway = Math.sin(t * .18) * .5;
    return [S.p.clone().addScaledVector(S.n, 12).addScaledVector(S.d, -10 + sway).setY(8), S.p.clone().setY(1)]; };
  const listeners = [];
  // Deslocamento do enquadramento: empurra o assunto da cena para o lado que a placa deixa livre.
  const shift = [0, 0], shiftT = [0, 0];
  let lastShadowUpdate = -Infinity;
  function renderFrame(now) {
    if (!cinematic && now - lastShadowUpdate >= 125) { ren.shadowMap.needsUpdate = true; lastShadowUpdate = now; }
    if (cinematic) composer.render(); else ren.render(scene, cam);
  }
  function applyShift(dt) {
    const k = Math.min(1, dt * 3.5); shift[0] += (shiftT[0] - shift[0]) * k; shift[1] += (shiftT[1] - shift[1]) * k;
    const w = ren.domElement.width, h = ren.domElement.height;
    if (Math.abs(shift[0]) < 1e-4 && Math.abs(shift[1]) < 1e-4) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); }
    else cam.setViewOffset(w, h, -(mode === 'zonas' && cam.aspect <= 1.2 ? 0 : shift[0]) * w, shift[1] * h, w, h);
  }
  function tick(dt, now, draw = true) {
    applyShift(dt);
    if (!site) { if (draw) renderFrame(now); return; }
    if (playing) { loopT += dt; if (loopT >= LOOP) reset(); }
    counts = stateAt(loopT); cur = decide(counts);
    radar += ((mode === 'radar' || mode === 'zonas' || (mode === 'ped' && loopT > 15.8 && loopT < 19.4) || mode === 'planta' ? 1 : mode === 'alto' ? .55 : mode === 'contra' ? .8 : 0) - radar) * Math.min(1, dt * 3.5);
    scene.fog.density = THREE.MathUtils.lerp(mode === 'radar' || mode === 'zonas' || mode === 'alto' || mode === 'planta' ? .012 : .034, .01, radar); hemi.intensity = hemiBase + radar * .75;
    for (const m of foliage) { const o = 1 - radar * .86; m.transparent = o < .995; m.opacity = o; m.depthWrite = o > .6; }
    const target = cur < 0 ? Math.PI : dialAngles[cur]; nV += ((target - nA) * 14 - nV * 4.8) * dt; nA += nV * dt; pivot.rotation.z = -nA;
    if (cur >= 0) ringMat.emissive.lerp(C(ROUTES[cur].col), Math.min(1, dt * 3));
    for (const w of walkers) { const s = sensors[w.r].station + (loopT - w.t) * w.v, g = w.p.g;
      if (s < 3 || s > 75 || (mode === 'sensor' && w.r !== focus)) { g.visible = false; continue; } g.visible = true;
      const { p, d } = along(routes[w.r], s); g.position.copy(p).addScaledVector(V(-d.z, 0, d.x), -.7); g.rotation.y = Math.atan2(d.x, d.z);
      const ph = s * 4.4, sw = Math.sin(ph); w.p.legs[0].rotation.x = sw * .55; w.p.legs[1].rotation.x = -sw * .55; w.p.arms[0].rotation.x = -sw * .45; w.p.arms[1].rotation.x = sw * .45; w.p.knees[0].rotation.x = Math.max(0, -sw) * .6; w.p.knees[1].rotation.x = Math.max(0, sw) * .6; w.p.elbows[0].rotation.x = -.14 - Math.max(0, sw) * .12; w.p.elbows[1].rotation.x = -.14 - Math.max(0, -sw) * .12; g.position.y = Math.abs(Math.cos(ph)) * .03;
      for (const m of w.p.mats) { m.emissive.setHex(ROUTES[w.r].col); m.emissiveIntensity = radar * .6 + sv * .65; } }
    for (const e of tracks) { const age = loopT - e.t; e.m.material.opacity = age < 0 || age > WINDOW ? 0 : (.1 + radar * .8) * (1 - age / WINDOW * .7); }
    sensors.forEach((s, i) => { s.fanMat.opacity = radar * .16; s.lineMat.opacity = .25 + radar * .55; s.led.visible = (now / 450 + i) % 2 < 1.5;
      for (const e of tracks) if (e.r === i && e.t <= loopT && e.t > loopT - dt) s.pt = 0;
      s.pt += dt; const k = Math.min(1, s.pt / .9); s.pulse.scale.setScalar(.3 + k * 2.6); s.pulse.material.opacity = (1 - k) * .9; });
    sv += ((mode === 'sensor' ? 1 : 0) - sv) * Math.min(1, dt * 3);
    if (mode === 'zonas') hemi.intensity += 1.1;
    ren.toneMappingExposure = (mode === 'zonas' ? 1.35 : 1) - sv * .05; if (sv > .01) { scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, .025, sv); hemi.intensity = Math.max(.75,hemi.intensity); }
    svRoot.visible = svPts.visible = sv > .02; svPts.material.opacity = sv;
    // cachorro atravessando a rota em foco no sentido contrário (o ultrassom contaria; a classificação do radar ignora)
    const S = sensors[focus], objs = [];
    { const station = S?.station ?? site.sensorD, s0 = station + 14 - (loopT - 8.5) * 1.5; if (S && s0 > station - 16 && s0 < station + 15) { const { p, d } = along(routes[focus], s0);
        dog.g.visible = true; dog.g.position.copy(p).addScaledVector(V(-d.z, 0, d.x), .6); dog.g.rotation.y = Math.atan2(-d.x, -d.z);
        const ph = s0 * 7; dog.legs.forEach((l, k) => l.rotation.x = Math.sin(ph + (k % 3 ? Math.PI : 0)) * .5); objs.push({ kind: 'animal', pos: dog.g.position.clone(), s: s0, dir: d }); } else dog.g.visible = false; }
    walkers.forEach((w, wi) => { if (w.r === focus && w.p.g.visible) { const s1 = sensors[w.r].station + (loopT - w.t) * w.v; objs.push({ id: 'w' + wi, kind: 'pessoa', pos: w.p.g.position.clone(), s: s1, v: w.v, dir: along(routes[focus], s1).d }); } });
    if (objs[0]?.kind === 'animal') { objs[0].id = 'dog'; objs[0].v = 1.5; objs[0].dir = objs[0].dir.clone().negate(); }
    // no modo sensor o que é estático some (o radar remove o que tem velocidade zero): só restam zona, grade, pontos e rastros
    world.visible = sv < .5; totem.visible = sv < .5;
    if (sv > .02 && S) { let k = 0; const inZone = o => Math.abs(o.s - S.station) < 7, head = S.base.clone().setY(2.5);
      svObjs.forEach(o => { o.box.visible = o.lab.visible = o.trail.visible = false; o.used = false; });
      for (const o of objs.filter(inZone).slice(0, 3)) { let so = svObjs.find(q => q.id === o.id) || svObjs.find(q => !q.id || !objs.some(x => x.id === q.id && inZone(x)));
        if (!so || so.used) continue; so.used = true;
        if (so.id !== o.id) { so.id = o.id; so.t0 = loopT; so.hist = []; so.state = ''; }
        const hum = o.kind === 'pessoa', n = hum ? 30 : 12, known = loopT - so.t0 > 2, tid = '#' + String(7 + svObjs.indexOf(so) * 4).padStart(2, '0');
        const toS = head.clone().sub(o.pos).setY(0).normalize(), vr = -o.dir.dot(toS) * o.v;                 // velocidade radial (+ afastando)
        for (let j = 0; j < n && k < SV_N; j++, k++) { const a = rnd() * 6.283, rr = (hum ? .2 : .22) * Math.sqrt(rnd()), y = hum ? .15 + rnd() * 1.65 : .18 + rnd() * .45, al = hum ? 0 : (rnd() - .5) * .7;
          svPos[k * 3] = o.pos.x + Math.cos(a) * rr + o.dir.x * al; svPos[k * 3 + 1] = y; svPos[k * 3 + 2] = o.pos.z + Math.sin(a) * rr + o.dir.z * al;
          const v = vr + (rnd() - .5) * (hum ? 1.4 : .8) * (y < 1 || !hum ? 1 : .35), t = THREE.MathUtils.clamp(v / 1.6, -1, 1), g = .32;   // membros = micro-Doppler
          const c = t < 0 ? C(0x58c4f6).lerp(C(0x555a5c), 1 + t) : C(0xe0a458).lerp(C(0x555a5c), 1 - t); svCol[k * 3] = c.r; svCol[k * 3 + 1] = c.g; svCol[k * 3 + 2] = c.b; }
        const state = !known ? '?' : o.kind, col = !known ? 0xc9c4b8 : hum ? 0x3ed68c : 0xc9c4b8;
        if (so.state !== state) { so.state = state; so.box.geometry.dispose(); so.box.geometry = new THREE.EdgesGeometry(hum ? new THREE.BoxGeometry(.62, 1.86, .62) : new THREE.BoxGeometry(.5, .72, .86));
          so.box.material = state === 'animal' ? dashMat : new THREE.LineBasicMaterial({ color: col, transparent: true, fog: false }); if (state === 'animal') so.box.computeLineDistances();
          so.lab.material.map = !known ? LABT(tid + '  ?  rastreando', '#c9c4b8') : hum ? LABT(tid + '  pessoa  ·  conta', '#3ed68c') : LABT(tid + '  não-pessoa  ·  ignorado', '#c9c4b8'); so.lab.material.needsUpdate = true; }
        so.box.visible = so.lab.visible = so.trail.visible = true; so.trail.material.color.setHex(col);
        so.box.position.copy(o.pos).setY(hum ? .93 : .36); so.box.rotation.y = Math.atan2(o.dir.x, o.dir.z); so.lab.position.copy(o.pos).setY(hum ? 2.25 : 1.15);
        so.hist.push(o.pos.clone().setY(.08)); if (so.hist.length > 40) so.hist.shift(); const tp = so.trail.geometry.attributes.position;
        for (let j = 0; j < 40; j++) { const h = so.hist[Math.max(0, so.hist.length - 40 + j)] || so.hist[0]; tp.setXYZ(j, h.x, h.y, h.z); } tp.needsUpdate = true; }
      const kObj = k;
      for (; k < SV_N; k++) { const a = rnd() * 6.283, d0 = 2 + rnd() * 6;                                             // ruído e multipercurso: poucos pontos soltos
        if (k < kObj + 10 && objs.length) { svPos[k * 3] = S.p.x + Math.cos(a) * d0; svPos[k * 3 + 1] = rnd() * 1.2; svPos[k * 3 + 2] = S.p.z + Math.sin(a) * d0; svCol[k * 3] = svCol[k * 3 + 1] = svCol[k * 3 + 2] = .22; }
        else { svPos[k * 3 + 1] = -50; } }
      svGeo.attributes.position.needsUpdate = svGeo.attributes.color.needsUpdate = true; }
    svStats = { pessoas: walkers.filter(w => w.r === focus && loopT >= w.t).length, ignorados: loopT >= 8.5 + 14 / 1.5 ? 1 : 0 };
    const [p, q] = mode === 'zonas' ? zonasCam(loopT) : mode === 'planta' ? plantaCam(loopT) : mode === 'contra' ? contraCam(loopT) : mode === 'alto' ? altoCam(loopT) : mode === 'radar' ? radarCam(loopT) : mode === 'totem' ? totemCam(loopT) : mode === 'sensor' ? sensorCam(loopT) : pedCam(loopT);
    cam.position.copy(p); cam.lookAt(q);
    const annotations = ['zonas', 'radar', 'planta'].includes(mode);
    sensors.forEach(s => {
      s.callout.visible = s.leader.visible = annotations;
      if (annotations) {
        const pixels = cam.aspect > 1.2 ? 164 : 128, height = canvas.clientHeight || innerHeight;
        const units = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * s.callout.position.distanceTo(cam.position) / height;
        s.callout.scale.set(pixels * units, pixels / 4 * units, 1);
      }
    });
    if (draw) renderFrame(now);
    for (const fn of listeners) fn({ counts, cur, loopT, LOOP, radar, sv, sensor: svStats, focus, route: cur < 0 ? null : ROUTES[cur] });
  }
  function resize() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; ren.setSize(w, h, false); composer.setSize(w, h); cam.aspect = w / h; cam.fov = w / h < .8 ? 70 : 54; cam.updateProjectionMatrix(); }
  if (!manual) { new ResizeObserver(resize).observe(canvas); resize(); }
  let sites = null, scenario = opts.scenario || 'jaqueira', manualNow = 0;
  const ready = Promise.all([fetch(opts.sites || 'sites.json').then(r => r.json()), loadModels(opts.models || 'assets/models/'), fetch(new URL('pedestre.json', new URL(opts.models || 'assets/models/', document.baseURI))).then(r => { if (!r.ok) throw new Error('Modelo do pedestre indisponível'); return r.json(); })])
    .then(([d, m, person]) => { sites = d; MODELS = m; PERSON_ASSET = person; pool.forEach((old, i) => { scene.remove(old.g); old.mats.forEach(mat => mat.dispose()); const p = makePerson(i === 3); p.g.visible = false; scene.add(p.g); pool[i] = p; }); build(sites[scenario]); reset(); });
  function frame(now) { requestAnimationFrame(frame); if (!active) return; const dt = Math.min(.05, (now - last) / 1000); last = now; tick(dt, now); }
  if (!manual) requestAnimationFrame(frame);
  return {
    ready,
    setMode(m) { mode = m; reset(); },
    setScenario(s) { if (sites && s !== scenario && sites[s]) { scenario = s; build(sites[s]); reset(); } },
    setPlaying(v) { playing = v; }, isPlaying: () => playing,
    setActive(v) { active = v; last = performance.now(); },
    restart() { reset(); }, onUpdate(fn) { listeners.push(fn); },
    setShift(x = 0, y = 0, instant = false) { shiftT[0] = x; shiftT[1] = y; if (instant) { shift[0] = x; shift[1] = y; } },
    seek(t) { loopT = ((t % LOOP) + LOOP) % LOOP; seekT = loopT; counts = stateAt(loopT); cur = -1; cur = decide(counts); nA = cur < 0 ? Math.PI : dialAngles[cur]; nV = 0; sv = mode === 'sensor' ? 1 : 0; radar = mode === 'radar' || mode === 'planta' || mode === 'zonas' ? 1 : mode === 'alto' ? .55 : mode === 'contra' ? .8 : 0; },
    advance(dt, draw = true) { manualNow += dt * 1000; tick(dt, manualNow, draw); },
    setSize(w, h) { ren.setPixelRatio(1); ren.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); cam.aspect = w / h; cam.fov = 50; cam.updateProjectionMatrix(); },
    get coherence() { return { ...coherence }; },
    get loopT() { return loopT; }, get scenario() { return scenario; }, get mode() { return mode; }, get credit() { return site?.credit || ''; },
  };
}
