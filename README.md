# Austeridade é Escolha

**O governo não é uma casa.** Um site em formato de história (*scrollytelling*) que pega seis
frases do senso comum sobre as contas públicas — "não tem dinheiro", "gasto gera inflação",
"não há alternativa"… — e confere cada uma com dados oficiais do Banco Central, do IBGE, do
Banco Mundial e do Eurostat.

🔗 **Site:** https://antonio-byte10.github.io/austeridade-e-escolha/

Feito por estudantes de economia, a partir da Nota nº 26 do Transforma/Unicamp
(*Austeridade é uma escolha, não uma necessidade*, 2026) e do livro *Economia para a
transformação social* (Furno e Rossi, 2023).

## O que tem no site

- **Painel "Brasil, agora"** com dívida, juros, resultado primário, Selic e IPCA, atualizado após a revisão da coleta.
- **Quiz** de verdade ou mito no começo, com o resultado no fim.
- **Seis capítulos**, um por mito: *o que dizem → o que os dados mostram → número para lembrar → como responder em uma frase*.
- **17 gráficos** com fontes e dados para baixar.
- **Laboratório da Dívida:** simulador em que você mexe nos juros, no crescimento e no gasto e vê a dívida dos próximos 10 anos.
- **O Brasil e o mundo** (gasto × IDH em 149 países; Grécia × Portugal), **as alternativas** e **o outro lado** (os melhores contra-argumentos e as respostas).
- Páginas de [metodologia](https://antonio-byte10.github.io/austeridade-e-escolha/metodologia/) e de [dados](https://antonio-byte10.github.io/austeridade-e-escolha/dados/).

## Rodar no seu computador

Precisa de [Node.js](https://nodejs.org) 24+ e Python 3.10+.

```bash
npm install          # instala as dependências
npm run dev          # abre em http://localhost:4321/austeridade-e-escolha/
npm run dados        # baixa os dados oficiais de novo (scripts/atualizar_dados.py)
npm test             # testes do modelo da dívida
npm run build        # gera o site estático em dist/
```

Testes do pipeline de dados: `pip install pytest && pytest tests` (ou `uv run --with pytest pytest tests`).

## Como está organizado

```
scripts/atualizar_dados.py   baixa BCB, IBGE, Banco Mundial, Eurostat, OWID -> public/data/*.json/.csv
data/manual/                 dados sem API (DIEESE, SIOP...) + FONTES.md com a origem de cada um
public/data/                 dados que o site lê (gerados; também servem para download)
src/pages/index.astro        a história inteira: textos de todos os capítulos
src/pages/metodologia.astro  como calculamos
src/pages/dados.astro        lista de dados para baixar
src/lib/graficos.ts          os 17 gráficos (Observable Plot)
src/lib/divida.ts            o modelo do Laboratório da Dívida (+ divida.test.ts)
src/components/              Capítulo, Balão, Número, Responder, Gráfico, Simulador
src/styles/global.css        identidade visual: cores, fontes, pinceladas, fita zebrada
.github/workflows/           deploy no GitHub Pages + atualização mensal dos dados
docs/                        plano original e referências do que foi feito
```

## Atualização automática

No dia 5 de cada mês, às 6h17 de Brasília (9h17 UTC), o GitHub Action **Atualizar dados** roda a
coleta, os testes e o build. Se houver mudança nos dados ou nas fontes, ele abre ou atualiza um
*pull request* para revisão. O painel, o laboratório e o quiz leem os dados da versão publicada.
Ao integrar o PR na `main`, o site é publicado novamente pelo GitHub Pages.

## Licença

Código: MIT. Textos: CC BY 4.0. Dados: pertencem às fontes originais, citadas em cada arquivo.

Encontrou um erro? [Abra uma issue](https://github.com/Antonio-byte10/austeridade-e-escolha/issues).
