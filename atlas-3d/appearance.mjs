import {bindPanelMotion} from '../atlas-motion.mjs';

const storageKey = 'bussola-atlas-theme';
const stageColors = {dark: '#000000', light: '#f3f1ec'};

function readTheme() {
  try {
    return localStorage.getItem(storageKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let theme = readTheme();

export function getThemeBackground() {
  return stageColors[theme];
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
  bindPanelMotion('.camera-panel, .simulation, aside section');
}
