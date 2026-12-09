export function iluminarMaquete(THREE, scene, renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.24;

  scene.add(new THREE.HemisphereLight('#fff5e0', '#a4b3c4', 2.04));

  const principal = new THREE.DirectionalLight('#fff9ee', 1.78);
  principal.position.set(.5, 1, -.8);
  scene.add(principal);

  const preenchimento = new THREE.DirectionalLight('#edf3ff', .62);
  preenchimento.position.set(-.6, .55, 1);
  scene.add(preenchimento);

  const inferior = new THREE.DirectionalLight('#edf1ec', .26);
  inferior.position.set(.3, -1, -.2);
  scene.add(inferior);
}
