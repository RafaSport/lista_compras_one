"use client";
/** Lê o histórico de preços de todos os itens de uma compra, em uma consulta. */
import { abrirBanco } from "../local-db/abrir-banco";
import { listarResumosPorSupermercado } from "../local-db/repositories/resumo-precos";
import { uuidSchema } from "../schemas/comum";
import type { ResumoPrecoComMedia } from "../types/banco-local";
import { useConsultaReativa } from "./use-consulta-reativa";

const VAZIO = new Map<string, ResumoPrecoComMedia>();

export function useResumosPrecos(usuarioId: string, compraId: string, produtoIds: string[]) {
  // abrirBanco lança ZodError quando o id não é UUID (sessão ainda carregando).
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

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
    carregando: resultadoId.success ? consulta.carregando : false,
    erro: consulta.erro,
  };
}
