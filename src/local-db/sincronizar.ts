/** Orquestra o envio da fila local para o servidor, uma compra por requisição. */
import type { EnvioCompraEntrada } from "../schemas/sincronizacao";
import { contarPendentes, selecionarLote } from "../domain/sincronizacao";
import type { BancoLocal } from "./esquema";
import {
  listarFila,
  marcarConcluida,
  marcarFalha,
  montarEnvio,
} from "./repositories/sincronizacao";

export type ResultadoSincronizacao = {
  enviadas: number;
  falhas: number;
  /** Quantas compras continuam pendentes ao fim da rodada. */
  pendentes: number;
  /** Sessão expirada: as próximas rodadas falham até entrar de novo. */
  sessaoExpirada: boolean;
};

type RespostaHttp = { ok: true } | { ok: false; erro: string; status: number };

async function enviarCompra(envio: EnvioCompraEntrada): Promise<RespostaHttp> {
  const resposta = await fetch("/api/compras", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(envio),
  });

  if (resposta.ok) return { ok: true };

  let erro = `Falha ao sincronizar (${resposta.status}).`;
  try {
    const corpo = (await resposta.json()) as { erro?: string };
    if (corpo.erro) erro = corpo.erro;
  } catch {
    // Corpo não é JSON: mantém a mensagem com o status.
  }

  return { ok: false, erro, status: resposta.status };
}

/**
 * Envia até LIMITE_LOTE compras prontas e registra o resultado de cada uma.
 * Uma falha não interrompe as demais; só a sessão expirada para a rodada,
 * porque aí todas as requisições seguintes falhariam do mesmo jeito.
 */
export async function sincronizarPendentes(banco: BancoLocal): Promise<ResultadoSincronizacao> {
  const lote = selecionarLote(await listarFila(banco), new Date());

  let enviadas = 0;
  let falhas = 0;
  let sessaoExpirada = false;

  for (const operacao of lote) {
    const montado = await montarEnvio(banco, operacao.compra_id);

    if (!montado.ok) {
      await marcarFalha(banco, { compraId: operacao.compra_id, erro: montado.motivo });
      falhas += 1;
      continue;
    }

    const enviadoEm = new Date().toISOString();

    let resposta: RespostaHttp;
    try {
      resposta = await enviarCompra(montado.envio);
    } catch {
      await marcarFalha(banco, {
        compraId: operacao.compra_id,
        erro: "Sem conexão com o servidor.",
      });
      falhas += 1;
      continue;
    }

    if (resposta.ok) {
      await marcarConcluida(banco, { compraId: operacao.compra_id, salvaEm: enviadoEm });
      enviadas += 1;
      continue;
    }

    await marcarFalha(banco, { compraId: operacao.compra_id, erro: resposta.erro });
    falhas += 1;

    if (resposta.status === 401) {
      sessaoExpirada = true;
      break;
    }
  }

  return {
    enviadas,
    falhas,
    pendentes: contarPendentes(await listarFila(banco)),
    sessaoExpirada,
  };
}
