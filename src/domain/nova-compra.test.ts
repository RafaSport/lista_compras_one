import { describe, expect, it } from "vitest";

import {
  CORES_MERCADO,
  MINIMO_NOME_MERCADO,
  corDoMercado,
  nomeDeMercadoValido,
  podeCriarCompra,
  podeEscolherLista,
} from "./nova-compra";

describe("nomeDeMercadoValido", () => {
  it("recusa nome vazio ou só com espaço", () => {
    expect(nomeDeMercadoValido("")).toBe(false);
    expect(nomeDeMercadoValido("   ")).toBe(false);
  });

  it("recusa uma letra só", () => {
    expect(nomeDeMercadoValido("a")).toBe(false);
  });

  it("aceita a partir do mínimo, ignorando espaço nas pontas", () => {
    expect(nomeDeMercadoValido("ab")).toBe(true);
    expect(nomeDeMercadoValido("  Extra  ")).toBe(true);
  });

  it("usa o mínimo declarado", () => {
    const curto = "a".repeat(MINIMO_NOME_MERCADO - 1);
    const exato = "a".repeat(MINIMO_NOME_MERCADO);
    expect(nomeDeMercadoValido(curto)).toBe(false);
    expect(nomeDeMercadoValido(exato)).toBe(true);
  });
});

describe("corDoMercado", () => {
  it("devolve sempre a mesma cor para o mesmo id", () => {
    const id = "0b0c0d0e-1111-2222-3333-444455556666";
    expect(corDoMercado(id)).toBe(corDoMercado(id));
  });

  it("escolhe apenas cores da paleta", () => {
    for (const id of ["a", "b", "c", "mercado-1", "uuid-qualquer"]) {
      expect(CORES_MERCADO).toContain(corDoMercado(id));
    }
  });

  it("distribui ids diferentes em cores diferentes", () => {
    const cores = new Set(["a", "b", "c", "d", "e", "f", "g"].map(corDoMercado));
    expect(cores.size).toBeGreaterThan(1);
  });
});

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
