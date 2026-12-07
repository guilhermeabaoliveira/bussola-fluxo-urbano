import {bindPanelMotion} from '../atlas-motion.mjs';

const storageKey = 'bussola-atlas-theme';

function readTheme() {
  try {
    return localStorage.getItem(storageKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let theme = readTheme();

// The 3D canvas is transparent: the cutting mat behind it is drawn by CSS in both themes.
export function getThemeBackground() {
  return null;
}

// The mark's needle repeats the pointer angle of the simulation (A 40°, B 90°, C 140°, neutral 15°).
function bindNeedle() {
  const mark = document.getElementById('marca-rosa');
  const clock = document.getElementById('sim-clock');
  if (!mark || !clock) return;
  const routes = [[40, 'A'], [90, 'B'], [140, 'C']];
  let last = null;
  const read = () => {
    const match = clock.textContent.match(/(?:ponteiro|pointer)\s+(-?\d+(?:[.,]\d+)?)°/i);
    if (!match) return;
    const angle = Number(match[1].replace(',', '.'));
    if (angle === last) return;
    last = angle;
    mark.style.setProperty('--agulha', `${angle - 90}deg`);
    const route = routes.find(([target]) => Math.abs(target - angle) < 4);
    mark.dataset.rota = route ? route[1] : '';
  };
  new MutationObserver(read).observe(clock, {childList: true, characterData: true, subtree: true});
  read();
}

export function bindTheme(onChange) {
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  const label = document.getElementById('theme-label');

  function labelThemeAction() {
    const english = root.lang.startsWith('en');
    const light = theme === 'light';
    label.textContent = english ? (light ? 'Dark' : 'Light') : (light ? 'Escuro' : 'Claro');
    button.setAttribute('aria-label', english
      ? (light ? 'Switch to dark theme' : 'Switch to light theme')
      : (light ? 'Ativar tema escuro' : 'Ativar tema claro'));
  }

  function applyTheme() {
    root.dataset.theme = theme;
    labelThemeAction();
    onChange(getThemeBackground());
  }

  button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // The control works for the current visit when storage is unavailable.
    }
    applyTheme();
  });
  document.addEventListener('atlas-language-change', labelThemeAction);
  applyTheme();
  button.disabled = false;
  bindNeedle();
  bindPanelMotion('.camera-panel, .simulation, #wiring-panel, aside section');
}
