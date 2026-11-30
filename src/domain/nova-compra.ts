/** Regras puras da criação de compra: passos, nome do mercado e cor do avatar. */
import type { CorLista } from "../types/banco-local";

export type PassoNovaCompra = "mercado" | "lista";

/** Mesmo mínimo do contrato de supermercado. Aqui serve para habilitar o botão. */
export const MINIMO_NOME_MERCADO = 2;

export const CORES_MERCADO: readonly CorLista[] = [
  "verde",
  "azul",
  "laranja",
  "roxo",
  "vermelho",
  "amarelo",
  "rosa",
];

export function nomeDeMercadoValido(nome: string): boolean {
  return nome.trim().length >= MINIMO_NOME_MERCADO;
}

// O modelo não guarda cor do supermercado. Derivar do id dá uma cor
// aparentemente aleatória, mas estável entre renders, telas e sessões.
export function corDoMercado(id: string): CorLista {
  let soma = 0;
  for (let i = 0; i < id.length; i += 1) {
    soma = (soma * 31 + id.charCodeAt(i)) % 100003;
  }
  return CORES_MERCADO[soma % CORES_MERCADO.length];
}

export function podeEscolherLista(mercadoId: string | null): boolean {
  return Boolean(mercadoId);
}

export function podeCriarCompra(
  mercadoId: string | null,
  tipoListaId: string | null,
): boolean {
  return Boolean(mercadoId && tipoListaId);
}