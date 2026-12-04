type Props = {
  rotulo: string;
  valor: string;
  /** 0 a 100, relativo ao maior item do ranking. */
  percentual: number;
  detalhe?: string;
};

// Barra de ranking. Sem biblioteca de gráfico: largura proporcional em CSS.
export function BarraHorizontal({ rotulo, valor, percentual, detalhe }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-card-foreground truncate text-sm">{rotulo}</span>
        <span className="text-card-foreground shrink-0 text-sm font-semibold">{valor}</span>
      </div>

      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="img"
        aria-label={`${rotulo}: ${valor}`}
      >
        <div
          className="bg-foreground/70 h-full rounded-full"
          style={{ width: `${Math.max(2, Math.min(100, percentual))}%` }}
        />
      </div>

      {detalhe && <span className="text-muted-foreground text-xs">{detalhe}</span>}
    </div>
  );
}
