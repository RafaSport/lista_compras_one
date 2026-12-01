import { describe, expect, it } from "vitest";

import {
  apenasDigitos,
  centavosDaDigitacao,
  digitosParaCampo,
  mascararValor,
} from "./valor-monetario";

describe("apenasDigitos", () => {
  it("remove símbolo, espaço e separador", () => {
    expect(apenasDigitos("R$ 3,69")).toBe("369");
  });

  it("devolve vazio quando não há dígito", () => {
    expect(apenasDigitos("abc")).toBe("");
  });
});

describe("mascararValor", () => {
  it("mantém a sequência digitada", () => {
    expect(mascararValor("369")).toBe("369");
  });

  it("interpreta vírgula digitada como separador", () => {
    expect(mascararValor("3,69")).toBe("369");
  });

  it("remove zeros à esquerda", () => {
    expect(mascararValor("0369")).toBe("369");
  });

  it("mantém zero sozinho", () => {
    expect(mascararValor("0")).toBe("0");
  });

  it("corta acima de oito dígitos", () => {
    expect(mascararValor("123456789012")).toBe("12345678");
  });
});

describe("centavosDaDigitacao", () => {
  it("interpreta os dígitos como centavos", () => {
    expect(centavosDaDigitacao("369")).toBe(369);
  });

  it("aceita valor com separador", () => {
    expect(centavosDaDigitacao("3,69")).toBe(369);
  });

  it("devolve null quando o campo está vazio", () => {
    expect(centavosDaDigitacao("")).toBeNull();
  });

  it("devolve zero quando só há zero digitado", () => {
    expect(centavosDaDigitacao("0")).toBe(0);
  });
});

describe("digitosParaCampo", () => {
  it("monta o texto com vírgula", () => {
    expect(digitosParaCampo("369")).toBe("3,69");
  });

  it("preenche com zero à esquerda nos centavos", () => {
    expect(digitosParaCampo("5")).toBe("0,05");
  });

  it("formata valor alto", () => {
    expect(digitosParaCampo("12345678")).toBe("123456,78");
  });

  it("devolve vazio sem dígitos", () => {
    expect(digitosParaCampo("")).toBe("");
  });
});
