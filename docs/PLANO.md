# Plano — "Austeridade é Escolha" (dashboard em storytelling)

> **Nota:** este é o plano original (28/11/2026). O que foi de fato construído, com as diferenças em relação ao plano, está em [REFERENCIAS.md](REFERENCIAS.md).

> Site público no GitHub Pages, repositório público, em português, para qualquer pessoa entender — com dados — que **austeridade é uma escolha política, não uma necessidade técnica**.
> Base: slides do curso, Nota nº 26 do Transforma/Unicamp + Levy Institute (Wray, Pimentel, Furno, Ojeda — nov/2026) e o livro *Economia para a transformação social* (Furno & Rossi, 2023).
> Status: **plano** (nada construído ainda). Dados checados nas APIs em 28/11/2026.

---

## 1. Conceito

**Ideia central:** um *scrollytelling* em capítulos, cada um derrubando um mito, com um **simulador da dívida** como clímax, onde o próprio leitor descobre que quem empurra a dívida são os juros.

**Fio condutor:** começa com a frase que todo mundo já ouviu — *"o governo é como uma casa: não pode gastar mais do que ganha"* — e termina com o leitor capaz de responder a ela em uma frase.

**Público:** gente comum (celular, 5 minutos, sem jargão) + colegas de curso (querem fonte, método e dado bruto).

**Nomes possíveis (escolher um):**
1. **Austeridade é Escolha** (direto, igual à nota — recomendado)
2. **A Conta é Outra**
3. **O Governo Não é Uma Casa**

---

## 2. Correções dos "problemas" dos slides

| Slide | Problema | Correção no site |
|---|---|---|
| 11 (Sudão, Haiti, Somália…) | O gráfico é de **despesa total do governo geral** (inclui juros), não de *investimento*. Seis países escolhidos a dedo + leitura causal ("gasta pouco → IDH baixo") é fácil de derrubar: países pobres também arrecadam pouco (causalidade reversa). | Gráfico de dispersão com **todos os ~190 países**: gasto público (% PIB) × IDH, Brasil destacado, linha de tendência, e aviso explícito "correlação, não causalidade; a relação corre nos dois sentidos". Separar *gasto total* de *investimento público*. |
| 5 | Título diz 2014→2019, mas o gráfico para em 2017. | Série de dívida bruta 2006→**set/2026** (82,95% do PIB), com faixas sombreadas por período (austeridade 2015-19, pandemia 2020-22, arcabouço 2023-). |
| 8 | Investimento total só até 2019. | Estender até **2025** (17,1% do PIB, Banco Mundial) e mostrar **investimento público** separado do privado. |
| 3 e 4 | Valores em R$ de dez/2016. | Deflacionar para R$ de 2026 (IPCA) e citar a fonte original (Chernavsky, Dweck & Teixeira). |
| 10 | É uma **simulação de 2016** do teto até 2036 — pode parecer dado real. | Rotular como "projeção feita em 2016" e mostrar ao lado o que de fato aconteceu (teto furado na pandemia, substituído pelo arcabouço em 2023). |
| 14 e 15 (greves) | Totais diferentes (873 × 1.067) e uma greve pode ter vários motivos (soma > 100%). | Mostrar só percentuais, com a nota do DIEESE. |
| 16 (reajustes) | Mudança de base/cobertura entre fontes (DIEESE → Mediador/MTE). | Nota de rodapé visível, linha tracejada na quebra. |
| 2 e 7 (tweet e print de TV) | Prints de terceiros: direito de imagem/autoral e tom de ataque pessoal. | Trocar por **citação curta em texto com link** para a fonte ("O que dizem"), sem foto. |
| Geral | Correlações excluindo 2020-21 sem explicar por quê. | Caixa "Como calculamos" em cada gráfico: período, exclusões e motivo, link para o CSV e o script. |
| Geral | "Dívida bruta" tem duas metodologias (BCB × FMI, que inclui títulos na carteira do BC). | Dizer sempre qual é a usada (padrão: **BCB, governo geral**). |

