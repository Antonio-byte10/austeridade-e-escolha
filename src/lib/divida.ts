/**
 * Modelo didático da dívida pública (% do PIB).
 *
 *   d(t+1) = d(t) × (1 + r) / (1 + g(t)) − s(t)
 *
 * d = dívida/PIB (%), r = juro real (% a.a.), g = crescimento real do PIB (% a.a.),
 * s = superávit primário (% do PIB; negativo = déficit).
 *
 * Corte de gasto: aumenta o superávit em `corte` pontos do PIB, mas — pelo
 * multiplicador fiscal — reduz o crescimento do primeiro ano em `multiplicador × corte`.
 */
export interface Parametros {
  divida: number; // % do PIB no ano 0
  juroReal: number; // % a.a.
  crescimento: number; // % a.a.
  superavit: number; // % do PIB (negativo = déficit)
  corte?: number; // corte de gasto adicional, % do PIB
  multiplicador?: number; // queda do PIB por real cortado
  anos?: number;
}

export interface Ponto { ano: number; divida: number }

export function simular(p: Parametros): Ponto[] {
  const anos = p.anos ?? 10;
  const corte = p.corte ?? 0;
  const mult = p.multiplicador ?? 0;
  const r = p.juroReal / 100;
  const out: Ponto[] = [{ ano: 0, divida: p.divida }];
  let d = p.divida;
  for (let t = 1; t <= anos; t++) {
    const g = (p.crescimento - (t === 1 ? mult * corte : 0)) / 100;
    const s = p.superavit + corte;
    // Uma projeção de dívida bruta termina em zero quando o saldo quita a dívida.
    d = Math.max(0, (d * (1 + r)) / (1 + g) - s);
    out.push({ ano: t, divida: d });
  }
  return out;
}

/** Superávit primário que mantém a dívida/PIB estável. */
export function superavitEstabilizador(divida: number, juroReal: number, crescimento: number): number {
  const r = juroReal / 100;
  const g = crescimento / 100;
  return (divida * (r - g)) / (1 + g);
}

/** Quanto cada ponto de diferença entre juro e crescimento acrescenta à dívida por ano. */
export function efeitoDeUmPonto(divida: number, crescimento: number): number {
  return divida / 100 / (1 + crescimento / 100);
}
