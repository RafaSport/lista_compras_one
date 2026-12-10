/** Regras puras da criação de compra: passos e habilitação dos botões. */

export type PassoNovaCompra = "mercado" | "lista";

export function podeEscolherLista(mercadoId: string | null): boolean {
  return Boolean(mercadoId);
}

export function podeCriarCompra(mercadoId: string | null, tipoListaId: string | null): boolean {
  return Boolean(mercadoId && tipoListaId);
}
