"use client";
/** Lê o histórico de preços de todos os itens de uma compra, em uma consulta. */
import { listarResumosPorSupermercado } from "../local-db/repositories/resumo-precos";
import type { ResumoPrecoComMedia } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

const VAZIO = new Map<string, ResumoPrecoComMedia>();

export function useResumosPrecos(usuarioId: string, compraId: string, produtoIds: string[]) {
  const { banco, idValido } = useBancoUsuario(usuarioId);
  const chave = [...produtoIds].sort().join(",");

  const consulta = useConsultaReativa(async () => {
    if (!banco || !compraId || !chave) return VAZIO;
    const compra = await banco.compras.get(compraId);
    if (!compra) return VAZIO;
    return listarResumosPorSupermercado(banco, {
      supermercadoId: compra.supermercado_id,
      produtoIds: chave.split(","),
    });
  }, [banco, compraId, chave]);

  return {
    dados: consulta.dados ?? VAZIO,
    carregando: idValido ? consulta.carregando : false,
    erro: consulta.erro,
  };
}
