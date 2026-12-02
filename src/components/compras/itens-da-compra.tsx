"use client";

import { DialogoEditarItem } from "@/components/compras/dialogo-editar-item";
import { LinhaComprada } from "@/components/compras/linha-comprada";
import { LinhaPendente } from "@/components/compras/linha-pendente";
import { SecaoItensCompra } from "@/components/compras/secao-itens-compra";
import { Vazio } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { Dialogo } from "@/components/ui/dialogo";
import { montarLinhasItens, separarSecoes } from "@/domain/comprar-compra";
import { useComprarCompra } from "@/hooks/use-comprar-compra";
import { useResumosPrecos } from "@/hooks/use-resumos-preco";
import type { AcoesItemCompra } from "@/hooks/use-dados-comprar";
import type { ItemCompra, Produto } from "@/types/banco-local";

type Props = {
  usuarioId: string;
  itensCompra: ItemCompra[];
  produtos: Produto[];
  acoes: AcoesItemCompra;
};

// Seções da compra, na ordem de uso no mercado: o que falta pegar primeiro,
// o que já foi pego depois, como confirmação.
export function ItensDaCompra({ usuarioId, itensCompra, produtos, acoes }: Props) {
  // O hook fica antes de qualquer retorno antecipado, como exigem as regras de hooks.
  const registro = useComprarCompra({ acoes, produtos });

  // O histórico é do supermercado desta compra e cobre todos os itens de uma vez.
  const compraId = itensCompra[0]?.compra_id ?? "";
  const resumos = useResumosPrecos(
    usuarioId,
    compraId,
    itensCompra.map((item) => item.produto_id),
  );

  const linhas = montarLinhasItens(itensCompra, produtos);

  if (linhas.length === 0) {
    return (
      <Vazio
        titulo="Nenhum item nesta compra"
        descricao="Volte para a montagem e selecione os itens que vai levar."
      />
    );
  }

  const secoes = separarSecoes(linhas);
  const itensPorId = new Map(itensCompra.map((item) => [item.id, item]));
  const nomes = new Map(produtos.map((produto) => [produto.id, produto.nome]));

  return (
    <div className="flex flex-col gap-4">
      <SecaoItensCompra
        titulo="Para comprar"
        linhas={secoes.pendentes}
        renderizarLinha={(linha) => {
          const item = itensPorId.get(linha.itemId);
          if (!item) return null;

          return (
            <LinhaPendente
              key={linha.itemId}
              linha={linha}
              valor={registro.valorDoItem(item.id)}
              comprando={registro.comprandoId === item.id}
              podeComprar={registro.podeComprar(item)}
              aoAlterarValor={(texto) => registro.alterarValor(item.id, texto)}
              aoEditar={() => registro.abrirEdicao(item)}
              aoComprar={() => void registro.comprar(item)}
            />
          );
        }}
      />

      <SecaoItensCompra
        titulo="Comprados"
        linhas={secoes.comprados}
        renderizarLinha={(linha) => {
          const item = itensPorId.get(linha.itemId);
          if (!item) return null;

          return (
            <LinhaComprada
              key={linha.itemId}
              linha={linha}
              resumo={resumos.dados.get(linha.produtoId)}
              aoDesfazer={() => registro.pedirDesfazer(item)}
            />
          );
        }}
      />

      {registro.editando && (
        <DialogoEditarItem
          aberto
          nomeProduto={nomes.get(registro.editando.produto_id) ?? "Produto removido"}
          tipoMedida={registro.tipoMedidaDoProduto(registro.editando.produto_id)}
          quantidade={registro.quantidadeEdicao}
          conteudo={registro.conteudoEdicao}
          unidade={registro.unidadeEdicao}
          salvando={registro.salvandoEdicao}
          aoFechar={registro.fecharEdicao}
          aoAlterarQuantidade={registro.alterarQuantidadeEdicao}
          aoAlterarConteudo={registro.alterarConteudoEdicao}
          aoAlterarUnidade={registro.alterarUnidadeEdicao}
          aoConfirmar={() => void registro.confirmarEdicao()}
        />
      )}

      <Dialogo
        aberto={registro.desfazendo !== null}
        aoFechar={registro.cancelarDesfazer}
        titulo="Desfazer compra"
        descricao={
          registro.desfazendo
            ? `Voltar "${nomes.get(registro.desfazendo.produto_id) ?? "Produto removido"}" para a lista de compras? O valor deixa de contar no total.`
            : undefined
        }
        textoConfirmar="Desfazer"
        aoConfirmar={() => void registro.confirmarDesfazer()}
        carregando={registro.removendo}
        varianteConfirmar="perigo"
      />

      <AvisoCentral mensagem={registro.aviso} aoFechar={registro.fecharAviso} />
    </div>
  );
}