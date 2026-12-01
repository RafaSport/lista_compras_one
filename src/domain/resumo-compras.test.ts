import { describe, expect, it } from "vitest";

import type { ItemCompra } from "../types/banco-local";
import { RESUMO_VAZIO, resumirItens, resumirPorCompra, rotuloProgresso } from "./resumo-compras";

function itemDeTeste(
  parcial: Pick<ItemCompra, "compra_id"> & {
    id?: string;
    situacao?: ItemCompra["situacao"];
    valor_item?: number | null;
  },
): ItemCompra {
  return {
    id: parcial.id ?? "item-1",
    compra_id: parcial.compra_id,
    produto_id: "produto-1",
    situacao: parcial.situacao ?? "pendente",
    quantidade: 1,
    conteudo: 1,
    unidade: "un",
    valor_unitario: null,
    valor_item: parcial.valor_item ?? null,
    unidade_base: null,
    preco_unidade_base: null,
    comprado_em: null,
    criado_em: "2026-01-01T00:00:00.000Z",
    versao: 1,
    estado_sincronizacao: "sincronizado",
    excluido_em: null,
    atualizado_em: "2026-01-01T00:00:00.000Z",
  };
}

describe("resumirItens", () => {
  it("devolve resumo vazio sem itens", () => {
    expect(resumirItens([])).toEqual(RESUMO_VAZIO);
  });

  it("conta comprados e pendentes no total", () => {
    const resumo = resumirItens([
      itemDeTeste({ compra_id: "c1", situacao: "comprado", valor_item: 500 }),
      itemDeTeste({ compra_id: "c1", situacao: "pendente" }),
      itemDeTeste({ compra_id: "c1", situacao: "pendente" }),
    ]);

    expect(resumo).toEqual({ comprados: 1, total: 3, valorParcial: 500 });
  });

  it("soma só o valor dos itens comprados", () => {
    const resumo = resumirItens([
      itemDeTeste({ compra_id: "c1", situacao: "comprado", valor_item: 300 }),
      itemDeTeste({ compra_id: "c1", situacao: "comprado", valor_item: 200 }),
      itemDeTeste({ compra_id: "c1", situacao: "pendente", valor_item: 999 }),
    ]);

    expect(resumo.valorParcial).toBe(500);
  });

  it("trata valor nulo de item comprado como zero", () => {
    const resumo = resumirItens([
      itemDeTeste({ compra_id: "c1", situacao: "comprado", valor_item: null }),
    ]);

    expect(resumo.valorParcial).toBe(0);
  });
});

describe("resumirPorCompra", () => {
  it("separa os itens por compra", () => {
    const resumos = resumirPorCompra([
      itemDeTeste({ compra_id: "c1", situacao: "comprado", valor_item: 100 }),
      itemDeTeste({ compra_id: "c2", situacao: "pendente" }),
      itemDeTeste({ compra_id: "c2", situacao: "pendente" }),
    ]);

    expect(resumos.c1).toEqual({ comprados: 1, total: 1, valorParcial: 100 });
    expect(resumos.c2).toEqual({ comprados: 0, total: 2, valorParcial: 0 });
  });

  it("devolve objeto vazio sem itens", () => {
    expect(resumirPorCompra([])).toEqual({});
  });
});

describe("rotuloProgresso", () => {
  it("monta comprados sobre total", () => {
    expect(rotuloProgresso({ comprados: 0, total: 16, valorParcial: 0 })).toBe("0/16");
  });

  it("usa zero sobre zero quando não há resumo", () => {
    expect(rotuloProgresso(undefined)).toBe("0/0");
  });
});
