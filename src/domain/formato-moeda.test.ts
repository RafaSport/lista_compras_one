import { describe, expect, it } from "vitest";

import { formatarReais, formatarReaisOuTraco } from "./formato-moeda";

describe("formatarReais", () => {
  it("converte centavos em reais", () => {
    // O separador pode ser espaço fixo ou não separável conforme o ambiente,
    // então o teste compara apenas dígitos e símbolo.
    expect(formatarReais(1234)).toMatch(/^R\$\s?12,34$/);
  });

  it("mostra zero formatado", () => {
    expect(formatarReais(0)).toMatch(/^R\$\s?0,00$/);
  });

  it("lida com valores grandes", () => {
    expect(formatarReais(73116)).toMatch(/731,16/);
  });
});

describe("formatarReaisOuTraco", () => {
  it("formata quando há valor", () => {
    expect(formatarReaisOuTraco(3000)).toMatch(/^R\$\s?30,00$/);
  });

  it("mostra traço sem valor", () => {
    expect(formatarReaisOuTraco(null)).toBe("-");
  });

  it("formata zero como valor, não como ausência", () => {
    expect(formatarReaisOuTraco(0)).toMatch(/^R\$\s?0,00$/);
  });
});
