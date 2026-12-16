"""Baixa os dados oficiais e gera os JSON/CSV usados pelo site.

Uso:  python scripts/atualizar_dados.py

Só usa a biblioteca padrão do Python (3.10+), para rodar em qualquer lugar,
inclusive no GitHub Actions. O script informa as falhas e retorna um código
diferente de zero para impedir a abertura de um PR com resultados parciais.

Fontes:
  BCB  - Banco Central, Sistema Gerenciador de Séries Temporais (SGS)
  IBGE - SIDRA (Contas Nacionais Trimestrais e PNAD Contínua)
  WB   - Banco Mundial, World Development Indicators
  OWID - Our World in Data (republica WDI/Banco Mundial e PNUD)
  EUROSTAT - estatísticas oficiais da União Europeia
"""

from __future__ import annotations

import csv
import io
import json
import shutil
import statistics
import sys
import tempfile
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "data"
MANUAL = RAIZ / "data" / "manual"
AGENTE = "austeridade-e-escolha/1.0 (+github pages; dados publicos)"
HOJE = datetime.now(timezone.utc).strftime("%Y-%m-%d")

# Anos excluídos das correlações (pandemia), como na Nota nº 26.
ANOS_EXCLUIDOS = {2020, 2021}


# ---------------------------------------------------------------- utilidades
def baixar(url: str, tentativas: int = 3) -> bytes:
    erro: Exception | None = None
    for i in range(tentativas):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001 - registramos e tentamos de novo
            erro = e
            time.sleep(2 * (i + 1))
    raise RuntimeError(f"falha ao baixar {url}: {erro}")


def baixar_json(url: str):
    return json.loads(baixar(url).decode("utf-8"))


