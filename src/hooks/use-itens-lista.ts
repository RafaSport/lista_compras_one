"use client";
/** Expõe itens padrão de um tipo de lista e suas operações de repositório. */
import {
  atualizarItemLista,
  criarItemLista,
  excluirItemLista,
  listarItensLista,
} from "../local-db/repositories/itens-lista";
import { listarProdutos } from "../local-db/repositories/produtos";
import { listarTiposLista } from "../local-db/repositories/tipos-lista";
import type { Atualizacao, DadosItemLista, Identificador } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useItensLista(usuarioId: string, tipoListaId: string) {
  const { banco, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(async () => {
    if (!banco) return [];
    const [itens, produtos, tipos] = await Promise.all([
      listarItensLista(banco, { tipoListaId }),
      listarProdutos(banco),
      listarTiposLista(banco),
    ]);
    const produtosAtivos = new Set(produtos.map((produto) => produto.id));
    const tipoAtivo = tipos.some((tipo) => tipo.id === tipoListaId);
    return tipoAtivo ? itens.filter((item) => produtosAtivos.has(item.produto_id)) : [];
  }, [banco, tipoListaId]);

  return {
    ...consulta,
    dados: consulta.dados ?? [],
    criar: (entrada: DadosItemLista) =>
      consulta.executar(() => criarItemLista(exigirBanco(), entrada)),
    atualizar: (entrada: Atualizacao<DadosItemLista>) =>
      consulta.executar(() => atualizarItemLista(exigirBanco(), entrada)),
    excluir: (entrada: Identificador) =>
      consulta.executar(() => excluirItemLista(exigirBanco(), entrada)),
  };
}
