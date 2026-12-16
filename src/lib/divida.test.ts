import { describe, expect, it } from 'vitest';
import { efeitoDeUmPonto, simular, superavitEstabilizador } from './divida';

describe('modelo da dívida', () => {
  it('fica estável quando juro = crescimento e não há superávit', () => {
    const r = simular({ divida: 80, juroReal: 3, crescimento: 3, superavit: 0 });
    for (const p of r) expect(p.divida).toBeCloseTo(80, 8);
  });

  it('fica estável com o superávit estabilizador', () => {
    const s = superavitEstabilizador(80, 7, 2);
    const r = simular({ divida: 80, juroReal: 7, crescimento: 2, superavit: s });
    expect(r.at(-1)!.divida).toBeCloseTo(80, 6);
  });

  it('juro acima do crescimento faz a dívida subir mesmo com contas equilibradas', () => {
    const r = simular({ divida: 80, juroReal: 8, crescimento: 2, superavit: 0 });
    expect(r.at(-1)!.divida).toBeGreaterThan(120);
  });

  it('corte de gasto com multiplicador alto piora a dívida no primeiro ano', () => {
    const base = simular({ divida: 80, juroReal: 5, crescimento: 2, superavit: 0 });
    const corte = simular({ divida: 80, juroReal: 5, crescimento: 2, superavit: 0, corte: 2, multiplicador: 1.5 });
    // ano 1: PIB cai 1 ponto a mais (−1%), o que pesa mais do que os 2 pontos economizados?
    // 80×1,05/0,99 − 2 = 82,85  vs  80×1,05/1,02 = 82,35
    expect(corte[1].divida).toBeGreaterThan(base[1].divida);
  });

  it('um ponto de r − g acrescenta ~0,8 ponto com dívida de 80%', () => {
    expect(efeitoDeUmPonto(80, 2)).toBeCloseTo(0.784, 3);
  });

  it('mantém a dívida bruta em zero após quitá-la', () => {
    const pontos = simular({ divida: 83.28, juroReal: -2, crescimento: 6, superavit: 4, corte: 4 });
    expect(pontos[1].divida).toBeGreaterThan(0);
    expect(pontos.slice(-2).map((p) => p.divida)).toEqual([0, 0]);
  });
});
