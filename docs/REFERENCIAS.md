# Referências — o que foi feito e onde mexer

Guia para consultar o que foi construído (29/11/2026), por que cada decisão foi tomada e onde
alterar cada coisa. O plano original está em [PLANO.md](PLANO.md).

---

## 1. Onde mexer em cada coisa

| Quero mudar… | Arquivo |
|---|---|
| Qualquer texto da história (capítulos, quiz, respostas, alternativas, contraponto) | `src/pages/index.astro` |
| Ordem/nomes do índice de capítulos e as 4 perguntas do quiz | `src/pages/index.astro` (arrays `capitulos` e `quiz` no topo) |
| Um gráfico (cores, rótulos, anotações) | `src/lib/graficos.ts` — cada gráfico é uma função com o mesmo nome do `data-grafico` |
| Título, subtítulo, fonte ou "Como calculamos" de um gráfico | `src/pages/index.astro`, no `<Grafico …>` correspondente |
| O Laboratório da Dívida (cenários, faixas dos controles, frases) | `src/components/Simulador.astro` |
| A fórmula da dívida | `src/lib/divida.ts` (e os testes em `src/lib/divida.test.ts`) |
| Cores, fontes, pinceladas, fita zebrada, botões | `src/styles/global.css` |
| Cabeçalho, rodapé, menu, metatags de compartilhamento | `src/layouts/Base.astro` |
| Metodologia | `src/pages/metodologia.astro` |
| Fontes de dados / adicionar uma série nova | `scripts/atualizar_dados.py` |
| Dados digitados à mão (greves, reajustes, gasto social, receitas×despesas) | `data/manual/*.csv` + `data/manual/FONTES.md` |
| Imagem de compartilhamento (WhatsApp/redes) | `src/pages/og.astro` → gera `public/img/og.png` (ver seção 7) |
| Endereço do site / nome do repositório | `astro.config.mjs` (`site` e `base`) |

**Números que se atualizam sozinhos:** qualquer elemento com `data-valor="arquivo:campo"` é
preenchido com o JSON mais recente (ex.: `data-valor="hoje:juros_pib"`). O painel "Brasil, agora",
o Laboratório e as correlações usam isso. **Textos históricos** (56,3% → 74,4%, 33 meses de
recessão, 2015 com 10,7% de inflação) são fixos de propósito.

---

## 2. Correções em relação aos slides do curso

| Slide | O problema | O que fizemos |
|---|---|---|
| 11 (Sudão, Haiti, Somália…) | Era *despesa total* (com juros), não investimento; seis países escolhidos; leitura causal. | Dispersão com **149 países** (gasto × IDH), regressão, Brasil destacado e aviso de causalidade nos dois sentidos (capítulo 7). |
| 5 | Título 2014→2019, gráfico parando em 2017. | Série mensal 2006 → set/2026 com faixas de período e scrollytelling (capítulo 5). |
| 8 | Investimento até 2019. | Até 2025 (Banco Mundial). |
| 3 e 4 | Valores em R$ de 2016. | Usamos o gráfico de **taxas de crescimento** por período (não depende de deflator). |
| 10 | Projeção de 2016 do teto parecia dado. | Não usada como dado; mencionada no texto e na metodologia. |
| 2, 7 e 9 (tweet, print de TV, reportagem) | Imagens de terceiros. | Viraram citações curtas no balão "O que disseram", sem imagem. |
| 14-16 | Bases diferentes. | Percentuais + notas de quebra de série. |
| Mito 6 | "juros ~8% do PIB" (Nota) | Dado atual: **~9,0% do PIB** em 12 meses até set/2026. |

---

## 3. Dados — o que confirmamos

Séries do Banco Central conferidas contra valores conhecidos (2015 e 2020):

| Série | O que é | Conferência |
|---|---|---|
| SGS 5727 | NFSP **nominal**, 12 meses, % PIB (positivo = déficit) | 2020 = 13,3% ✓ |
| SGS 5793 | NFSP **primário**, 12 meses, % PIB (positivo = déficit) | 2020 = 9,2% ✓ |
| 5727 − 5793 | **Juros nominais** | 2015 = 8,4% ✓; 2020 = 4,1% ✓ |
| SGS 13762 | Dívida bruta do governo geral (BCB) | dez/2014 = 56,28% e dez/2019 = 74,44% — **bate com a Nota nº 26** ✓ |

Retrato usado no site (coleta de 29/11/2026): dívida bruta **82,95%** do PIB (set/2026); juros
**9,0%** do PIB em 12 meses; déficit primário **0,52%**; Selic **13,75%**; IPCA 12m **4,63%**
(out/2026); desemprego **5,1–5,2%**; PIB **+1,9%** em 4 trimestres (2º tri/2026); investimento
**17,1%** do PIB (2025).

### Correlações (calculadas por nós, 2001-2025 sem 2020-21, 23 anos)

