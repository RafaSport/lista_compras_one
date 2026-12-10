"use client";
/** Expõe leitura reativa e operações de produtos pelo repositório local. */
import {
  atualizarProduto,
  criarProduto,
  excluirProduto,
  listarProdutos,
} from "../local-db/repositories/produtos";
import type { Atualizacao, DadosProduto, Identificador } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useProdutos(usuarioId: string) {
  const { banco, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(
    () => (banco ? listarProdutos(banco) : Promise.resolve([])),
    [banco],
  );

  return {
    ...consulta,
    dados: consulta.dados ?? [],
    criar: (entrada: DadosProduto) => consulta.executar(() => criarProduto(exigirBanco(), entrada)),
    atualizar: (entrada: Atualizacao<DadosProduto>) =>
      consulta.executar(() => atualizarProduto(exigirBanco(), entrada)),
    excluir: (entrada: Identificador) =>
      consulta.executar(() => excluirProduto(exigirBanco(), entrada)),
  };
}
