/**
 * Todos os gráficos do site. Cada <div data-grafico="nome"> é desenhado quando
 * chega perto da tela e redesenhado quando muda de largura.
 */
import * as Plot from '@observablehq/plot';
import { carregar, dataBR, num } from './dados';

export const COR = {
  verde: '#009c3b',
  amarelo: '#ffd400',
  azul: '#002776',
  vermelho: '#e0262b',
  roxo: '#7b2cbf',
  laranja: '#f77f00',
  rosa: '#e05297',
  turquesa: '#00a6a6',
  tinta: '#141414',
  cinza: '#8a857c',
  cinzaClaro: '#cfc8ba',
  papel: '#fbf8f1',
};

const PERIODOS = [
  { nome: 'Austeridade', x1: new Date('2015-01-01'), x2: new Date('2019-12-31'), cor: COR.vermelho },
  { nome: 'Pandemia', x1: new Date('2020-03-01'), x2: new Date('2022-12-31'), cor: COR.turquesa },
];

const d = (iso: string) => new Date(iso + 'T00:00:00Z');
const pct = (casas = 0) => (v: number) => `${num(v, casas)}%`;
const fmt = (casas = 1) => (v: number) => num(v, casas);
const ano = (v: Date | number) => (v instanceof Date ? String(v.getFullYear()) : String(v));

type Desenho = (largura: number, opcoes?: any) => Promise<SVGElement | HTMLElement>;

function base(largura: number, extra: Record<string, any> = {}): Record<string, any> {
  const estreito = largura < 520;
  return {
    width: largura,
    height: Math.max(260, Math.min(420, largura * 0.55)),
    marginLeft: 44,
    marginRight: estreito ? 16 : 28,
    marginBottom: 34,
    style: { fontSize: estreito ? '11px' : '12.5px', fontFamily: 'Montserrat, sans-serif', overflow: 'visible' },
    ...extra,
  };
}

function faixas(largura = 999) {
  const alturaTexto = largura >= 480;
  return [
    Plot.rect(PERIODOS, { x1: 'x1', x2: 'x2', fill: 'cor', fillOpacity: 0.09 }),
    alturaTexto
      ? Plot.text(PERIODOS, {
          x: (p: any) => new Date((p.x1.getTime() + p.x2.getTime()) / 2),
          frameAnchor: 'top',
          dy: 4,
          text: 'nome',
          fill: 'cor',
          fontWeight: 700,
          fontSize: 10.5,
        })
      : null,
  ];
}

