/** Regras puras da compra no mercado: separar itens, rotular e converter. */
import type { ItemCompra, Produto } from "../types/banco-local";
import { formatarReais } from "./formato-moeda";

type Unidade = ItemCompra["unidade"];
type TipoMedida = Produto["tipo_medida"];

export type LinhaItemCompra = {
  itemId: string;
  produtoId: string;
  nome: string;
  /** Necessário para saber quais unidades a embalagem aceita. */
  tipoMedida: TipoMedida;
  quantidade: number;
  unidade: Unidade;
  situacao: ItemCompra["situacao"];
  conteudo: number;
  valorUnitario: number | null;
  valorItem: number | null;
  unidadeBase: ItemCompra["unidade_base"];
  precoUnidadeBase: number | null;
  compradoEm: string | null;
  marca: string | null;
};

const colador = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });

/**
 * Junta item e nome do produto em uma linha exibível.
 * A ordenação fica aqui para que todo consumidor receba as linhas na mesma ordem.
 */
export function montarLinhasItens(itens: ItemCompra[], produtos: Produto[]): LinhaItemCompra[] {
  const porId = new Map(produtos.map((produto) => [produto.id, produto]));

  return itens
    .map<LinhaItemCompra>((item) => {
      const produto = porId.get(item.produto_id);

      return {
        itemId: item.id,
        produtoId: item.produto_id,
        nome: produto?.nome ?? "Produto removido",
        tipoMedida: produto?.tipo_medida ?? "unidade",
        quantidade: item.quantidade,
        unidade: item.unidade,
        situacao: item.situacao,
        conteudo: item.conteudo,
        valorUnitario: item.valor_unitario,
        valorItem: item.valor_item,
        unidadeBase: item.unidade_base,
        precoUnidadeBase: item.preco_unidade_base,
        compradoEm: item.comprado_em,
        marca: item.marca ?? null,
      };
    })
    .sort((a, b) => colador.compare(a.nome, b.nome));
}

export type SecoesItens = {
  pendentes: LinhaItemCompra[];
  comprados: LinhaItemCompra[];
};

export function separarSecoes(linhas: LinhaItemCompra[]): SecoesItens {
  return {
    pendentes: linhas.filter((linha) => linha.situacao === "pendente"),
    comprados: linhas.filter((linha) => linha.situacao === "comprado"),
  };
}

/**
 * Só produto medido por peso ou volume tem embalagem variável.
 * Em unidade avulsa o conteúdo é sempre 1, então não há o que editar.
 */
export function usaConteudo(unidade: Unidade): boolean {
  return unidade !== "un";
}

/** "Qtd: 2". Apenas a contagem de embalagens, sem unidade. */
export function rotuloQuantidade(quantidade: number): string {
  const valor = quantidade.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  return `Qtd: ${valor}`;
}

/** "5 L", "1 kg", "500 g". O tamanho de uma embalagem. */
export function rotuloPacote(conteudo: number, unidade: Unidade): string {
  const valor = conteudo.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  return `${valor} ${unidade}`;
}

export function rotuloSecao(titulo: string, quantidade: number): string {
  return `${titulo} (${quantidade})`;
}

/** Converte o conteúdo digitado em número positivo. Aceita vírgula. */
export function conteudoNumerico(valor: string): number | null {
  const numero = Number(valor.trim().replace(",", "."));
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

/**
 * "Últ R$ 5,00/kg", "Méd R$ 4,80/kg".
 * O valor vem em centavos por unidade base, que é como resumo_precos guarda.
 */
export function rotuloPrecoHistorico(
  prefixo: string,
  centavos: number,
  unidadeBase: NonNullable<ItemCompra["unidade_base"]>,
): string {
  return `${prefixo} ${formatarReais(centavos)}/${unidadeBase}`;
}
