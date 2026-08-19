document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    const notice = document.querySelector('.copy-notice');
    try {
      await navigator.clipboard.writeText(value);
      notice.textContent = `${value} copiado`;
    } catch {
      notice.textContent = `Cor: ${value}`;
    }
    notice.classList.add('visible');
    window.setTimeout(() => notice.classList.remove('visible'), 1800);
  });
});