### Honestidade que fortalece o argumento (o mito "governo = casa")
Para não virar panfleto, o capítulo 1 deve dizer **onde a analogia da casa vale**:
- **Estados e municípios** não emitem moeda → para eles a restrição é real.
- **Dívida em dólar** é restrição real (o Brasil tem ~96% da dívida em reais e reservas altas — por isso não é o caso).
- O limite de um governo emissor **não é o dinheiro, são os recursos reais** (trabalhadores, máquinas, energia) e a inflação. Dizer isso desarma a resposta "então é só imprimir dinheiro?".

---

## 3. Roteiro narrativo (capítulos)

Cada capítulo segue a estrutura da Nota 26: **O que dizem → O que os dados mostram → O número para lembrar → Como responder (1 frase) → O que perguntar**.

| # | Capítulo | Gráfico principal | Dado atual (2025/26) |
|---|---|---|---|
| 0 | **Prólogo — "O governo é como uma casa?"** Quiz rápido: 4 frases, verdadeiro ou falso. O leitor volta a elas no fim. | Cards do quiz | — |
| 1 | **Mito 1 — "Não tem dinheiro"** Governo emissor × família. Déficit do governo = superávit do setor privado. | Balanços setoriais 1995-2025 (barras espelhadas) + destaque 2020 (déficit de 13% do PIB com Selic a 2%) | Dívida ~96% em reais |
| 2 | **Mito 2 — "Gasto gera inflação"** | Inflação: preços livres × administrados 2001-2026; anotação "2015: gasto caiu, inflação foi a 10,7%" | IPCA 12m: **4,63%** (out/2026) |
| 3 | **Mito 3 — "Gasto derruba o real"** | Câmbio × risco-país (CDS/EMBI) — correlação 0,88; gasto × câmbio −0,46 | Série de câmbio até 2026 |
| 4 | **Mito 4 — "Gasto expulsa o investimento privado"** | Dispersão: crescimento do gasto × investimento das empresas (+0,39) | Investimento: **17,1% do PIB** (2025) |
| 5 | **Mito 5 — "Austeridade é necessidade técnica"** Linha do tempo 2015-2019: *O que prometeram × O que aconteceu*. | Painel duplo: dívida 56,3% → 74,4%; recessão de 33 meses (−8,2% do PIB); desemprego até 13,9%; gasto social; reajustes abaixo do INPC; greves defensivas 49% → 81% | Desemprego hoje: **5,2%** |
| 6 | **Mito 6 — "Não há alternativa"** → **🧪 Laboratório da Dívida** (ver seção 4) | Simulador + decomposição: juros × déficit primário (2017-19: 18 pts × 4,1 pts) | Dívida bruta: **82,95% do PIB** (set/2026); juros nominais: **~9,0% do PIB** em 12 meses; primário: **~0,5% do PIB**; Selic **13,75%** com IPCA **4,6%** → juro real perto de **9%** |
| 7 | **O mundo** — gasto público × IDH (todos os países); **Grécia × Portugal** (Grécia aprofundou cortes; Portugal reverteu a partir de 2015 — dívida 2024: Grécia 153,5%, Portugal 93,0%); o próprio **FMI** admitindo que subestimou os efeitos da austeridade (Blanchard & Leigh 2013; Ostry et al. 2016). | Dispersão + linhas comparadas | IDH 2025 (PNUD), Eurostat 2024 |
| 8 | **Então qual é a alternativa?** Juros menores; crescimento puxado por investimento público; **ajuste pela receita** (gastos tributários ~4-5% do PIB, tributação de altas rendas e dividendos — citar a reforma do IR de 2025\*); o "denominador importa" (PIB maior reduz dívida/PIB). | Gráfico "Quanto custa" comparando juros pagos × saúde × educação × Bolsa Família (% do PIB) | Juros ~9,0% do PIB |
| 9 | **O outro lado (contraponto honesto)** — os 3-4 melhores argumentos ortodoxos (prêmio de risco, expectativas, dominância fiscal, inflação de 2021-22) e a resposta a cada um. | Cards lado a lado | — |
| ∞ | **Epílogo** — volta ao quiz do prólogo; cartões "Como responder" para copiar/compartilhar; glossário; fontes; metodologia; baixar dados. | — | — |

\* Confirmar os detalhes da lei antes de publicar.

