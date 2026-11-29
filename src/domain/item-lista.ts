/** Regras puras do item padrão de uma lista. Sem React, sem banco, sem navegação. */
import { unidadeSchema } from "../schemas/unidade";
import type { ItemLista, Produto } from "../types/banco-local";
import { normalizarNomeProduto, tipoMedidaDaUnidade } from "./tipo-medida-da-unidade";

export type Unidade = ItemLista["unidade_padrao"];

/** Mínimo aceito na descrição. Vira nome de produto, que exige 2 caracteres. */
export const MINIMO_DESCRICAO = 2;

// Ordem de exibição no seletor: "un" primeiro, porque é o padrão e o mais usado.
// Tipado como Unidade: uma unidade nova no schema obriga a entrar nesta lista.
const ORDEM_EXIBICAO: readonly Unidade[] = ["un", "kg", "g", "L", "ml"];

export const OPCOES_UNIDADE: { valor: Unidade; rotulo: string }[] = ORDEM_EXIBICAO.map(
  (unidade) => ({ valor: unidade, rotulo: unidade }),
);

/** Confere se o valor veio do contrato, em vez de confiar num cast. */
export function unidadeValida(valor: string): valor is Unidade {
  return unidadeSchema.safeParse(valor).success;
}

/** Quantidade digitada vira número; vazio ou inválido cai no padrão 1. */
export function quantidadeOuPadrao(valor: string, padrao = 1): number {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : padrao;
}

/** Só habilita o botão quando a descrição tem tamanho para virar produto. */
export function descricaoSuficiente(descricao: string): boolean {
  return descricao.trim().length >= MINIMO_DESCRICAO;
}

/** Produto equivalente: mesmo nome sem acento/caixa e mesma medida. */
export function produtoCorrespondente(
  produtos: Produto[],
  nome: string,
  unidade: Unidade,
): Produto | undefined {
  const alvo = normalizarNomeProduto(nome);
  const tipoMedida = tipoMedidaDaUnidade(unidade);

  return produtos.find(
    (produto) =>
      normalizarNomeProduto(produto.nome) === alvo && produto.tipo_medida === tipoMedida,
  );
}

/** A lista não aceita o mesmo produto duas vezes (índice único do banco). */
export function itemJaEstaNaLista(
  itens: ItemLista[],
  produtos: Produto[],
  nome: string,
): boolean {
  const alvo = normalizarNomeProduto(nome);
  const nomePorProduto = new Map(
    produtos.map((produto) => [produto.id, normalizarNomeProduto(produto.nome)]),
  );

  return itens.some((item) => nomePorProduto.get(item.produto_id) === alvo);
}