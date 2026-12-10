/** Interpretação de números digitados em campo de texto. */

/** Aceita vírgula como separador decimal. Vazio ou inválido devolve null. */
export function numeroPositivo(valor: string): number | null {
  const numero = Number(valor.trim().replace(",", "."));
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

/** Igual a numeroPositivo, mas cai no padrão quando o valor não serve. */
export function numeroPositivoOu(valor: string, padrao: number): number {
  return numeroPositivo(valor) ?? padrao;
}
