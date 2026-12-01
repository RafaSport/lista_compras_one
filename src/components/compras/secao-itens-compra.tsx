"use client";

import { Lista } from "@/components/ui/lista";
import { rotuloSecao, type LinhaItemCompra } from "@/domain/comprar-compra";
import type { ReactNode } from "react";

type Props = {
  titulo: string;
  linhas: LinhaItemCompra[];
  renderizarLinha: (linha: LinhaItemCompra) => ReactNode;
};

// Seção de itens da compra: título com contagem e a lista já ordenada.
// Seção vazia não aparece, para o conteúdo útil não descer a tela no mercado.
export function SecaoItensCompra({ titulo, linhas, renderizarLinha }: Props) {
  if (linhas.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-primary text-xs font-semibold tracking-wide uppercase">
        {rotuloSecao(titulo, linhas.length)}
      </h2>

      <Lista<LinhaItemCompra>
        itens={linhas}
        chaveTexto={(linha) => linha.nome}
        renderizarItem={(linha) => renderizarLinha(linha)}
      />
    </section>
  );
}
