"use client";

import { LinhaComprada } from "@/components/compras/linha-comprada";
import { LinhaPendente } from "@/components/compras/linha-pendente";
import { SecaoItensCompra } from "@/components/compras/secao-itens-compra";
import { Vazio } from "@/components/states";
import { montarLinhasItens, separarSecoes } from "@/domain/comprar-compra";
import type { ItemCompra, Produto } from "@/types/banco-local";

type Props = {
  itensCompra: ItemCompra[];
  produtos: Produto[];
};

// Seções da compra, na ordem de uso no mercado: o que falta pegar primeiro,
// o que já foi pego depois, como confirmação.
export function ItensDaCompra({ itensCompra, produtos }: Props) {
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

  return (
    <div className="flex flex-col gap-4">
      <SecaoItensCompra
        titulo="Para comprar"
        linhas={secoes.pendentes}
        renderizarLinha={(linha) => <LinhaPendente key={linha.itemId} linha={linha} />}
      />

      <SecaoItensCompra
        titulo="Comprados"
        linhas={secoes.comprados}
        renderizarLinha={(linha) => <LinhaComprada key={linha.itemId} linha={linha} />}
      />
    </div>
  );
}