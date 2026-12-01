import { Etiqueta, type VarianteEtiqueta } from "@/components/ui/etiqueta";
import { rotuloDaSituacao, type SituacaoCompra } from "@/domain/situacao-compra";

// Cor é decisão de apresentação, por isso fica aqui e não no domínio.
const VARIANTE: Record<SituacaoCompra, VarianteEtiqueta> = {
  em_montagem: "atencao",
  em_aberto: "sucesso",
  finalizada: "neutra",
};

export function EtiquetaSituacao({ situacao }: { situacao: SituacaoCompra }) {
  return <Etiqueta variante={VARIANTE[situacao]}>{rotuloDaSituacao(situacao)}</Etiqueta>;
}
