import type { GastoPorMes } from "@/domain/estatisticas";
import { formatarMes } from "@/domain/formato-data";
import { formatarReais, formatarReaisCompacto } from "@/domain/formato-moeda";

type Props = {
  pontos: GastoPorMes[];
};

const ALTURA_MAXIMA = 96;

// Barras verticais por mês. Altura proporcional ao maior mês do período.
export function GraficoMeses({ pontos }: Props) {
  const maior = Math.max(...pontos.map((ponto) => ponto.total), 1);

  return (
    <div className="flex items-end gap-1.5 overflow-x-auto pb-1">
      {pontos.map((ponto) => {
        const altura = Math.max(4, Math.round((ponto.total / maior) * ALTURA_MAXIMA));

        return (
          <div key={ponto.mes} className="flex min-w-8 flex-1 flex-col items-center gap-1">
            <span className="text-muted-foreground text-[10px] tabular-nums">
              {formatarReaisCompacto(ponto.total)}
            </span>

            <div
              className="bg-foreground/70 w-full rounded-t"
              style={{ height: `${altura}px` }}
              role="img"
              aria-label={`${formatarMes(ponto.mes)}: ${formatarReais(ponto.total)} em ${ponto.quantidade} compra(s)`}
            />

            <span className="text-muted-foreground text-[10px]">{formatarMes(ponto.mes)}</span>
          </div>
        );
      })}
    </div>
  );
}
