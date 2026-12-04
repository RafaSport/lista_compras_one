import { describe, expect, it } from "vitest";

import { podeSobrescreverCadastro, podeSobrescreverCompra } from "./download";

describe("podeSobrescreverCadastro", () => {
  it("aceita cadastro inexistente", () => {
    expect(podeSobrescreverCadastro(undefined)).toBe(true);
  });

  it("aceita cadastro já sincronizado", () => {
    expect(podeSobrescreverCadastro({ estado_sincronizacao: "sincronizado" })).toBe(true);
  });

  it("recusa cadastro pendente", () => {
    expect(podeSobrescreverCadastro({ estado_sincronizacao: "pendente" })).toBe(false);
  });
});

describe("podeSobrescreverCompra", () => {
  it("aceita compra inexistente", () => {
    expect(podeSobrescreverCompra(undefined)).toBe(true);
  });

  it("aceita compra já enviada", () => {
    expect(podeSobrescreverCompra({ salva_em: "2026-12-04T12:00:00.000Z" })).toBe(true);
  });

  it("recusa compra que ainda vai subir", () => {
    expect(podeSobrescreverCompra({ salva_em: null })).toBe(false);
  });
});
