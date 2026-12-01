"use client";

import { ItemMontagem } from "@/components/compras/item-montagem";
import type { LinhaMontagem } from "@/domain/montar-compra";

type Props = {
  linhas: LinhaMontagem[];
  aoAlternar: (produtoId: string) => void;
  aoAlterarQuantidade: (produtoId: string, valor: string) => void;
};

export function ListaMontagem({ linhas, aoAlternar, aoAlterarQuantidade }: Props) {
  return (
    <ul role="list" className="flex flex-col gap-2">
      {linhas.map((linha) => (
        <ItemMontagem
          key={linha.produtoId}
          nome={linha.nomeProduto}
          unidade={linha.unidade}
          marcado={linha.marcado}
          quantidade={linha.quantidade}
          aoAlternar={() => aoAlternar(linha.produtoId)}
          aoAlterarQuantidade={(valor) => aoAlterarQuantidade(linha.produtoId, valor)}
        />
      ))}
    </ul>
  );
}
