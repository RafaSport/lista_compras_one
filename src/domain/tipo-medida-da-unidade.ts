/** Regras puras do cadastro de item padrão da lista. */
import { TIPO_POR_UNIDADE, type TipoMedida, type Unidade } from "./unidade";

export type { TipoMedida, Unidade } from "./unidade";

// Mantido para não quebrar quem importava daqui.
export { normalizarNomeProduto } from "./texto";

// O item guarda apenas a unidade, mas o produto exige um tipo de medida.
// A unidade escolhida é que define esse tipo.
export function tipoMedidaDaUnidade(unidade: Unidade): TipoMedida {
  return TIPO_POR_UNIDADE[unidade];
}
