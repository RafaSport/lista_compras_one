"use client";

import { formatarReais } from "@/domain/formato-moeda";
import { rotuloProgresso, type ResumoItensCompra } from "@/domain/resumo-compras";

// Resumo compacto da compra em andamento: valor parcial e progresso.
export function CardTotalCompra({ resumo }: { resumo: ResumoItensCompra }) {
  const percentual =
    resumo.total === 0 ? 0 : Math.round((resumo.comprados / resumo.total) * 100);

  return (
    <section className="border-border bg-card flex flex-col gap-2 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-muted-foreground text-xs">Total da compra</span>
          <span className="text-foreground text-xl leading-tight font-semibold">
            {formatarReais(resumo.valorParcial)}
          </span>
        </div>

        <span className="text-muted-foreground text-xs">{rotuloProgresso(resumo)}</span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={resumo.total}
        aria-valuenow={resumo.comprados}
        aria-label="Itens comprados"
        className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
      >
        <div
          className="bg-primary h-full rounded-full transition-[width]"
          style={{ width: `${percentual}%` }}
        />
      </div>
    </section>
  );
}