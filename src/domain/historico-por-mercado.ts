/** Agregações do histórico: por mercado e, dentro dele, por tipo de lista. */
import type { Compra } from "../types/banco-local";

export type ResumoMercado = {
  mercadoId: string;
  compras: Compra[];
  quantidade: number;
  total: number;
  ultimaCompraEm: string;
};

export type GrupoTipoLista = {
  tipoListaId: string;
  compras: Compra[];
  quantidade: number;
  total: number;
  ultimaCompraEm: string;
};

/** Data que representa a compra no histórico. */
function dataDaCompra(compra: Compra): string {
  return compra.finalizada_em ?? compra.criada_em;
}

/** Mais recente primeiro. */
function porDataDesc(a: Compra, b: Compra): number {
  return dataDaCompra(b).localeCompare(dataDaCompra(a));
}

/** valor_total pode ser nulo em compra finalizada sem itens. */
function somarValores(compras: Compra[]): number {
  return compras.reduce((soma, compra) => soma + (compra.valor_total ?? 0), 0);
}

/** Agrupa por uma chave e devolve os grupos já ordenados por recência. */
function agrupar<K extends string>(
  compras: Compra[],
  chave: (compra: Compra) => K,
): Map<K, Compra[]> {
  const grupos = new Map<K, Compra[]>();

  for (const compra of compras) {
    const atual = grupos.get(chave(compra));
    if (atual) atual.push(compra);
    else grupos.set(chave(compra), [compra]);
  }

  return grupos;
}

type Resumo = {
  compras: Compra[];
  quantidade: number;
  total: number;
  ultimaCompraEm: string;
};

function resumir(compras: Compra[]): Resumo {
  const ordenadas = [...compras].sort(porDataDesc);

  return {
    compras: ordenadas,
    quantidade: ordenadas.length,
    total: somarValores(ordenadas),
    ultimaCompraEm: dataDaCompra(ordenadas[0]!),
  };
}

/**
 * Mercados com compras finalizadas, do que teve compra mais recente para o mais antigo.
 * Compra não finalizada não entra: o histórico só mostra compra fechada.
 */
export function resumirHistoricoPorMercado(compras: Compra[]): ResumoMercado[] {
  const finalizadas = compras.filter((compra) => compra.situacao === "finalizada");
  const grupos = agrupar(finalizadas, (compra) => compra.supermercado_id);

  return [...grupos.entries()]
    .map(([mercadoId, doMercado]) => ({ mercadoId, ...resumir(doMercado) }))
    .sort((a, b) => b.ultimaCompraEm.localeCompare(a.ultimaCompraEm));
}

/**
 * Compras de um mercado separadas por tipo de lista, com subtotal de cada grupo.
 * Grupos também em ordem de recência, e as compras dentro do grupo da mais nova para a mais antiga.
 */
export function agruparPorTipoLista(compras: Compra[]): GrupoTipoLista[] {
  const finalizadas = compras.filter((compra) => compra.situacao === "finalizada");
  const grupos = agrupar(finalizadas, (compra) => compra.tipo_lista_id);

  return [...grupos.entries()]
    .map(([tipoListaId, doTipo]) => ({ tipoListaId, ...resumir(doTipo) }))
    .sort((a, b) => b.ultimaCompraEm.localeCompare(a.ultimaCompraEm));
}
