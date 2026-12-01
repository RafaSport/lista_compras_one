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
