import { describe, expect, it } from "vitest";

import { normalizarNomeProduto, tipoMedidaDaUnidade } from "./tipo-medida-da-unidade";

describe("tipoMedidaDaUnidade", () => {
  it("trata litro e mililitro como volume", () => {
    expect(tipoMedidaDaUnidade("L")).toBe("volume");
    expect(tipoMedidaDaUnidade("ml")).toBe("volume");
  });

  it("trata quilo e grama como peso", () => {
    expect(tipoMedidaDaUnidade("kg")).toBe("peso");
    expect(tipoMedidaDaUnidade("g")).toBe("peso");
  });

  it("trata unidade como contagem", () => {
    expect(tipoMedidaDaUnidade("un")).toBe("unidade");
  });
});

describe("normalizarNomeProduto", () => {
  it("ignora maiúsculas e acentos", () => {
    expect(normalizarNomeProduto("Açúcar")).toBe(normalizarNomeProduto("ACUCAR"));
  });

  it("remove espaço das pontas e repete o do meio", () => {
    expect(normalizarNomeProduto("  Arroz   integral ")).toBe("arroz integral");
  });
});
