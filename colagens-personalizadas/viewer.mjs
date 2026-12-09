import {bindModelFullscreen} from '../atlas-3d/fullscreen.mjs?v=fullscreen-0812f';
import * as THREE from "three";
import { iluminarMaquete } from "../maquete-luz.mjs?v=montagem-0912";
import { mdfPieceId, prepareExplosion } from "../montagem-explodida.mjs?v=base-totem-0912";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { bindPanelMotion, pulsePanel, bindThemeToggle } from "../atlas-motion.mjs";
import { createCameraMotion } from "../atlas-camera-motion.mjs";
import { bindTouchControls } from "../atlas-touch.mjs?v=tema-0812g";

const byId = id => document.getElementById(id);
const stage = byId("stage");
const status = byId("status");
const partMenu = byId("part");
const layers = byId("layers");
const focusButton = byId("focus");
const selectionMessage = byId("colagem-selecionada");
const finishes = byId("finished");
const original = byId("original");
const cameraButtons = [...document.querySelectorAll("[data-view]")];
const fullscreen = byId("fullscreen");

const scene = new THREE.Scene();
// Transparent canvas: the cutting mat behind the model is drawn by CSS.
scene.background = null;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
iluminarMaquete(THREE, scene, renderer);
renderer.domElement.setAttribute("aria-label", "Maquete interativa da Bússola de Fluxo Urbano");
stage.append(renderer.domElement);
const camera = new THREE.PerspectiveCamera(40, 1, .012, 6);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.mouseButtons.MIDDLE = THREE.MOUSE.ROTATE;
controls.minDistance = .065;
controls.maxDistance = 3;
const cameraMotion = createCameraMotion(camera, controls, preset => {
  for (const button of cameraButtons) button.setAttribute("aria-pressed", String(button.dataset.view === preset));
});
bindTouchControls({ host: stage, canvas: renderer.domElement, controls, camera, THREE, onMove: () => cameraMotion.cancel() });

const axes = {
  px: [[0, 0, -1], [0, 1, 0]],
  nx: [[0, 0, 1], [0, 1, 0]],
  py: [[1, 0, 0], [0, 0, -1]],
  pz: [[1, 0, 0], [0, 1, 0]],
  nz: [[-1, 0, 0], [0, 1, 0]],
};
const views = { iso: [.72, .9, -1], top: [0, 1, .0001], rear: [-.72, .9, 1] };
const groupNames = {
  base: /^base$/,
  routes: /^(sensor|anteparo|alvo)_[ABC]$/,
  covers: /^carenagem_/,

  totem: /^totem$/,
};

// Estas duas vistas são de acabamento do MDF. A elétrica pertence ao Atlas técnico.
const rawMdf = new THREE.MeshStandardMaterial({color: 0xbba27c, roughness: .9});
let dialCarrier;
const sizeTolerance = .0001;
const faceTolerance = .000025;
const coatingOffset = .000035;
const textureLoader = new THREE.TextureLoader();
const texturePromises = new Map();
const layersByName = new Map();
const loadedParts = new Map();
const pickOwners = new Map();
const legacyArt = new Map();
const ray = new THREE.Raycaster();
let model;
let modelBounds;
let modelCorners;
let explodeModel;
let exploded = false;
const explodeButton = byId("explode-parts");
let selected;
let selectedRecord;
let finished = true;
let issueCount = 0;
let expectedFaces = 0;
let outline;

function resize() {
  if (!stage.clientWidth || !stage.clientHeight) return;
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();

function corners(box) {
  const points = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) points.push(new THREE.Vector3(x, y, z));
    }
  }
  return points;
}

