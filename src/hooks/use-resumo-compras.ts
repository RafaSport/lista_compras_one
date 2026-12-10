"use client";
/** Progresso e valor parcial das compras ativas, de forma reativa. */
import type { ResumoItensCompra } from "../domain/resumo-compras";
import { resumirItensDeCompras } from "../local-db/repositories/itens-compra";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

const VAZIO: Record<string, ResumoItensCompra> = {};

export function useResumoCompras(usuarioId: string, compraIds: string[]) {
  const { banco, idValido } = useBancoUsuario(usuarioId);

  // A lista de ids chega nova a cada render. A chave em texto mantém a
  // dependência estável, evitando reabrir a consulta sem necessidade.
  const chave = compraIds.join(",");

  const consulta = useConsultaReativa<Record<string, ResumoItensCompra>>(() => {
    if (!banco || !chave) return Promise.resolve(VAZIO);
    return resumirItensDeCompras(banco, chave.split(","));
  }, [banco, chave]);

  return {
    ...consulta,
    carregando: idValido ? consulta.carregando : false,
    dados: consulta.dados ?? VAZIO,
  };
}
