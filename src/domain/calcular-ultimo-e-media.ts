/**
 * Item de histórico usado no cálculo de último valor e média (RN02).
 * Só entram itens comprados de compras finalizadas.
 */
export interface ItemHistorico {
  precoUnidadeBase: number;
  compradoEm: Date;
}

export interface ResumoHistorico {
  ultimoValor: number;
  /** Data do item mais recente, para gravar em ultima_compra_em. */
  ultimaCompraEm: Date;
  soma: number;
  quantidade: number;
}

export interface UltimoEMedia {
  ultimoValor: number;
  valorMedio: number;
}

/** Calcula a média simples em centavos a partir da soma e da quantidade. */
export function calcularValorMedio(soma: number, quantidade: number): number | null {
  if (quantidade <= 0) return null;
  return Math.round(soma / quantidade);
}

/**
 * Extrai último valor, data do último, soma e quantidade de um histórico.
 * Fonte única do "item mais recente" e da soma de preços.
 */
export function resumirHistorico(itens: ItemHistorico[]): ResumoHistorico | null {
  if (itens.length === 0) return null;
  const maisRecente = itens.reduce((atual, item) =>
    item.compradoEm.getTime() > atual.compradoEm.getTime() ? item : atual,
  );
  return {
    ultimoValor: maisRecente.precoUnidadeBase,
    ultimaCompraEm: maisRecente.compradoEm,
    soma: itens.reduce((total, item) => total + item.precoUnidadeBase, 0),
    quantidade: itens.length,
  };
}

/**
 * Calcula o último valor e o valor médio por produto + supermercado (RN02).
 *
 * ultimo_valor = preco_unidade_base do item com comprado_em mais recente
 * valor_medio  = soma dos preços ÷ quantidade de compras (média simples)
 *
 * Retorna null quando não há histórico.
 */
export function calcularUltimoEMedia(itens: ItemHistorico[]): UltimoEMedia | null {
  const resumo = resumirHistorico(itens);
  if (resumo === null) return null;
  const valorMedio = calcularValorMedio(resumo.soma, resumo.quantidade);
  if (valorMedio === null) return null;
  return { ultimoValor: resumo.ultimoValor, valorMedio };
}
