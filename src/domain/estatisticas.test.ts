import { describe, expect, it } from "vitest";

import type { Compra } from "../types/banco-local";
import { calcularEstatisticas } from "./estatisticas";

// Só os campos usados na agregação. O cast cobre os controles de sincronização.
function compra(parcial: Partial<Compra> & Pick<Compra, "id">): Compra {
  return {
    tipo_lista_id: "alimentos",
    supermercado_id: "assai",
    situacao: "finalizada",
    valor_total: 0,
    finalizada_em: "2026-01-15T15:00:00.000Z",
    criada_em: "2026-01-15T10:00:00.000Z",
    ...parcial,
  } as Compra;
}

describe("calcularEstatisticas", () => {
  it("devolve tudo zerado sem compras finalizadas", () => {
    const resultado = calcularEstatisticas([]);

    expect(resultado.total).toBe(0);
    expect(resultado.quantidade).toBe(0);
    expect(resultado.ticketMedio).toBeNull();
    expect(resultado.porMes).toEqual([]);
    expect(resultado.porLista).toEqual([]);
    expect(resultado.porMercado).toEqual([]);
  });

  it("ignora compras que não estão finalizadas", () => {
    const resultado = calcularEstatisticas([
      compra({ id: "a", situacao: "em_aberto", valor_total: 9999 }),
      compra({ id: "b", situacao: "em_montagem", valor_total: 9999 }),
    ]);

    expect(resultado.quantidade).toBe(0);
    expect(resultado.total).toBe(0);
  });

  it("soma o total e calcula o ticket médio arredondado", () => {
    const resultado = calcularEstatisticas([
      compra({ id: "a", valor_total: 10000 }),
      compra({ id: "b", valor_total: 5000 }),
      compra({ id: "c", valor_total: 5001 }),
    ]);

    expect(resultado.total).toBe(20001);
    expect(resultado.quantidade).toBe(3);
    expect(resultado.ticketMedio).toBe(6667);
  });

  it("trata valor_total nulo como zero", () => {
    const resultado = calcularEstatisticas([
      compra({ id: "a", valor_total: null }),
      compra({ id: "b", valor_total: 2000 }),
    ]);

    expect(resultado.total).toBe(2000);
    expect(resultado.ticketMedio).toBe(1000);
  });

  it("agrupa por mês e ordena do mais antigo para o mais recente", () => {
    const resultado = calcularEstatisticas([
      compra({ id: "c", finalizada_em: "2026-03-10T15:00:00.000Z", valor_total: 3000 }),
      compra({ id: "a", finalizada_em: "2026-01-10T15:00:00.000Z", valor_total: 1000 }),
      compra({ id: "b", finalizada_em: "2026-01-20T15:00:00.000Z", valor_total: 2000 }),
    ]);

    expect(resultado.porMes.map((item) => item.mes)).toEqual(["2026-01", "2026-03"]);
    expect(resultado.porMes[0]).toEqual({ mes: "2026-01", total: 3000, quantidade: 2 });
  });

  it("não desloca o mês por causa do fuso horário", () => {
    // 23:30 UTC do dia 31 ainda é dezembro.
    const resultado = calcularEstatisticas([
      compra({ id: "a", finalizada_em: "2026-12-31T23:30:00.000Z" }),
    ]);

    expect(resultado.porMes[0]?.mes).toBe("2026-12");
  });

  it("ranqueia mercados e listas do maior gasto para o menor", () => {
    const resultado = calcularEstatisticas([
      compra({ id: "a", supermercado_id: "assai", tipo_lista_id: "alimentos", valor_total: 1000 }),
      compra({ id: "b", supermercado_id: "atacadao", tipo_lista_id: "limpeza", valor_total: 9000 }),
      compra({ id: "c", supermercado_id: "assai", tipo_lista_id: "alimentos", valor_total: 2000 }),
    ]);

    expect(resultado.porMercado.map((item) => item.mercadoId)).toEqual(["atacadao", "assai"]);
    expect(resultado.porMercado[1]).toEqual({ mercadoId: "assai", total: 3000, quantidade: 2 });
    expect(resultado.porLista.map((item) => item.tipoListaId)).toEqual(["limpeza", "alimentos"]);
  });
});
