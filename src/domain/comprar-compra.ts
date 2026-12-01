/** Regras puras da compra no mercado: separar itens e rotular quantidades. */
import type { ItemCompra, Produto } from "../types/banco-local";

export type LinhaItemCompra = {
  itemId: string;
  produtoId: string;
  nome: string;
  quantidade: number;
  unidade: ItemCompra["unidade"];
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
 * A ordenação alfabética fica aqui, e não no componente, para que qualquer
 * consumidor receba as linhas prontas na mesma ordem.
 */
export function montarLinhasItens(
  itens: ItemCompra[],
  produtos: Produto[],
): LinhaItemCompra[] {
  const nomes = new Map(produtos.map((produto) => [produto.id, produto.nome]));

  return itens
    .map<LinhaItemCompra>((item) => ({
      itemId: item.id,
      produtoId: item.produto_id,
      nome: nomes.get(item.produto_id) ?? "Produto removido",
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
    }))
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
 * "Qtd: 10" para unidade avulsa e "Qtd: 2,5 kg" para peso e volume.
 * A unidade some quando é "un" porque repetir "un" em toda linha polui.
 */
export function rotuloQuantidade(
  linha: Pick<LinhaItemCompra, "quantidade" | "unidade">,
): string {
  const valor = linha.quantidade.toLocaleString("pt-BR", { maximumFractionDigits: 3 });

  return linha.unidade === "un" ? `Qtd: ${valor}` : `Qtd: ${valor} ${linha.unidade}`;
}

export function rotuloSecao(titulo: string, quantidade: number): string {
  return `${titulo} (${quantidade})`;
}

type Unidade = ItemCompra["unidade"];

/** Conteúdo da embalagem só faz sentido em produto medido por peso ou volume. */
export function usaConteudo(unidade: Unidade): boolean {
  return unidade !== "un";
}

const DICA_CONTEUDO: Record<Exclude<Unidade, "un">, string> = {
  kg: "Peso da embalagem em kg. Ex.: 5 para um pacote de 5 kg.",
  g: "Peso da embalagem em gramas. Ex.: 500 para um pacote de 500 g.",
  L: "Volume da embalagem em litros. Ex.: 2 para um galão de 2 L.",
  ml: "Volume da embalagem em ml. Ex.: 350 para uma lata de 350 ml.",
};

export function dicaConteudo(unidade: Unidade): string {
  return unidade === "un" ? "" : DICA_CONTEUDO[unidade];
}

/** Converte o conteúdo digitado em número positivo. Aceita vírgula. */
export function conteudoNumerico(valor: string): number | null {
  const numero = Number(valor.trim().replace(",", "."));
  return Number.isFinite(numero) && numero > 0 ? numero : null;
}

/** Texto da etiqueta de embalagem, ou null quando o conteúdo é 1. */
export function rotuloEmbalagem(conteudo: number, unidade: Unidade): string | null {
  if (conteudo === 1) return null;

  const valor = conteudo.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
  return `Embalagem: ${valor} ${unidade}`;
}