function fit(box, direction, margin = 1.12, points = corners(box), animate = false, preset = null, screenOffset = null) {
  const center = box.getCenter(new THREE.Vector3());
  const vertical = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const horizontal = vertical * camera.aspect;
  const right = new THREE.Vector3().crossVectors(camera.up, direction).normalize();
  const up = new THREE.Vector3().crossVectors(direction, right);
  let left = Infinity, bottom = Infinity, top = -Infinity, rightEdge = -Infinity;
  for (const point of points) {
    const x = point.dot(right);
    const y = point.dot(up);
    left = Math.min(left, x);
    rightEdge = Math.max(rightEdge, x);
    bottom = Math.min(bottom, y);
    top = Math.max(top, y);
  }
  center.addScaledVector(right, (left + rightEdge) / 2 - center.dot(right));
  center.addScaledVector(up, (bottom + top) / 2 - center.dot(up));

  let distance = controls.minDistance;
  const relative = new THREE.Vector3();
  for (const point of points) {
    relative.subVectors(point, center);
    const height = Math.abs(relative.dot(up)) / vertical;
    const width = Math.abs(relative.dot(right)) / horizontal;
    distance = Math.max(distance, relative.dot(direction) + margin * Math.max(height, width));
  }
  if (screenOffset) {
    center.addScaledVector(right, -screenOffset.x * 2 * horizontal * distance);
    center.addScaledVector(up, screenOffset.y * 2 * vertical * distance);
  }
  cameraMotion.move(center.clone().addScaledVector(direction, distance), center, animate, preset);
}

function view(name, animate = false) {
  // Reserve room for the information panels when comparing the three branches from above.
  const margin = name === "top" && matchMedia("(min-width: 1024px)").matches ? 1.9 : 1.14;
  fit(modelBounds, new THREE.Vector3(...views[name]).normalize(), margin, modelCorners, animate, name);
}

function projectedFace(node, placement, part) {
  if (!axes[placement.face]) throw new Error("Orientação desconhecida");
  let [u, v] = axes[placement.face].map(values => new THREE.Vector3(...values));
  const normal = new THREE.Vector3().crossVectors(u, v);
  const bounds = new THREE.Box3().setFromObject(node, true);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const measure = axis => Math.abs(size.dot(axis));
  const width = part.width / 1000;
  const height = part.height / 1000;
  const fits = (a, b) => Math.abs(a - width) < sizeTolerance && Math.abs(b - height) < sizeTolerance;

  if (!fits(measure(u), measure(v))) {
    if (!fits(measure(v), measure(u))) {
      throw new Error(`Face com ${(measure(u) * 1000).toFixed(2)} × ${(measure(v) * 1000).toFixed(2)} mm`);
    }
    [u, v] = [v, u.negate()];
  }
  if (placement.rotate === 180) {
    u.negate();
    v.negate();
  }

  const edge = center.dot(normal) + measure(normal) / 2;
  const positions = [];
  const coordinates = [];
  const points = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const sideA = new THREE.Vector3();
  const sideB = new THREE.Vector3();
  const relative = new THREE.Vector3();
  const worldToPiece = node.matrixWorld.clone().invert();

  node.traverse(child => {
    if (!child.isMesh || child.userData.coating) return;
    const position = child.geometry.getAttribute("position");
    const index = child.geometry.getIndex();
    const count = index ? index.count : position.count;
    for (let j = 0; j + 2 < count; j += 3) {
      for (let k = 0; k < 3; k++) {
        points[k].fromBufferAttribute(position, index ? index.getX(j + k) : j + k).applyMatrix4(child.matrixWorld);
      }
      if (!points.every(point => Math.abs(point.dot(normal) - edge) < faceTolerance)) continue;
      sideA.subVectors(points[1], points[0]);
      sideB.subVectors(points[2], points[0]);
      if (sideA.cross(sideB).dot(normal) <= 0) continue;
      for (const point of points) {
        relative.subVectors(point, center);
        coordinates.push(.5 + relative.dot(u) / width, .5 + relative.dot(v) / height);
        point.addScaledVector(normal, part.id.startsWith("T08") ? .0005 : coatingOffset).applyMatrix4(worldToPiece);
        positions.push(point.x, point.y, point.z);
      }
    }
  });

  if (!positions.length) throw new Error("A face não tem triângulos no plano de aplicação");
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(coordinates, 2));
  geometry.computeVertexNormals();
  return geometry;
}

function getTexture(url) {
  if (!texturePromises.has(url)) {
    texturePromises.set(url, textureLoader.loadAsync(url).then(texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return texture;
    }));
  }
  return texturePromises.get(url);
}

