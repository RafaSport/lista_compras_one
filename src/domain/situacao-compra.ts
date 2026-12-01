/** Vocabulário das situações de compra, usado por todas as telas. */
import type { Compra } from "../types/banco-local";

export type SituacaoCompra = Compra["situacao"];

const ROTULOS: Record<SituacaoCompra, string> = {
  em_montagem: "Em montagem",
  em_aberto: "No mercado",
  finalizada: "Finalizada",
};

// Ordem de exibição na tela de compras. Quem está no mercado vem primeiro,
// porque é a compra que o usuário está usando naquele momento.
const ORDEM_EXIBICAO: readonly SituacaoCompra[] = ["em_aberto", "em_montagem"];

export function rotuloDaSituacao(situacao: SituacaoCompra): string {
  return ROTULOS[situacao];
}

export function estaAtiva(situacao: SituacaoCompra): boolean {
  return situacao !== "finalizada";
}

export type GrupoDeCompras = {
  situacao: SituacaoCompra;
  rotulo: string;
  compras: Compra[];
};

/** Agrupa por situação na ordem de exibição e descarta grupo vazio. */
export function agruparComprasAtivas(compras: Compra[]): GrupoDeCompras[] {
  return ORDEM_EXIBICAO.map((situacao) => ({
    situacao,
    rotulo: ROTULOS[situacao],
    compras: compras.filter((compra) => compra.situacao === situacao),
  })).filter((grupo) => grupo.compras.length > 0);
}

/**
 * Rota de entrada de uma compra pelo código da situação.
 * Montagem edita a lista, aberta vai ao mercado, finalizada vai ao histórico.
 */
export function rotaDaCompra(situacao: SituacaoCompra, compraId: string): string {
  if (situacao === "em_montagem") return `/compras/${compraId}/montar`;
  if (situacao === "em_aberto") return `/compras/${compraId}/comprar`;
  return `/historico/${compraId}`;
}
