import { describe, expect, it } from "vitest";

import type { OperacaoSincronizacao } from "../types/banco-local";
import { atrasoEmMinutos, contarPendentes, podeEnviarAgora, selecionarLote } from "./sincronizacao";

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
