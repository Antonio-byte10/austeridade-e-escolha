/** Comportamentos gerais da página: aparecer ao rolar, valores ao vivo, copiar, gráficos. */
import { carregar, dataBR, num } from './dados';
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
document.querySelectorAll('.revela, .marca, .carimbo').forEach((el) => io.observe(el));

// valores que se atualizam sozinhos: data-valor="arquivo:campo" (campo pode ter pontos)
async function preencherValores() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-valor]')].filter((el) => el.dataset.valor);
  for (const el of els) {
    const [arquivo, caminho] = el.dataset.valor!.split(':');
    try {
      const pacote = await carregar(arquivo);
      let v: any = { ...pacote, ...pacote.dados };
      for (const parte of caminho.split('.')) v = Array.isArray(v) && parte === '-1' ? v[v.length - 1] : v?.[parte];
      if (v == null) continue;
      const casas = Number(el.dataset.casas ?? 1);
      el.textContent = typeof v === 'number' ? num(v, casas) : /^\d{4}-\d{2}-\d{2}$/.test(v) ? dataBR(v) : String(v);
    } catch {
      /* mantém o valor escrito no HTML */
    }
  }
}
preencherValores();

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
