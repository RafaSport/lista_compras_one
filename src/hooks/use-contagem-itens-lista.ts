"use client";
/** Conta quantos itens padrão cada lista possui, de forma reativa. */
import { contarItensListaPorTipo } from "../local-db/repositories/itens-lista";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

const CONTAGEM_VAZIA: Record<string, number> = {};

export function useContagemItensLista(usuarioId: string) {
  const { banco, idValido } = useBancoUsuario(usuarioId);

  // O genérico explícito evita que o fallback {} reduza o tipo e quebre a indexação por string.
  const consulta = useConsultaReativa<Record<string, number>>(
    () => (banco ? contarItensListaPorTipo(banco) : Promise.resolve(CONTAGEM_VAZIA)),
    [banco],
  );

  return {
    ...consulta,
    carregando: idValido ? consulta.carregando : false,
    dados: consulta.dados ?? CONTAGEM_VAZIA,
  };
}
