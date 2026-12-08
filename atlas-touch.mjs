// Controles de mão para as cenas 3D (Atlas 3D, Montagem MDF, Colagens).
// - Celular: a página rola normalmente por cima do modelo. Um toque em
//   "Mexer na maquete" libera girar com um dedo e aproximar com dois;
//   "Pronto" devolve a rolagem. Some sozinho quando a cena sai da tela.
// - Todas as telas: uma placa com setas de girar, inclinar e aproximar,
//   que repete enquanto o botão fica pressionado.
// Sem dependências além do OrbitControls já usado em cada página.

const CSS = `
.toque-gate{position:absolute;z-index:4;left:50%;bottom:18px;transform:translateX(-50%);display:none;align-items:center;gap:10px;
  padding:12px 20px 12px 16px;border:0;border-radius:99px;background:#f2efe6;color:#131617;font:700 15px/1.1 inherit;font-family:inherit;
  box-shadow:0 6px 24px #0008;cursor:pointer;white-space:nowrap}
.toque-gate svg{width:22px;height:22px;flex:none}
.toque-gate[data-on="true"]{background:#131617;color:#f2efe6;outline:1.5px solid #f2efe6}
.toque-pad{position:absolute;z-index:4;right:var(--toque-right,max(3.6vw,16px));bottom:var(--toque-bottom,18px);display:grid;grid-template-columns:repeat(3,40px);grid-template-rows:repeat(2,40px);gap:4px;
  padding:8px;border-radius:14px;background:#f2efe6;color:#131617;box-shadow:0 6px 24px #0006}
.toque-pad button{display:grid;place-items:center;width:40px;height:40px;padding:0;margin:0;border:0;border-radius:10px;background:#e7e3d8;color:#131617;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.toque-pad button:hover{background:#d6d1c4}
.toque-pad button:active{background:#131617;color:#f2efe6}
.toque-pad button:focus-visible{outline:2px solid #131617;outline-offset:2px}
.toque-pad svg{width:20px;height:20px;pointer-events:none}
.toque-dica{position:absolute;z-index:5;left:50%;top:40%;transform:translate(-50%,-50%);width:max-content;max-width:min(300px,calc(100% - 40px));margin:0;padding:10px 16px;border-radius:14px;text-align:center;background:#0b0f10cc;color:#f2efe6;font:500 13px/1.3 inherit;font-family:inherit;pointer-events:none;opacity:0;transition:opacity .3s}
.toque-dica[data-show="true"]{opacity:1}
.toque-coarse .toque-gate{display:inline-flex}
.toque-coarse .toque-pad{left:50%;right:auto;transform:translateX(-50%);bottom:76px;grid-template-columns:repeat(6,40px);grid-template-rows:40px;padding:6px;gap:4px}
.toque-coarse .toque-pad button{width:40px;height:40px}
.toque-coarse .toque-pad button:nth-child(3){order:1}.toque-coarse .toque-pad button:nth-child(2){order:2}.toque-coarse .toque-pad button:nth-child(5){order:3}.toque-coarse .toque-pad button:nth-child(4){order:4}.toque-coarse .toque-pad button:nth-child(6){order:5}
.toque-coarse:not(.toque-ativo) .toque-pad{display:none}
@media (max-width:900px){.toque-pad:not(.toque-coarse *){grid-template-columns:repeat(3,44px);grid-template-rows:repeat(2,44px)}.toque-pad button{width:44px;height:44px}}
@media (prefers-reduced-motion:reduce){.toque-dica{transition:none}}
.toque-gate::before,.toque-pad button::before{content:none;display:none}
.toque-gate,.toque-pad button{min-height:0;min-width:0;text-transform:none;letter-spacing:0}
.toque-gate:hover{background:#e7e3d8;color:#131617}
.toque-gate[data-on="true"]:hover{background:#000;color:#f2efe6}
html[data-theme="dark"] .toque-pad{background:#151c18;color:#f2efe6;border:1px solid #425449}
html[data-theme="dark"] .toque-pad button{background:#24322a;color:#f2efe6}
html[data-theme="dark"] .toque-pad button:hover{background:#354b3c}
html[data-theme="dark"] .toque-pad button:focus-visible{outline-color:#c4dfcf}
html[data-theme="dark"] .toque-gate{background:#24322a;color:#f2efe6;border:1px solid #53675a}

`;

const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  // mão com seta curva: girar a maquete com o dedo
  hand: icon('<path d="M9 13V6.5a1.5 1.5 0 0 1 3 0V12"/><path d="M12 11V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M15 11.5V7.5a1.5 1.5 0 0 1 3 0v6.5a6 6 0 0 1-6 6h-.6a5 5 0 0 1-3.9-1.9L5 14.6a1.6 1.6 0 0 1 2.4-2.1L9 14"/><path d="M3.5 6.5a7 7 0 0 1 3-3.4"/><path d="M3 3.5v3h3"/>'),
  check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  right: icon('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M18 2.5v4h-4"/>'),
  left: icon('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M6 2.5v4h4"/>'),
  up: icon('<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>'),
  down: icon('<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>'),
  plus: icon('<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6M16 16l4.5 4.5"/>'),
  minus: icon('<circle cx="11" cy="11" r="7"/><path d="M8 11h6M16 16l4.5 4.5"/>'),
};

function injectStyle() {
  if (document.getElementById('atlas-touch-css')) return;
  const style = document.createElement('style');
  style.id = 'atlas-touch-css';
  // As páginas têm regras genéricas de botão (.atlas-secondary button…);
  // classes repetidas dão às placas de toque especificidade suficiente.
  style.textContent = CSS.replace(/\.toque-(gate|pad)\b/g, '.toque-$1.toque-$1.toque-$1');
  document.head.append(style);
}

