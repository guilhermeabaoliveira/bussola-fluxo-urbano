const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set();
const effects = new WeakMap();

function animatePanel(panel, frames, duration, delay = 0) {
  if (!panel || reducedMotion.matches || !panel.animate || panel.contains(document.activeElement)) return;
  effects.get(panel)?.cancel();
  const animation = panel.animate(frames, { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.22, 1, .36, 1)' });
  effects.set(panel, animation);
  running.add(animation);
  const finish = () => {
    running.delete(animation);
    if (effects.get(panel) === animation) effects.delete(panel);
  };
  animation.onfinish = finish;
  animation.oncancel = finish;
}

export function bindPanelMotion(selector) {
  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;
  const observer = new IntersectionObserver(entries => {
    const entered = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    for (const [index, entry] of entered.entries()) {
      observer.unobserve(entry.target);
      animatePanel(entry.target, [{ opacity: .82, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }], 260, Math.min(index * 35, 105));
    }
  }, { threshold: .14 });
  for (const panel of document.querySelectorAll(selector)) {
    if (panel.getBoundingClientRect().top >= window.innerHeight) observer.observe(panel);
  }
}

export function pulsePanel(panel) {
  animatePanel(panel, [{ opacity: .78, transform: 'translateY(2px)' },
    { opacity: 1, transform: 'translateY(0)' }], 220);
}

// The three sheets share one stored theme. The 3D canvases are transparent over the CSS cutting mat.
export function bindThemeToggle() {
  const key = 'bussola-atlas-theme';
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const sync = () => {
    const light = root.dataset.theme !== 'dark';
    button.textContent = light ? 'Escuro' : 'Claro';
    button.setAttribute('aria-label', light ? 'Ativar tema escuro' : 'Ativar tema claro');
  };
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, root.dataset.theme); } catch { /* The choice lasts for this visit. */ }
    sync();
  });
  sync();
}

reducedMotion.addEventListener?.('change', () => {
  if (reducedMotion.matches) for (const animation of running) animation.cancel();
});

document.addEventListener('focusin', ({ target }) => {
  for (let element = target; element; element = element.parentElement) effects.get(element)?.cancel();
});