async function applyPart(part, sourceNodes) {
  const records = [];
  let texture;
  try {
    texture = await getTexture(part.texture);
  } catch {
    issueCount += part.applies.length;
    console.warn(`Colagem ${part.id}: a textura ${part.texture} não abriu.`);
    return;
  }
  const material = part.id.startsWith('T08') ? new THREE.MeshBasicMaterial({map:texture,alphaTest:.35,toneMapped:false}) : new THREE.MeshStandardMaterial({map:texture,roughness:.92,alphaTest:.35});

  for (const placement of part.applies) {
    const node = sourceNodes.get(placement.mesh);
    try {
      if (!node) throw new Error("Peça ausente no modelo");
      const geometry = projectedFace(node, placement, part);
      const overlay = new THREE.Mesh(geometry, material);
      overlay.name = `Colagem ${part.id}`;
      overlay.userData.coating = true;
      node.add(overlay);
      const record = { node, overlay, face: placement.face };
      records.push(record);
      const owner = { id: part.id, record };
      pickOwners.set(overlay, owner);
      if (!pickOwners.has(node)) pickOwners.set(node, owner);
    } catch (error) {
      issueCount++;
      console.warn(`Colagem ${part.id} (${placement.mesh}, ${placement.face}): ${error.message}.`);
    }
  }
  if (!records.length) material.dispose();
  loadedParts.set(part.id, { ...part, records });
}

function toggleExplosion() {
  exploded = !exploded;
  explodeModel(Number(exploded));
  explodeButton.textContent = exploded ? "Reunir peças" : "Explodir peças";
  explodeButton.setAttribute("aria-pressed", String(exploded));
  modelCorners = [];
  model.traverse(node => {
    if (!node.isMesh || !node.visible || node.userData.coating) return;
    node.geometry.computeBoundingBox();
    for (const point of corners(node.geometry.boundingBox)) modelCorners.push(point.applyMatrix4(node.matrixWorld));
  });
  modelBounds.setFromPoints(modelCorners);
  const direction = camera.position.clone().sub(controls.target).normalize();
  fit(modelBounds, direction, 1.14, modelCorners);
}

function setFinish(next) {
  const changed = next !== finished;
  finished = next;
  finishes.setAttribute("aria-pressed", String(next));
  original.setAttribute("aria-pressed", String(!next));
  for (const part of loadedParts.values()) {
    for (const { overlay } of part.records) overlay.visible = next;
  }
  // Impressões antigas não reaparecem no modo MDF cru.
  for (const [node] of legacyArt) node.visible = false;
  if (dialCarrier) dialCarrier.visible = next;
  selectionMessage.hidden = !next || !selected;
  status.textContent = !next ? "MDF cru · sem cabos ou componentes elétricos" : issueCount
    ? `${expectedFaces - issueCount} de ${expectedFaces} faces com colagem`
    : "MDF com colagens · sem cabos ou componentes elétricos";
  if (changed) pulsePanel(status);
}

function element(tag, content, className = "") {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = className;
  return node;
}

function selectPart(id, record) {
  selected = loadedParts.get(id);
  selectedRecord = selected?.records.includes(record) ? record :
    selected?.records.find(item => isVisible(item.overlay)) ?? selected?.records[0];
  partMenu.value = selected ? id : "";
  focusButton.disabled = !selectedRecord;
  selectionMessage.hidden = !finished || !selectedRecord;
  selectionMessage.textContent = selected ? `${selected.id} · ${selected.name}` : "";
  if (outline) {
    outline.removeFromParent();
    outline.geometry.dispose();
    outline.material.dispose();
    outline = null;
  }
  for (const button of document.querySelectorAll("#contato button")) {
    button.setAttribute("aria-pressed", String(button.dataset.part === selected?.id));
  }
  const detail = byId("detail");
  if (!selected) {
    detail.replaceChildren(
      element("h2", "Acabamento da maquete"),
      element("p", "Selecione uma peça da lista ou clique na maquete para conferir a face e suas dimensões.")
    );
    pulsePanel(detail);
    return;
  }
  const { name, width, height, detail: note, records, measure, opening, id: code } = selected;
  const size = code.startsWith("T08") && opening
    ? `Ø${width} mm · abertura Ø${opening} mm`
    : `${width} × ${height} mm`;
  detail.replaceChildren(
    element("span", code, "code"),
    element("h2", name),
    element("p", measure || size, "size"),
    element("p", note || `Peça ${code} · ${records.length} ${records.length === 1 ? "face visível" : "faces visíveis"} com esta arte.`)
  );
  pulsePanel(detail);
  if (selectedRecord) {
    outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(selectedRecord.overlay.geometry),
      new THREE.LineBasicMaterial({ color: "#70eecc", depthTest: false, toneMapped: false })
    );
    outline.raycast = () => {};
    outline.renderOrder = 4;
    outline.name = "Contorno da colagem selecionada";
    selectedRecord.overlay.add(outline);
  }
}

