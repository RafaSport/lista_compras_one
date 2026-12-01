"use client";
/** Conta quantos itens padrão cada lista possui, de forma reativa. */
import { abrirBanco } from "../local-db/abrir-banco";
import { contarItensListaPorTipo } from "../local-db/repositories/itens-lista";
import { uuidSchema } from "../schemas/comum";
import { useConsultaReativa } from "./use-consulta-reativa";

const CONTAGEM_VAZIA: Record<string, number> = {};

export function useContagemItensLista(usuarioId: string) {
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

  // O genérico explícito evita que o fallback {} reduza o tipo e quebre a indexação por string.
  const consulta = useConsultaReativa<Record<string, number>>(
    () => (banco ? contarItensListaPorTipo(banco) : Promise.resolve(CONTAGEM_VAZIA)),
    [banco],
  );

  return {
    ...consulta,
    carregando: resultadoId.success ? consulta.carregando : false,
    dados: consulta.dados ?? CONTAGEM_VAZIA,
  };
}
