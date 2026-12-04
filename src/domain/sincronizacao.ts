/** Regras puras da sincronização: o que enviar e quando repetir. */
import type { OperacaoSincronizacao } from "../types/banco-local";

/** Compras por requisição. Lote pequeno mantém a resposta rápida no celular. */
export const LIMITE_LOTE = 5;

/** Depois disso a operação para de ser tentada e fica visível como falha. */
export const MAX_TENTATIVAS = 5;

/**
 * Espera antes da próxima tentativa, em minutos: 1, 2, 4, 8, 16.
 * Zero na primeira tentativa, para o envio sair logo após finalizar a compra.
 */
export function atrasoEmMinutos(tentativas: number): number {
  if (tentativas <= 0) return 0;
  return 2 ** (tentativas - 1);
}

function minutosDesde(iso: string, agora: Date): number {
  return (agora.getTime() - new Date(iso).getTime()) / 60_000;
}

/** Operação pronta para ser enviada agora. */
export function podeEnviarAgora(
  operacao: OperacaoSincronizacao,
  agora: Date,
  maxTentativas: number = MAX_TENTATIVAS,
): boolean {
  if (operacao.estado !== "pendente") return false;
  if (operacao.tentativas >= maxTentativas) return false;

  const espera = atrasoEmMinutos(operacao.tentativas);
  if (espera === 0) return true;

  return minutosDesde(operacao.atualizado_em, agora) >= espera;
}

/** Mais antigas primeiro, respeitando a espera entre tentativas e o limite do lote. */
export function selecionarLote(
  fila: OperacaoSincronizacao[],
  agora: Date,
  limite: number = LIMITE_LOTE,
  maxTentativas: number = MAX_TENTATIVAS,
): OperacaoSincronizacao[] {
  return fila
    .filter((operacao) => podeEnviarAgora(operacao, agora, maxTentativas))
    .sort((a, b) => a.criada_em.localeCompare(b.criada_em))
    .slice(0, limite);
}

/** Quantas compras ainda faltam subir. Alimenta o indicador de pendências. */
export function contarPendentes(fila: OperacaoSincronizacao[]): number {
  return fila.filter((operacao) => operacao.estado === "pendente").length;
}

/** Operação que esgotou as tentativas: precisa de ação manual para voltar à fila. */
export function estaTravada(
  operacao: OperacaoSincronizacao,
  maxTentativas: number = MAX_TENTATIVAS,
): boolean {
  return operacao.estado === "pendente" && operacao.tentativas >= maxTentativas;
}