function showSelectedPart(bringIntoView = false) {
  if (!selectedRecord) {
    view("iso", true);
    return;
  }
  setFinish(true);
  let group = selectedRecord.node;
  while (group.parent && group.parent !== model) group = group.parent;
  for (const [layer, list] of layersByName) {
    if (!list.includes(group) || group.visible) continue;
    layers.querySelector(`[value="${layer}"]`).checked = true;
    group.visible = true;
  }
  model.updateMatrixWorld(true);
  const { overlay, face } = selectedRecord;
  const bounds = new THREE.Box3().setFromObject(overlay, true);
  const [right, up] = axes[face].map(values => new THREE.Vector3(...values));
  const direction = right.cross(up);
  if (face === "py") direction.z = .0001;
  else direction.y = .15;
  const hasSidePanels = matchMedia("(min-width: 1024px)").matches;
  fit(bounds, direction.normalize(), hasSidePanels ? 2.15 : 1.38, corners(bounds), true, null,
    hasSidePanels ? { x: .031, y: .03 } : null);
  if (bringIntoView) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "instant" : "smooth";
    if (hasSidePanels) window.scrollTo({ top: 0, behavior });
    else stage.scrollIntoView({ block: "center", behavior });
  }
}

function isVisible(node) {
  for (let child = node; child; child = child.parent) if (!child.visible) return false;
  return true;
}

function pick(event) {
  const area = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(
    2 * (event.clientX - area.left) / area.width - 1,
    1 - 2 * (event.clientY - area.top) / area.height
  ), camera);
  const hit = ray.intersectObject(model, true).find(item => isVisible(item.object));
  if (!hit) return;
  for (let node = hit.object; node; node = node.parent) {
    const owner = pickOwners.get(node);
    if (owner) {
      selectPart(owner.id, owner.record);
      return;
    }
  }
}

function wireControls() {
  finishes.addEventListener("click", () => { cameraMotion.cancel(); setFinish(true); });
  original.addEventListener("click", () => { cameraMotion.cancel(); setFinish(false); });
  partMenu.addEventListener("change", () => {
    selectPart(partMenu.value);
    showSelectedPart(true);
  });
  for (const button of cameraButtons) button.addEventListener("click", () => view(button.dataset.view, true));
  focusButton.addEventListener("click", () => showSelectedPart(true));
  layers.addEventListener("change", event => {
    cameraMotion.cancel();
    for (const group of layersByName.get(event.target.value) || []) group.visible = event.target.checked;
    selectionMessage.hidden = !finished || !selectedRecord || !isVisible(selectedRecord.overlay);
    pulsePanel(layers.querySelector("legend"));
  });
  bindModelFullscreen({host:byId("viewport"),button:fullscreen,stage,onChange:()=>{cameraMotion.cancel();resize();requestAnimationFrame(()=>{resize();if(modelBounds)fit(modelBounds,camera.position.clone().sub(controls.target).normalize(),1.14,modelCorners);});}});

  const canvas = renderer.domElement;
  for (const type of ["pointerdown", "mousedown", "auxclick"]) {
    canvas.addEventListener(type, event => {
      if (event.button === 1) event.preventDefault();
    }, { capture: true, passive: false });
  }
  let down;
  canvas.addEventListener("pointerdown", event => { down = [event.clientX, event.clientY]; });
  canvas.addEventListener("pointerup", event => {
    if (event.button === 0 && down && Math.hypot(down[0] - event.clientX, down[1] - event.clientY) < 5) pick(event);
    down = null;
  });
}

