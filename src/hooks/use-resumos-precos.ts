"use client";
/** Lê o histórico de preços de todos os itens de uma compra, em uma consulta. */
import { abrirBanco } from "../local-db/abrir-banco";
import { listarResumosPorSupermercado } from "../local-db/repositories/resumo-precos";
import { uuidSchema } from "../schemas/comum";
import type { ResumoPrecoComMedia } from "../types/banco-local";
import { useConsultaReativa } from "./use-consulta-reativa";

const VAZIO = new Map<string, ResumoPrecoComMedia>();

export function useResumosPrecos(usuarioId: string, compraId: string, produtoIds: string[]) {
  // abrirBanco valida o identificador e lança ZodError quando ele não é UUID.
  // Enquanto a sessão carrega o id chega vazio, então o banco só é aberto com
  // id válido — mesmo padrão de useCompras e useContagemItensLista.
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

  // A lista chega de um map na renderização e muda de identidade a cada render.
  // A chave ordenada estabiliza a dependência e evita reconsulta em loop.
  // UUID não contém vírgula, então serve como separador.
  const chave = [...produtoIds].sort().join(",");

  const consulta = useConsultaReativa(async () => {
    if (!banco || !compraId || !chave) return VAZIO;

    // O supermercado vem da compra, não de uma prop da tela.
    const compra = await banco.compras.get(compraId);
    if (!compra) return VAZIO;

    return listarResumosPorSupermercado(banco, {
      supermercadoId: compra.supermercado_id,
      produtoIds: chave.split(","),
    });
  }, [banco, compraId, chave]);

  return {
    dados: consulta.dados ?? VAZIO,
    // Id inválido não é "carregando": é "não há o que consultar".
    carregando: resultadoId.success ? consulta.carregando : false,
    erro: consulta.erro,
  };
}