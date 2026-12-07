"use client";

import {
  DialogoAdicionarEsquecido,
  type CandidatoEsquecido,
} from "@/components/compras/dialogo-adicionar-esquecido";
import { DialogoEditarItem } from "@/components/compras/dialogo-editar-item";
import { LinhaComprada } from "@/components/compras/linha-comprada";
import { LinhaPendente } from "@/components/compras/linha-pendente";
import { SecaoItensCompra } from "@/components/compras/secao-itens-compra";
import { Vazio } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { montarLinhasItens, rotuloQuantidade, separarSecoes } from "@/domain/comprar-compra";
import { useAdicionarEsquecido } from "@/hooks/use-adicionar-esquecido";
import { useComprarCompra } from "@/hooks/use-comprar-compra";
import type { AcoesItemCompra } from "@/hooks/use-dados-comprar";
import { useResumosPrecos } from "@/hooks/use-resumos-precos";
import type { ItemCompra, ItemLista, Produto } from "@/types/banco-local";

type Props = {
  usuarioId: string;
  compraId: string;
  itensCompra: ItemCompra[];
  itensLista: ItemLista[];
  produtos: Produto[];
  acoes: AcoesItemCompra;
};

// Seções da compra, na ordem de uso no mercado: o que falta pegar primeiro,
// o que já foi pego depois, como confirmação.
export function ItensDaCompra({
  usuarioId,
  compraId,
  itensCompra,
  itensLista,
  produtos,
  acoes,
}: Props) {
  // Hooks antes de qualquer retorno antecipado, como exigem as regras de hooks.
  const registro = useComprarCompra({ acoes, produtos });
  const esquecido = useAdicionarEsquecido({ compraId, itensLista, itensCompra, acoes });
  // O histórico é do supermercado desta compra e cobre todos os itens de uma vez.
  const resumos = useResumosPrecos(
    usuarioId,
    compraId,
    itensCompra.map((item) => item.produto_id),
  );

  const linhas = montarLinhasItens(itensCompra, produtos);
  const secoes = separarSecoes(linhas);
  const itensPorId = new Map(itensCompra.map((item) => [item.id, item]));
  const nomes = new Map(produtos.map((produto) => [produto.id, produto.nome]));
  const nomeDoProduto = (produtoId: string) => nomes.get(produtoId) ?? "Produto removido";

  const candidatos: CandidatoEsquecido[] = esquecido.candidatos.map((item) => ({
    id: item.id,
    nome: nomeDoProduto(item.produto_id),
    sugestao: rotuloQuantidade(item.quantidade_padrao),
  }));

  return (
    <div className="flex flex-col gap-4">
      <Botao
        type="button"
        variante="secundario"
        className="w-full"
        onClick={esquecido.abrir}
        disabled={!esquecido.podeAbrir}
      >
        + Adicionar Item Esquecido
      </Botao>

      {linhas.length === 0 ? (
        <Vazio
          titulo="Nenhum item nesta compra"
          descricao="Use o botão acima para trazer itens da lista."
        />
      ) : (
        <>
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
                  aoExcluir={() => registro.pedirExcluir(item)}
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
        </>
      )}

      <DialogoAdicionarEsquecido
        aberto={esquecido.aberto}
        candidatos={candidatos}
        selecionados={esquecido.selecionados}
        salvando={esquecido.salvando}
        aoAlternar={esquecido.alternar}
        aoFechar={esquecido.fechar}
        aoAdicionar={() => void esquecido.adicionar()}
      />

      {registro.editando && (
        <DialogoEditarItem
          aberto
          nomeProduto={nomeDoProduto(registro.editando.produto_id)}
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
            ? `Voltar "${nomeDoProduto(registro.desfazendo.produto_id)}" para a lista de compras? O valor deixa de contar no total.`
            : undefined
        }
        textoConfirmar="Desfazer"
        aoConfirmar={() => void registro.confirmarDesfazer()}
        carregando={registro.removendo}
        varianteConfirmar="perigo"
      />

      <Dialogo
        aberto={registro.excluindo !== null}
        aoFechar={registro.cancelarExcluir}
        titulo="Excluir item da compra"
        descricao={
          registro.excluindo
            ? `Excluir "${nomeDoProduto(registro.excluindo.produto_id)}" desta compra? Ele volta para a lista de itens esquecidos.`
            : undefined
        }
        textoConfirmar="Excluir"
        aoConfirmar={() => void registro.confirmarExcluir()}
        carregando={registro.salvandoExclusao}
        varianteConfirmar="perigo"
      />

      <AvisoCentral mensagem={registro.aviso} aoFechar={registro.fecharAviso} />
      <AvisoCentral mensagem={esquecido.aviso} aoFechar={esquecido.fecharAviso} />
    </div>
  );
}
