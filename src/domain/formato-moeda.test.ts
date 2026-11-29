import { describe, expect, it } from "vitest";

import { formatarReais } from "./formato-moeda";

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