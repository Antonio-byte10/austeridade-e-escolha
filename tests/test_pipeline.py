"""Testes das contas do pipeline (não acessam a internet)."""
import json
import sys
from datetime import date
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import atualizar_dados as ad  # noqa: E402


def test_acumular_ano_compoe_variacoes_mensais():
    serie = [(date(2024, m, 1), 1.0) for m in range(1, 13)]
    assert round(ad.acumular_ano(serie)[2024], 4) == round((1.01**12 - 1) * 100, 4)


def test_acumular_ano_ignora_ano_incompleto():
    serie = [(date(2026, m, 1), 0.5) for m in range(1, 11)]
    assert ad.acumular_ano(serie) == {}


def test_acumular_12m_usa_os_ultimos_doze_meses():
    serie = [(date(2025, m, 1), 0.0) for m in range(1, 13)] + [(date(2026, 1, 1), 1.0)]
    d, v = ad.acumular_12m(serie)
    assert d == date(2026, 1, 1)
    assert round(v, 6) == 1.0


def test_acumular_12m_rejeita_janela_incompleta_ou_desalinhada():
    serie = [(date(2025, m, 1), 0.5) for m in range(1, 13)]
    with pytest.raises(ValueError, match="janela incompleta"):
        ad.acumular_12m(serie[:-1])
    with pytest.raises(ValueError, match="janela incompleta"):
        ad.acumular_12m(serie, fim=date(2026, 1, 1))


def test_salvar_preserva_coleta_se_conteudo_nao_mudou(tmp_path, monkeypatch):
    monkeypatch.setattr(ad, "SAIDA", tmp_path)
    monkeypatch.setattr(ad, "HOJE", "2026-12-02")
    destino = tmp_path / "exemplo.json"
    ad.salvar("exemplo", [{"valor": 1}], [])
    anterior = destino.read_bytes()

    monkeypatch.setattr(ad, "HOJE", "2026-12-05")
    ad.salvar("exemplo", [{"valor": 1}], [])
    assert destino.read_bytes() == anterior

    with pytest.raises(ValueError, match="conjunto vazio"):
        ad.salvar("exemplo", [], [])
    assert destino.read_bytes() == anterior

    ad.salvar("exemplo", [{"valor": 2}], [])
    assert json.loads(destino.read_bytes())["coletado_em"] == "2026-12-05"
    assert (tmp_path / "exemplo.csv").read_text() == "valor\n2\n"


def test_simulador_alinha_dividas_com_mes_do_resultado_fiscal(tmp_path, monkeypatch):
    monkeypatch.setattr(ad, "SAIDA", tmp_path)
    outubro, novembro = date(2026, 10, 1), date(2026, 11, 1)
    monkeypatch.setattr(ad, "sgs", lambda codigo, inicio: [(novembro, {13522: 4.6, 432: 13.75}[codigo])])
    resumo = {"ultimo": {"data": outubro.isoformat(), "juros": 9.03, "deficit_primario": 0.4}}
    pib = {"pib": 2.0, "periodo": "4 trimestres até 3º tri/2026"}

    hoje = ad.conj_simulador(resumo, [(outubro, 83.7), (novembro, 84)], pib, {outubro: 69.7, novembro: 70})
    assert hoje["data_referencia"] == outubro.isoformat()
    assert (hoje["divida_bruta"], hoje["divida_liquida"]) == (83.7, 69.7)


def test_correlacao():
    assert ad.correlacao([1, 2, 3], [2, 4, 6]) == 1.0
    assert ad.correlacao([1, 2, 3], [3, 2, 1]) == -1.0


def test_dezembros():
    serie = [(date(2024, 11, 1), 1.0), (date(2024, 12, 1), 2.0), (date(2025, 12, 1), 3.0)]
    assert ad.dezembros(serie) == {2024: 2.0, 2025: 3.0}