const en = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
const L = (pt, eng) => (en() ? eng : pt);

/**
 * @param {object} o
 * @param {HTMLElement} o.host   elemento posicionado que recebe as placas (a cena)
 * @param {HTMLCanvasElement} o.canvas
 * @param {object} o.controls    OrbitControls
 * @param {object} o.camera
 * @param {object} o.THREE
 * @param {() => void} [o.onMove]  chamado antes de cada ajuste (cancela animação de câmera)
 * @param {() => void} [o.afterMove]
 */
export function bindTouchControls({ host, canvas, controls, camera, THREE, onMove, afterMove }) {
  if (!host || !canvas || !controls || !camera) return;
  injectStyle();
  const coarse = matchMedia('(pointer: coarse)');
  let active = false;

  const gate = document.createElement('button');
  gate.type = 'button';
  gate.className = 'toque-gate';
  const hint = document.createElement('p');
  hint.className = 'toque-dica';
  hint.setAttribute('aria-live', 'polite');

  const pad = document.createElement('div');
  pad.className = 'toque-pad';
  pad.setAttribute('role', 'group');
  const moves = [
    ['left', () => orbit(-1, 0), 'Girar para a esquerda', 'Rotate left'],
    ['up', () => orbit(0, -1), 'Inclinar para cima', 'Tilt up'],
    ['right', () => orbit(1, 0), 'Girar para a direita', 'Rotate right'],
    ['minus', () => dolly(1 / 0.9), 'Afastar', 'Zoom out'],
    ['down', () => orbit(0, 1), 'Inclinar para baixo', 'Tilt down'],
    ['plus', () => dolly(0.9), 'Aproximar', 'Zoom in'],
  ];
  const padButtons = moves.map(([name, run, pt, eng]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = ICONS[name];
    b.dataset.pt = pt;
    b.dataset.en = eng;
    holdToRepeat(b, run);
    pad.append(b);
    return b;
  });
  host.append(hint, pad, gate);

  const spherical = new THREE.Spherical();
  const offset = new THREE.Vector3();
  function orbit(dx, dy) {
    onMove?.();
    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);
    spherical.theta -= dx * 0.12;
    spherical.phi = Math.min(Math.max(spherical.phi + dy * 0.09, Math.max(controls.minPolarAngle, 0.02)), Math.min(controls.maxPolarAngle, Math.PI - 0.02));
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
    camera.lookAt(controls.target);
    controls.update();
    afterMove?.();
  }
  function dolly(k) {
    onMove?.();
    offset.copy(camera.position).sub(controls.target);
    const d = Math.min(Math.max(offset.length() * k, controls.minDistance || 0), controls.maxDistance || Infinity);
    offset.setLength(d);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    afterMove?.();
  }

  function label() {
    pad.setAttribute('aria-label', L('Girar e aproximar a maquete', 'Rotate and zoom the model'));
    for (const b of padButtons) { const t = L(b.dataset.pt, b.dataset.en); b.setAttribute('aria-label', t); b.title = t; }
    gate.innerHTML = active
      ? `${ICONS.check}<span>${L('Pronto, voltar a rolar', 'Done, back to scrolling')}</span>`
      : `${ICONS.hand}<span>${L('Mexer na maquete', 'Move the model')}</span>`;
    gate.setAttribute('aria-pressed', String(active));
    gate.dataset.on = String(active);
  }

  let hintTimer;
  function showHint(text) {
    hint.textContent = text;
    hint.dataset.show = 'true';
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { hint.dataset.show = 'false'; }, 3200);
  }

  function apply() {
    const isCoarse = coarse.matches;
    host.classList.toggle('toque-coarse', isCoarse);
    host.classList.toggle('toque-ativo', isCoarse && active);
    // No celular, só capturar o dedo quando a pessoa pediu; senão a página rola.
    const capture = !isCoarse || active;
    controls.enabled = capture;
    canvas.style.touchAction = capture ? 'none' : 'pan-y pinch-zoom';
    label();
  }

  gate.addEventListener('click', () => {
    active = !active;
    apply();
    if (active) showHint(L('Um dedo gira · dois dedos aproximam e movem', 'One finger rotates · two fingers zoom and pan'));
  });

  // Toque curto sem a trava ligada: lembra onde liberar o giro.
  let start = null;
  canvas.addEventListener('touchstart', e => { start = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null; }, { passive: true });
  canvas.addEventListener('touchend', e => {
    if (!coarse.matches || active || !start) return;
    const t = e.changedTouches[0];
    if (Math.hypot(t.clientX - start[0], t.clientY - start[1]) < 8 && Date.now() - start[2] < 400) {
      showHint(L('Toque em “Mexer na maquete” para girar', 'Tap “Move the model” to rotate'));
    }
  }, { passive: true });

  // Saiu da tela: devolve a rolagem sozinho.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (active && !entries[0].isIntersecting) { active = false; apply(); }
    }, { threshold: 0.15 }).observe(host);
  }

  coarse.addEventListener?.('change', apply);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  apply();
  return { setActive(v) { active = !!v; apply(); } };
}

function holdToRepeat(button, run) {
  let timer = null, delay = null;
  const stop = () => { clearTimeout(delay); clearInterval(timer); timer = delay = null; };
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture?.(e.pointerId);
    run();
    delay = setTimeout(() => { timer = setInterval(run, 60); }, 320);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, stop);
  // Teclado (Enter/Espaço) gera click sem pointerdown.
  button.addEventListener('click', e => { if (e.detail === 0) run(); });
  button.addEventListener('contextmenu', e => e.preventDefault());
}
