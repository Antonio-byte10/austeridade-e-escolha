"""Testes das contas do pipeline (não acessam a internet)."""
import sys
from datetime import date
from pathlib import Path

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


def test_correlacao():
    assert ad.correlacao([1, 2, 3], [2, 4, 6]) == 1.0
    assert ad.correlacao([1, 2, 3], [3, 2, 1]) == -1.0


def test_dezembros():
    serie = [(date(2024, 11, 1), 1.0), (date(2024, 12, 1), 2.0), (date(2025, 12, 1), 3.0)]
    assert ad.dezembros(serie) == {2024: 2.0, 2025: 3.0}
