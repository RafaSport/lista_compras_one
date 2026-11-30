/**
 * Aplica a montagem de uma compra e a envia ao mercado.
 * Uma transação só, porque a ação remove, recria e ajusta itens ao mesmo tempo.
 */
import { itemCompraEdicaoSchema } from "../../schemas/compras";
import { unidadeCompativel } from "../../schemas/unidade";
import type { Compra, ItemCompra } from "../../types/banco-local";
import { atualizarControleSincronizacao, novoControleSincronizacao } from "../controle";
import type { BancoLocal } from "../esquema";

export type LinhaMontagemEntrada = {
  produtoId: string;
  unidade: ItemCompra["unidade"];
  quantidade: number;
  marcado: boolean;
  marca?: string;
  observacao?: string;
};

export type MontagemEntrada = {
  compraId: string;
  linhas: LinhaMontagemEntrada[];
};

export async function salvarMontagem(
  banco: BancoLocal,
  entrada: MontagemEntrada,
): Promise<Compra> {
  if (!entrada.linhas.some((linha) => linha.marcado)) {
    throw new Error("Selecione ao menos um item para levar ao mercado.");
  }

  return banco.transaction(
    "rw",
    [banco.compras, banco.itens_compra, banco.produtos],
    async () => {
      const compra = await banco.compras.get(entrada.compraId);
      if (!compra) throw new Error("Compra não encontrada.");
      if (compra.situacao !== "em_montagem") {
        throw new Error("Somente compras em montagem podem ser planejadas.");
      }

      const existentes = await banco.itens_compra
        .where("compra_id")
        .equals(compra.id)
        .toArray();
      const porProduto = new Map(existentes.map((item) => [item.produto_id, item]));
      const agora = new Date().toISOString();

      for (const linha of entrada.linhas) {
        const dados = itemCompraEdicaoSchema.parse({
          quantidade: linha.quantidade,
          unidade: linha.unidade,
          embalagem: undefined,
          conteudo: 1,
          marca: linha.marca,
          observacao: linha.observacao,
        });

        const atual = porProduto.get(linha.produtoId);

        if (!linha.marcado) {
          if (!atual) continue;
          if (atual.situacao !== "pendente") {
            throw new Error("Desfaça o item comprado antes de removê-lo.");
          }
          await banco.itens_compra.delete(atual.id);
          continue;
        }

        const produto = await banco.produtos.get(linha.produtoId);
        if (!produto?.ativo) throw new Error("Produto ativo não encontrado.");
        if (!unidadeCompativel(produto.tipo_medida, dados.unidade)) {
          throw new Error("Unidade incompatível com o tipo de medida do produto.");
        }

        if (atual) {
          if (atual.situacao !== "pendente") {
            throw new Error("Desfaça o item comprado antes de editá-lo.");
          }
          const atualizado: ItemCompra = {
            ...atual,
            quantidade: dados.quantidade,
            unidade: dados.unidade,
            marca: dados.marca,
            observacao: dados.observacao,
            ...atualizarControleSincronizacao(atual, agora),
          };
          await banco.itens_compra.put(atualizado);
          continue;
        }

        const novo: ItemCompra = {
          id: crypto.randomUUID(),
          compra_id: compra.id,
          produto_id: produto.id,
          situacao: "pendente",
          quantidade: dados.quantidade,
          embalagem: dados.embalagem,
          conteudo: dados.conteudo,
          unidade: dados.unidade,
          marca: dados.marca,
          observacao: dados.observacao,
          valor_unitario: null,
          valor_item: null,
          unidade_base: null,
          preco_unidade_base: null,
          comprado_em: null,
          criado_em: agora,
          ...novoControleSincronizacao(agora),
        };
        await banco.itens_compra.add(novo);
      }

      const restantes = await banco.itens_compra
        .where("compra_id")
        .equals(compra.id)
        .count();
      if (restantes === 0) {
        throw new Error("Selecione ao menos um item para levar ao mercado.");
      }

      const atualizada: Compra = {
        ...compra,
        situacao: "em_aberto",
        fechada_em: agora,
        ...atualizarControleSincronizacao(compra, agora),
      };
      await banco.compras.put(atualizada);

      return atualizada;
    },
  );
}