import { cn } from "@/app/lib/utilitarios";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

export type VarianteEtiqueta = "sucesso" | "atencao" | "neutra" | "perigo" | "info";

// Cada variante usa os tokens do tema. Nenhuma cor fixa: trocar o tema
// recolore todas as etiquetas do app de uma vez.
const ESTILO: Record<VarianteEtiqueta, string> = {
  sucesso: "border-success/40 bg-success/15 text-success",
  atencao: "border-warning/40 bg-warning/15 text-warning",
  neutra: "border-border bg-muted text-muted-foreground",
  perigo: "border-destructive/40 bg-destructive/15 text-destructive",
  info: "border-info/40 bg-info/15 text-info",
};

const BASE =
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap";

type PropsEtiqueta = HTMLAttributes<HTMLSpanElement> & {
  variante?: VarianteEtiqueta;
  children: ReactNode;
};

// Etiqueta só informativa. Não recebe clique: quem é acionável usa EtiquetaAcao.
export function Etiqueta({ variante = "neutra", className, children, ...resto }: PropsEtiqueta) {
  return (
    <span className={cn(BASE, ESTILO[variante], className)} {...resto}>
      {children}
    </span>
  );
}

type PropsAcao = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteEtiqueta;
  /** Descreve a ação, não o conteúdo. Ex: "Alterar quantidade de Feijão". */
  rotuloAcao: string;
  children: ReactNode;
};

// Etiqueta que abre algo, como a quantidade no mercado.
// É um botão de verdade, então funciona com teclado e leitor de tela.
export function EtiquetaAcao({
  variante = "neutra",
  rotuloAcao,
  className,
  children,
  ...resto
}: PropsAcao) {
  return (
    <button
      type="button"
      aria-label={rotuloAcao}
      title={rotuloAcao}
      className={cn(
        BASE,
        ESTILO[variante],
        "relative transition-colors hover:brightness-110 active:brightness-95",
        // A pílula é pequena de propósito, então a área de toque cresce por fora
        // com um pseudo-elemento. Em lista densa, reduza para -inset-2.
        "before:absolute before:-inset-3 before:content-['']",
        className,
      )}
      {...resto}
    >
      {children}
    </button>
  );
}
