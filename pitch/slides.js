const pitch = document.querySelector('.pitch');
const pages = [...pitch.querySelectorAll('.page')];
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const counter = document.querySelector('#counter');
let pageIndex = 0;

function show(index, moveFocus) {
  pageIndex = Math.min(pages.length - 1, Math.max(0, index));
  pages.forEach((page, position) => { page.hidden = pageIndex !== position; });
  previous.disabled = pageIndex === 0;
  next.disabled = pageIndex === pages.length - 1;
  counter.textContent = `${pageIndex + 1} / ${pages.length}`;
  if (moveFocus) pages[pageIndex].querySelector('h2').focus({ preventScroll: true });
}

previous.addEventListener('click', () => show(pageIndex - 1, true));
next.addEventListener('click', () => show(pageIndex + 1, true));
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    show(pageIndex + (event.key === 'ArrowRight' ? 1 : -1), true);
  }
});
document.querySelector('#pitch-control').hidden = false;
pitch.classList.add('is-ready');
show(0, false);