// ------------------------------------------------------------------ gráficos
const GRAFICOS: Record<string, Desenho> = {
  async balancos(w) {
    const { dados } = await carregar('balancos');
    const linhas = dados.flatMap((l: any) => [
      { ano: l.ano, setor: 'Governo', v: l.governo },
      { ano: l.ano, setor: 'Setor privado', v: l.privado },
      { ano: l.ano, setor: 'Resto do mundo', v: l.resto_do_mundo },
    ]);
    const l2020 = dados.find((l: any) => l.ano === 2020);
    return Plot.plot({
      ...base(w),
      x: { label: null, tickFormat: (v: number) => (w < 520 && v % 4 ? '' : String(v)) },
      y: { label: '% do PIB', grid: true, tickFormat: fmt(0) },
      color: { domain: ['Governo', 'Setor privado', 'Resto do mundo'], range: [COR.azul, COR.verde, COR.cinzaClaro] },
      marks: [
        Plot.barY(linhas, {
          x: 'ano',
          y: 'v',
          fill: 'setor',
          tip: { format: { y: (v: number) => `${num(v)}% do PIB`, x: true } },
        }),
        Plot.ruleY([0], { stroke: COR.tinta, strokeWidth: 1.5 }),
        l2020
          ? Plot.text([l2020], {
              x: 'ano',
              y: 'privado',
              dy: -12,
              text: () => `2020: setor privado\n+${num(l2020.privado)}% do PIB`,
              fill: COR.verde,
              fontWeight: 800,
              lineAnchor: 'bottom',
            })
          : null,
      ],
    });
  },

  async inflacao(w) {
    const { dados } = await carregar('inflacao');
    const linhas = dados.map((l: any) => ({
      ...l,
      x: typeof l.ano === 'number' ? l.ano : Number(String(l.ano).slice(-4)),
      rotulo: String(l.ano),
    }));
    const serie = (campo: string, nome: string) => linhas.map((l: any) => ({ x: l.x, v: l[campo], nome, rotulo: l.rotulo }));
    const todas = [...serie('administrados', 'Preços administrados'), ...serie('livres', 'Preços livres'), ...serie('ipca', 'IPCA total')];
    const l2015 = linhas.find((l: any) => l.x === 2015);
    return Plot.plot({
      ...base(w),
      x: { label: null, tickFormat: (v: number) => String(v) },
      y: { label: '% ao ano', grid: true, tickFormat: fmt(0) },
      color: {
        domain: ['Preços administrados', 'Preços livres', 'IPCA total'],
        range: [COR.vermelho, COR.laranja, COR.tinta],
      },
      marks: [
        Plot.ruleY([0]),
        Plot.lineY(todas, { x: 'x', y: 'v', stroke: 'nome', strokeWidth: (r: any) => (r.nome === 'IPCA total' ? 3 : 2), curve: 'monotone-x' }),
        Plot.dot(todas, { x: 'x', y: 'v', fill: 'nome', r: 2.5 }),
        Plot.tip(todas, Plot.pointer({ x: 'x', y: 'v', title: (r: any) => `${r.rotulo}\n${r.nome}: ${num(r.v)}%` })),
        l2015
          ? Plot.text([l2015], { x: 'x', y: 'administrados', dx: -10, textAnchor: 'end', text: () => `2015: o gasto caiu\ne a inflação foi a ${num(l2015.ipca)}%,\npuxada pelos preços administrados`, fontWeight: 700, fill: COR.vermelho })
          : null,
      ],
    });
  },

  async 'gasto-inflacao'(w) { return dispersao(w, 'ipca', 'Inflação (IPCA, %)', 'gasto_x_inflacao'); },
  async 'gasto-cambio'(w) { return dispersao(w, 'var_cambio', 'Variação do dólar em reais (%)', 'gasto_x_cambio'); },
  async 'gasto-investimento'(w) { return dispersao(w, 'fbcf', 'Crescimento do investimento (FBCF, %)', 'gasto_x_investimento'); },

  async 'receitas-despesas'(w) {
    const { dados } = await carregar('receitas_despesas');
    const linhas = dados.flatMap((l: any) => [
      { periodo: l.periodo, tipo: 'Receita', v: l.receita },
      { periodo: l.periodo, tipo: 'Despesa', v: l.despesa },
    ]);
    return Plot.plot({
      ...base(w, { marginBottom: 40 }),
      fx: { label: null, padding: 0.15 },
      x: { axis: null, padding: 0.05 },
      y: { label: 'crescimento real, % ao ano', grid: true, tickFormat: fmt(0) },
      color: { domain: ['Receita', 'Despesa'], range: [COR.azul, COR.vermelho] },
      marks: [
        Plot.barY(linhas, { fx: 'periodo', x: 'tipo', y: 'v', fill: 'tipo', tip: { format: { y: (v: number) => `${num(v)}% a.a.`, fx: true, x: true } } }),
        Plot.text(linhas.filter((r: any) => r.v >= 0), { fx: 'periodo', x: 'tipo', y: 'v', text: (r: any) => num(r.v), dy: -8, fontWeight: 700, fontSize: 10.5 }),
        Plot.text(linhas.filter((r: any) => r.v < 0), { fx: 'periodo', x: 'tipo', y: 'v', text: (r: any) => num(r.v), dy: 10, fontWeight: 700, fontSize: 10.5 }),
        Plot.ruleY([0], { stroke: COR.tinta }),
      ],
    });
  },

  async divida(w, opcoes: { foco?: string } = {}) {
    const { dados } = await carregar('divida');
    const linhas = dados.map((l: any) => ({ data: d(l.data), v: l.bruta }));
    const marcos = ['2014-12-01', '2019-12-01'].map((iso) => {
      const l = dados.find((x: any) => x.data === iso);
      return l ? { data: d(iso), v: l.bruta, txt: `${num(l.bruta)}%\n${dataBR(iso)}` } : null;
    }).filter(Boolean) as any[];
    const ultimo = dados[dados.length - 1];
    marcos.push({ data: d(ultimo.data), v: ultimo.bruta, txt: `${num(ultimo.bruta)}%\n${dataBR(ultimo.data)}` });
    const foco = opcoes.foco ?? 'tudo';
    const destaque = foco === 'austeridade' ? [PERIODOS[0]] : foco === 'pandemia' ? [PERIODOS[1]] : PERIODOS;
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'utc' as any },
      y: { label: '% do PIB', grid: true, domain: [40, 95], tickFormat: fmt(0) },
      marks: [
        Plot.rect(destaque, { x1: 'x1', x2: 'x2', fill: 'cor', fillOpacity: foco === 'tudo' ? 0.09 : 0.18 }),
        Plot.text(destaque, { x: (p: any) => new Date((p.x1.getTime() + p.x2.getTime()) / 2), frameAnchor: 'top', dy: 4, text: 'nome', fill: 'cor', fontWeight: 700, fontSize: 10.5 }),
        Plot.lineY(linhas, { x: 'data', y: 'v', stroke: COR.azul, strokeWidth: 3 }),
        Plot.dot(marcos, { x: 'data', y: 'v', r: 6, fill: COR.amarelo, stroke: COR.tinta, strokeWidth: 2 }),
        Plot.text(marcos.slice(0, -1), { x: 'data', y: 'v', text: 'txt', dy: -22, fontWeight: 800, lineAnchor: 'bottom', textAnchor: 'middle' }),
        Plot.text(marcos.slice(-1), { x: 'data', y: 'v', text: 'txt', dy: -22, fontWeight: 800, lineAnchor: 'bottom', textAnchor: 'end' }),
        Plot.tip(linhas, Plot.pointerX({ x: 'data', y: 'v', title: (r: any) => `${dataBR(r.data.toISOString().slice(0, 10))}: ${num(r.v)}% do PIB` })),
      ],
    });
  },

  async decomposicao(w) {
    const { dados } = await carregar('decomposicao');
    const nomes = { juros: 'Juros', deficit_primario: 'Déficit primário', outros: 'Crescimento do PIB e outros' } as const;
    const linhas = dados.flatMap((l: any) =>
      (Object.keys(nomes) as (keyof typeof nomes)[]).map((k) => ({ periodo: rotuloCurto(l.periodo), fator: nomes[k], v: l[k] })),
    );
    const total = dados.map((l: any) => ({ periodo: rotuloCurto(l.periodo), v: l.variacao_divida }));
    const ordem = dados.map((l: any) => rotuloCurto(l.periodo));
    return Plot.plot({
      ...base(w, { marginBottom: 40 }),
      x: { label: null, domain: ordem, tickRotate: w < 620 ? -50 : 0, tickFormat: (v: string) => (w < 620 || !v.startsWith('20') ? v : `'${v.slice(2)}`) },
      y: { label: 'pontos do PIB', grid: true, tickFormat: fmt(0) },
      color: { domain: Object.values(nomes), range: [COR.vermelho, COR.azul, COR.cinzaClaro] },
      marks: [
        Plot.barY(linhas, { x: 'periodo', y: 'v', fill: 'fator', tip: { format: { y: (v: number) => `${num(v)} pontos do PIB` } } }),
        Plot.ruleY([0], { stroke: COR.tinta }),
        Plot.dot(total, { x: 'periodo', y: 'v', r: 4.5, fill: COR.amarelo, stroke: COR.tinta, strokeWidth: 1.8, tip: { format: { y: (v: number) => `variação da dívida: ${num(v)} pontos` } } }),
      ],
    });
  },

  async nfsp(w) {
    const { dados } = await carregar('nfsp');
    const linhas = dados
      .filter((l: any) => l.data >= '2002-12-01')
      .flatMap((l: any) => [
        { data: d(l.data), v: l.juros, nome: 'Juros' },
        { data: d(l.data), v: l.deficit_primario, nome: 'Déficit primário' },
      ]);
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'utc' as any },
      y: { label: '% do PIB, acumulado em 12 meses', grid: true, tickFormat: fmt(0) },
      color: { domain: ['Juros', 'Déficit primário'], range: [COR.vermelho, COR.azul] },
      marks: [
        ...faixas(w),
        Plot.ruleY([0], { stroke: COR.tinta }),
        Plot.lineY(linhas, { x: 'data', y: 'v', stroke: 'nome', strokeWidth: 2.6 }),
        Plot.tip(linhas, Plot.pointerX({ x: 'data', y: 'v', stroke: 'nome', title: (r: any) => `${dataBR(r.data.toISOString().slice(0, 10))}\n${r.nome}: ${num(r.v)}% do PIB` })),
      ],
    });
  },

  async investimento(w) {
    const { dados } = await carregar('investimento');
    const linhas = dados.map((l: any) => ({ x: d(`${l.ano}-07-01`), v: l.investimento, ano: l.ano }));
    const marcos = linhas.filter((l: any) => [2013, 2017, linhas[linhas.length - 1].ano].includes(l.ano));
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'utc' as any },
      y: { label: '% do PIB', grid: true, domain: [10, 24], tickFormat: fmt(0) },
      marks: [
        ...faixas(w),
        Plot.areaY(linhas, { x: 'x', y1: 10, y2: 'v', fill: COR.verde, fillOpacity: 0.15, curve: 'monotone-x' }),
        Plot.lineY(linhas, { x: 'x', y: 'v', stroke: COR.verde, strokeWidth: 3, curve: 'monotone-x' }),
        Plot.dot(marcos, { x: 'x', y: 'v', r: 5, fill: COR.amarelo, stroke: COR.tinta, strokeWidth: 2 }),
        Plot.text(marcos.slice(0, -1), { x: 'x', y: 'v', text: (r: any) => `${num(r.v)}% (${r.ano})`, dy: -16, fontWeight: 800 }),
        Plot.text(marcos.slice(-1), { x: 'x', y: 'v', text: (r: any) => `${num(r.v)}% (${r.ano})`, dy: -16, fontWeight: 800, textAnchor: 'end' }),
        Plot.tip(linhas, Plot.pointerX({ x: 'x', y: 'v', title: (r: any) => `${r.ano}: ${num(r.v)}% do PIB` })),
      ],
    });
  },

  async desemprego(w) {
    const { dados } = await carregar('desemprego');
    const linhas = dados.map((l: any) => ({ data: d(l.data), v: l.taxa, iso: l.data }));
    const maxAust = linhas.filter((l: any) => l.iso >= '2016-01-01' && l.iso <= '2019-12-01').reduce((a: any, b: any) => (b.v > a.v ? b : a));
    const maxPand = linhas.filter((l: any) => l.iso >= '2020-01-01' && l.iso <= '2021-12-01').reduce((a: any, b: any) => (b.v > a.v ? b : a));
    const marcos = [linhas.find((l: any) => l.iso === '2013-12-01'), maxAust, maxPand, linhas[linhas.length - 1]].filter(Boolean);
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'utc' as any },
      y: { label: '% da força de trabalho', grid: true, domain: [0, 17], tickFormat: fmt(0) },
      marks: [
        ...faixas(w),
        Plot.lineY(linhas, { x: 'data', y: 'v', stroke: COR.rosa, strokeWidth: 3 }),
        Plot.dot(marcos, { x: 'data', y: 'v', r: 5, fill: COR.amarelo, stroke: COR.tinta, strokeWidth: 2 }),
        Plot.text(marcos.slice(0, -1), { x: 'data', y: 'v', text: (r: any) => `${num(r.v)}%\n${dataBR(r.iso)}`, dy: -20, fontWeight: 800, lineAnchor: 'bottom' }),
        Plot.text(marcos.slice(-1), { x: 'data', y: 'v', text: (r: any) => `${num(r.v)}%\n${dataBR(r.iso)}`, dy: -20, fontWeight: 800, lineAnchor: 'bottom', textAnchor: 'end' }),
        Plot.tip(linhas, Plot.pointerX({ x: 'data', y: 'v', title: (r: any) => `${dataBR(r.iso)}: ${num(r.v)}%` })),
      ],
    });
  },

  async reajustes(w) {
    const { dados } = await carregar('reajustes');
    const nomes = { acima: 'Acima da inflação (ganho real)', igual: 'Igual à inflação', abaixo: 'Abaixo da inflação (perda real)' } as const;
    const linhas = dados.flatMap((l: any) => (Object.keys(nomes) as (keyof typeof nomes)[]).map((k) => ({ ano: l.ano, tipo: nomes[k], v: l[k] })));
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'band', tickFormat: (v: number) => String(v) },
      y: { label: '% das negociações', grid: true, domain: [0, 100], tickFormat: fmt(0) },
      color: { domain: Object.values(nomes), range: [COR.verde, COR.amarelo, COR.vermelho] },
      marks: [
        Plot.barY(linhas, { x: 'ano', y: 'v', fill: 'tipo', stroke: COR.tinta, strokeWidth: 1, tip: { format: { y: (v: number) => `${num(v)}%` } } }),
        Plot.text(linhas, Plot.stackY({ x: 'ano', y: 'v', text: (r: any) => (r.v >= 8 ? `${num(r.v, 0)}%` : ''), fill: (r: any) => (r.tipo.startsWith('Igual') ? COR.tinta : '#fff'), fontWeight: 800 })),
      ],
    });
  },

  async greves(w) {
    const { dados } = await carregar('greves');
    const linhas = dados.filter((l: any) => ['Propositivas', 'Defensivas'].includes(l.carater)).map((l: any) => ({ ...l, ano: `em ${l.ano}` }));
    return Plot.plot({
      ...base(w, { height: 280, marginLeft: 90 }),
      fy: { label: null },
      y: { axis: null, padding: 0.1, domain: ['em 2012', 'em 2022'] },
      x: { label: '% das greves do ano', grid: true, domain: [0, 100], tickFormat: fmt(0) },
      color: { domain: ['em 2012', 'em 2022'], range: [COR.cinzaClaro, COR.vermelho] },
      marks: [
        Plot.barX(linhas, { fy: 'carater', y: 'ano', x: 'pct', fill: 'ano', stroke: COR.tinta, strokeWidth: 1 }),
        Plot.text(linhas, { fy: 'carater', y: 'ano', x: 'pct', text: (r: any) => `${r.ano}: ${num(r.pct)}%`, dx: 6, textAnchor: 'start', fontWeight: 800 }),
      ],
    });
  },

  async 'gasto-social'(w) {
    const { dados } = await carregar('gasto_social');
    const per = [
      { k: 'austeridade_var', n: 'Austeridade (2015-19)' },
      { k: 'pandemia_var', n: 'Pandemia (2020-22)' },
      { k: 'recente_var', n: '2023-25' },
    ];
    const curto: Record<string, string> = {
      'Saúde': 'Saúde', 'Educação': 'Educação', 'Assistência Social': 'Assistência',
      'Previdência Social': 'Previdência', 'Gasto social total': 'Total',
    };
    const funcoes = Object.values(curto);
    const linhas = dados
      .filter((l: any) => curto[l.funcao])
      .flatMap((l: any) => per.map((p) => ({ funcao: curto[l.funcao], periodo: p.n, v: l[p.k] })));
    return Plot.plot({
      ...base(w, { height: 380, marginLeft: 86 }),
      fy: { label: null, domain: funcoes },
      y: { axis: null, domain: per.map((p) => p.n) },
      x: { label: 'variação real sobre 2014 (%)', grid: true, tickFormat: fmt(0), domain: [-20, 170] },
      color: { domain: per.map((p) => p.n), range: [COR.vermelho, COR.turquesa, COR.roxo] },
      marks: [
        Plot.barX(linhas, { fy: 'funcao', y: 'periodo', x: 'v', fill: 'periodo', tip: { format: { x: (v: number) => `${num(v, 0)}% sobre 2014` } } }),
        Plot.text(linhas.filter((r: any) => r.v >= 0), { fy: 'funcao', y: 'periodo', x: 'v', text: (r: any) => `+${num(r.v, 0)}%`, dx: 4, textAnchor: 'start', fontSize: 10, fontWeight: 700 }),
        Plot.text(linhas.filter((r: any) => r.v < 0), { fy: 'funcao', y: 'periodo', x: 'v', text: (r: any) => `${num(r.v, 0)}%`, dx: -4, textAnchor: 'end', fontSize: 10, fontWeight: 700 }),
        Plot.ruleX([0], { stroke: COR.tinta }),
      ],
    });
  },

  async mundo(w) {
    const { dados } = await carregar('mundo');
    const regioes: Record<string, string> = {
      Africa: 'África', Asia: 'Ásia', Europe: 'Europa', 'North America': 'América do Norte',
      'South America': 'América do Sul', Oceania: 'Oceania',
    };
    const nomesPt: Record<string, string> = {
      BRA: 'Brasil', SOM: 'Somália', SDN: 'Sudão', HTI: 'Haiti', NGA: 'Nigéria', NOR: 'Noruega',
      FRA: 'França', USA: 'EUA', CHN: 'China', ARG: 'Argentina', DEU: 'Alemanha', IND: 'Índia',
    };
    const paises = dados.paises.map((p: any) => ({ ...p, reg: regioes[p.regiao] ?? 'Outros', nome: nomesPt[p.codigo] ?? p.pais }));
    const rotulos = paises.filter((p: any) => nomesPt[p.codigo]);
    const brasil = paises.filter((p: any) => p.codigo === 'BRA');
    return Plot.plot({
      ...base(w, { height: Math.max(320, Math.min(480, w * 0.62)) }),
      x: { label: 'despesa do governo (% do PIB) →', grid: true, tickFormat: fmt(0) },
      y: { label: '↑ IDH', grid: true, tickFormat: fmt(2) },
      color: {
        domain: ['África', 'Ásia', 'Europa', 'América do Norte', 'América do Sul', 'Oceania'],
        range: [COR.laranja, COR.rosa, COR.azul, COR.turquesa, COR.verde, COR.roxo],
        legend: true,
      },
      marks: [
        Plot.linearRegressionY(paises, { x: 'gasto', y: 'idh', stroke: COR.tinta, strokeDasharray: '5,4', ci: 0 }),
        Plot.dot(paises, { x: 'gasto', y: 'idh', fill: 'reg', r: 4.5, fillOpacity: 0.75, stroke: '#fff', strokeWidth: 0.8, tip: true,
          channels: { País: 'pais', 'Ano da despesa': 'ano_gasto', 'Ano do IDH': 'ano_idh' } }),
        Plot.dot(brasil, { x: 'gasto', y: 'idh', r: 9, fill: COR.amarelo, stroke: COR.verde, strokeWidth: 3 }),
        Plot.text(rotulos, { x: 'gasto', y: 'idh', text: 'nome', dy: -11, fontWeight: 800, fontSize: 11, stroke: '#fff', strokeWidth: 3, fill: COR.tinta }),
      ],
    });
  },

  async 'europa-divida'(w) {
    const { dados } = await carregar('europa');
    const cores = { Grécia: COR.vermelho, Portugal: COR.roxo } as const;
    const linhas = dados.map((l: any) => ({ ...l, x: d(`${l.ano}-07-01`) }));
    const finais = ['Grécia', 'Portugal'].map((p) => linhas.filter((l: any) => l.pais === p).at(-1));
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'utc' as any },
      y: { label: 'dívida, % do PIB', grid: true, tickFormat: fmt(0) },
      color: { domain: Object.keys(cores), range: Object.values(cores) },
      marks: [
        Plot.ruleX([d('2015-11-26')], { stroke: COR.roxo, strokeDasharray: '4,3' }),
        Plot.text([d('2015-11-26')], { x: (v: Date) => v, frameAnchor: 'top', text: () => 'Portugal começa a\nreverter os cortes', textAnchor: 'start', dx: 4, fill: COR.roxo, fontWeight: 700, fontSize: 10.5 }),
        Plot.lineY(linhas, { x: 'x', y: 'divida', stroke: 'pais', strokeWidth: 3 }),
        Plot.text(finais, { x: 'x', y: 'divida', text: (r: any) => `${r.pais}\n${num(r.divida)}%`, dx: 6, textAnchor: 'start', fill: 'pais', fontWeight: 800 }),
        Plot.tip(linhas, Plot.pointerX({ x: 'x', y: 'divida', stroke: 'pais', title: (r: any) => `${r.pais}, ${r.ano}: ${num(r.divida)}% do PIB` })),
      ],
      marginRight: 70,
    });
  },

  async 'europa-pib'(w) {
    const { dados } = await carregar('europa');
    const linhas = dados.filter((l: any) => l.crescimento_pib != null);
    return Plot.plot({
      ...base(w),
      x: { label: null, type: 'band', tickFormat: (v: number) => (v % (w < 520 ? 5 : 2) ? '' : String(v)) },
      y: { label: 'crescimento real do PIB (%)', grid: true, tickFormat: fmt(0) },
      fy: { label: null },
      color: { domain: ['Grécia', 'Portugal'], range: [COR.vermelho, COR.roxo] },
      marks: [
        Plot.barY(linhas, { x: 'ano', y: 'crescimento_pib', fy: 'pais', fill: 'pais', tip: { format: { y: (v: number) => `${num(v)}%`, fy: false } } }),
        Plot.ruleY([0], { stroke: COR.tinta }),
      ],
      height: 380,
      marginRight: 72,
    });
  },
};