async function init() {
  const modelRequest = new GLTFLoader().loadAsync("../atlas-3d/modelos/bancada-completa.glb?v=rosa-padrao-2026-12-07");
  const moduleUrl = new URL(import.meta.url);
  const partsUrl = new URL(`pecas.json${moduleUrl.search}`, moduleUrl);
  const partsRequest = fetch(partsUrl, {cache: "no-cache"}).then(response => {
    if (!response.ok) throw new Error("Não foi possível abrir a lista de adesivos.");
    return response.json();
  });
  const [gltf, parts] = await Promise.all([modelRequest, partsRequest]);
  const sourceNodes = new Map();
  model = gltf.scene;
  model.updateMatrixWorld(true);
  explodeModel = prepareExplosion(THREE, gltf);
  modelCorners = [];
  model.traverse(node => {
    const index = gltf.parser.associations.get(node)?.nodes;
    const sourceName = index !== undefined ? gltf.parser.json.nodes[index].name : node.name;
    if (index !== undefined) sourceNodes.set(sourceName, node);
    if (node.isMesh) {
      const structural = Boolean(mdfPieceId(sourceName));
      const carrier = sourceName === 'mostrador_impresso_preto';
      node.visible = structural || carrier;
      if (!structural && !carrier) return;
      if (structural) node.material = rawMdf;
      if (carrier) {
        dialCarrier = node;
        node.material = new THREE.MeshBasicMaterial({transparent:true, opacity:0, depthWrite:false});
      }
      node.geometry.computeBoundingBox();
      for (const point of corners(node.geometry.boundingBox)) modelCorners.push(point.applyMatrix4(node.matrixWorld));
    }
  });
  scene.add(model);
  modelBounds = new THREE.Box3().setFromObject(model);
  for (const [name, pattern] of Object.entries(groupNames)) {
    layersByName.set(name, model.children.filter(child => pattern.test(child.name)));
  }

  expectedFaces = parts.reduce((sum, part) => sum + part.applies.length, 0);
  await Promise.all(parts.map(part => applyPart(part, sourceNodes)));
  const baseCoated = parts.some(part => part.id === "B01" && loadedParts.get(part.id)?.records.length);
  const dialCoated = parts.some(part => part.id.startsWith("T08") && loadedParts.get(part.id)?.records.length);
  for (const [name, node] of sourceNodes) {
    if ((baseCoated && /^(via_(entrada|110|310|510)$|ramal_)/.test(name))
      || (dialCoated && /^(via_impresso_|rosa_faceta_)/.test(name))) {
      legacyArt.set(node, node.visible);
    }
  }
  const contactSheet = byId("contato");
  for (const part of parts) {
    if (loadedParts.get(part.id)?.records.length) {
      const option = new Option(`${part.id} · ${part.name}`, part.id);
      partMenu.add(option);
      // Contact sheet: the printed art itself is the way to choose a decal.
      if (contactSheet && part.texture) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.part = part.id;
        button.dataset.group = part.group || "";
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `${part.id} · ${part.name}`);
        const image = new Image();
        image.src = part.texture;
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        button.append(image, element("span", part.id));
        button.addEventListener("click", () => {
          selectPart(part.id);
          showSelectedPart(true);
          stage.focus({ preventScroll: true });
        });
        contactSheet.append(button);
      }
    }
  }
  for (const control of [finishes, original, partMenu, layers, ...cameraButtons]) control.disabled = false;
  explodeButton.disabled = false;
  explodeButton.addEventListener("click", toggleExplosion);
  fullscreen.disabled = false;
  wireControls();
  setFinish(true);
  view("iso");
  renderer.setAnimationLoop(time => {
    cameraMotion.update(time);
    controls.update();
    renderer.render(scene, camera);
  });
}

bindPanelMotion(".part, #layers, .context, footer");
bindThemeToggle();
init().catch(error => {
  status.textContent = "Não foi possível abrir a maquete. Recarregue a página para tentar de novo.";
  console.error(error);
});
