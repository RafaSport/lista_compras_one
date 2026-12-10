import { describe, expect, it } from "vitest";
import { podeCriarCompra, podeEscolherLista } from "./nova-compra";

describe("podeEscolherLista", () => {
  it("só libera depois de escolher um mercado", () => {
    expect(podeEscolherLista(null)).toBe(false);
    expect(podeEscolherLista("")).toBe(false);
    expect(podeEscolherLista("mercado-1")).toBe(true);
  });
});

describe("podeCriarCompra", () => {
  it("exige mercado e lista", () => {
    expect(podeCriarCompra(null, null)).toBe(false);
    expect(podeCriarCompra("mercado-1", null)).toBe(false);
    expect(podeCriarCompra(null, "lista-1")).toBe(false);
    expect(podeCriarCompra("mercado-1", "lista-1")).toBe(true);
  });
});
