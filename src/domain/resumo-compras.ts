/** Progresso e valor parcial de uma compra, derivados dos itens. */
import type { ItemCompra } from "../types/banco-local";

export type ResumoItensCompra = {
  comprados: number;
  total: number;
  /** Soma dos itens já comprados, em centavos. */
  valorParcial: number;
};

export const RESUMO_VAZIO: ResumoItensCompra = { comprados: 0, total: 0, valorParcial: 0 };

export function resumirItens(itens: ItemCompra[]): ResumoItensCompra {
  return itens.reduce<ResumoItensCompra>((resumo, item) => {
    const comprado = item.situacao === "comprado";
    return {
      comprados: resumo.comprados + (comprado ? 1 : 0),
      total: resumo.total + 1,
      valorParcial: resumo.valorParcial + (comprado ? (item.valor_item ?? 0) : 0),
    };
  }, RESUMO_VAZIO);
}

export function resumirPorCompra(itens: ItemCompra[]): Record<string, ResumoItensCompra> {
  const porCompra = new Map<string, ItemCompra[]>();

  for (const item of itens) {
    const lista = porCompra.get(item.compra_id);
    if (lista) lista.push(item);
    else porCompra.set(item.compra_id, [item]);
  }

  const resumos: Record<string, ResumoItensCompra> = {};
  for (const [compraId, lista] of porCompra) {
    resumos[compraId] = resumirItens(lista);
  }
  return resumos;
}

/** "0/16", como no protótipo. */
export function rotuloProgresso(resumo: ResumoItensCompra | undefined): string {
  const atual = resumo ?? RESUMO_VAZIO;
  return `${atual.comprados}/${atual.total}`;
}
