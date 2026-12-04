/** Formata centavos como moeda brasileira. */

// O valor circula em centavos no banco inteiro; a conversão fica aqui,
// para nenhuma tela repetir a divisão por 100.
export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Igual a formatarReais, mas mostra traço quando ainda não há valor. */
export function formatarReaisOuTraco(centavos: number | null): string {
  return centavos === null ? "-" : formatarReais(centavos);
}

/**
 * Valor enxuto para rótulo estreito de gráfico: "450", "1,2k", "12k".
 * A unidade fica no título da seção, para não repetir "R$" em cada barra.
 */
export function formatarReaisCompacto(centavos: number): string {
  const reais = centavos / 100;
  if (reais < 1000) return String(Math.round(reais));
  const milhares = reais / 1000;
  return `${milhares.toFixed(milhares >= 10 ? 0 : 1).replace(".", ",")}k`;
}
