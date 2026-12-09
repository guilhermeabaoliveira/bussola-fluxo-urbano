// Montagens do Atlas 3D. Todas usam o mesmo modelo (modelos/bancada-completa.glb):
// cada variante só esconde grupos e fios que não existem nela e acrescenta as peças
// que a lista de materiais da pasta arduino-ide/ dela pede (LEDs, resistores, power bank).
// Fontes: arduino-ide/BussolaFluxoUrbano, arduino-ide/TesteHCSR04/GUIA.md,
// arduino-ide/BussolaSemMotor/A-sem-motor e B-sem-motor-sem-computador (GUIA.md + lista-de-materiais.csv).

const SERVO_PARTS = ['servo', 'ponteiro', 'fonte'];

export const VARIANTS = {
  servo: {
    label: ['Com servo', 'With servo'],
    note: ['Montagem atual: três HC-SR04 e o ponteiro no servo SG90, com fonte de 5 V.', 'Current build: three HC-SR04 sensors and the SG90 servo pointer, with a 5 V supply.'],
    folder: '../arduino-ide/BussolaFluxoUrbano/',
    hideGroups: [],
    hideNets: [],
    routes: [0, 1, 2],
    output: 'servo',
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 3],
      ['Micro servo SG90 com ponteiro', 'SG90 micro servo with pointer', 1],
      ['Fonte 5 V 5 A com adaptador P4', '5 V 5 A supply with P4 adapter', 1],
      ['Jumpers macho-fêmea 20 cm', '20 cm male-female jumpers', '1 pacote'],
    ],
  },
  um: {
    label: ['Um sensor', 'One sensor'],
    note: ['Teste de um HC-SR04 na rota A: TRIG D2, ECHO D3, leitura no Monitor Serial. Sem ponteiro, sem fonte.', 'Single HC-SR04 test on route A: TRIG D2, ECHO D3, read on the Serial Monitor. No pointer, no external supply.'],
    folder: '../arduino-ide/TesteHCSR04/',
    hideGroups: ['sensor_B', 'sensor_C', 'anteparo_B', 'anteparo_C', 'alvo_B', 'alvo_C', 'totem', 'carenagem_fonte', ...SERVO_PARTS],
    hideNets: [/^HC_[BC]_/, /^SERVO_/, /^FONTE_/],
    routes: [0],
    output: 'serial',
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 1],
      ['Jumpers', 'Jumpers', 6],
    ],
  },
  ledA: {
    label: ['A · LEDs no USB', 'A · LEDs on USB'],
    note: ['Sem motor: o servo sai e três LEDs com resistor de 300 Ω (D9, D10, D11) acendem na ponta da seta de cada rota. Alimentação pelo USB do computador.', 'No motor: the servo is removed and three LEDs with 300 Ω resistors (D9, D10, D11) light at the tip of each route arrow. Powered from the computer USB port.'],
    folder: '../arduino-ide/BussolaSemMotor/A-sem-motor/',
    hideGroups: [...SERVO_PARTS],
    hideNets: [/^SERVO_/, /^FONTE_/],
    routes: [0, 1, 2],
    output: 'led',
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 3],
      ['LED 5 mm do kit (ou 10 mm alto brilho)', '5 mm kit LED (or 10 mm high-brightness)', 3],
      ['Resistor 300 Ω', '300 Ω resistor', 3],
      ['Jumpers macho-fêmea 20 cm', '20 cm male-female jumpers', '1 pacote'],
      ['Mini protoboard 170 pontos (opcional)', '170-point mini breadboard (optional)', 1],
    ],
  },
  ledB: {
    label: ['B · LEDs no power bank', 'B · LEDs on power bank'],
    note: ['Mesma montagem da A, alimentada por um power bank no USB, sem computador. A reserva de 6 pilhas AA no P4 é opcional e não aparece no modelo.', 'Same build as A, powered by a USB power bank with no computer. The optional 6 × AA backup on the P4 jack is not shown in the model.'],
    folder: '../arduino-ide/BussolaSemMotor/B-sem-motor-sem-computador/',
    hideGroups: [...SERVO_PARTS],
    hideNets: [/^SERVO_/, /^FONTE_/],
    routes: [0, 1, 2],
    output: 'led',
    powerBank: true,
    parts: [
      ['Arduino UNO + protoboard 830 + cabo USB A-B', 'Arduino UNO + 830 breadboard + USB A-B cable', 1],
      ['Sensor ultrassônico HC-SR04', 'HC-SR04 ultrasonic sensor', 3],
      ['LED 5 mm do kit (ou 10 mm alto brilho)', '5 mm kit LED (or 10 mm high-brightness)', 3],
      ['Resistor 300 Ω', '300 Ω resistor', 3],
      ['Jumpers macho-fêmea 20 cm', '20 cm male-female jumpers', '1 pacote'],
      ['Power bank 5 V, 5000 mAh ou mais, saída USB-A', '5 V power bank, 5000 mAh or more, USB-A output', 1],
      ['Reserva opcional: suporte de 6 pilhas AA, chave e plug P4', 'Optional backup: 6 × AA holder, switch and P4 plug', 1],
    ],
  },
};

