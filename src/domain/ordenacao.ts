/** Comparação de texto em pt-BR, usada por todas as listas do app. */

// Ignora acento e caixa: "Água" vem antes de "Arroz".
const colador = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });

export function compararTexto(a: string, b: string): number {
  return colador.compare(a, b);
}
