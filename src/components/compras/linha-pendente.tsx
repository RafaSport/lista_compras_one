"use client";

import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { rotuloQuantidade, type LinhaItemCompra } from "@/domain/comprar-compra";
import { formatarReaisOuTraco } from "@/domain/formato-moeda";

// Item ainda não comprado. Só leitura neste passo; o campo de valor e o botão
// Comprar entram no passo seguinte.
export function LinhaPendente({ linha }: { linha: LinhaItemCompra }) {
  return (
    <Cartao className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-card-foreground truncate text-sm font-medium">{linha.nome}</span>

        <div className="flex flex-wrap items-center gap-1.5">
          <Etiqueta variante="neutra">{rotuloQuantidade(linha)}</Etiqueta>
          {linha.marca && <Etiqueta variante="neutra">{linha.marca}</Etiqueta>}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end">
        <span className="text-muted-foreground text-[11px]">Subtotal</span>
        <span className="text-card-foreground text-sm font-semibold">
          {formatarReaisOuTraco(linha.valorItem)}
        </span>
      </div>
    </Cartao>
  );
}