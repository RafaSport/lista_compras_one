type Props = {
  selecionados: number;
  total: number;
};

// Contadores da montagem. Largura cheia e altura enxuta, como pedido.
export function ResumoSelecao({ selecionados, total }: Props) {
  return (
    <div className="border-info/30 bg-info/10 flex items-center justify-between gap-3 rounded-lg border px-4 py-2">
      <div className="flex flex-col">
        <span className="text-muted-foreground text-[11px]">Itens selecionados</span>
        <span className="text-foreground text-xl leading-tight font-semibold">{selecionados}</span>
      </div>

      <div className="flex flex-col items-end">
        <span className="text-muted-foreground text-[11px]">Total de itens</span>
        <span className="text-foreground text-xl leading-tight font-semibold">{total}</span>
      </div>
    </div>
  );
}
