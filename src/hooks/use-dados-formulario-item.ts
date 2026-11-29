"use client";
/**
 * Carrega o que o formulário de item precisa: a lista, os itens e os produtos.
 * Quando `itemId` é informado, também resolve o item em edição.
 */
import { useItensLista } from "./use-itens-lista";
import { useProdutos } from "./use-produtos";
import { useTiposLista } from "./use-tipos-lista";

export function useDadosFormularioItem(
  usuarioId: string,
  tipoListaId: string,
  itemId?: string,
) {
  const tipos = useTiposLista(usuarioId);
  const produtos = useProdutos(usuarioId);
  const itens = useItensLista(usuarioId, tipoListaId);

  const lista = tipos.dados.find((tipo) => tipo.id === tipoListaId);
  const itemAtual = itemId ? itens.dados.find((item) => item.id === itemId) : undefined;

  return {
    // Segue adiante porque o hook do formulário precisa saber onde gravar.
    tipoListaId,
    carregando: tipos.carregando || produtos.carregando || itens.carregando,
    lista,
    itens: itens.dados,
    produtos: produtos.dados,
    itemAtual,
    // Só é "não encontrado" quando o id foi pedido e a leitura já terminou.
    itemNaoEncontrado: Boolean(itemId) && !itens.carregando && !itemAtual,
    criarProduto: produtos.criar,
    criarItem: itens.criar,
    atualizarItem: itens.atualizar,
  };
}