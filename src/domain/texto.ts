/** Normalização de texto livre digitado pelo usuário. */

// Compara nomes sem acento, sem caixa e sem espaço sobrando,
// para não cadastrar "Arroz" e "arroz" como produtos diferentes.
export function normalizarNomeProduto(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}
