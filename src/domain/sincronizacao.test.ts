import { describe, expect, it } from "vitest";

import type { Compra, ItemCompra, OperacaoSincronizacao } from "../types/banco-local";
import {
  atrasoEmMinutos,
  contarPendentes,
  interpretarResultados,
  montarLoteDeEnvio,
  podeEnviarAgora,
  selecionarLote,
} from "./sincronizacao";

const AGORA = new Date("2026-12-03T12:00:00.000Z");

// Só os campos usados pelas regras. O cast cobre os controles de sincronização.
function operacao(
  parcial: Partial<OperacaoSincronizacao> & Pick<OperacaoSincronizacao, "id">,
): OperacaoSincronizacao {
  return {
    compra_id: "compra-1",
    estado: "pendente",
    tentativas: 0,
    criada_em: "2026-12-03T12:00:00.000Z",
    ultimo_erro: null,
    versao: 1,
    estado_sincronizacao: "pendente",
    atualizado_em: "2026-12-03T12:00:00.000Z",
    excluido_em: null,
    ...parcial,
  } as OperacaoSincronizacao;
}

function compra(parcial: Partial<Compra> & Pick<Compra, "id">): Compra {
  return {
    supermercado_id: "mercado-1",
    tipo_lista_id: "lista-1",
    situacao: "finalizada",
    valor_total: 10000,
    criada_em: "2026-12-03T10:00:00.000Z",
    fechada_em: "2026-12-03T10:30:00.000Z",
    finalizada_em: "2026-12-03T11:00:00.000Z",
    salva_em: null,
    versao: 2,
    estado_sincronizacao: "pendente",
    atualizado_em: "2026-12-03T11:00:00.000Z",
    excluido_em: null,
    ...parcial,
  } as Compra;
}

function item(parcial: Partial<ItemCompra> & Pick<ItemCompra, "id">): ItemCompra {
  return {
    compra_id: "compra-1",
    produto_id: "produto-1",
    situacao: "comprado",
    quantidade: 2,
    conteudo: 1,
    unidade: "kg",
    valor_unitario: 5000,
    valor_item: 10000,
    unidade_base: "kg",
    preco_unidade_base: 5000,
    comprado_em: "2026-12-03T11:00:00.000Z",
    criado_em: "2026-12-03T10:00:00.000Z",
    versao: 2,
    estado_sincronizacao: "pendente",
    atualizado_em: "2026-12-03T11:00:00.000Z",
    excluido_em: null,
    ...parcial,
  } as ItemCompra;
}

describe("atrasoEmMinutos", () => {
  it("não espera na primeira tentativa", () => {
    expect(atrasoEmMinutos(0)).toBe(0);
  });

  it("dobra a espera a cada falha", () => {
    expect(atrasoEmMinutos(1)).toBe(1);
    expect(atrasoEmMinutos(2)).toBe(2);
    expect(atrasoEmMinutos(3)).toBe(4);
    expect(atrasoEmMinutos(4)).toBe(8);
  });
});

describe("podeEnviarAgora", () => {
  it("libera a primeira tentativa de imediato", () => {
    expect(podeEnviarAgora(operacao({ id: "a" }), AGORA)).toBe(true);
  });

  it("bloqueia enquanto a espera da nova tentativa não passou", () => {
    const recente = operacao({
      id: "a",
      tentativas: 1,
      atualizado_em: "2026-12-03T11:59:30.000Z",
    });

    expect(podeEnviarAgora(recente, AGORA)).toBe(false);
  });

  it("libera quando a espera passou", () => {
    const antiga = operacao({
      id: "a",
      tentativas: 1,
      atualizado_em: "2026-12-03T11:58:00.000Z",
    });

    expect(podeEnviarAgora(antiga, AGORA)).toBe(true);
  });

  it("ignora operação já concluída", () => {
    expect(podeEnviarAgora(operacao({ id: "a", estado: "concluida" }), AGORA)).toBe(false);
  });

  it("para de tentar ao atingir o limite", () => {
    expect(podeEnviarAgora(operacao({ id: "a", tentativas: 5 }), AGORA)).toBe(false);
  });
});