**Leitura de hoje (o gancho de atualidade):** em 2026 a conta primária está praticamente equilibrada, mas a dívida continua subindo porque o país paga cerca de 9,0% do PIB em juros com uma Selic de 13,75% e inflação de 4,6%. É o argumento do Mito 6 acontecendo **agora**, com dado oficial.

---

## 4. O Laboratório da Dívida (simulador)

**Fórmula (anual, simples e explicável):**
`dívida(t+1) = dívida(t) × (1 + r) / (1 + g) − primário`
r = juro real implícito da dívida; g = crescimento real do PIB; primário = superávit (% do PIB).

**Controles:**
- Juro real (r): 0% a 12%
- Crescimento do PIB (g): −4% a 6%
- Resultado primário: −4% a +4% do PIB
- **Multiplicador fiscal** (0 a 2): quando o leitor corta gasto, o crescimento cai junto. É aqui que ele vê a austeridade "se anulando".

**Cenários prontos (botões):**
1. *O que aconteceu em 2015-2019* (dados reais, para validar o modelo)
2. *Hoje (2026)*
3. *Cortar gasto* (primário sobe, PIB cai pelo multiplicador)
4. *Cortar juros* (r cai 4 pontos)
5. *Crescer mais* (investimento público → g maior)

**Saídas:** linha da dívida/PIB em 10 anos para cada cenário + frase gerada automaticamente: *"Com esses números, cada ponto de diferença entre juros e crescimento acrescenta X pontos à dívida por ano."*

**Ao lado:** barras empilhadas reais, ano a ano, decompondo a variação da dívida em **juros × primário × crescimento × outros** (BCB).

Aviso claro: "Modelo didático. Não é previsão."

---

## 5. Dados — fontes, séries e atualidade

Verificado em 28/11/2026 chamando as APIs:

| Indicador | Fonte / código | Último valor obtido |
|---|---|---|
| Dívida bruta do governo geral (% PIB) | BCB SGS **13762** | 82,95% (set/2026) |
| Dívida líquida do setor público (% PIB) | BCB SGS **4513** | 70,0% (set/2026) |
| Selic meta | BCB SGS **432** | 13,75% |
| IPCA acumulado 12 meses | BCB SGS **13522** | 4,63% (out/2026) |
| Juros nominais, 12 meses (% PIB) | BCB SGS **5727** | 9,52% (set/2026) — confirmado: NFSP nominal; juros = 5727 − 5793 ≈ 9,0% |
| Resultado primário, 12 meses (% PIB) | BCB SGS **5793** | 0,52 (set/2026) — confirmado: NFSP primário, positivo = déficit |
| Preços livres / administrados | BCB SGS **11428 / 4449** | mensal |
| Câmbio R$/US$ | BCB SGS **1** (ou PTAX) | diário |
| Risco-país (EMBI+) | Ipeadata API | diário |
| Desemprego (PNAD Contínua) | IBGE SIDRA **6381** | 5,2% (último trimestre móvel) |
| PIB, investimento (FBCF) | IBGE SIDRA 1846 / 5932 | trimestral |
| Investimento (% PIB) | Banco Mundial **NE.GDI.TOTL.ZS** | 17,1% (2025) |
| Gini | Banco Mundial **SI.POV.GINI** | 50,3 (2024) |
| Gasto público × país | FMI WEO (out/2026) — *a API bloqueia scripts: baixar o arquivo do WEO e versionar o CSV* | anual |
| IDH | PNUD — CSV completo HDR25 | 2025 |
| Dívida Grécia × Portugal | Eurostat **gov_10dd_edpt1** | 153,5% × 93,0% (2024) |
| Gasto social por função | Tesouro / SIOP | anual |
| Greves e reajustes | DIEESE (sem API → CSV manual) | 2022 / mais recente |
| Balanços setoriais | BCB (NFSP) + Banco Mundial (conta corrente) | 2025 |

**Regra:** se um dado de 2025/26 existir, entra e o gráfico estende a série; se não existir, fica o histórico com a data clara ("último dado: 2022"). Nada é inventado nem interpolado sem aviso.

---

## 6. Stack técnica