VARIANTS.servoAutonomo = {
  ...VARIANTS.servo,
  label: ['MostraTec · UNO no power bank', 'MostraTec · USB power bank'],
  note: ['O power bank alimenta a UNO pelo USB. O SG90 do ponteiro recebe o sinal no D9 e continua na fonte de 5 V, com terra comum.', 'The power bank feeds the UNO USB port. The pointer servo takes its signal on D9 and stays on a 5 V supply with a common ground.'],
  powerBank: true,
  parts: [...VARIANTS.servo.parts, ['Power bank 5 V para a UNO', '5 V power bank for the UNO', 1]],
};

// mm do Blender (x, y, z para cima) → glTF em metros: [x, z, -y] / 1000 (scene-manifest.json).
const mm = (THREE, x, y, z) => new THREE.Vector3(x / 1000, z / 1000, -y / 1000);
const ROUTE_ANGLES = [40, 90, 140];
const LED_COLORS = ['#3ed68c', '#58c4f6', '#b992ff'];
// Faixas sob a base que o servo usava (SERVO_SIGNAL/POS/GND): ficam livres sem motor.
const LANES = [
  { pin: 'UNO_D9', z: -19.9, y: 117, x: 297.46 },
  { pin: 'UNO_D10', z: -20.75, y: 118.5, x: 300 },
  { pin: 'UNO_D11', z: -21.6, y: 120, x: 302.54 },
];

