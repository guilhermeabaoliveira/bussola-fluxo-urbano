// Colagens impressas aplicadas ao Atlas 3D, com o mesmo método da página
// colagens-personalizadas/ (mesmo modelo bancada-completa.glb, mesmo pecas.json,
// mesmas imagens). Cada arte é projetada na face indicada, na medida impressa.
const AXES = {
  px: [[0, 0, -1], [0, 1, 0]],
  nx: [[0, 0, 1], [0, 1, 0]],
  py: [[1, 0, 0], [0, 0, -1]],
  pz: [[1, 0, 0], [0, 1, 0]],
  nz: [[-1, 0, 0], [0, 1, 0]],
};
const SIZE_TOL = .0001, FACE_TOL = .000025, OFFSET = .000035;

function projectedFace(THREE, node, placement, part) {
  let [u, v] = AXES[placement.face].map(values => new THREE.Vector3(...values));
  const normal = new THREE.Vector3().crossVectors(u, v);
  const bounds = new THREE.Box3().setFromObject(node, true);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const measure = axis => Math.abs(size.dot(axis));
  const width = part.width / 1000, height = part.height / 1000;
  const fits = (a, b) => Math.abs(a - width) < SIZE_TOL && Math.abs(b - height) < SIZE_TOL;
  if (!fits(measure(u), measure(v))) {
    if (!fits(measure(v), measure(u))) throw new Error('medida da face diferente da arte');
    [u, v] = [v, u.negate()];
  }
  if (placement.rotate === 180) { u.negate(); v.negate(); }
  const edge = center.dot(normal) + measure(normal) / 2;
  const positions = [], coordinates = [];
  const points = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const sideA = new THREE.Vector3(), sideB = new THREE.Vector3(), relative = new THREE.Vector3();
  const worldToPiece = node.matrixWorld.clone().invert();
  node.traverse(child => {
    if (!child.isMesh || child.userData.coating) return;
    const position = child.geometry.getAttribute('position');
    const index = child.geometry.getIndex();
    const count = index ? index.count : position.count;
    for (let j = 0; j + 2 < count; j += 3) {
      for (let k = 0; k < 3; k++) points[k].fromBufferAttribute(position, index ? index.getX(j + k) : j + k).applyMatrix4(child.matrixWorld);
      if (!points.every(p => Math.abs(p.dot(normal) - edge) < FACE_TOL)) continue;
      sideA.subVectors(points[1], points[0]); sideB.subVectors(points[2], points[0]);
      if (sideA.cross(sideB).dot(normal) <= 0) continue;
      for (const p of points) {
        relative.subVectors(p, center);
        coordinates.push(.5 + relative.dot(u) / width, .5 + relative.dot(v) / height);
        p.addScaledVector(normal, part.id?.startsWith('T08') ? .0005 : OFFSET).applyMatrix4(worldToPiece);
        positions.push(p.x, p.y, p.z);
      }
    }
  });
  if (!positions.length) throw new Error('face sem triângulos no plano');
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(coordinates, 2));
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Carrega e aplica as colagens (uma vez). Devolve as malhas da colagem e a arte
 * original do modelo que ela cobre (vias, ramais e facetas da rosa).
 */
export async function loadCollage({ THREE, gltf, model, renderer, partsUrl }) {
  // Nomes originais do GLB (o carregador do three.js limpa pontos e espaços dos nomes).
  const nodes = new Map();
  model.traverse(node => {
    const index = gltf?.parser?.associations?.get(node)?.nodes;
    const name = index !== undefined ? gltf.parser.json.nodes[index].name : node.name;
    if (name && !nodes.has(name)) nodes.set(name, node);
  });
  const response = await fetch(partsUrl, { cache: 'no-cache' });
  if (!response.ok) throw new Error('pecas.json HTTP ' + response.status);
  const parts = await response.json();
  const loader = new THREE.TextureLoader();
  const overlays = [];
  let failed = 0, expected = 0;
  await Promise.all(parts.map(async part => {
    expected += part.applies.length;
    let texture;
    try {
      texture = await loader.loadAsync(new URL(part.texture, partsUrl).href);
    } catch (error) { failed += part.applies.length; console.warn(`Colagem ${part.id}: textura indisponível (${part.texture}): ${error.message}`); return; }
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    // Mesmo material da página das colagens: papel fosco, recorte pelo alfa da arte.
    const material = part.id.startsWith('T08') ? new THREE.MeshBasicMaterial({map:texture,alphaTest:.35,toneMapped:false}) : new THREE.MeshStandardMaterial({
      map: texture, roughness: .92, alphaTest: .35,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    });
    for (const placement of part.applies) {
      const node = nodes.get(placement.mesh);
      try {
        if (!node) throw new Error('peça ausente');
        const overlay = new THREE.Mesh(projectedFace(THREE, node, placement, part), material);
        overlay.name = `Colagem ${part.id}`;
        overlay.userData.coating = true;
        overlay.userData.collagePart = part.id;
        node.add(overlay);
        overlays.push(overlay);
      } catch (error) {
        failed++;
        console.warn(`Colagem ${part.id} (${placement.mesh}, ${placement.face}): ${error.message}`);
      }
    }
  }));
  const base = parts.some(p => p.id === 'B01'), dial = parts.some(p => p.id.startsWith('T08'));
  const covered = [];
  for (const [name, node] of nodes) {
    if ((base && /^(via_(entrada|110|310|510)$|ramal_)/.test(name)) || (dial && /^(via_impresso_|rosa_faceta_)/.test(name))) covered.push(node);
  }
  return { overlays, covered, applied: expected - failed, expected, parts };
}

// Use the original printed PNG on the existing dial face; no replacement dial geometry.
export async function applyOriginalDial({THREE,model,gltf,renderer,url}){
 let carrier=null;
 model.traverse(node=>{const index=gltf?.parser?.associations?.get(node)?.nodes;const name=index!==undefined?gltf.parser.json.nodes[index].name:node.name;if(name==='mostrador_impresso_preto')carrier=node;});
 if(!carrier)return null;
 const texture=await new THREE.TextureLoader().loadAsync(url);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const art=new THREE.Mesh(projectedFace(THREE,carrier,{face:'nz'},{id:'T08-G',width:86,height:86}),new THREE.MeshBasicMaterial({map:texture,alphaTest:.35,toneMapped:false}));
 art.name='Colagem original T08-G';art.userData.coating=true;
 carrier.visible=true;carrier.material=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});carrier.add(art);
 model.traverse(node=>{if(/^(via_impresso_|rosa_faceta_)/.test(node.name))node.visible=false;});
 return art;
}
