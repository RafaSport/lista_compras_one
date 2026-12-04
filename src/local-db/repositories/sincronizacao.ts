/** Prepara o envio de uma compra finalizada e registra o resultado da sincronização. */
import { estaTravada } from "@/domain/sincronizacao";
import type { EnvioCompraEntrada } from "../../schemas/sincronizacao";
import type {
  Compra,
  ItemCompra,
  OperacaoSincronizacao,
  Produto,
  Supermercado,
  TipoLista,
} from "../../types/banco-local";
import { atualizarControleSincronizacao } from "../controle";
import type { BancoLocal } from "../esquema";

type CompraEnviada = EnvioCompraEntrada["compra"];
type ItemEnviado = EnvioCompraEntrada["itens"][number];

export type EnvioMontado = { ok: true; envio: EnvioCompraEntrada } | { ok: false; motivo: string };

/** Toda a fila local, em qualquer estado. O filtro do que enviar fica no domínio. */
export async function listarFila(banco: BancoLocal): Promise<OperacaoSincronizacao[]> {
  return banco.fila_sincronizacao.toArray();
}

/**
 * Monta o payload aceito por POST /api/compras.
 * Os cadastros vão junto porque o servidor precisa deles para o upsert das
 * chaves estrangeiras: compra órfã de supermercado ou produto não entra.
 */
export async function montarEnvio(banco: BancoLocal, compraId: string): Promise<EnvioMontado> {
  const compra = await banco.compras.get(compraId);
  if (!compra) return { ok: false, motivo: "Compra não encontrada no aparelho." };
  if (compra.situacao !== "finalizada") {
    return { ok: false, motivo: "Somente compras finalizadas podem ser enviadas." };
  }

  const itens = await banco.itens_compra.where("compra_id").equals(compraId).toArray();
  if (itens.length === 0) return { ok: false, motivo: "A compra não tem itens." };

  const [supermercado, tipoLista] = await Promise.all([
    banco.supermercados.get(compra.supermercado_id),
    banco.tipos_lista.get(compra.tipo_lista_id),
  ]);
  if (!supermercado) return { ok: false, motivo: "Supermercado da compra não encontrado." };
  if (!tipoLista) return { ok: false, motivo: "Tipo de lista da compra não encontrado." };

  const idsProdutos = [...new Set(itens.map((item) => item.produto_id))];
  const produtos = await banco.produtos.bulkGet(idsProdutos);
  if (produtos.some((produto) => produto === undefined)) {
    return { ok: false, motivo: "Um produto da compra não encontrado." };
  }

  return {
    ok: true,
    envio: {
      compra: paraCompraEnviada(compra),
      itens: itens.map(paraItemEnviado),
      supermercados: [paraSupermercadoEnviado(supermercado)],
      tiposLista: [paraTipoListaEnviado(tipoLista)],
      produtos: produtos.map((produto) => paraProdutoEnviado(produto as Produto)),
    },
  };
}

/**
 * Marca a operação como concluída e grava salva_em na compra.
 * O servidor não devolve o carimbo dele, então usamos o instante da resposta:
 * é o momento mais próximo da gravação que o aparelho conhece.
 */
export async function marcarConcluida(
  banco: BancoLocal,
  entrada: { compraId: string; salvaEm: string },
): Promise<void> {
  await banco.transaction("rw", banco.compras, banco.fila_sincronizacao, async () => {
    const compra = await banco.compras.get(entrada.compraId);
    if (compra) {
      await banco.compras.put({
        ...compra,
        salva_em: entrada.salvaEm,
        ...atualizarControleSincronizacao(compra, entrada.salvaEm, "sincronizado"),
      });
    }

    const operacao = await banco.fila_sincronizacao
      .where("compra_id")
      .equals(entrada.compraId)
      .first();
    if (!operacao) return;

    await banco.fila_sincronizacao.put({
      ...operacao,
      estado: "concluida",
      ultimo_erro: null,
      ...atualizarControleSincronizacao(operacao, entrada.salvaEm, "sincronizado"),
    });
  });
}

/** Soma uma tentativa e guarda o motivo, para o backoff do domínio usar depois. */
export async function marcarFalha(
  banco: BancoLocal,
  entrada: { compraId: string; erro: string },
): Promise<void> {
  const operacao = await banco.fila_sincronizacao
    .where("compra_id")
    .equals(entrada.compraId)
    .first();
  if (!operacao) return;

  const agora = new Date().toISOString();
  await banco.fila_sincronizacao.put({
    ...operacao,
    tentativas: operacao.tentativas + 1,
    ultimo_erro: entrada.erro.slice(0, 500),
    ...atualizarControleSincronizacao(operacao, agora),
  });
}

