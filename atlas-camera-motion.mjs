import { MathUtils, Spherical } from "three";

// Interpolate around the target so opposite views never move through it.
export function createCameraMotion(camera, controls, onPresetChange) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const offset = new Spherical();
  let pending = null;
  let activePreset = null;

  function cancel() {
    pending = null;
  }

  function indicate(preset) {
    activePreset = preset ? { orientation: camera.quaternion.clone(), target: controls.target.clone() } : null;
    onPresetChange(preset);
  }

  function place(position, target, preset) {
    controls.target.copy(target);
    camera.position.copy(position);
    controls.update();
    indicate(preset);
  }

  function move(position, target, animate = false, preset = null) {
    cancel();
    if (!animate || preference.matches
      || (position.distanceToSquared(camera.position) + target.distanceToSquared(controls.target) < 1e-10)) {
      place(position, target, preset);
      return;
    }
    const fromTarget = controls.target.clone();
    const from = new Spherical().setFromVector3(camera.position.clone().sub(fromTarget));
    const to = new Spherical().setFromVector3(position.clone().sub(target));
    const turn = MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, 2 * Math.PI) - Math.PI;
    indicate(null);
    pending = { position, target: target.clone(), fromTarget, from, to, turn, preset, started: performance.now() };
  }

  function update(time) {
    if (!pending) return;
    const { position, target, fromTarget, from, to, turn, preset, started } = pending;
    const fraction = MathUtils.clamp((time - started) / 220, 0, 1);
    if (fraction === 1) {
      cancel();
      place(position, target, preset);
      return;
    }
    const ease = fraction * fraction * (3 - 2 * fraction);
    controls.target.lerpVectors(fromTarget, target, ease);
    offset.set(MathUtils.lerp(from.radius, to.radius, ease), MathUtils.lerp(from.phi, to.phi, ease), from.theta + turn * ease);
    camera.position.setFromSpherical(offset).add(controls.target);
  }

  controls.addEventListener("start", cancel);
  controls.addEventListener("change", () => {
    if (activePreset && (camera.quaternion.angleTo(activePreset.orientation) > .0001
      || controls.target.distanceToSquared(activePreset.target) > 1e-10)) indicate(null);
  });
  preference.addEventListener("change", () => {
    if (preference.matches && pending) move(pending.position, pending.target, false, pending.preset);
  });
  indicate(null);
  return { move, update, cancel };
}
