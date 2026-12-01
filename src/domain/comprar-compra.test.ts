import { describe, expect, it } from "vitest";

import type { ItemCompra, Produto } from "../types/banco-local";
import {
  conteudoNumerico,
  dicaConteudo,
  montarLinhasItens,
  rotuloEmbalagem,
  rotuloQuantidade,
  rotuloSecao,
  separarSecoes,
  usaConteudo,
} from "./comprar-compra";

const CONTROLE = {
  versao: 1,
  estado_sincronizacao: "sincronizado" as const,
  excluido_em: null,
  atualizado_em: "2026-01-01T00:00:00.000Z",
};

function produtoDeTeste(id: string, nome: string): Produto {
  return {
    id,
    nome,
    tipo_medida: "unidade",
    ativo: true,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
  };
}

function itemDeTeste(parcial: Partial<ItemCompra> & { id: string; produto_id: string }): ItemCompra {
  return {
    compra_id: "c1",
    situacao: "pendente",
    quantidade: 1,
    conteudo: 1,
    unidade: "un",
    valor_unitario: null,
    valor_item: null,
    unidade_base: null,
    preco_unidade_base: null,
    comprado_em: null,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
    ...parcial,
  };
}

const produtos = [
  produtoDeTeste("p-arroz", "Arroz"),
  produtoDeTeste("p-acucar", "Açúcar"),
  produtoDeTeste("p-feijao", "Feijão"),
];

describe("montarLinhasItens", () => {
  it("ordena alfabeticamente ignorando acento", () => {
    const linhas = montarLinhasItens(
      [
        itemDeTeste({ id: "i1", produto_id: "p-feijao" }),
        itemDeTeste({ id: "i2", produto_id: "p-acucar" }),
        itemDeTeste({ id: "i3", produto_id: "p-arroz" }),
      ],
      produtos,
    );

    expect(linhas.map((linha) => linha.nome)).toEqual(["Açúcar", "Arroz", "Feijão"]);
  });

  it("usa rótulo de fallback quando o produto sumiu", () => {
    const linhas = montarLinhasItens(
      [itemDeTeste({ id: "i1", produto_id: "p-sumido" })],
      produtos,
    );

    expect(linhas[0].nome).toBe("Produto removido");
  });

  it("leva valores gravados do item comprado", () => {
    const linhas = montarLinhasItens(
      [
        itemDeTeste({
          id: "i1",
          produto_id: "p-arroz",
          situacao: "comprado",
          quantidade: 10,
          valor_unitario: 300,
          valor_item: 3000,
          unidade_base: "kg",
          preco_unidade_base: 300,
          comprado_em: "2026-02-01T10:00:00.000Z",
        }),
      ],
      produtos,
    );

    expect(linhas[0]).toMatchObject({
      situacao: "comprado",
      valorItem: 3000,
      precoUnidadeBase: 300,
      unidadeBase: "kg",
    });
  });

  it("devolve lista vazia sem itens", () => {
    expect(montarLinhasItens([], produtos)).toEqual([]);
  });
});

describe("separarSecoes", () => {
  it("separa pendentes de comprados", () => {
    const linhas = montarLinhasItens(
      [
        itemDeTeste({ id: "i1", produto_id: "p-arroz", situacao: "comprado" }),
        itemDeTeste({ id: "i2", produto_id: "p-feijao", situacao: "pendente" }),
        itemDeTeste({ id: "i3", produto_id: "p-acucar", situacao: "pendente" }),
      ],
      produtos,
    );

    const secoes = separarSecoes(linhas);

    expect(secoes.pendentes.map((linha) => linha.nome)).toEqual(["Açúcar", "Feijão"]);
    expect(secoes.comprados.map((linha) => linha.nome)).toEqual(["Arroz"]);
  });

  it("devolve as duas seções vazias sem itens", () => {
    expect(separarSecoes([])).toEqual({ pendentes: [], comprados: [] });
  });
});

describe("rotuloQuantidade", () => {
  it("omite a unidade quando é avulsa", () => {
    expect(rotuloQuantidade({ quantidade: 10, unidade: "un" })).toBe("Qtd: 10");
  });

  it("inclui a unidade em peso e volume", () => {
    expect(rotuloQuantidade({ quantidade: 2.5, unidade: "kg" })).toBe("Qtd: 2,5 kg");
    expect(rotuloQuantidade({ quantidade: 1, unidade: "L" })).toBe("Qtd: 1 L");
  });
});

describe("rotuloSecao", () => {
  it("junta título e contagem", () => {
    expect(rotuloSecao("Para comprar", 3)).toBe("Para comprar (3)");
  });

  it("mostra zero quando a seção está vazia", () => {
    expect(rotuloSecao("Comprados", 0)).toBe("Comprados (0)");
  });
});

describe("usaConteudo", () => {
  it("esconde para unidade avulsa", () => {
    expect(usaConteudo("un")).toBe(false);
  });

  it("mostra para peso e volume", () => {
    expect(usaConteudo("kg")).toBe(true);
    expect(usaConteudo("ml")).toBe(true);
  });
});

describe("conteudoNumerico", () => {
  it("aceita inteiro e decimal com vírgula", () => {
    expect(conteudoNumerico("500")).toBe(500);
    expect(conteudoNumerico("0,5")).toBe(0.5);
  });

  it("recusa vazio, zero e texto", () => {
    expect(conteudoNumerico("")).toBeNull();
    expect(conteudoNumerico("0")).toBeNull();
    expect(conteudoNumerico("abc")).toBeNull();
  });
});

describe("dicaConteudo", () => {
  it("orienta pelo tipo de medida", () => {
    expect(dicaConteudo("g")).toContain("gramas");
    expect(dicaConteudo("L")).toContain("litros");
  });

  it("não sugere dica para unidade avulsa", () => {
    expect(dicaConteudo("un")).toBe("");
  });
});

describe("rotuloEmbalagem", () => {
  it("devolve null quando o conteúdo é 1", () => {
    expect(rotuloEmbalagem(1, "L")).toBeNull();
  });

  it("descreve a embalagem quando passa de 1", () => {
    expect(rotuloEmbalagem(5, "L")).toBe("Embalagem: 5 L");
    expect(rotuloEmbalagem(0.5, "kg")).toBe("Embalagem: 0,5 kg");
  });
});