| Relação | Nós | Nota nº 26 | Leitura |
|---|---|---|---|
| Gasto × inflação | **0,01** | −0,18 | nenhuma relação |
| Gasto × alta do dólar | **−0,38** | −0,46 | gasto maior ↔ real mais forte |
| Gasto × investimento | **+0,57** | +0,39 | gasto puxa investimento |

A diferença vem do conceito de gasto: usamos o **consumo da administração pública** das Contas
Nacionais (IBGE 5932), que tem série oficial longa e reproduzível; a Nota usa o gasto total do
governo central. Os sinais são os mesmos.

### Decomposição da dívida (nossa)
Juros somados 2017-2019: **16,5 pontos do PIB** × déficit primário **4,1** (a Nota, com outra
metodologia, dá 18,0 × 4,1). Em 2015-2019: juros 31,3 × primário 8,4.

### Laboratório — cenários com os dados de hoje (10 anos)
Juro real implícito 5,9% (juros pagos ÷ dívida bruta, descontado o IPCA), crescimento 1,9%,
déficit primário 0,5%:

| Cenário | Dívida em 10 anos |
|---|---|
| Brasil hoje (nada muda) | ~128% |
| Cortar gastos (2% do PIB, multiplicador 1,5) | ~108% |
| Investir e crescer (+1,5 p.p. de PIB, −0,5 de primário) | ~117% |
| Baixar os juros (−4 p.p.) | ~88% |
| Juros baixos + crescer | ~81% |

---

## 4. Identidade visual

Inspirada na estética de cartaz militante/educação popular (referência: trabalhodebase.org):
fundo de papel, pinceladas vermelhas atrás das palavras, fita zebrada amarela e preta, setas e
riscos "feitos à mão", carimbo **MITO** riscado, balão vermelho de fala, números gigantes em
fundo amarelo com sombra dura.

| Papel | Cor | Hex |
|---|---|---|
| Verde (bandeira) | emprego / ganho | `#009c3b` |
| Amarelo (bandeira) | destaque / número para lembrar | `#ffd400` |
| Azul (bandeira) | governo / Estado | `#002776` |
| Papel | fundo | `#fbf8f1` |
| **Vermelho** | juros / austeridade / perda | `#e0262b` |
| **Roxo** | alternativa / laboratório | `#7b2cbf` |
| Laranja, rosa, turquesa | cores de capítulo e regiões | `#f77f00`, `#e05297`, `#00a6a6` |
| Tinta | texto | `#141414` |

Cada capítulo tem sua cor (verde, laranja, turquesa, rosa, vermelho, roxo, azul, amarelo, preto).
Fontes (Google Fonts): **Anton** (títulos), **Permanent Marker** (anotações à mão), **Montserrat** (texto).

---

## 5. Stack

- **Astro 5** (site estático) + TypeScript
- **Observable Plot** (gráficos) e **Scrollama** (scrollytelling do capítulo 5)
- **Python 3** só com biblioteca padrão para o pipeline de dados
- **Vitest** (modelo da dívida) e **pytest** (contas do pipeline)
- **GitHub Actions**: `deploy.yml` (testa, constrói e publica no Pages a cada push na `main`) e
  `atualizar-dados.yml` (todo dia 5, abre PR com dados novos)

---

## 6. Verificações feitas

- Build de produção sem erros; os 18 gráficos + o laboratório renderizam (checado no navegador).
- Sem rolagem horizontal no celular (375 px).
- 5 testes JS (modelo da dívida) e 5 testes Python (pipeline) passando.
- Valores-chave conferidos contra a Nota nº 26 (dívida 2014/2019 batem exatamente).

**Não verificado / limitações conhecidas:**
- Os textos sobre a reforma do IR de 2025 e "gastos tributários acima de 4% do PIB" vêm de
  conhecimento geral, não de série baixada — vale conferir a lei e o DGT da Receita antes de
  apresentar.
- A API do FMI bloqueia scripts; por isso o gráfico mundial usa Banco Mundial (via OWID).
- Nomes de países no gráfico mundial aparecem em inglês, exceto os destacados.

---

## 7. Tarefas comuns

**Atualizar os dados agora:** `npm run dados`, conferir o `git diff public/data`, commitar.
Ou rode o Action "Atualizar dados" manualmente na aba *Actions* do GitHub.

**Regerar a imagem de compartilhamento** (com `npm run dev` rodando):
```
"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --hide-scrollbars --screenshot=public\img\og.png --window-size=1200,630 --virtual-time-budget=6000 http://localhost:4321/austeridade-e-escolha/og
```

**Adicionar um gráfico novo:** (1) gere o JSON no `scripts/atualizar_dados.py` com `salvar(...)`;
(2) crie a função em `GRAFICOS` no `src/lib/graficos.ts`; (3) coloque
`<Grafico grafico="nome" titulo="…" fonte="…" />` no `index.astro`.

**Os PDFs do curso** (`slides.pdf`, `sldies2.pdf`, `livro.pdf`) ficam só no seu computador: o
`.gitignore` impede que sejam publicados (direitos autorais de terceiros).
