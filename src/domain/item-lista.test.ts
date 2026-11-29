import { describe, expect, it } from "vitest";

import type { ItemLista, Produto } from "../types/banco-local";
import {
  MINIMO_DESCRICAO,
  OPCOES_UNIDADE,
  descricaoSuficiente,
  itemJaEstaNaLista,
  produtoCorrespondente,
  quantidadeOuPadrao,
  unidadeValida,
} from "./item-lista";

const CONTROLE = {
  versao: 1,
  estado_sincronizacao: "sincronizado",
  excluido_em: null,
  atualizado_em: "2026-01-01T00:00:00.000Z",
} as const;

function criarProduto(parcial: Partial<Produto> & Pick<Produto, "nome" | "tipo_medida">): Produto {
  return {
    id: parcial.id ?? "produto-1",
    nome: parcial.nome,
    tipo_medida: parcial.tipo_medida,
    ativo: true,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
    ...parcial,
  };
}

function criarItem(parcial: Partial<ItemLista> & Pick<ItemLista, "produto_id">): ItemLista {
  return {
    id: parcial.id ?? "item-1",
    tipo_lista_id: "lista-1",
    produto_id: parcial.produto_id,
    quantidade_padrao: 1,
    unidade_padrao: "un",
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
    ...parcial,
  };
}

describe("quantidadeOuPadrao", () => {
  it("converte o texto digitado em número", () => {
    expect(quantidadeOuPadrao("10")).toBe(10);
    expect(quantidadeOuPadrao("2.5")).toBe(2.5);
  });

  it("cai no padrão quando o valor é vazio, zero ou inválido", () => {
    expect(quantidadeOuPadrao("")).toBe(1);
    expect(quantidadeOuPadrao("0")).toBe(1);
    expect(quantidadeOuPadrao("abc")).toBe(1);
  });

  it("respeita o padrão informado", () => {
    expect(quantidadeOuPadrao("", 3)).toBe(3);
  });
});

describe("descricaoSuficiente", () => {
  it("exige o mínimo de caracteres, ignorando espaço nas pontas", () => {
    expect(descricaoSuficiente("a")).toBe(false);
    expect(descricaoSuficiente("  ab  ")).toBe(true);
  });

  it("usa o mínimo declarado", () => {
    expect(descricaoSuficiente("a".repeat(MINIMO_DESCRICAO - 1))).toBe(false);
    expect(descricaoSuficiente("a".repeat(MINIMO_DESCRICAO))).toBe(true);
  });
});

describe("unidadeValida", () => {
  it("aceita as unidades do contrato", () => {
    expect(unidadeValida("un")).toBe(true);
    expect(unidadeValida("kg")).toBe(true);
  });

  it("recusa valor fora do contrato", () => {
    expect(unidadeValida("caixa")).toBe(false);
  });
});

describe("OPCOES_UNIDADE", () => {
  it("começa pela unidade padrão", () => {
    expect(OPCOES_UNIDADE[0]).toEqual({ valor: "un", rotulo: "un" });
  });

  it("não repete nenhuma unidade", () => {
    const valores = OPCOES_UNIDADE.map((opcao) => opcao.valor);
    expect(new Set(valores).size).toBe(valores.length);
  });
});

describe("produtoCorrespondente", () => {
  const produtos = [
    criarProduto({ id: "p-arroz", nome: "Arroz", tipo_medida: "unidade" }),
    criarProduto({ id: "p-leite", nome: "Leite", tipo_medida: "volume" }),
  ];

  it("encontra ignorando caixa e acento", () => {
    expect(produtoCorrespondente(produtos, "  ARROZ ", "un")?.id).toBe("p-arroz");
  });

  it("não confunde mesmo nome com medida diferente", () => {
    expect(produtoCorrespondente(produtos, "Leite", "un")).toBeUndefined();
  });

  it("devolve indefinido quando não existe", () => {
    expect(produtoCorrespondente(produtos, "Feijão", "un")).toBeUndefined();
  });
});

describe("itemJaEstaNaLista", () => {
  const produtos = [criarProduto({ id: "p-arroz", nome: "Arroz", tipo_medida: "unidade" })];
  const itens = [criarItem({ produto_id: "p-arroz" })];

  it("detecta o item já existente", () => {
    expect(itemJaEstaNaLista(itens, produtos, "arroz")).toBe(true);
  });

  it("libera um nome novo", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Feijão")).toBe(false);
  });

  it("ignora item cujo produto não está mais disponível", () => {
    expect(itemJaEstaNaLista(itens, [], "Arroz")).toBe(false);
  });
});