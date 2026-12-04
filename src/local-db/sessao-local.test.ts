import { describe, expect, it } from "vitest";

import { marcadorValido, type MarcadorSessao } from "./sessao-local";

const AGORA = new Date("2026-12-04T12:00:00.000Z");

function marcador(validoAte: string): MarcadorSessao {
  return { usuario_id: "usuario-1", nome: "rafael.guedes", valido_ate: validoAte };
}

describe("marcadorValido", () => {
  it("recusa marcador ausente", () => {
    expect(marcadorValido(null, AGORA)).toBe(false);
  });

  it("aceita marcador com validade futura", () => {
    expect(marcadorValido(marcador("2026-12-05T12:00:00.000Z"), AGORA)).toBe(true);
  });

  it("recusa marcador vencido", () => {
    expect(marcadorValido(marcador("2026-12-03T12:00:00.000Z"), AGORA)).toBe(false);
  });

  it("recusa data inválida", () => {
    expect(marcadorValido(marcador("nao-e-data"), AGORA)).toBe(false);
  });
});
