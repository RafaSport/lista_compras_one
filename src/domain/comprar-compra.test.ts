import { describe, expect, it } from "vitest";

import type { ItemCompra, Produto } from "../types/banco-local";
import {
  conteudoNumerico,
  montarLinhasItens,
  rotuloPacote,
  rotuloPrecoHistorico,
  rotuloQuantidade,
  rotuloSecao,
  separarSecoes,
  usaConteudo,
} from "./comprar-compra";
import { formatarReais } from "./formato-moeda";

const CONTROLE = {
  versao: 1,
  estado_sincronizacao: "sincronizado" as const,
  excluido_em: null,
  atualizado_em: "2026-01-01T00:00:00.000Z",
};

function produtoDeTeste(
  id: string,
  nome: string,
  tipoMedida: Produto["tipo_medida"] = "unidade",
): Produto {
  return {
    id,
    nome,
    tipo_medida: tipoMedida,
    ativo: true,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
  };
}

function itemDeTeste(
  parcial: Partial<ItemCompra> & { id: string; produto_id: string },
): ItemCompra {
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
  produtoDeTeste("p-arroz", "Arroz", "peso"),
  produtoDeTeste("p-acucar", "Açúcar", "peso"),
  produtoDeTeste("p-feijao", "Feijão", "peso"),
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

  it("leva o tipo de medida do produto", () => {
    const linhas = montarLinhasItens([itemDeTeste({ id: "i1", produto_id: "p-arroz" })], produtos);

    expect(linhas[0].tipoMedida).toBe("peso");
  });

  it("assume unidade quando o produto sumiu", () => {
    const linhas = montarLinhasItens([itemDeTeste({ id: "i1", produto_id: "p-sumido" })], produtos);

    expect(linhas[0].nome).toBe("Produto removido");
    expect(linhas[0].tipoMedida).toBe("unidade");
  });

  it("leva valores gravados do item comprado", () => {
    const linhas = montarLinhasItens(
      [
        itemDeTeste({
          id: "i1",
          produto_id: "p-arroz",
          situacao: "comprado",
          quantidade: 10,
          conteudo: 1,
          unidade: "kg",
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
  it("mostra só a contagem de embalagens", () => {
    expect(rotuloQuantidade(10)).toBe("Qtd: 10");
  });

  it("aceita fração", () => {
    expect(rotuloQuantidade(2.5)).toBe("Qtd: 2,5");
  });
});

describe("rotuloPacote", () => {
  it("mostra conteúdo e unidade", () => {
    expect(rotuloPacote(1, "kg")).toBe("1 kg");
    expect(rotuloPacote(5, "L")).toBe("5 L");
  });

  it("formata fração com vírgula", () => {
    expect(rotuloPacote(0.5, "kg")).toBe("0,5 kg");
    expect(rotuloPacote(350, "ml")).toBe("350 ml");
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

describe("rotuloSecao", () => {
  it("junta título e contagem", () => {
    expect(rotuloSecao("Para comprar", 3)).toBe("Para comprar (3)");
  });

  it("mostra zero quando a seção está vazia", () => {
    expect(rotuloSecao("Comprados", 0)).toBe("Comprados (0)");
  });
});

describe("rotuloPrecoHistorico", () => {
  it("junta prefixo, valor convertido e unidade base", () => {
    expect(rotuloPrecoHistorico("Últ", 500, "kg")).toBe(`Últ ${formatarReais(500)}/kg`);
    expect(rotuloPrecoHistorico("Méd", 480, "kg")).toBe(`Méd ${formatarReais(480)}/kg`);
  });

  it("usa a unidade base do produto, não a unidade da embalagem", () => {
    expect(rotuloPrecoHistorico("Últ", 100, "L")).toContain("/L");
    expect(rotuloPrecoHistorico("Méd", 355, "un")).toContain("/un");
  });
});
