import { cn } from "@/app/lib/utilitarios";
import { IconeCarrinho } from "@/components/ui/icone-carrinho";

type Variante = "compacto" | "amplo";

type Props = {
  /**
   * compacto: ícone pequeno e título na mesma linha.
   * Use em telas com formulário longo, onde cada pixel de altura conta.
   * amplo: ícone grande acima do título.
   * Use em telas curtas, que têm espaço sobrando.
   */
  variante?: Variante;
  /** Linha de apoio abaixo do título. */
  subtitulo?: string;
  /** Linha extra, ainda menor e mais discreta, para orientação secundária. */
  descricao?: string;
};

export function CabecalhoPublico({ variante = "compacto", subtitulo, descricao }: Props) {
  const amplo = variante === "amplo";

  return (
    <header
      className={cn(
        "flex shrink-0 flex-col items-center text-center",
        amplo ? "pt-6 pb-4" : "pt-3 pb-2",
      )}
    >
      <div className={cn("flex items-center", amplo ? "flex-col gap-2" : "gap-2")}>
        <IconeCarrinho size={amplo ? 40 : 24} className="text-primary" />
        <h1
          className={cn(
            "text-primary font-semibold tracking-tight",
            amplo ? "text-2xl" : "text-lg",
          )}
        >
          Lista de Compras
        </h1>
      </div>

      {subtitulo && (
        <p className={cn("text-muted-foreground", amplo ? "mt-1 text-sm" : "mt-1 text-xs")}>
          {subtitulo}
        </p>
      )}

      {descricao && <p className="text-muted-foreground/70 mt-1 text-[11px]">{descricao}</p>}
    </header>
  );
}
