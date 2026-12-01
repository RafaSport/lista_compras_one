import { describe, expect, it } from "vitest";

import type { ItemLista, Produto } from "../types/banco-local";
import {
  MINIMO_DESCRICAO,
  OPCOES_UNIDADE,
  QUANTIDADE_INICIAL,
  UNIDADE_INICIAL,
  VALORES_VAZIOS,
  descricaoSuficiente,
  itemJaEstaNaLista,
  produtoCorrespondente,
  quantidadeOuPadrao,
  unidadeValida,
  valoresIniciaisDoItem,
} from "./item-lista";

const CONTROLE = {
  versao: 1,
  estado_sincronizacao: "sincronizado",
  excluido_em: null,
  atualizado_em: "2026-01-01T00:00:00.000Z",
} as const;

// Assinatura estreita de propósito: o teste só varia o que importa,
// e nada fica sobrescrito por spread depois.
function produtoDeTeste(parcial: Pick<Produto, "nome" | "tipo_medida"> & { id?: string }): Produto {
  return {
    id: parcial.id ?? "produto-1",
    nome: parcial.nome,
    tipo_medida: parcial.tipo_medida,
    ativo: true,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
  };
}

function itemDeTeste(
  parcial: Pick<ItemLista, "produto_id"> &
    Partial<Pick<ItemLista, "id" | "quantidade_padrao" | "unidade_padrao" | "observacao">>,
): ItemLista {
  return {
    id: parcial.id ?? "item-1",
    tipo_lista_id: "lista-1",
    produto_id: parcial.produto_id,
    quantidade_padrao: parcial.quantidade_padrao ?? 1,
    unidade_padrao: parcial.unidade_padrao ?? UNIDADE_INICIAL,
    observacao: parcial.observacao,
    criado_em: "2026-01-01T00:00:00.000Z",
    ...CONTROLE,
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

describe("constantes do formulário", () => {
  it("começa com unidade un e quantidade 1", () => {
    expect(VALORES_VAZIOS).toMatchObject({
      unidade: UNIDADE_INICIAL,
      quantidade: QUANTIDADE_INICIAL,
    });
  });

  it("não repete nenhuma unidade no seletor", () => {
    const valores = OPCOES_UNIDADE.map((opcao) => opcao.valor);
    expect(new Set(valores).size).toBe(valores.length);
  });
});

describe("produtoCorrespondente", () => {
  const produtos = [
    produtoDeTeste({ id: "p-arroz", nome: "Arroz", tipo_medida: "unidade" }),
    produtoDeTeste({ id: "p-leite", nome: "Leite", tipo_medida: "volume" }),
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
  const produtos = [produtoDeTeste({ id: "p-arroz", nome: "Arroz", tipo_medida: "unidade" })];
  const itens = [itemDeTeste({ produto_id: "p-arroz" })];

  it("detecta o item já existente", () => {
    expect(itemJaEstaNaLista(itens, produtos, "arroz")).toBe(true);
  });

  it("libera um nome novo", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Feijão")).toBe(false);
  });

  it("ignora o próprio item durante a edição", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Arroz", "item-1")).toBe(false);
  });

  it("ainda detecta duplicidade quando o id ignorado é outro", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Arroz", "item-2")).toBe(true);
  });

  it("ignora item cujo produto não está mais disponível", () => {
    expect(itemJaEstaNaLista(itens, [], "Arroz")).toBe(false);
  });
});

describe("valoresIniciaisDoItem", () => {
  const produtos = [produtoDeTeste({ id: "p-arroz", nome: "Arroz", tipo_medida: "unidade" })];

  it("devolve os valores iniciais quando não há item", () => {
    expect(valoresIniciaisDoItem(undefined, produtos)).toEqual(VALORES_VAZIOS);
  });

  it("preenche tudo a partir do item existente", () => {
    const item = itemDeTeste({
      produto_id: "p-arroz",
      quantidade_padrao: 3,
      unidade_padrao: "kg",
      observacao: "Integral",
    });

    expect(valoresIniciaisDoItem(item, produtos)).toEqual({
      descricao: "Arroz",
      unidade: "kg",
      quantidade: "3",
      observacao: "Integral",
    });
  });

  it("deixa a descrição vazia quando o produto não está disponível", () => {
    const item = itemDeTeste({ produto_id: "p-inexistente" });
    expect(valoresIniciaisDoItem(item, produtos).descricao).toBe("");
  });
});

describe("itemJaEstaNaLista com unidade", () => {
  const produtos: Produto[] = [
    {
      id: "p-un",
      nome: "Macarrão",
      tipo_medida: "unidade",
      ativo: true,
      criado_em: "2026-01-01T00:00:00.000Z",
      versao: 1,
      estado_sincronizacao: "sincronizado",
      excluido_em: null,
      atualizado_em: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "p-kg",
      nome: "Arroz",
      tipo_medida: "peso",
      ativo: true,
      criado_em: "2026-01-01T00:00:00.000Z",
      versao: 1,
      estado_sincronizacao: "sincronizado",
      excluido_em: null,
      atualizado_em: "2026-01-01T00:00:00.000Z",
    },
  ];

  const itens = [
    {
      id: "i1",
      tipo_lista_id: "l1",
      produto_id: "p-un",
      quantidade_padrao: 1,
      unidade_padrao: "un" as const,
      criado_em: "2026-01-01T00:00:00.000Z",
      versao: 1,
      estado_sincronizacao: "sincronizado" as const,
      excluido_em: null,
      atualizado_em: "2026-01-01T00:00:00.000Z",
    },
  ];

  it("não considera duplicado o mesmo nome com medida diferente", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Macarrão", undefined, "kg")).toBe(false);
  });

  it("considera duplicado o mesmo nome com a mesma medida", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Macarrão", undefined, "un")).toBe(true);
  });

  it("mantém o comportamento antigo quando a unidade não é informada", () => {
    expect(itemJaEstaNaLista(itens, produtos, "Macarrão")).toBe(true);
  });
});
