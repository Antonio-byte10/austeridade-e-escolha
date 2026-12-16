/** Carrega os JSON gerados por scripts/atualizar_dados.py (com cache). */
export interface Pacote<T = any> {
  coletado_em: string;
  fontes: { nome: string; url: string }[];
  notas: string;
  dados: T;
}

const cache = new Map<string, Promise<Pacote>>();

export function base(): string {
  return ((window as any).__BASE__ as string) ?? '';
}

export function carregar<T = any>(nome: string): Promise<Pacote<T>> {
  if (!cache.has(nome)) {
    cache.set(
      nome,
      fetch(`${base()}/data/${nome}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`Falha ao carregar ${nome}.json (HTTP ${r.status})`);
          return r.json();
        })
        .catch((erro) => {
          cache.delete(nome);
          throw erro;
        }),
    );
  }
  return cache.get(nome)! as Promise<Pacote<T>>;
}

const formatadores = new Map<number, Intl.NumberFormat>();
/** Número no padrão brasileiro: 1.234,5 */
export function num(v: number | null | undefined, casas = 1): string {
  if (v == null || Number.isNaN(v)) return '–';
  if (!formatadores.has(casas)) {
    formatadores.set(
      casas,
      new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }),
    );
  }
  return formatadores.get(casas)!.format(v);
}

export function dataBR(iso: string): string {
  const [a, m] = iso.split('-');
  return `${m}/${a}`;
}
