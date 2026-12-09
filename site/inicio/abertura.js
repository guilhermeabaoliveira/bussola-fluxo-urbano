const opening = document.querySelector('.opening');
const control = document.querySelector('.opening-motion');
const artwork = document.querySelector('.opening-art');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function stop() {
  opening.classList.remove('is-playing', 'is-paused');
  control.textContent = 'Rever abertura';
}

function play() {
  opening.classList.add('is-playing');
  opening.classList.remove('is-paused');
  control.textContent = 'Pausar abertura';
}

control.hidden = false;
control.addEventListener('click', () => {
  if (opening.classList.contains('is-playing') && !opening.classList.contains('is-paused')) {
    opening.classList.add('is-paused');
    control.textContent = 'Continuar abertura';
  } else {
    play();
  }
});
artwork.addEventListener('animationend', stop);
reducedMotion.addEventListener('change', event => { if (event.matches) stop(); });
if (!reducedMotion.matches && !navigator.connection?.saveData) play();
