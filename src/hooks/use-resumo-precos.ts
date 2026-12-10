"use client";
/** Expõe resumos reativos e comparação de preços pelo repositório local. */
import {
  listarResumoPrecos,
  obterSupermercadoMaisEmConta,
} from "../local-db/repositories/resumo-precos";
import type { ComparacaoDePrecoProduto, ResumoPrecoComMedia } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useResumoPrecos(
  usuarioId: string,
  produtoId: string,
  unidadeBase?: ComparacaoDePrecoProduto["unidadeBase"],
) {
  const { banco } = useBancoUsuario(usuarioId);
  const comparacao = unidadeBase ? { produtoId, unidadeBase } : null;

  const consulta = useConsultaReativa<ResumoPrecoComMedia[]>(
    () => (banco ? listarResumoPrecos(banco, { produtoId }) : Promise.resolve([])),
    [banco, produtoId],
  );

  const consultaMaisEmConta = useConsultaReativa<ResumoPrecoComMedia | null>(
    () =>
      banco && comparacao ? obterSupermercadoMaisEmConta(banco, comparacao) : Promise.resolve(null),
    [banco, produtoId, unidadeBase],
  );

  return {
    dados: consulta.dados ?? [],
    carregando: consulta.carregando || consultaMaisEmConta.carregando,
    erro: consulta.erro ?? consultaMaisEmConta.erro,
    maisEmConta: consultaMaisEmConta.dados ?? null,
  };
}
