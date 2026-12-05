/** Comportamentos gerais da página: aparecer ao rolar, copiar, gráficos. */
import { iniciarGraficos } from './graficos';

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
  { threshold: 0.15 },
);
document.documentElement.classList.add('animar-rolagem');
document.querySelectorAll('.revela, .marca, .carimbo').forEach((el) => io.observe(el));

// copiar resposta
document.addEventListener('click', async (ev) => {
  const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-copiar]');
  if (!b) return;
  try {
    await navigator.clipboard.writeText(`${b.dataset.copiar} — austeridade é escolha: ${location.origin}${location.pathname}`);
    const t = b.textContent;
    b.textContent = 'Copiado! ✓';
    setTimeout(() => (b.textContent = t), 1600);
  } catch {
    /* navegador sem permissão de área de transferência */
  }
});

if (document.querySelector('[data-grafico]')) iniciarGraficos();
