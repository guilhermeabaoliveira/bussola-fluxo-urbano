export function iluminarMaquete(THREE, scene, renderer, { studio = false } = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = studio ? THREE.AgXToneMapping : THREE.NeutralToneMapping;
  renderer.toneMappingExposure = studio ? 1.45 : 1.24;

  scene.add(new THREE.HemisphereLight(studio ? '#ffffff' : '#fff5e0', '#a4b3c4', 2.35));

  const principal = new THREE.DirectionalLight(studio ? '#ffffff' : '#fff9ee', 1.78);
  principal.position.set(.65, 1.3, -.55);
  scene.add(principal);
}