| Camada | Escolha | Por quê |
|---|---|---|
| Site | **Astro** + TypeScript | Gera HTML estático (perfeito para GitHub Pages), rápido no celular, capítulos em **MDX** (texto fácil de editar pelo amigo que não programa). |
| Interatividade | Ilhas **Svelte** (ou Preact) | Só o simulador e os gráficos carregam JS. |
| Gráficos | **Observable Plot** + **D3** pontual | Plot faz 90% com pouco código; D3 para o balanço setorial e as animações custom. |
| Scrollytelling | **Scrollama** | Leve, padrão de mercado para gráficos que mudam com a rolagem. |
| Animação | CSS + View Transitions; **Motion** se precisar | Respeitar `prefers-reduced-motion`. |
| Dados (pipeline) | **Python 3.12 + uv**, `httpx`, `polars`, `pandera` (validação) | Scripts `scripts/fetch_*.py` → `public/data/*.json` + CSV para download. |
| Atualização automática | **GitHub Actions** cron mensal → roda o pipeline → abre um PR "Atualização de dados (mês)" | Vocês revisam antes de publicar (dado novo pode quebrar a narrativa). |
| Deploy | GitHub Actions → `actions/deploy-pages` | A cada push na `main`. |
| Testes | `pytest` (pipeline + fórmula do simulador contra 2015-19 real), `vitest` (simulador no front), Lighthouse CI + axe (acessibilidade) | Garante que número errado não vai para o ar. |
| Compartilhamento | Imagem OG por capítulo (gerada no build), botão "baixar gráfico (PNG)", "copiar resposta" | Pensado para WhatsApp e Instagram. |
| Métricas | Nenhuma ou GoatCounter (sem cookies) | Sem banner de cookies, sem LGPD. |
| Licenças | Código **MIT**, textos **CC BY 4.0**, dados com a fonte original | Repositório público reaproveitável. |

**Alternativa mais simples:** Observable Framework (data loaders em Python, deploy estático). Mais rápido de começar, menos liberdade no scrollytelling. Recomendo Astro.

### Estrutura do repositório
```
austeridade-e-escolha/
├─ src/
│  ├─ content/capitulos/   00-prologo.mdx … 09-contraponto.mdx
│  ├─ components/          Grafico*.svelte, Simulador.svelte, CartaoResposta.astro
│  ├─ styles/tokens.css    cores, tipografia, espaçamentos
│  └─ pages/index.astro, metodologia.astro, dados.astro
├─ public/data/            *.json (gerado) + *.csv (download)
├─ data/manual/            dieese_greves.csv, weo_2026.csv, … (+ README com origem)
├─ scripts/                fetch_bcb.py, fetch_ibge.py, fetch_worldbank.py, build_indicadores.py
├─ tests/
└─ .github/workflows/      deploy.yml, atualizar-dados.yml
```

---

## 7. Identidade visual

### Conceito
**"Cartaz de rua brasileiro com rigor de dado."** Inspiração em lambe-lambe, cartaz de feira e cordel: blocos de cor chapados, números gigantes, tipografia forte, sublinhados "feitos à mão". Mas os gráficos são limpos e precisos.

### Paleta — Brasil + vermelho + roxo, com variedade

**Base da bandeira**
| Token | Cor | Hex |
|---|---|---|
| `--verde-bandeira` | Verde | `#009C3B` |
| `--amarelo-ouro` | Amarelo | `#FFDF00` |
| `--azul-anil` | Azul | `#002776` |
| `--branco-papel` | Fundo (off-white, mais quente que branco puro) | `#FBF8F1` |

**Os dois acréscimos pedidos**
| Token | Cor | Hex |
|---|---|---|
| `--vermelho-urucum` | Vermelho | `#D7263D` |
| `--roxo-ipe` | Roxo | `#7B2CBF` |

**Cores de apoio (para a variedade)**
| Token | Cor | Hex |
|---|---|---|
| `--laranja-acerola` | Laranja | `#F77F00` |
| `--rosa-ipe` | Rosa | `#E05297` |
| `--turquesa-mar` | Turquesa | `#00A6A6` |
| `--tinta` | Texto | `#14213D` |

