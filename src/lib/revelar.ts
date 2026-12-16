/** Comportamentos gerais da página: aparecer ao rolar e copiar. */

// aparecer ao rolar (.revela, .marca, .carimbo)
const io = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) {
        e.target.classList.add('visivel');
        io.unobserve(e.target);
      }
    }
  },
);
document.documentElement.classList.add('animar-rolagem');
document.querySelectorAll('.revela, .marca, .carimbo').forEach((el) => io.observe(el));

// copiar resposta
document.addEventListener('click', async (ev) => {
  const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-copiar]');
  if (!b || b.disabled) return;
  const status = b.parentElement?.querySelector('[role="status"]');
  const texto = b.textContent;
  b.disabled = true;
  if (status) status.textContent = '';
  try {
    await navigator.clipboard.writeText(`${b.dataset.copiar} — austeridade é escolha: ${location.origin}${location.pathname}`);
    b.textContent = 'Copiado! ✓';
    if (status) status.textContent = 'Resposta copiada.';
    setTimeout(() => {
      b.textContent = texto;
      b.disabled = false;
    }, 1600);
  } catch {
    b.disabled = false;
    if (status) status.textContent = 'Não foi possível copiar. Selecione o texto acima para copiá-lo.';
  }
});