/** Cria as peças extras das variantes sem motor. Nada é adicionado ao modelo original até `attach`. */
export function buildVariantExtras(THREE, model, manifest) {
  const terminals = manifest.wiring?.terminals ?? {};
  const pointer = manifest.dynamic?.pointer ?? { pivot_mm: [300, 374.3, 120] };
  const [px, py, pz] = pointer.pivot_mm;

  // Lado da frente do mostrador: onde o ponteiro fica em relação ao eixo.
  const pivot = mm(THREE, px, py, pz);
  const pointerGroup = model.getObjectByName('ponteiro');
  let frontSign = -1;
  if (pointerGroup) {
    const c = new THREE.Box3().setFromObject(pointerGroup).getCenter(new THREE.Vector3());
    frontSign = Math.sign(c.z - pivot.z) || -1; // em glTF, z = -y
  }
  // Raio do fio: o mesmo dos jumpers do modelo.
  const sample = model.getObjectByName('SERVO_SIGNAL') ?? model.getObjectByName('HC_A_TRIG');
  let wireRadius = 0.0006;
  let wireRough = 0.6;
  if (sample?.isMesh) {
    sample.geometry.computeBoundingBox();
    const s = sample.geometry.boundingBox.getSize(new THREE.Vector3()).multiply(sample.getWorldScale(new THREE.Vector3()));
    const smallest = Math.min(...[s.x, s.y, s.z].filter(v => v > 1e-6));
    if (Number.isFinite(smallest)) wireRadius = Math.max(0.0004, Math.min(0.0012, smallest / 2));
    wireRough = sample.material?.roughness ?? wireRough;
  }
  const gndSample = model.getObjectByName('UNO_GND_BARRAMENTO');

  const ledsGroup = new THREE.Group();
  ledsGroup.name = 'variante_leds';
  const leds = [];
  const halos = [];
  // Brilho do LED aceso: um disco de luz aditivo na frente da lente.
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const nets = [];
  const ledRadius = 40; // mm, onde a ponta do ponteiro apontava para cada rota
  const tube = (points, material, name) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.02);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, points.length * 12), wireRadius, 8, false), material);
    mesh.name = name;
    return mesh;
  };
  const purple = new THREE.MeshStandardMaterial({ color: '#7d4bc4', roughness: wireRough });
  const grey = gndSample?.material?.clone?.() ?? new THREE.MeshStandardMaterial({ color: '#3a3d3f', roughness: wireRough });

  // Onde a ponta do ponteiro fica em cada rota: gira o próprio ponteiro do modelo
  // para o ângulo de cada rota (a mesma conta da simulação) e mede a ponta.
  const tips = ROUTE_ANGLES.map(deg => {
    if (!pointerGroup) return null;
    const previous = pointerGroup.rotation.z;
    pointerGroup.rotation.z = THREE.MathUtils.degToRad(deg - 90);
    pointerGroup.updateMatrixWorld(true);
    let best = null, bestDistance = -1;
    const v = new THREE.Vector3();
    pointerGroup.traverse(o => {
      if (!o.isMesh) return;
      const position = o.geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld);
        const d = Math.hypot(v.x - pivot.x, v.y - pivot.y);
        if (d > bestDistance) { bestDistance = d; best = v.clone(); }
      }
    });
    pointerGroup.rotation.z = previous;
    pointerGroup.updateMatrixWorld(true);
    return best;
  });

  let dialFront = null;
  model.traverse(o => {
    if (!o.isMesh || !/disco|mostrador|rosa_faceta|aro_mostrador/i.test(o.name)) return;
    const box = new THREE.Box3().setFromObject(o);
    const z = frontSign > 0 ? box.max.z : box.min.z;
    if (dialFront === null || z * frontSign > dialFront * frontSign) dialFront = z;
  });

  ROUTE_ANGLES.forEach((deg, route) => {
    const a = THREE.MathUtils.degToRad(deg);
    let lx = px + ledRadius * Math.cos(a), lz = pz + ledRadius * Math.sin(a);
    const tip = tips[route];
    if (tip) {
      const dx = tip.x - pivot.x, dy = tip.y - pivot.y, length = Math.hypot(dx, dy);
      const r = Math.min(ledRadius, length * 1000 + 3);
      lx = (pivot.x + dx / length * r / 1000) * 1000;
      lz = (pivot.y + dy / length * r / 1000) * 1000;
    }
    const front = py + frontSign * -1 * 2.2; // y em mm: frente do mostrador (frontSign em glTF z = -y)
    const back = py - frontSign * -1 * 6;
    const led = new THREE.Group();
    led.name = `LED_${'ABC'[route]}`;
    const lens = new THREE.MeshStandardMaterial({ color: LED_COLORS[route], roughness: 0.25, transparent: true, opacity: 0.85, emissive: LED_COLORS[route], emissiveIntensity: 0.05 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.0045, 20), lens);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.0025, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), lens);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.0029, 0.0029, 0.0008, 20), lens);
    // O cilindro nasce no eixo Y: deita no eixo do mostrador (glTF z).
    for (const m of [body, dome, rim]) { m.rotation.x = frontSign > 0 ? Math.PI / 2 : -Math.PI / 2; m.name = `LED_${'ABC'[route]}_corpo`; }
    body.position.z = 0; dome.position.z = frontSign * 0.00225; rim.position.z = -frontSign * 0.0022;
    led.add(body, dome, rim);
    lens.userData.base = LED_COLORS[route];
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: LED_COLORS[route], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    halo.scale.set(0.02, 0.02, 1);
    halo.position.z = frontSign * 0.004;
    halo.name = `LED_${'ABC'[route]}_brilho`;
    led.add(halo);
    halos.push(halo);
    led.position.copy(mm(THREE, lx, front, lz));
    // A lente encosta na face mais à frente do mostrador (onde também vai a colagem T08).
    if (dialFront !== null) led.position.z = dialFront + frontSign * 0.0024;
    ledsGroup.add(led);

    // Resistor de 300 Ω atrás do mostrador, na perna longa (anodo).
    const resistor = new THREE.Group();
    resistor.name = `R300_${'ABC'[route]}`;
    const res = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.006, 12), new THREE.MeshStandardMaterial({ color: '#d9c39a', roughness: 0.7 }));
    const bands = ['#ff7a00', '#111111', '#a05a2c', '#c9a227'].map((c, i) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.00095, 0.00095, 0.0006, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); b.position.y = -0.0018 + i * 0.0012; return b; });
    resistor.add(res, ...bands);
    resistor.position.copy(mm(THREE, lx, back, lz - 7));
    ledsGroup.add(resistor);

    // Comando: Dx → resistor → LED, pelas faixas que eram do servo.
    const lane = LANES[route];
    const t = terminals[lane.pin] ?? [271.06 - route * 2.54, 65, 18];
    const pts = [
      [t[0], t[1], t[2]], [t[0], t[1], 21.5], [t[0], 86, 21.5], [t[0], 86, lane.z], [t[0], lane.y, lane.z],
      [lane.x, lane.y, lane.z], [lane.x, 340, lane.z], [lane.x, 340, lz - 14], [lx, back, lz - 14], [lx, back, lz - 10],
    ].map(p => mm(THREE, ...p));
    const name = `LED_${'ABC'[route]}_CMD`;
    const wire = tube(pts, purple, name);
    ledsGroup.add(wire);
    const legTop = tube([mm(THREE, lx, back, lz - 4), mm(THREE, lx, back, lz), led.position.clone()], purple, `${name}_perna`);
    ledsGroup.add(legTop);
    nets.push({ id: name, from: lane.pin, to: `LED_${'ABC'[route]}`, fromLabel: `UNO ${lane.pin.replace('UNO_', '')}`, toLabel: `300 Ω → LED ${'ABC'[route]}`, color: 'roxo', function: 'sinal', circuit: 'ABC'[route], objectNames: [name, `${name}_perna`] });
    leds.push(lens);
  });

  // GND dos LEDs: barramento atrás da rosa e um fio até o GND ao lado do D13.
  const g = terminals.UNO_GND_DIG ?? [258.36, 65, 18];
  const busY = py - frontSign * -1 * 7;
  const bus = tube([mm(THREE, px - 34, busY, pz - 12), mm(THREE, px, busY, pz - 16), mm(THREE, px + 34, busY, pz - 12)], grey, 'LED_GND_BARRAMENTO');
  const gnd = tube([
    [g[0], g[1], g[2]], [g[0], g[1], 21.5], [g[0], 86, 21.5], [g[0], 86, -22.45], [g[0], 121.5, -22.45],
    [305.1, 121.5, -22.45], [305.1, 340, -22.45], [305.1, 340, pz - 16], [px, busY, pz - 16],
  ].map(p => mm(THREE, ...p)), grey, 'LED_GND');
  ledsGroup.add(bus, gnd);
  nets.push({ id: 'LED_GND', from: 'UNO_GND_DIG', to: 'LED_GND_BARRAMENTO', fromLabel: 'UNO GND (D13)', toLabel: 'GND dos LEDs', color: 'gnd', function: 'alimentação', circuit: 'power', objectNames: ['LED_GND', 'LED_GND_BARRAMENTO'] });

  // Power bank (variante B): no lugar da fonte, com cabo até a USB-B da UNO.
  const powerGroup = new THREE.Group();
  powerGroup.name = 'variante_powerbank';
  const fonte = model.getObjectByName('fonte');
  const jack = model.getObjectByName('UNO_jack_DC');
  const pcb = model.getObjectByName('UNO_PCB');
  if (fonte) {
    const fb = new THREE.Box3().setFromObject(fonte);
    const c = fb.getCenter(new THREE.Vector3());
    const bank = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.016, 0.140), new THREE.MeshStandardMaterial({ color: '#2b2f33', roughness: 0.55, metalness: 0.1 }));
    bank.name = 'power_bank';
    bank.position.set(c.x, fb.min.y + 0.008, c.z);
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.005, 0.002), new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.4, metalness: 0.6 }));
    port.position.set(c.x, fb.min.y + 0.008, c.z - 0.071);
    powerGroup.add(bank, port);
    if (pcb) {
      const pb = new THREE.Box3().setFromObject(pcb);
      const jc = jack ? new THREE.Box3().setFromObject(jack).getCenter(new THREE.Vector3()) : new THREE.Vector3(pb.min.x, pb.max.y, pb.min.z);
      // A USB-B fica na mesma borda do jack DC, a cerca de 30 mm dele, dentro da placa.
      const towardCenter = pb.getCenter(new THREE.Vector3()).sub(jc);
      const alongZ = Math.abs(towardCenter.z) > Math.abs(towardCenter.x);
      const usb = jc.clone();
      if (alongZ) usb.z += Math.sign(towardCenter.z) * 0.030; else usb.x += Math.sign(towardCenter.x) * 0.030;
      usb.y = pb.max.y + 0.005;
      const plug = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.011, 0.016), new THREE.MeshStandardMaterial({ color: '#1d1f21', roughness: 0.6 }));
      plug.position.copy(usb);
      const start = port.position.clone().add(new THREE.Vector3(0, 0, -0.006));
      const mid1 = start.clone().add(new THREE.Vector3(0, 0, -0.03));
      const mid2 = usb.clone().add(new THREE.Vector3(0, 0.02, 0));
      const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([start, mid1, mid2, usb]), 48, 0.0018, 10, false), new THREE.MeshStandardMaterial({ color: '#1d1f21', roughness: 0.7 }));
      cable.name = 'cabo_USB_power_bank';
      powerGroup.add(plug, cable);
    }
  }
  return { ledsGroup, leds, halos, nets, powerGroup };
}

export function filterNets(nets, variant) {
  const v = VARIANTS[variant] ?? VARIANTS.servo;
  return nets.filter(n => !v.hideNets.some(re => re.test(n.id ?? '')));
}
