/** Regras puras do item padrão de uma lista. Sem React, sem banco, sem navegação. */
import type { ItemLista, Produto } from "../types/banco-local";
import { numeroPositivoOu } from "./numero";
import { normalizarNomeProduto } from "./texto";
import { tipoMedidaDaUnidade } from "./tipo-medida-da-unidade";
import { UNIDADES, type Unidade } from "./unidade";

export type { Unidade } from "./unidade";

/** Valores do formulário, do jeito que a tela manipula. */
export type ValoresItem = {
  descricao: string;
  unidade: Unidade;
  quantidade: string;
  observacao: string;
};

/** Mínimo aceito na descrição. Vira nome de produto, que exige 2 caracteres. */
export const MINIMO_DESCRICAO = 2;

/** Valores do cadastro novo. Usados também ao limpar o formulário. */
export const UNIDADE_INICIAL: Unidade = "un";
export const QUANTIDADE_INICIAL = "1";

export const VALORES_VAZIOS: ValoresItem = {
  descricao: "",
  unidade: UNIDADE_INICIAL,
  quantidade: QUANTIDADE_INICIAL,
  observacao: "",
};

// Ordem de exibição no seletor: "un" primeiro, porque é o padrão e o mais usado.
// Tipado como Unidade: uma unidade nova no contrato obriga a entrar nesta lista.
const ORDEM_EXIBICAO: readonly Unidade[] = ["un", "kg", "g", "L", "ml"];

export const OPCOES_UNIDADE: { valor: Unidade; rotulo: string }[] = ORDEM_EXIBICAO.map(
  (unidade) => ({ valor: unidade, rotulo: unidade }),
);

/** Confere se o valor veio do contrato, em vez de confiar num cast. */
export function unidadeValida(valor: string): valor is Unidade {
  return (UNIDADES as readonly string[]).includes(valor);
}

/** Quantidade digitada vira número; vazio ou inválido cai no padrão 1. */
export function quantidadeOuPadrao(valor: string, padrao = 1): number {
  return numeroPositivoOu(valor, padrao);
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
    (produto) => normalizarNomeProduto(produto.nome) === alvo && produto.tipo_medida === tipoMedida,
  );
}

/**
 * A lista não aceita o mesmo produto duas vezes (índice único do banco).
 * `ignorarItemId` libera a edição: o próprio item não conta como duplicado.
 * `unidade` alinha a checagem com `produtoCorrespondente`: o mesmo nome com
 * medida diferente é outro produto, e portanto não é item duplicado.
 */
export function itemJaEstaNaLista(
  itens: ItemLista[],
  produtos: Produto[],
  nome: string,
  ignorarItemId?: string,
  unidade?: Unidade,
): boolean {
  const alvo = normalizarNomeProduto(nome);
  const tipoAlvo = unidade ? tipoMedidaDaUnidade(unidade) : null;
  const produtoPorId = new Map(produtos.map((produto) => [produto.id, produto]));

  return itens.some((item) => {
    if (item.id === ignorarItemId) return false;
    const produto = produtoPorId.get(item.produto_id);
    if (!produto) return false;
    if (normalizarNomeProduto(produto.nome) !== alvo) return false;
    // Sem unidade informada, mantém o comportamento antigo (só o nome).
    return tipoAlvo === null || produto.tipo_medida === tipoAlvo;
  });
}

/** Preenche o formulário com o item existente; sem item, devolve os valores iniciais. */
export function valoresIniciaisDoItem(
  item: ItemLista | undefined,
  produtos: Produto[],
): ValoresItem {
  if (!item) return VALORES_VAZIOS;
  const produto = produtos.find((candidato) => candidato.id === item.produto_id);
  return {
    descricao: produto?.nome ?? "",
    unidade: item.unidade_padrao,
    quantidade: String(item.quantidade_padrao),
    observacao: item.observacao ?? "",
  };
}
