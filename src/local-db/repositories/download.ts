/** Grava no aparelho o que o servidor tem, sem apagar o que ainda não subiu. */
import type { Download } from "../../schemas/download";
import { downloadSchema } from "../../schemas/download";
import type { ControleSincronizacao, EstadoSincronizacao } from "../../types/banco-local";
import type { BancoLocal } from "../esquema";
import { reconstruirResumoPreco } from "./resumo-precos";

export type ResultadoDownload = {
  cadastros: number;
  compras: number;
};

/** Cadastro local pendente é mais novo que o do servidor: não pode ser sobrescrito. */
export function podeSobrescreverCadastro(
  local: { estado_sincronizacao: EstadoSincronizacao } | undefined,
): boolean {
  return !local || local.estado_sincronizacao === "sincronizado";
}

/** Compra sem salva_em existe só aqui e ainda vai subir: também fica intocada. */
export function podeSobrescreverCompra(local: { salva_em: string | null } | undefined): boolean {
  return !local || local.salva_em !== null;
}

function controle(
  local: ControleSincronizacao | undefined,
  atualizadoEm: string,
): ControleSincronizacao {
  return {
    versao: (local?.versao ?? 0) + 1,
    estado_sincronizacao: "sincronizado",
    atualizado_em: atualizadoEm,
    excluido_em: null,
  };
}

export async function baixarDoServidor(banco: BancoLocal): Promise<ResultadoDownload> {
  const resposta = await fetch("/api/sincronizacao");
  if (!resposta.ok) throw new Error(`Falha ao baixar os dados (${resposta.status}).`);

  const dados: Download = downloadSchema.parse(await resposta.json());

  return banco.transaction(
    "rw",
    [
      banco.supermercados,
      banco.tipos_lista,
      banco.produtos,
      banco.compras,
      banco.itens_compra,
      banco.resumo_precos,
    ],
    async () => {
      let cadastros = 0;
      let compras = 0;
      const resumos = new Set<string>();

      for (const recebido of dados.supermercados) {
        const local = await banco.supermercados.get(recebido.id);
        if (!podeSobrescreverCadastro(local)) continue;

        await banco.supermercados.put({
          id: recebido.id,
          nome: recebido.nome,
          cor: recebido.cor ?? local?.cor,
          ativo: recebido.ativo,
          criado_em: recebido.criadoEm,
          ...controle(local, recebido.atualizadoEm),
        });
        cadastros += 1;
      }

      for (const recebido of dados.tiposLista) {
        const local = await banco.tipos_lista.get(recebido.id);
        if (!podeSobrescreverCadastro(local)) continue;

        await banco.tipos_lista.put({
          id: recebido.id,
          nome: recebido.nome,
          cor: recebido.cor ?? local?.cor,
          ativo: recebido.ativo,
          criado_em: recebido.criadoEm,
          ...controle(local, recebido.atualizadoEm),
        });
        cadastros += 1;
      }

      for (const recebido of dados.produtos) {
        const local = await banco.produtos.get(recebido.id);
        if (!podeSobrescreverCadastro(local)) continue;

        await banco.produtos.put({
          id: recebido.id,
          nome: recebido.nome,
          tipo_medida: recebido.tipoMedida,
          ativo: recebido.ativo,
          criado_em: recebido.criadoEm,
          ...controle(local, recebido.atualizadoEm),
        });
        cadastros += 1;
      }

      for (const recebida of dados.compras) {
        const { compra, itens } = recebida;
        const local = await banco.compras.get(compra.id);
        if (!podeSobrescreverCompra(local)) continue;

        await banco.compras.put({
          id: compra.id,
          supermercado_id: compra.supermercadoId,
          tipo_lista_id: compra.tipoListaId,
          situacao: compra.situacao,
          valor_total: compra.valorTotal,
          criada_em: compra.criadaEm,
          fechada_em: compra.fechadaEm,
          finalizada_em: compra.finalizadaEm,
          salva_em: compra.salvaEm,
          ...controle(local, compra.atualizadoEm),
        });

        await banco.itens_compra.where("compra_id").equals(compra.id).delete();
        await banco.itens_compra.bulkPut(
          itens.map((item) => ({
            id: item.id,
            compra_id: compra.id,
            produto_id: item.produtoId,
            situacao: item.situacao,
            quantidade: item.quantidade,
            embalagem: item.embalagem ?? undefined,
            conteudo: item.conteudo,
            unidade: item.unidade,
            marca: item.marca ?? undefined,
            observacao: item.observacao ?? undefined,
            valor_unitario: item.valorUnitario,
            valor_item: item.valorItem,
            unidade_base: item.unidadeBase,
            preco_unidade_base: item.precoUnidadeBase,
            comprado_em: item.compradoEm,
            criado_em: item.compradoEm ?? compra.finalizadaEm ?? compra.criadaEm,
            ...controle(undefined, compra.atualizadoEm),
          })),
        );

        for (const item of itens) {
          resumos.add(`${item.produtoId}|${compra.supermercadoId}`);
        }
        compras += 1;
      }

      // Reconstruir depois de gravar tudo: o resumo agrega todas as compras.
      for (const chave of resumos) {
        const [produtoId, supermercadoId] = chave.split("|");
        await reconstruirResumoPreco(banco, { produtoId, supermercadoId });
      }

      return { cadastros, compras };
    },
  );
}
