import { describe, expect, it } from "vitest";

import type { ItemCompra, ItemLista, Produto } from "../types/banco-local";
import {
  contarMarcados,
  montarLinhas,
  podeSalvar,
  primeiraQuantidadeInvalida,
  quantidadeNumerica,
  type LinhaMontagem,
} from "./montar-compra";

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

function itemListaDeTeste(
  produtoId: string,
  quantidade: number,
  extra: Partial<ItemLista> = {},
): ItemLista {
  return {
    id: `lista-${produtoId}`,
    tipo_lista_id: "lista-1",
    produto_id: produtoId,
    quantidade_padrao: quantidade,
    unidade_padrao: "un",
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
    ...extra,
  };
}

function itemCompraDeTeste(produtoId: string, quantidade: number): ItemCompra {
  return {
    id: `compra-${produtoId}`,
    compra_id: "c1",
    produto_id: produtoId,
    situacao: "pendente",
    quantidade,
    conteudo: 1,
    unidade: "un",
    valor_unitario: null,
    valor_item: null,
    unidade_base: null,
    preco_unidade_base: null,
    comprado_em: null,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
  };
}

function linhaDeTeste(parcial: Partial<LinhaMontagem> = {}): LinhaMontagem {
  return {
    produtoId: "p1",
    nomeProduto: "Arroz",
    unidade: "un",
    quantidadePadrao: 1,
    quantidade: "1",
    marcado: true,
    ...parcial,
  };
}

describe("montarLinhas", () => {
  const produtos = [
    produtoDeTeste("p-arroz", "Arroz"),
    produtoDeTeste("p-acucar", "Açúcar"),
    produtoDeTeste("p-feijao", "Feijão"),
  ];

  const itensLista = [
    itemListaDeTeste("p-arroz", 10),
    itemListaDeTeste("p-acucar", 2),
    itemListaDeTeste("p-feijao", 3),
  ];

  it("começa sem nada marcado", () => {
    const linhas = montarLinhas(itensLista, [itemCompraDeTeste("p-arroz", 10)], produtos);

    expect(linhas.every((linha) => !linha.marcado)).toBe(true);
  });

  it("ordena alfabeticamente ignorando acento", () => {
    const linhas = montarLinhas(itensLista, [], produtos);

    expect(linhas.map((linha) => linha.nomeProduto)).toEqual(["Açúcar", "Arroz", "Feijão"]);
  });

  it("usa a quantidade da compra como valor inicial do campo", () => {
    const linhas = montarLinhas(itensLista, [itemCompraDeTeste("p-arroz", 12)], produtos);
    const arroz = linhas.find((linha) => linha.produtoId === "p-arroz");

    expect(arroz?.quantidade).toBe("12");
    expect(arroz?.quantidadePadrao).toBe(10);
    expect(arroz?.marcado).toBe(false);
  });

  it("volta ao padrão quando o item não está na compra", () => {
    const linhas = montarLinhas(itensLista, [], produtos);
    const arroz = linhas.find((linha) => linha.produtoId === "p-arroz");

    expect(arroz?.marcado).toBe(false);
    expect(arroz?.quantidade).toBe("10");
  });

  it("usa rótulo de fallback quando o produto sumiu", () => {
    const linhas = montarLinhas([itemListaDeTeste("p-sumido", 1)], [], produtos);

    expect(linhas[0].nomeProduto).toBe("Produto removido");
  });

  it("ignora item da compra que não está mais na lista padrão", () => {
    const linhas = montarLinhas([], [itemCompraDeTeste("p-arroz", 3)], produtos);

    expect(linhas).toEqual([]);
  });

  it("leva marca e observação do item padrão", () => {
    const linhas = montarLinhas(
      [itemListaDeTeste("p-arroz", 1, { marca: "Tio João", observacao: "Integral" })],
      [],
      produtos,
    );

    expect(linhas[0].marca).toBe("Tio João");
    expect(linhas[0].observacao).toBe("Integral");
  });
});

describe("contarMarcados", () => {
  it("conta apenas as linhas marcadas", () => {
    expect(
      contarMarcados([
        linhaDeTeste({ marcado: true }),
        linhaDeTeste({ produtoId: "p2", marcado: false }),
        linhaDeTeste({ produtoId: "p3", marcado: true }),
      ]),
    ).toBe(2);
  });

  it("devolve zero com lista vazia", () => {
    expect(contarMarcados([])).toBe(0);
  });
});

describe("quantidadeNumerica", () => {
  it("aceita inteiro e decimal com vírgula ou ponto", () => {
    expect(quantidadeNumerica("10")).toBe(10);
    expect(quantidadeNumerica("2,5")).toBe(2.5);
    expect(quantidadeNumerica("1.5")).toBe(1.5);
  });

  it("recusa vazio, zero, negativo e texto", () => {
    expect(quantidadeNumerica("")).toBeNull();
    expect(quantidadeNumerica("0")).toBeNull();
    expect(quantidadeNumerica("-2")).toBeNull();
    expect(quantidadeNumerica("abc")).toBeNull();
  });
});

describe("primeiraQuantidadeInvalida", () => {
  it("encontra o item marcado com quantidade inválida", () => {
    expect(
      primeiraQuantidadeInvalida([
        linhaDeTeste({ nomeProduto: "Arroz", quantidade: "10" }),
        linhaDeTeste({ produtoId: "p2", nomeProduto: "Feijão", quantidade: "" }),
      ]),
    ).toBe("Feijão");
  });

  it("ignora quantidade inválida em item desmarcado", () => {
    expect(
      primeiraQuantidadeInvalida([
        linhaDeTeste({ nomeProduto: "Arroz", marcado: false, quantidade: "" }),
      ]),
    ).toBeNull();
  });
});

describe("podeSalvar", () => {
  it("libera com um item marcado e quantidade válida", () => {
    expect(podeSalvar([linhaDeTeste({ quantidade: "3" })])).toBe(true);
  });

  it("barra quando nada está marcado", () => {
    expect(podeSalvar([linhaDeTeste({ marcado: false })])).toBe(false);
  });

  it("barra quando um item marcado tem quantidade inválida", () => {
    expect(podeSalvar([linhaDeTeste({ quantidade: "" })])).toBe(false);
  });

  it("ignora quantidade inválida em item desmarcado", () => {
    expect(
      podeSalvar([
        linhaDeTeste({ quantidade: "2" }),
        linhaDeTeste({ produtoId: "p2", marcado: false, quantidade: "" }),
      ]),
    ).toBe(true);
  });
});