function rotuloCurto(p: string): string {
  // "12m até 09/2026" -> "set/26*"
  if (!p.startsWith('12m')) return p;
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return `${meses[Number(p.slice(-7, -5)) - 1]}/${p.slice(-2)}*`;
}

async function dispersao(w: number, campo: string, rotuloY: string, chave: string) {
  const { dados } = await carregar('macro_anual');
  const anos = dados.anos.filter((l: any) => l[campo] != null);
  const fora = anos.filter((l: any) => l.ano === 2020 || l.ano === 2021);
  const dentro = anos.filter((l: any) => l.ano !== 2020 && l.ano !== 2021);
  const r = dados.correlacoes[chave];
  return Plot.plot({
    ...base(w, { height: Math.max(280, Math.min(400, w * 0.62)) }),
    x: { label: 'crescimento real do consumo do governo (%) →', grid: true, tickFormat: fmt(0) },
    y: { label: `↑ ${rotuloY}`, grid: true, tickFormat: fmt(0) },
    marks: [
      Plot.ruleY([0], { stroke: COR.cinza }),
      Plot.ruleX([0], { stroke: COR.cinza }),
      Plot.linearRegressionY(dentro, { x: 'consumo_governo', y: campo, stroke: COR.roxo, strokeWidth: 2.5, ci: 0 }),
      Plot.dot(fora, { x: 'consumo_governo', y: campo, r: 6, stroke: COR.cinza, strokeDasharray: '2,2' }),
      Plot.dot(dentro, { x: 'consumo_governo', y: campo, r: 6.5, fill: COR.amarelo, stroke: COR.tinta, strokeWidth: 1.5, tip: true, channels: { Ano: 'ano' } }),
      Plot.text(dentro, { x: 'consumo_governo', y: campo, text: (l: any) => `'${String(l.ano).slice(2)}`, dy: -11, fontSize: 9.5, fontWeight: 700 }),
      Plot.text([r], { frameAnchor: 'top-left', text: () => `correlação: ${num(r.r, 2)}\n(${r.n} anos, sem 2020-21)`, fontWeight: 800, fill: COR.roxo, fontSize: 12, textAnchor: 'start', dx: 6, dy: 4, stroke: '#fff', strokeWidth: 4 }),
    ],
  });
}

