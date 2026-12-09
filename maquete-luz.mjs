export function iluminarMaquete(THREE, scene, renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.24;

  scene.add(new THREE.HemisphereLight('#fff5e0', '#a4b3c4', 2.35));

  const principal = new THREE.DirectionalLight('#fff9ee', 1.78);
  principal.position.set(.65, 1.3, -.55);
  scene.add(principal);
}
