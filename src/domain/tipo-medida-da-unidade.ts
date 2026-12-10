/** Regras puras do cadastro de item padrão da lista. */
import { TIPO_POR_UNIDADE, type TipoMedida, type Unidade } from "./unidade";

export type { TipoMedida, Unidade } from "./unidade";

// O item guarda apenas a unidade, mas o produto exige um tipo de medida.
// A unidade escolhida é que define esse tipo.
export function tipoMedidaDaUnidade(unidade: Unidade): TipoMedida {
  return TIPO_POR_UNIDADE[unidade];
}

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