**Cada capítulo tem sua cor** (o site vai mudando de cor conforme rola — isso dá a sensação "diversa"):
Prólogo = azul · Mito 1 = verde · Mito 2 = laranja · Mito 3 = turquesa · Mito 4 = rosa · Mito 5 = vermelho · Mito 6/Laboratório = roxo · Mundo = azul · Alternativa = verde + amarelo · Contraponto = cinza-tinta.

**Cores com significado fixo nos gráficos** (o leitor aprende rápido):
- **Vermelho** = juros / austeridade / perda
- **Verde** = emprego / ganho real / crescimento
- **Roxo** = alternativa / cenário proposto
- **Azul** = governo / Estado
- **Amarelo** = destaque / "número para lembrar" (sempre como **fundo**, com texto escuro)

**Acessibilidade das cores:**
- Amarelo nunca como texto sobre fundo claro (contraste insuficiente). Usar só como marca-texto/fundo.
- Vermelho × verde nunca são a única diferença: sempre há rótulo direto na linha, padrão ou forma (daltonismo).
- Todo texto ≥ 4,5:1 de contraste; validar a paleta antes de fechar.
- **Modo escuro**: fundo `#0E1526` (azul-noite), cores levemente mais claras.

### Tipografia (Google Fonts, grátis)
- **Títulos:** *Bricolage Grotesque* (peso 800) — expressiva, com cara de cartaz
- **Texto:** *Inter* — legível no celular
- **Números grandes:** *Space Grotesk* com algarismos tabulares — os "números para lembrar" em 96-160px

### Elementos gráficos
- "Carimbo" **MITO** riscado → **FATO** (a animação-assinatura de cada capítulo)
- Marca-texto amarelo animado nas frases-chave
- Sublinhados e setas "à mão" (SVG) apontando anotações nos gráficos
- Cartões "Como responder" no formato 1080×1350 (Instagram) prontos para baixar
- Logo: palavra **ESCOLHA** com um ✓ numa caixa de votação, ou uma balança desequilibrada (juros × gente)

### Tom de voz
Segunda pessoa, frases curtas, zero jargão sem explicação (termos técnicos com tooltip do glossário), firme sem ser agressivo, **nunca atacar pessoas** — atacar argumentos.

---

## 8. Riscos e cuidados

1. **Credibilidade:** cada número com fonte clicável + CSV + script. Capítulo de contraponto. Citar fontes "insuspeitas" (FMI, OCDE, Tesouro, BCB) sempre que possível.
2. **Viés percebido:** o material base vem de autores ligados a uma linha (Transforma/Unicamp, Fundação Perseu Abramo). Assumir isso numa página "Quem somos e de onde vem esta visão" é mais forte do que esconder.
3. **Direitos autorais:** não reproduzir gráficos/prints de terceiros; recriar com os dados originais e citar.
4. **Dado novo contradizendo a narrativa:** por isso a atualização automática abre PR (vocês revisam) em vez de publicar direto.
5. **Revisões de dados:** BCB e IBGE revisam séries; guardar a data de coleta em cada JSON.

---

## 9. Fases e divisão do trabalho (2 pessoas)

| Fase | Entrega | Pessoa A (dados/código) | Pessoa B (conteúdo/design) |
|---|---|---|---|
| 0 | Fundação | Repo, Astro, deploy no Pages | Nome, paleta final, logo, roteiro fechado |
| 1 | Dados | Pipeline BCB/IBGE/Banco Mundial + CSVs manuais | Levantar DIEESE, WEO, PNUD; revisar números |
| 2 | Capítulos 0-3 | Componentes de gráfico + scrollytelling | Textos "o que dizem / como responder" |
| 3 | **Laboratório** | Simulador + testes contra 2015-19 | Cenários, microcopy, aviso didático |
| 4 | Capítulos 4-9 | Gráficos restantes | Textos + contraponto + glossário |
| 5 | Polimento e lançamento | Acessibilidade, performance, OG images | Cards para redes, revisão final com o professor |

**MVP mínimo (se o prazo apertar):** Prólogo + Mito 1 + Mito 5 + Laboratório + Epílogo.

---

## 10. Decisões em aberto
- Nome do site e do repositório.
- Manter o enquadramento MMT explícito (Wray) ou falar de "visão heterodoxa" de forma mais ampla?
- Incluir o capítulo de contraponto (recomendado) ou não?
- Versão em inglês no futuro?
