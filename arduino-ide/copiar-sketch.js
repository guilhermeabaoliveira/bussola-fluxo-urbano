for (const button of document.querySelectorAll('[data-copy-sketch]')) {
  const code = document.getElementById(button.dataset.copySketch);
  const status = button.parentElement.querySelector('[role="status"]');

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Código copiado.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Código selecionado. Pressione Ctrl+C ou ⌘C para copiar.';
    }
  });
}