describe("selecionarLote", () => {
  it("envia as mais antigas primeiro e respeita o limite", () => {
    const lote = selecionarLote(
      [
        operacao({ id: "nova", criada_em: "2026-12-03T11:00:00.000Z" }),
        operacao({ id: "velha", criada_em: "2026-12-03T09:00:00.000Z" }),
        operacao({ id: "media", criada_em: "2026-12-03T10:00:00.000Z" }),
      ],
      AGORA,
      2,
    );

    expect(lote.map((operacao) => operacao.id)).toEqual(["velha", "media"]);
  });

  it("deixa fora o que ainda está em espera", () => {
    const lote = selecionarLote(
      [
        operacao({ id: "esperando", tentativas: 2, atualizado_em: "2026-12-03T11:59:00.000Z" }),
        operacao({ id: "pronta" }),
      ],
      AGORA,
    );

    expect(lote.map((operacao) => operacao.id)).toEqual(["pronta"]);
  });
});

describe("montarLoteDeEnvio", () => {
  it("junta a compra com os itens dela", () => {
    const lote = montarLoteDeEnvio(
      [operacao({ id: "op-1", compra_id: "compra-1" })],
      [compra({ id: "compra-1" })],
      [
        item({ id: "item-1", compra_id: "compra-1" }),
        item({ id: "item-2", compra_id: "compra-1" }),
      ],
    );

    expect(lote).toHaveLength(1);
    expect(lote[0]?.itens).toHaveLength(2);
  });

  it("descarta operação sem compra no aparelho", () => {
    expect(montarLoteDeEnvio([operacao({ id: "op-1" })], [], [])).toEqual([]);
  });

  it("descarta compra que não está finalizada", () => {
    const lote = montarLoteDeEnvio(
      [operacao({ id: "op-1", compra_id: "compra-1" })],
      [compra({ id: "compra-1", situacao: "em_aberto" })],
      [],
    );

    expect(lote).toEqual([]);
  });
});

describe("interpretarResultados", () => {
  it("conclui a operação que subiu e guarda o carimbo do servidor", () => {
    const [atualizacao] = interpretarResultados(
      [operacao({ id: "op-1", compra_id: "compra-1" })],
      [{ compraId: "compra-1", sucesso: true, salvaEm: "2026-12-03T12:05:00.000Z" }],
    );

    expect(atualizacao).toEqual({
      tipo: "concluir",
      operacaoId: "op-1",
      salvaEm: "2026-12-03T12:05:00.000Z",
    });
  });

  it("registra falha com a mensagem do servidor", () => {
    const [atualizacao] = interpretarResultados(
      [operacao({ id: "op-1", compra_id: "compra-1" })],
      [{ compraId: "compra-1", sucesso: false, erro: "Produto não encontrado." }],
    );

    expect(atualizacao).toEqual({
      tipo: "falhar",
      operacaoId: "op-1",
      erro: "Produto não encontrado.",
    });
  });

  it("usa mensagem padrão quando o servidor não informa erro", () => {
    const [atualizacao] = interpretarResultados(
      [operacao({ id: "op-1", compra_id: "compra-1" })],
      [{ compraId: "compra-1", sucesso: false }],
    );

    expect(atualizacao).toEqual({
      tipo: "falhar",
      operacaoId: "op-1",
      erro: "Falha ao sincronizar.",
    });
  });

  it("ignora resultado de compra fora do lote enviado", () => {
    expect(
      interpretarResultados(
        [operacao({ id: "op-1", compra_id: "compra-1" })],
        [{ compraId: "compra-9", sucesso: true }],
      ),
    ).toEqual([]);
  });
});

describe("contarPendentes", () => {
  it("conta apenas as operações pendentes", () => {
    expect(
      contarPendentes([
        operacao({ id: "a" }),
        operacao({ id: "b", estado: "concluida" }),
        operacao({ id: "c" }),
      ]),
    ).toBe(2);
  });
});