// ------------------------------------------------------------------ ciclo de vida
const larguras = new WeakMap<Element, number>();
const renders = new WeakMap<Element, symbol>();

export async function desenhar(el: HTMLElement) {
  const nome = el.dataset.grafico!;
  const f = GRAFICOS[nome];
  if (!f) return;
  const w = el.clientWidth;
  if (w === 0) return;
  const render = Symbol();
  renders.set(el, render);
  larguras.set(el, w);
  try {
    const svg = await f(w, { foco: el.dataset.foco });
    if (renders.get(el) === render) el.replaceChildren(svg);
  } catch (e) {
    if (renders.get(el) !== render) return;
    console.error(nome, e);
    const aviso = document.createElement('p');
    aviso.className = 'carregando';
    aviso.setAttribute('role', 'status');
    aviso.textContent = 'Não foi possível carregar este gráfico.';
    const tentar = document.createElement('button');
    tentar.type = 'button';
    tentar.className = 'botao vazado';
    tentar.textContent = 'Tentar novamente';
    tentar.addEventListener('click', () => {
      tentar.disabled = true;
      aviso.textContent = 'Carregando o gráfico…';
      desenhar(el);
    });
    el.replaceChildren(aviso, tentar);
  }
}

export function iniciarGraficos() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-grafico]')];
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          io.unobserve(e.target);
          desenhar(e.target as HTMLElement);
        }
      }
    },
    { rootMargin: '400px 0px' },
  );
  els.forEach((el) => io.observe(el));

  let t: number | undefined;
  const paraRedesenhar = new Set<HTMLElement>();
  const ro = new ResizeObserver((entradas) => {
    for (const { target } of entradas) {
      if (larguras.has(target)) paraRedesenhar.add(target as HTMLElement);
    }
    clearTimeout(t);
    t = window.setTimeout(() => {
      for (const el of paraRedesenhar) {
        if (larguras.get(el) !== el.clientWidth) desenhar(el);
      }
      paraRedesenhar.clear();
    }, 200);
  });
  els.forEach((el) => ro.observe(el));

  // Depois que a página carrega, desenha aos poucos os que ainda faltam
  // (quem pula direto para um capítulo pelo índice não encontra gráfico vazio).
  const pendentes = () => els.filter((el) => !larguras.has(el));
  const proximo = () => {
    const el = pendentes().find((grafico) => grafico.clientWidth > 0);
    if (!el) return;
    io.unobserve(el);
    desenhar(el).then(() => setTimeout(proximo, 60));
  };
  const agendar = () => setTimeout(proximo, 1500);
  if (document.readyState === 'complete') agendar();
  else window.addEventListener('load', agendar, { once: true });
}
