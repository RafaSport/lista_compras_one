import { describe, expect, it } from "vitest";

import type { Compra } from "../types/banco-local";
import {
  agruparComprasAtivas,
  estaAtiva,
  rotaDaCompra,
  rotuloDaSituacao,
  type SituacaoCompra,
} from "./situacao-compra";

function compraDeTeste(id: string, situacao: SituacaoCompra): Compra {
  return {
    id,
    supermercado_id: "super-1",
    tipo_lista_id: "lista-1",
    situacao,
    valor_total: null,
    criada_em: "2026-01-01T00:00:00.000Z",
    fechada_em: null,
    finalizada_em: null,
    salva_em: null,
    versao: 1,
    estado_sincronizacao: "sincronizado",
    excluido_em: null,
    atualizado_em: "2026-01-01T00:00:00.000Z",
  };
}

describe("rotuloDaSituacao", () => {
  it("traduz cada situação do modelo", () => {
    expect(rotuloDaSituacao("em_montagem")).toBe("Em montagem");
    expect(rotuloDaSituacao("em_aberto")).toBe("No mercado");
    expect(rotuloDaSituacao("finalizada")).toBe("Finalizada");
  });
});

describe("estaAtiva", () => {
  it("trata montagem e aberta como ativas", () => {
    expect(estaAtiva("em_montagem")).toBe(true);
    expect(estaAtiva("em_aberto")).toBe(true);
  });

  it("trata finalizada como inativa", () => {
    expect(estaAtiva("finalizada")).toBe(false);
  });
});

describe("agruparComprasAtivas", () => {
  it("coloca quem está no mercado antes de quem está em montagem", () => {
    const grupos = agruparComprasAtivas([
      compraDeTeste("a", "em_montagem"),
      compraDeTeste("b", "em_aberto"),
    ]);

    expect(grupos.map((grupo) => grupo.situacao)).toEqual(["em_aberto", "em_montagem"]);
  });

  it("descarta grupo vazio", () => {
    const grupos = agruparComprasAtivas([compraDeTeste("b", "em_aberto")]);
    expect(grupos).toHaveLength(1);
    expect(grupos[0].situacao).toBe("em_aberto");
  });

  it("não inclui compra finalizada", () => {
    const grupos = agruparComprasAtivas([
      compraDeTeste("a", "finalizada"),
      compraDeTeste("b", "em_aberto"),
    ]);

    expect(grupos.flatMap((grupo) => grupo.compras.map((compra) => compra.id))).toEqual(["b"]);
  });

  it("devolve lista vazia quando não há compras", () => {
    expect(agruparComprasAtivas([])).toEqual([]);
  });
});

describe("rotaDaCompra", () => {
  it("leva compra em montagem para a tela de montar", () => {
    expect(rotaDaCompra("em_montagem", "c1")).toBe("/compras/c1/montar");
  });

  it("leva compra aberta para a tela de comprar", () => {
    expect(rotaDaCompra("em_aberto", "c1")).toBe("/compras/c1/comprar");
  });

  it("leva compra finalizada para o histórico", () => {
    expect(rotaDaCompra("finalizada", "c1")).toBe("/historico/c1");
  });
});
