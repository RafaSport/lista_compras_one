/** Regras puras da montagem da compra: quais itens vão ao mercado e em que quantidade. */
import type { ItemCompra, ItemLista, Produto } from "../types/banco-local";
import { numeroPositivo } from "./numero";
import { compararTexto } from "./ordenacao";
import type { Unidade } from "./unidade";

export type LinhaMontagem = {
  produtoId: string;
  nomeProduto: string;
  unidade: Unidade;
  quantidadePadrao: number;
  /** Quantidade atual como texto: o campo aceita digitação livre. */
  quantidade: string;
  marcado: boolean;
  marca?: string;
  observacao?: string;
};

/**
 * Monta uma linha por item padrão da lista, ordenada por nome.
 * A montagem sempre começa sem nada marcado: a compra nasce com a lista
 * inteira copiada, então a presença em itens_compra não indica escolha.
 */
export function montarLinhas(
  itensLista: ItemLista[],
  itensCompra: ItemCompra[],
  produtos: Produto[],
): LinhaMontagem[] {
  const produtosPorId = new Map(produtos.map((produto) => [produto.id, produto]));
  const naCompraPorProduto = new Map<string, ItemCompra>();
  for (const item of itensCompra) {
    if (!naCompraPorProduto.has(item.produto_id)) {
      naCompraPorProduto.set(item.produto_id, item);
    }
  }

  return itensLista
    .map<LinhaMontagem>((padrao) => {
      const naCompra = naCompraPorProduto.get(padrao.produto_id);
      return {
        produtoId: padrao.produto_id,
        nomeProduto: produtosPorId.get(padrao.produto_id)?.nome ?? "Produto removido",
        unidade: padrao.unidade_padrao,
        quantidadePadrao: padrao.quantidade_padrao,
        quantidade: String(naCompra?.quantidade ?? padrao.quantidade_padrao),
        marcado: false,
        marca: padrao.marca,
        observacao: padrao.observacao,
      };
    })
    .sort((a, b) => compararTexto(a.nomeProduto, b.nomeProduto));
}

export function contarMarcados(linhas: LinhaMontagem[]): number {
  return linhas.filter((linha) => linha.marcado).length;
}

/** Converte a quantidade digitada. Aceita vírgula como separador decimal. */
export function quantidadeNumerica(valor: string): number | null {
  return numeroPositivo(valor);
}

/** Nome do primeiro item marcado com quantidade inválida, para orientar o aviso. */
export function primeiraQuantidadeInvalida(linhas: LinhaMontagem[]): string | null {
  const invalida = linhas.find(
    (linha) => linha.marcado && quantidadeNumerica(linha.quantidade) === null,
  );
  return invalida ? invalida.nomeProduto : null;
}

/** Só libera o salvamento com ao menos um item e todas as quantidades válidas. */
export function podeSalvar(linhas: LinhaMontagem[]): boolean {
  const marcadas = linhas.filter((linha) => linha.marcado);
  return (
    marcadas.length > 0 && marcadas.every((linha) => quantidadeNumerica(linha.quantidade) !== null)
  );
}
