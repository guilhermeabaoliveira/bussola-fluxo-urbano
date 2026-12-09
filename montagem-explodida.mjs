const mdfIds = [
  ['B01', /^base_MDF_/], ['B02', /^reforco_longo_/], ['B03', /^reforco_curto_/],
  ['R01', /^suporte_[ABC]$/], ['R02', /^pe_sensor_/], ['R03', /^painel_alvo_/],
  ['R04', /^pega_alvo_/], ['R05', /^painel_fundo_/], ['R06', /^pe_fundo_/],
  ['T01', /^totem_painel_traseiro$/], ['T02', /^totem_lateral_/], ['T03', /^totem_tampa_/],
  ['T04', /^totem_frente_inferior$/], ['T05', /^totem_frente_superior$/],
  ['T06', /^totem_frente_janela_/], ['T07', /^totem_pe$/], ['T08', /^disco_vertical_/],
  ['C01', /^cobertura_tecnica_UNO_tampa$/], ['C02', /^cobertura_tecnica_UNO_lateral_/],
  ['C03', /^cobertura_tecnica_UNO_frente$/], ['C04', /^cobertura_tecnica_protoboard_tampa$/],
  ['C05', /^cobertura_tecnica_protoboard_lateral_/], ['C06', /^cobertura_tecnica_protoboard_frente$/],
  ['C07', /^cobertura_tecnica_fonte_tampa$/], ['C08', /^cobertura_tecnica_fonte_lateral_/],
  ['C09', /^cobertura_tecnica_fonte_frente$/],
];

export const mdfPieceId = name => mdfIds.find(([, pattern]) => pattern.test(name))?.[0];

const dialDecoration = /^(mostrador_impresso_preto|aro_mostrador_|via_impresso_|rosa_faceta_)/;

export function displacement(THREE, id, name, center, base, groupCenter = base) {
  const away = center.clone().sub(base).setY(0).normalize();
  const fixed = (x, y, z) => new THREE.Vector3(x, y, z);
  if (id === 'B01') return fixed(0, 0, 0);
  if (id === 'B02' || id === 'B03') return away.multiplyScalar(.15).setY(-.038);
  if (id === 'T08' || dialDecoration.test(name)) return fixed(0, .125, -.125);
  if (name === 'ponteiro') return fixed(0, .16, -.18);
  if (id === 'T07' || name === 'cabos') return away.multiplyScalar(.035).setY(-.045);
  const sideOfTotem = center.x < base.x ? -1 : 1;
  if (id === 'T01') return fixed(0, .02, .09);
  if (id === 'T02') return fixed(sideOfTotem * .125, .025, .015);
  if (id === 'T03') return center.y < .05 ? fixed(.06, -.024, .032) : fixed(-.04, .083, .04);
  if (id === 'T04') return fixed(0, -.031, -.13);
  if (id === 'T05') return fixed(.046, .06, -.18);
  if (id === 'T06') return fixed(sideOfTotem * .072, .028, -.17);
  if (id?.startsWith('C')) {
    if (/tampa$/.test(name)) return away.multiplyScalar(.045).setY(.115);
    if (/lateral_/.test(name)) {
      const side = center.x < groupCenter.x ? -1 : 1;
      return fixed(side * .037, .052, .08);
    }
    return away.multiplyScalar(.10).setY(.065);
  }
  const separation = {R01:[0,.083,-.04], R02:[0,.021,-.105], R03:[0,.072,.09],
    R04:[0,.135,.11], R05:[0,.035,.18], R06:[0,.01,.13]};
  if (separation[id]) return fixed(...separation[id]);
  if (/^pe_\d/.test(name)) return away.multiplyScalar(.065).setY(-.06);
  return away.multiplyScalar(.065).setY(.08);
}

export function prepareExplosion(THREE, gltf, alsoMove = []) {
  const origin = new THREE.Vector3(.3, 0, -.2);
  const records = [];
  const centers = new Map();
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(node => {
    const index = gltf.parser.associations.get(node)?.nodes;
    const name = gltf.parser.json.nodes[index]?.name ?? node.name;
    const id = mdfPieceId(name);
    if (!id && !alsoMove.includes(name) && !dialDecoration.test(name)) return;
    const position = node.position.clone();
    const center = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
    if (id?.startsWith('C') && !centers.has(node.parent)) {
      centers.set(node.parent, new THREE.Box3().setFromObject(node.parent).getCenter(new THREE.Vector3()));
    }
    const delta = displacement(THREE, id, name, center, origin, centers.get(node.parent));
    if (delta.lengthSq() === 0) return;
    const world = node.getWorldPosition(new THREE.Vector3()).add(delta);
    records.push({node, position, offset: node.parent.worldToLocal(world).sub(position)});
  });
  return amount => {
    for (const {node, position, offset} of records) {
      node.position.copy(position).addScaledVector(offset, amount);
    }
    gltf.scene.updateMatrixWorld(true);
  };
}
