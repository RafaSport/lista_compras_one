import { describe, expect, it } from "vitest";

import { ehDuplicidade, mensagemDeErro } from "./erros";

function erroCom(texto: string): Error {
  return new Error(texto);
}

describe("ehDuplicidade", () => {
  it("reconhece a violação do índice único", () => {
    const causa = erroCom(
      "Unable to add key to index '[tipo_lista_id+produto_id]': at least one key does not satisfy the uniqueness requirements.",
    );
    expect(ehDuplicidade(causa)).toBe(true);
  });

  it("não trata outras falhas como duplicidade", () => {
    expect(ehDuplicidade(erroCom("Tipo de lista ativo não encontrado."))).toBe(false);
    expect(ehDuplicidade(null)).toBe(false);
  });
});

describe("mensagemDeErro", () => {
  it("preserva a mensagem da falha", () => {
    expect(mensagemDeErro(erroCom("Produto ativo não encontrado."), "Falhou.")).toBe(
      "Produto ativo não encontrado.",
    );
  });

  it("usa a alternativa quando não há Error", () => {
    expect(mensagemDeErro("qualquer coisa", "Falhou.")).toBe("Falhou.");
  });

  it("usa a alternativa quando a mensagem é vazia", () => {
    expect(mensagemDeErro(erroCom("   "), "Falhou.")).toBe("Falhou.");
  });
});
