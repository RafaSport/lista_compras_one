"use client";
/** Lê o histórico de preços de todos os itens de uma compra, em uma consulta. */
import { abrirBanco } from "../local-db/abrir-banco";
import { listarResumosPorSupermercado } from "../local-db/repositories/resumo-precos";
import type { ResumoPrecoComMedia } from "../types/banco-local";
import { useConsultaReativa } from "./use-consulta-reativa";

const VAZIO = new Map<string, ResumoPrecoComMedia>();

export function useResumosPrecos(usuarioId: string, compraId: string, produtoIds: string[]) {
  const banco = abrirBanco(usuarioId);

  // A lista chega de um map na renderização e muda de identidade a cada render.
  // A chave ordenada estabiliza a dependência e evita reconsulta em loop.
  // UUID não contém vírgula, então serve como separador.
  const chave = [...produtoIds].sort().join(",");

  const consulta = useConsultaReativa(async () => {
    if (!compraId || !chave) return VAZIO;

    // O supermercado vem da compra, e não de uma prop da tela: assim a leitura
    // funciona mesmo quando o supermercado ainda não foi resolvido acima.
    const compra = await banco.compras.get(compraId);
    if (!compra) return VAZIO;

    return listarResumosPorSupermercado(banco, {
      supermercadoId: compra.supermercado_id,
      produtoIds: chave.split(","),
    });
  }, [banco, compraId, chave]);

  return {
    dados: consulta.dados ?? VAZIO,
    carregando: consulta.carregando,
    erro: consulta.erro,
  };
}