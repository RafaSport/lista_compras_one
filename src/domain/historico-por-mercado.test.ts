import { describe, expect, it } from "vitest";

import type { Compra } from "../types/banco-local";
import { agruparPorTipoLista, resumirHistoricoPorMercado } from "./historico-por-mercado";

// Monta só os campos que a agregação usa. O cast cobre os controles de
// sincronização, que não influenciam a agregação.
function compra(parcial: Partial<Compra> & Pick<Compra, "id">): Compra {
  return {
    tipo_lista_id: "lista-1",
    supermercado_id: "mercado-1",
    situacao: "finalizada",
    valor_total: 0,
    finalizada_em: "2026-01-01T12:00:00.000Z",
    criada_em: "2026-01-01T10:00:00.000Z",
    ...parcial,
  } as Compra;
}

describe("resumirHistoricoPorMercado", () => {
  it("reúne as compras de cada mercado e soma os totais", () => {
    const resumos = resumirHistoricoPorMercado([
      compra({ id: "a", supermercado_id: "assai", valor_total: 10000 }),
      compra({ id: "b", supermercado_id: "assai", valor_total: 5000 }),
      compra({ id: "c", supermercado_id: "atacadao", valor_total: 3000 }),
    ]);

    expect(resumos).toHaveLength(2);

    const assai = resumos.find((resumo) => resumo.mercadoId === "assai");
    expect(assai?.quantidade).toBe(2);
    expect(assai?.total).toBe(15000);

    const atacadao = resumos.find((resumo) => resumo.mercadoId === "atacadao");
    expect(atacadao?.quantidade).toBe(1);
    expect(atacadao?.total).toBe(3000);
  });

  it("ignora compras que não estão finalizadas", () => {
    const resumos = resumirHistoricoPorMercado([
      compra({ id: "a", situacao: "em_aberto" }),
      compra({ id: "b", situacao: "em_montagem" }),
    ]);

    expect(resumos).toEqual([]);
  });

  it("ordena os mercados pela compra mais recente", () => {
    const resumos = resumirHistoricoPorMercado([
      compra({
        id: "velha",
        supermercado_id: "antigo",
        finalizada_em: "2026-01-01T12:00:00.000Z",
      }),
      compra({ id: "nova", supermercado_id: "recente", finalizada_em: "2026-03-01T12:00:00.000Z" }),
    ]);

    expect(resumos.map((resumo) => resumo.mercadoId)).toEqual(["recente", "antigo"]);
  });

  it("trata valor_total nulo como zero", () => {
    const [resumo] = resumirHistoricoPorMercado([
      compra({ id: "a", valor_total: null }),
      compra({ id: "b", valor_total: 2000 }),
    ]);

    expect(resumo?.total).toBe(2000);
  });

  it("cai para criada_em quando finalizada_em está vazia", () => {
    const [resumo] = resumirHistoricoPorMercado([
      compra({ id: "a", finalizada_em: null, criada_em: "2026-02-02T08:00:00.000Z" }),
    ]);

    expect(resumo?.ultimaCompraEm).toBe("2026-02-02T08:00:00.000Z");
  });

  it("devolve lista vazia sem compras", () => {
    expect(resumirHistoricoPorMercado([])).toEqual([]);
  });
});

describe("agruparPorTipoLista", () => {
  it("separa as compras por tipo de lista e soma cada grupo", () => {
    const grupos = agruparPorTipoLista([
      compra({ id: "a", tipo_lista_id: "alimentos", valor_total: 8000 }),
      compra({ id: "b", tipo_lista_id: "limpeza", valor_total: 2000 }),
      compra({ id: "c", tipo_lista_id: "alimentos", valor_total: 4000 }),
    ]);

    const alimentos = grupos.find((grupo) => grupo.tipoListaId === "alimentos");
    expect(alimentos?.quantidade).toBe(2);
    expect(alimentos?.total).toBe(12000);

    const limpeza = grupos.find((grupo) => grupo.tipoListaId === "limpeza");
    expect(limpeza?.quantidade).toBe(1);
    expect(limpeza?.total).toBe(2000);
  });

  it("ordena os grupos pelo mais recente", () => {
    const grupos = agruparPorTipoLista([
      compra({
        id: "a",
        tipo_lista_id: "antiga",
        finalizada_em: "2026-01-05T12:00:00.000Z",
      }),
      compra({
        id: "b",
        tipo_lista_id: "recente",
        finalizada_em: "2026-04-05T12:00:00.000Z",
      }),
    ]);

    expect(grupos.map((grupo) => grupo.tipoListaId)).toEqual(["recente", "antiga"]);
  });

  it("ordena as compras dentro do grupo da mais recente para a mais antiga", () => {
    const [grupo] = agruparPorTipoLista([
      compra({ id: "antiga", finalizada_em: "2026-01-01T12:00:00.000Z" }),
      compra({ id: "recente", finalizada_em: "2026-05-01T12:00:00.000Z" }),
    ]);

    expect(grupo?.compras.map((item) => item.id)).toEqual(["recente", "antiga"]);
  });

  it("ignora compras não finalizadas", () => {
    expect(agruparPorTipoLista([compra({ id: "a", situacao: "em_aberto" })])).toEqual([]);
  });
});
