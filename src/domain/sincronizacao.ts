/** Regras puras da sincronização: o que enviar, quando repetir e o que fazer com a resposta. */
import type { Compra, ItemCompra, OperacaoSincronizacao } from "../types/banco-local";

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

export type CompraParaEnvio = {
  compra: Compra;
  itens: ItemCompra[];
};

/**
 * Monta o corpo do envio a partir das operações selecionadas.
 * Operação cuja compra saiu do aparelho ou não está finalizada é descartada:
 * o servidor só aceita compra finalizada com todos os itens comprados.
 */
export function montarLoteDeEnvio(
  operacoes: OperacaoSincronizacao[],
  compras: Compra[],
  itens: ItemCompra[],
): CompraParaEnvio[] {
  const compraPorId = new Map(compras.map((compra) => [compra.id, compra]));

  return operacoes.flatMap((operacao) => {
    const compra = compraPorId.get(operacao.compra_id);
    if (!compra || compra.situacao !== "finalizada") return [];

    return [
      {
        compra,
        itens: itens.filter((item) => item.compra_id === compra.id),
      },
    ];
  });
}

export type ResultadoEnvio = {
  compraId: string;
  sucesso: boolean;
  erro?: string;
  salvaEm?: string;
};

export type AtualizacaoFila =
  | { tipo: "concluir"; operacaoId: string; salvaEm: string }
  | { tipo: "falhar"; operacaoId: string; erro: string };

/** Traduz a resposta do servidor em mudanças na fila local. */
export function interpretarResultados(
  operacoes: OperacaoSincronizacao[],
  resultados: ResultadoEnvio[],
): AtualizacaoFila[] {
  const operacaoPorCompra = new Map(operacoes.map((operacao) => [operacao.compra_id, operacao]));
  const atualizacoes: AtualizacaoFila[] = [];

  for (const resultado of resultados) {
    const operacao = operacaoPorCompra.get(resultado.compraId);
    if (!operacao) continue;

    if (resultado.sucesso) {
      atualizacoes.push({
        tipo: "concluir",
        operacaoId: operacao.id,
        salvaEm: resultado.salvaEm ?? operacao.atualizado_em,
      });
    } else {
      atualizacoes.push({
        tipo: "falhar",
        operacaoId: operacao.id,
        erro: resultado.erro ?? "Falha ao sincronizar.",
      });
    }
  }

  return atualizacoes;
}

/** Quantas compras ainda faltam subir. Alimenta o indicador de pendências. */
export function contarPendentes(fila: OperacaoSincronizacao[]): number {
  return fila.filter((operacao) => operacao.estado === "pendente").length;
}