def salvar(nome: str, dados, fontes: list[dict], notas: str = "") -> None:
    if not dados:
        raise ValueError(f"{nome}: a fonte retornou um conjunto vazio")
    SAIDA.mkdir(parents=True, exist_ok=True)
    destino = SAIDA / f"{nome}.json"
    pacote = {
        "coletado_em": HOJE,
        "fontes": fontes,
        "notas": notas,
        "dados": dados,
    }
    if destino.exists():
        anterior = json.loads(destino.read_text(encoding="utf-8"))
        if anterior.get("coletado_em") and all(
            anterior.get(campo) == pacote[campo] for campo in ("dados", "fontes", "notas")
        ):
            pacote["coletado_em"] = anterior["coletado_em"]

    destino.write_text(
        json.dumps(pacote, ensure_ascii=False, indent=1, allow_nan=False),
        encoding="utf-8",
        newline="\n",
    )
    # CSV para download quando os dados são uma lista de linhas
    if isinstance(dados, list) and dados and isinstance(dados[0], dict):
        campos = list(dados[0].keys())
        with open(SAIDA / f"{nome}.csv", "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=campos, lineterminator="\n")
            w.writeheader()
            w.writerows(dados)


def r2(x: float | None, casas: int = 2):
    return None if x is None else round(x, casas)


def correlacao(xs: list[float], ys: list[float]) -> float:
    return round(statistics.correlation(xs, ys), 2)


# ---------------------------------------------------------------- BCB / SGS
def sgs(codigo: int, inicio: str = "01/01/2000") -> list[tuple[date, float]]:
    url = (
        f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{codigo}/dados"
        f"?formato=json&dataInicial={inicio}&dataFinal={date.today():%d/%m/%Y}"
    )
    linhas = baixar_json(url)
    out = []
    for l in linhas:
        if l.get("valor") in (None, ""):
            continue
        d = datetime.strptime(l["data"], "%d/%m/%Y").date()
        out.append((d, float(l["valor"])))
    return sorted(out)


def fonte_sgs(codigo: int, nome: str, url: str | None = None) -> dict:
    return {
        "nome": f"Banco Central do Brasil — SGS {codigo}: {nome}",
        "url": url or f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{codigo}/dados?formato=json",
    }


def dezembros(serie: list[tuple[date, float]]) -> dict[int, float]:
    return {d.year: v for d, v in serie if d.month == 12}


def acumular_ano(serie_mensal: list[tuple[date, float]]) -> dict[int, float]:
    """Variação mensal (%) -> variação acumulada no ano (%), só anos completos."""
    por_ano: dict[int, dict[int, float]] = {}
    for d, v in serie_mensal:
        por_ano.setdefault(d.year, {})[d.month] = v
    out = {}
    for ano, meses in por_ano.items():
        if len(meses) == 12:
            out[ano] = acumular_12m([(date(ano, m, 1), meses[m]) for m in range(1, 13)])[1]
    return out


def acumular_12m(
    serie_mensal: list[tuple[date, float]], *, fim: date | None = None
) -> tuple[date, float]:
    if not serie_mensal:
        raise ValueError("janela de 12 meses sem dados")
    fim = fim or serie_mensal[-1][0]
    ult = serie_mensal[-12:]
    mes_final = fim.year * 12 + fim.month
    if [d.year * 12 + d.month for d, _ in ult] != list(range(mes_final - 11, mes_final + 1)):
        raise ValueError(f"janela incompleta de 12 meses até {fim:%m/%Y}")
    fator = 1.0
    for _, v in ult:
        fator *= 1 + v / 100
    return fim, (fator - 1) * 100


# ---------------------------------------------------------------- conjuntos
def conj_divida():
    dbgg = sgs(13762, "01/12/2006")
    dlsp = sgs(4513, "01/12/2006")
    m_dlsp = {d: v for d, v in dlsp}
    dados = [
        {"data": d.isoformat(), "bruta": v, "liquida": m_dlsp.get(d)} for d, v in dbgg
    ]
    salvar(
        "divida",
        dados,
        [
            fonte_sgs(13762, "Dívida bruta do governo geral (% PIB) — metodologia BCB"),
            fonte_sgs(4513, "Dívida líquida do setor público (% PIB)"),
        ],
        "Mensal. Dívida bruta do governo geral (DBGG) na metodologia do Banco Central.",
    )
    return dbgg, m_dlsp


def conj_nfsp_e_decomposicao(dbgg):
    nominal = sgs(5727)  # NFSP nominal, 12 meses, % PIB (positivo = déficit)
    primario = sgs(5793)  # NFSP primário, 12 meses, % PIB (positivo = déficit)
    m_nom = {d: v for d, v in nominal}
    m_pri = {d: v for d, v in primario}

    mensal = []
    for d, v in nominal:
        if d in m_pri:
            mensal.append(
                {
                    "data": d.isoformat(),
                    "deficit_nominal": v,
                    "deficit_primario": m_pri[d],
                    "juros": r2(v - m_pri[d]),
                }
            )
    fontes = [
        fonte_sgs(5727, "NFSP nominal, setor público consolidado, 12 meses (% PIB)"),
        fonte_sgs(5793, "NFSP primário, setor público consolidado, 12 meses (% PIB)"),
        fonte_sgs(13762, "Dívida bruta do governo geral (% PIB)"),
    ]
    salvar(
        "nfsp",
        mensal,
        fontes,
        "Necessidades de financiamento do setor público, acumuladas em 12 meses. "
        "Positivo = déficit. Juros nominais = NFSP nominal − NFSP primário.",
    )

    # Decomposição anual da variação da dívida bruta
    m_dbgg = {d: v for d, v in dbgg}
    datas = sorted(m_dbgg)
    anual = []
    for ano in range(2008, date.today().year + 1):
        d_fim = date(ano, 12, 1)
        rotulo = str(ano)
        if d_fim not in m_dbgg:
            # ano corrente: usa os últimos 12 meses disponíveis
            d_fim = datas[-1]
            if d_fim.year != ano or d_fim not in m_nom:
                continue
            rotulo = f"12m até {d_fim:%m/%Y}"
        d_ini = date(d_fim.year - 1, d_fim.month, 1)
        if d_ini not in m_dbgg or d_fim not in m_nom or d_fim not in m_pri:
            continue
        var = m_dbgg[d_fim] - m_dbgg[d_ini]
        juros = m_nom[d_fim] - m_pri[d_fim]
        prim = m_pri[d_fim]
        anual.append(
            {
                "periodo": rotulo,
                "ano": d_fim.year,
                "variacao_divida": r2(var),
                "juros": r2(juros),
                "deficit_primario": r2(prim),
                "outros": r2(var - juros - prim),
            }
        )
    salvar(
        "decomposicao",
        anual,
        fontes,
        "Aproximação didática: a variação anual da dívida bruta (pontos do PIB) é "
        "separada em juros nominais, déficit primário e 'outros' (resíduo: efeito do "
        "crescimento do PIB nominal, câmbio, operações do Banco Central, ajustes "
        "patrimoniais). Os juros incidem sobre a dívida líquida, por isso é uma aproximação.",
    )

    # Totais 2015-2019 e 2017-2019 para o texto
    def soma(campo, a0, a1):
        return r2(sum(l[campo] for l in anual if a0 <= l["ano"] <= a1 and l["periodo"] == str(l["ano"])))

    resumo = {
        "juros_2017_2019": soma("juros", 2017, 2019),
        "primario_2017_2019": soma("deficit_primario", 2017, 2019),
        "juros_2015_2019": soma("juros", 2015, 2019),
        "primario_2015_2019": soma("deficit_primario", 2015, 2019),
        "ultimo": mensal[-1],
    }
    return resumo


def conj_inflacao():
    ipca = sgs(433, "01/01/2001")
    livres = sgs(11428, "01/01/2001")
    adm = sgs(4449, "01/01/2001")
    a_ipca, a_liv, a_adm = acumular_ano(ipca), acumular_ano(livres), acumular_ano(adm)
    dados = [
        {
            "ano": ano,
            "ipca": r2(a_ipca[ano]),
            "livres": r2(a_liv.get(ano)),
            "administrados": r2(a_adm.get(ano)),
        }
        for ano in sorted(a_ipca)
    ]
    # últimos 12 meses
    d, v = acumular_12m(ipca)
    _, vl = acumular_12m([(data, valor) for data, valor in livres if data <= d], fim=d)
    _, va = acumular_12m([(data, valor) for data, valor in adm if data <= d], fim=d)
    if d.month != 12:
        dados.append(
            {"ano": f"12m até {d:%m/%Y}", "ipca": r2(v), "livres": r2(vl), "administrados": r2(va)}
        )
    salvar(
        "inflacao",
        dados,
        [
            fonte_sgs(433, "IPCA — variação mensal (%)"),
            fonte_sgs(11428, "IPCA — preços livres, variação mensal (%)"),
            fonte_sgs(4449, "IPCA — preços monitorados/administrados, variação mensal (%)"),
        ],
        "Variações anuais compostas a partir das séries mensais.",
    )
    return a_ipca


def sidra_contas_nacionais() -> dict[str, dict[str, float]]:
    """Taxa acumulada em 4 trimestres (var 6562) do PIB, consumo do governo e FBCF."""
    url = (
        "https://apisidra.ibge.gov.br/values/t/5932/n1/all/v/6562/p/all"
        "/c11255/90707,93405,93406"
    )
    linhas = baixar_json(url)[1:]
    out: dict[str, dict[str, float]] = {}
    nomes = {"90707": "pib", "93405": "consumo_governo", "93406": "fbcf"}
    for l in linhas:
        if l["V"] in ("...", "-", "X", ""):
            continue
        out.setdefault(l["D3C"], {})[nomes[l["D4C"]]] = float(l["V"])
    return out


def conj_macro_anual(a_ipca):
    cn = sidra_contas_nacionais()
    cambio = sgs(3698, "01/01/1999")  # R$/US$ média mensal (venda)
    media_ano: dict[int, list[float]] = {}
    for d, v in cambio:
        media_ano.setdefault(d.year, []).append(v)
    cambio_ano = {a: sum(v) / len(v) for a, v in media_ano.items() if len(v) == 12}

    dados = []
    for per, vals in sorted(cn.items()):
        if not per.endswith("04"):
            continue
        ano = int(per[:4])
        if ano < 2001 or len(vals) < 3:
            continue
        var_cambio = (
            (cambio_ano[ano] / cambio_ano[ano - 1] - 1) * 100
            if ano in cambio_ano and ano - 1 in cambio_ano
            else None
        )
        dados.append(
            {
                "ano": ano,
                "pib": vals["pib"],
                "consumo_governo": vals["consumo_governo"],
                "fbcf": vals["fbcf"],
                "ipca": r2(a_ipca.get(ano)),
                "var_cambio": r2(var_cambio),
            }
        )
    ult_per = max(cn)
    ultimo = {"periodo": f"4 trimestres até {int(ult_per[4:])}º tri/{ult_per[:4]}", **cn[ult_per]}

    base = [l for l in dados if l["ano"] not in ANOS_EXCLUIDOS]

    def corr(campo):
        pares = [(l["consumo_governo"], l[campo]) for l in base if l[campo] is not None]
        return {"r": correlacao([p[0] for p in pares], [p[1] for p in pares]), "n": len(pares)}

    correlacoes = {
        "periodo": f"{base[0]['ano']}-{base[-1]['ano']}, sem 2020-21",
        "gasto_x_inflacao": corr("ipca"),
        "gasto_x_cambio": corr("var_cambio"),
        "gasto_x_investimento": corr("fbcf"),
    }
    salvar(
        "macro_anual",
        {"anos": dados, "ultimo": ultimo, "correlacoes": correlacoes},
        [
            {
                "nome": "IBGE — Contas Nacionais Trimestrais, tabela 5932 (taxa acumulada em 4 trimestres)",
                "url": "https://sidra.ibge.gov.br/tabela/5932",
            },
            fonte_sgs(3698, "Taxa de câmbio R$/US$ — média mensal (venda)"),
            fonte_sgs(433, "IPCA — variação mensal (%)"),
        ],
        "Crescimento real anual (%): PIB, despesa de consumo da administração pública "
        "(o gasto do governo com serviços como saúde, educação e segurança — não inclui "
        "transferências como aposentadorias) e formação bruta de capital fixo (investimento). "
        "Câmbio: variação da média anual do dólar. Correlações calculadas por nós, sem 2020-21. "
        "Correlação não é causalidade.",
    )
    return correlacoes, ultimo


def conj_desemprego():
    url = "https://apisidra.ibge.gov.br/values/t/6381/n1/all/v/4099/p/all"
    linhas = baixar_json(url)[1:]
    dados = [
        {"data": f"{l['D3C'][:4]}-{l['D3C'][4:]}-01", "taxa": float(l["V"])}
        for l in linhas
        if l["V"] not in ("...", "-", "")
    ]
    salvar(
        "desemprego",
        dados,
        [
            {
                "nome": "IBGE — PNAD Contínua, tabela 6381 (taxa de desocupação, trimestre móvel)",
                "url": "https://sidra.ibge.gov.br/tabela/6381",
            }
        ],
        "Taxa de desocupação (%), trimestre móvel terminado no mês indicado.",
    )
    return dados[-1]


def url_banco_mundial(indicador: str, pais: str, inicio: int) -> str:
    return (
        f"https://api.worldbank.org/v2/country/{pais}/indicator/{indicador}"
        f"?format=json&per_page=200&date={inicio}:{date.today().year}"
    )


def banco_mundial(indicador: str, pais: str = "BRA", inicio: int = 1995) -> dict[int, float]:
    js = baixar_json(url_banco_mundial(indicador, pais, inicio))
    return {int(l["date"]): l["value"] for l in js[1] or [] if l["value"] is not None}


def conj_investimento():
    inv = banco_mundial("NE.GDI.TOTL.ZS", inicio=2000)
    dados = [{"ano": a, "investimento": r2(v, 1)} for a, v in sorted(inv.items())]
    salvar(
        "investimento",
        dados,
        [
            {
                "nome": "Banco Mundial — NE.GDI.TOTL.ZS: formação bruta de capital (% do PIB)",
                "url": url_banco_mundial("NE.GDI.TOTL.ZS", "BRA", 2000),
            }
        ],
        "Investimento total da economia (público + privado), % do PIB.",
    )
    return dados[-1]


def conj_balancos():
    nominal = dezembros(sgs(5727))
    ca = banco_mundial("BN.CAB.XOKA.GD.ZS", inicio=2002)
    dados = []
    for ano in sorted(nominal):
        if ano not in ca:
            continue
        gov = -nominal[ano]
        resto_mundo = -ca[ano]
        dados.append(
            {
                "ano": ano,
                "governo": r2(gov),
                "resto_do_mundo": r2(resto_mundo),
                "privado": r2(-(gov + resto_mundo)),
            }
        )
    salvar(
        "balancos",
        dados,
        [
            fonte_sgs(5727, "NFSP nominal, 12 meses (% PIB) — dezembro de cada ano"),
            {
                "nome": "Banco Mundial — BN.CAB.XOKA.GD.ZS: saldo em transações correntes (% do PIB)",
                "url": url_banco_mundial("BN.CAB.XOKA.GD.ZS", "BRA", 2002),
            },
        ],
        "Balanços setoriais (% do PIB). Governo = −déficit nominal; resto do mundo = "
        "−saldo em transações correntes; setor privado = −(governo + resto do mundo). "
        "Por identidade contábil, os três somam zero: o déficit de um é o superávit de outro.",
    )
    return dados


def owid(slug: str) -> list[dict]:
    url = f"https://ourworldindata.org/grapher/{slug}.csv?v=1&csvType=full&useColumnShortNames=true"
    texto = baixar(url).decode("utf-8")
    return list(csv.DictReader(io.StringIO(texto)))


def conj_mundo():
    gasto = owid("total-gov-expenditure-gdp-wdi")
    idh = owid("human-development-index")
    col_g = [c for c in gasto[0] if c not in ("entity", "code", "year")][0]

    ult_gasto: dict[str, tuple[int, float, str]] = {}
    for l in gasto:
        if not l["code"] or l["code"].startswith("OWID") or not l[col_g]:
            continue
        ano = int(l["year"])
        if ano >= 2015 and (l["code"] not in ult_gasto or ano > ult_gasto[l["code"]][0]):
            ult_gasto[l["code"]] = (ano, float(l[col_g]), l["entity"])
    ult_idh: dict[str, tuple[int, float, str]] = {}
    for l in idh:
        if not l["code"] or l["code"].startswith("OWID") or not l["hdi__sex_total"]:
            continue
        ano = int(l["year"])
        if l["code"] not in ult_idh or ano > ult_idh[l["code"]][0]:
            ult_idh[l["code"]] = (ano, float(l["hdi__sex_total"]), l.get("owid_region", ""))

    dados = []
    for cod, (ano_g, g, nome) in ult_gasto.items():
        if cod in ult_idh:
            ano_i, h, regiao = ult_idh[cod]
            dados.append(
                {
                    "codigo": cod,
                    "pais": nome,
                    "regiao": regiao,
                    "gasto": r2(g, 1),
                    "ano_gasto": ano_g,
                    "idh": h,
                    "ano_idh": ano_i,
                }
            )
    dados.sort(key=lambda l: l["gasto"])
    r = correlacao([l["gasto"] for l in dados], [l["idh"] for l in dados])
    salvar(
        "mundo",
        {"paises": dados, "correlacao": r, "n": len(dados)},
        [
            {
                "nome": "Banco Mundial (WDI) GC.XPN.TOTL.GD.ZS — despesa do governo (% do PIB), via Our World in Data",
                "url": "https://ourworldindata.org/grapher/total-gov-expenditure-gdp-wdi",
            },
            {
                "nome": "PNUD — Índice de Desenvolvimento Humano, via Our World in Data",
                "url": "https://ourworldindata.org/grapher/human-development-index",
            },
        ],
        "Último ano disponível de cada país (gasto: desde 2015). 'Despesa' no conceito do "
        "Banco Mundial (governo central, inclui juros). Correlação, não causalidade: países "
        "mais ricos também arrecadam mais, então a relação corre nos dois sentidos.",
    )
    return r, len(dados)


def eurostat(dataset: str, filtros: str) -> dict[str, dict[int, float]]:
    url = (
        f"https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/{dataset}"
        f"?format=JSON&geo=EL&geo=PT&sinceTimePeriod=2005&{filtros}"
    )
    js = baixar_json(url)
    geo_idx = js["dimension"]["geo"]["category"]["index"]
    time_idx = js["dimension"]["time"]["category"]["index"]
    n_time = len(time_idx)
    out: dict[str, dict[int, float]] = {g: {} for g in geo_idx}
    for g, gi in geo_idx.items():
        for t, ti in time_idx.items():
            v = js["value"].get(str(gi * n_time + ti))
            if v is not None:
                out[g][int(t)] = v
    return out


def conj_europa():
    divida = eurostat("gov_10dd_edpt1", "unit=PC_GDP&na_item=GD&sector=S13")
    pib = eurostat("nama_10_gdp", "unit=CLV_PCH_PRE&na_item=B1GQ")
    nomes = {"EL": "Grécia", "PT": "Portugal"}
    dados = []
    for g in ("EL", "PT"):
        for ano in sorted(divida[g]):
            dados.append(
                {
                    "pais": nomes[g],
                    "ano": ano,
                    "divida": divida[g][ano],
                    "crescimento_pib": pib[g].get(ano),
                }
            )
    salvar(
        "europa",
        dados,
        [
            {
                "nome": "Eurostat — gov_10dd_edpt1: dívida bruta do governo geral (% do PIB)",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/gov_10dd_edpt1/default/table",
            },
            {
                "nome": "Eurostat — nama_10_gdp: crescimento real do PIB (%)",
                "url": "https://ec.europa.eu/eurostat/databrowser/view/nama_10_gdp/default/table",
            },
        ],
        "Grécia: programas de austeridade da 'troika' a partir de 2010. Portugal: "
        "programa da troika em 2011-2014 e reversão de parte dos cortes a partir do fim de 2015.",
    )


def conj_manuais():
    def ler(nome):
        with open(MANUAL / nome, encoding="utf-8") as f:
            linhas = list(csv.DictReader(f))
        for l in linhas:
            for k, v in l.items():
                try:
                    l[k] = int(v) if v.lstrip("-").isdigit() else float(v)
                except ValueError:
                    pass
        return linhas

    fonte_manual = {
        "nome": "Transcrito das fontes listadas em data/manual/FONTES.md",
        "url": "data/manual/FONTES.md",
    }
    salvar("receitas_despesas", ler("receitas_despesas_periodos.csv"), [fonte_manual],
           "Crescimento real médio anual (% a.a.) das receitas e despesas primárias do "
           "Governo Central, por período. STN ajustada (Chernavsky, Dweck e Teixeira).")
    salvar("greves", ler("greves.csv"), [fonte_manual], "DIEESE/SAG. Uma greve pode ter mais de um caráter.")
    salvar("reajustes", ler("reajustes.csv"), [fonte_manual],
           "DIEESE e MTE/Mediador. Mudança de base entre 2016 e 2019.")
    salvar("gasto_social", ler("gasto_social.csv"), [fonte_manual],
           "R$ bilhões a preços constantes; médias anuais por período; variação % sobre 2014.")


def conj_simulador(resumo_nfsp, dbgg, ultimo_pib, dlsp):
    """Parâmetros do cenário 'Hoje' do simulador, calculados com os dados mais recentes."""
    ult = resumo_nfsp["ultimo"]
    referencia = date.fromisoformat(ult["data"])
    d_bruta = dict(dbgg)[referencia]
    inicio_ipca = date(referencia.year - 1, referencia.month, 1)
    serie_ipca = dict(sgs(13522, f"{inicio_ipca:%d/%m/%Y}"))
    data_ipca = max(serie_ipca)
    ipca_fiscal = serie_ipca[referencia]
    inicio_selic = date.today() - timedelta(days=30)
    selic = sgs(432, f"{inicio_selic:%d/%m/%Y}")[-1]
    # juro nominal implícito: o juro que, aplicado à dívida bruta, reproduz os
    # juros efetivamente pagos em 12 meses (consistente com o modelo do simulador)
    juro_implicito = ult["juros"] / d_bruta * 100
    juro_real = ((1 + juro_implicito / 100) / (1 + ipca_fiscal / 100) - 1) * 100
    hoje = {
        "data_referencia": ult["data"],
        "divida_bruta": d_bruta,
        "divida_liquida": dlsp[referencia],
        "juros_pib": ult["juros"],
        "deficit_primario": ult["deficit_primario"],
        "selic": selic[1],
        "ipca_12m": serie_ipca[data_ipca],
        "data_ipca": data_ipca.isoformat(),
        "ipca_12m_referencia_fiscal": ipca_fiscal,
        "juro_nominal_implicito": r2(juro_implicito, 1),
        "juro_real_implicito": r2(juro_real, 1),
        "crescimento_pib": ultimo_pib["pib"],
        "periodo_pib": ultimo_pib["periodo"],
    }
    salvar(
        "hoje",
        hoje,
        [
            fonte_sgs(13762, "Dívida bruta do governo geral (% PIB)"),
            fonte_sgs(4513, "Dívida líquida do setor público (% PIB)"),
            fonte_sgs(5727, "NFSP nominal 12 meses (% PIB)"),
            fonte_sgs(5793, "NFSP primário 12 meses (% PIB)"),
            fonte_sgs(432, "Meta Selic (% a.a.)",
                      "https://dadosabertos.bcb.gov.br/dataset/432-taxa-de-juros---meta-selic-definida-pelo-copom"),
            fonte_sgs(13522, "IPCA acumulado em 12 meses (%)",
                      "https://api.bcb.gov.br/dados/serie/bcdata.sgs.13522/dados/ultimos/12?formato=json"),
            {"nome": "IBGE — Contas Nacionais Trimestrais (tabela 5932)", "url": "https://sidra.ibge.gov.br/tabela/5932"},
        ],
        "Retrato mais recente. Juro implícito = juros nominais em 12 meses ÷ dívida bruta; "
        "juro real = juro implícito descontado do IPCA em 12 meses até o mesmo mês "
        "dos dados fiscais. O painel também mostra o IPCA mais recente. Aproximação didática.",
    )
    return hoje


# ---------------------------------------------------------------- principal
def coletar() -> int:
    falhas: list[str] = []

    def rodar(nome, f, *a):
        try:
            print(f"-> {nome}")
            return f(*a)
        except Exception as e:  # noqa: BLE001
            print(f"   !! {nome} falhou: {e}", file=sys.stderr)
            falhas.append(nome)
            return None

    dividas = rodar("divida", conj_divida)
    resumo = rodar("nfsp/decomposicao", conj_nfsp_e_decomposicao, dividas[0]) if dividas else None
    a_ipca = rodar("inflacao", conj_inflacao)
    macro = rodar("macro_anual", conj_macro_anual, a_ipca) if a_ipca else None
    rodar("desemprego", conj_desemprego)
    rodar("investimento", conj_investimento)
    rodar("balancos", conj_balancos)
    rodar("mundo", conj_mundo)
    rodar("europa", conj_europa)
    rodar("manuais", conj_manuais)
    if dividas and resumo and macro:
        dbgg, dlsp = dividas
        hoje = rodar("hoje", conj_simulador, resumo, dbgg, macro[1], dlsp)
        if hoje:
            print(json.dumps(hoje, ensure_ascii=False, indent=1))
        print("resumo juros x primário:", {k: v for k, v in resumo.items() if k != "ultimo"})
        print("correlações:", json.dumps(macro[0], ensure_ascii=False))

    if falhas:
        print(f"\nAtualização incompleta. Falharam: {', '.join(falhas)}", file=sys.stderr)
        return 1
    return 0


def main() -> int:
    global SAIDA
    destino = SAIDA
    destino.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".coleta-", dir=destino.parent) as pasta:
        temporaria = Path(pasta)
        if destino.exists():
            shutil.copytree(destino, temporaria, dirs_exist_ok=True)
        SAIDA = temporaria
        try:
            resultado = coletar()
        finally:
            SAIDA = destino
        if resultado != 0:
            return resultado

        destino.mkdir(exist_ok=True)
        for arquivo in sorted(temporaria.iterdir()):
            alvo = destino / arquivo.name
            if arquivo.is_file() and (not alvo.exists() or arquivo.read_bytes() != alvo.read_bytes()):
                arquivo.replace(alvo)

    print("\nTudo atualizado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