// ---------- Conversores: local (snake_case) para o payload (camelCase) ----------

function paraCompraEnviada(compra: Compra): CompraEnviada {
  return {
    id: compra.id,
    supermercadoId: compra.supermercado_id,
    tipoListaId: compra.tipo_lista_id,
    situacao: compra.situacao,
    valorTotal: compra.valor_total,
    criadaEm: compra.criada_em,
    fechadaEm: compra.fechada_em,
    finalizadaEm: compra.finalizada_em,
    salvaEm: compra.salva_em,
    atualizadoEm: compra.atualizado_em,
  };
}

function paraItemEnviado(item: ItemCompra): ItemEnviado {
  return {
    id: item.id,
    produtoId: item.produto_id,
    situacao: item.situacao,
    quantidade: item.quantidade,
    embalagem: item.embalagem,
    conteudo: item.conteudo,
    unidade: item.unidade,
    marca: item.marca,
    observacao: item.observacao,
    valorUnitario: item.valor_unitario,
    valorItem: item.valor_item,
    unidadeBase: item.unidade_base,
    precoUnidadeBase: item.preco_unidade_base,
    compradoEm: item.comprado_em,
  };
}

function paraSupermercadoEnviado(supermercado: Supermercado) {
  return {
    id: supermercado.id,
    nome: supermercado.nome,
    ativo: supermercado.ativo,
    criadoEm: supermercado.criado_em,
    atualizadoEm: supermercado.atualizado_em,
  };
}

function paraTipoListaEnviado(tipoLista: TipoLista) {
  return {
    id: tipoLista.id,
    nome: tipoLista.nome,
    ativo: tipoLista.ativo,
    criadoEm: tipoLista.criado_em,
    atualizadoEm: tipoLista.atualizado_em,
  };
}

function paraProdutoEnviado(produto: Produto) {
  return {
    id: produto.id,
    nome: produto.nome,
    tipoMedida: produto.tipo_medida,
    ativo: produto.ativo,
    criadoEm: produto.criado_em,
    atualizadoEm: produto.atualizado_em,
  };
}

/** Item da fila já com os dados que a tela precisa mostrar. */
export type Pendencia = {
  compraId: string;
  supermercado: string;
  valorTotal: number | null;
  itens: number;
  tentativas: number;
  erro: string | null;
  travada: boolean;
  criadaEm: string;
};

/** Lista o que ainda não subiu, da mais antiga para a mais nova. */
export async function listarPendencias(banco: BancoLocal): Promise<Pendencia[]> {
  const fila = await banco.fila_sincronizacao.where("estado").equals("pendente").toArray();
  const pendencias: Pendencia[] = [];

  for (const operacao of fila) {
    const compra = await banco.compras.get(operacao.compra_id);
    if (!compra) continue;

    const supermercado = await banco.supermercados.get(compra.supermercado_id);
    const itens = await banco.itens_compra.where("compra_id").equals(compra.id).count();

    pendencias.push({
      compraId: compra.id,
      supermercado: supermercado?.nome ?? "Mercado removido",
      valorTotal: compra.valor_total,
      itens,
      tentativas: operacao.tentativas,
      erro: operacao.ultimo_erro,
      travada: estaTravada(operacao),
      criadaEm: operacao.criada_em,
    });
  }

  return pendencias.sort((a, b) => a.criadaEm.localeCompare(b.criadaEm));
}

/**
 * Zera as tentativas para a operação voltar a ser enviada.
 * Sem isso, quem chega ao limite fica na fila para sempre.
 */
export async function reiniciarOperacoes(
  banco: BancoLocal,
  compraIds: string[],
): Promise<void> {
  const agora = new Date().toISOString();

  for (const compraId of compraIds) {
    const operacao = await banco.fila_sincronizacao
      .where("compra_id")
      .equals(compraId)
      .first();
    if (!operacao) continue;

    await banco.fila_sincronizacao.put({
      ...operacao,
      tentativas: 0,
      ultimo_erro: null,
      ...atualizarControleSincronizacao(operacao, agora),
    });
  }
}