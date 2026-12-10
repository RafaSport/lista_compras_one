import { DIVISOR_PARA_BASE, type Unidade } from "./unidade";

export type { Unidade } from "./unidade";

/**
 * Converte um conteúdo informado na unidade escolhida para a unidade base
 * correspondente (L, kg ou un).
 *
 * Exemplo: 500 ml → 0.5 L. 250 g → 0.25 kg.
 */
export function converterParaUnidadeBase(conteudo: number, unidade: Unidade): number {
  return conteudo / DIVISOR_PARA_BASE[unidade];
}
