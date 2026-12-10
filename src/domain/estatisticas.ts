/** Agregações da tela de Estatísticas: totais por mês, por lista e por mercado. */
import type { Compra } from "../types/banco-local";
import { calcularValorMedio } from "./calcular-ultimo-e-media";

export type GastoPorMes = {
  /** Formato "2026-12". */
  mes: string;
  total: number;
  quantidade: number;
};

export type GastoPorLista = {
  tipoListaId: string;
  total: number;
  quantidade: number;
};

export type GastoPorMercado = {
  mercadoId: string;
  total: number;
  quantidade: number;
};

export type Estatisticas = {
  total: number;
  quantidade: number;
  /** null quando não há compra finalizada: evita divisão por zero. */
  ticketMedio: number | null;
  /** Ordem cronológica crescente, para o gráfico. */
  porMes: GastoPorMes[];
  /** Ordem decrescente de gasto, para o ranking. */
  porLista: GastoPorLista[];
  porMercado: GastoPorMercado[];
};

/** Data que representa a compra no histórico. */
function dataDaCompra(compra: Compra): string {
  return compra.finalizada_em ?? compra.criada_em;
}

/**
 * Mês da compra, como "2026-12".
 * O recorte do ISO evita deslocamento de mês por fuso horário: uma compra
 * finalizada às 22h de 31/12 em UTC não pode cair em janeiro.
 */
function mesDaCompra(compra: Compra): string {
  return dataDaCompra(compra).slice(0, 7);
}

function porValorTotalDesc(a: { total: number }, b: { total: number }): number {
  return b.total - a.total;
}

export function calcularEstatisticas(compras: Compra[]): Estatisticas {
  const finalizadas = compras.filter((compra) => compra.situacao === "finalizada");

  let total = 0;
  const meses = new Map<string, GastoPorMes>();
  const listas = new Map<string, GastoPorLista>();
  const mercados = new Map<string, GastoPorMercado>();

  for (const compra of finalizadas) {
    const valor = compra.valor_total ?? 0;
    total += valor;

    const mes = mesDaCompra(compra);
    const doMes = meses.get(mes);
    if (doMes) {
      doMes.total += valor;
      doMes.quantidade += 1;
    } else {
      meses.set(mes, { mes, total: valor, quantidade: 1 });
    }

    const daLista = listas.get(compra.tipo_lista_id);
    if (daLista) {
      daLista.total += valor;
      daLista.quantidade += 1;
    } else {
      listas.set(compra.tipo_lista_id, {
        tipoListaId: compra.tipo_lista_id,
        total: valor,
        quantidade: 1,
      });
    }

    const doMercado = mercados.get(compra.supermercado_id);
    if (doMercado) {
      doMercado.total += valor;
      doMercado.quantidade += 1;
    } else {
      mercados.set(compra.supermercado_id, {
        mercadoId: compra.supermercado_id,
        total: valor,
        quantidade: 1,
      });
    }
  }

  const quantidade = finalizadas.length;

  return {
    total,
    quantidade,
    ticketMedio: calcularValorMedio(total, quantidade),
    porMes: [...meses.values()].sort((a, b) => a.mes.localeCompare(b.mes)),
    porLista: [...listas.values()].sort(porValorTotalDesc),
    porMercado: [...mercados.values()].sort(porValorTotalDesc),
  };
}
