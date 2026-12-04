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

reducedMotion.addEventListener?.('change', () => {
  if (reducedMotion.matches) for (const animation of running) animation.cancel();
});

document.addEventListener('focusin', ({ target }) => {
  for (let element = target; element; element = element.parentElement) effects.get(element)?.cancel();
});
