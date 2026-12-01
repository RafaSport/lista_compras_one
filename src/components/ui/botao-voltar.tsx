"use client";

import { cn } from "@/app/lib/utilitarios";
import { useVoltar } from "@/hooks/use-voltar";

type Props = {
  /** Destino usado quando não há histórico de navegação para voltar. */
  destino: string;
  rotulo?: string;
  className?: string;
};

// Seta de voltar. Reaproveita a regra do useVoltar, sem repetir a lógica
// de histórico em cada tela.
export function BotaoVoltar({ destino, rotulo = "Voltar", className }: Props) {
  const voltar = useVoltar(destino);

  return (
    <button
      type="button"
      onClick={voltar}
      aria-label={rotulo}
      className={cn(
        "text-muted-foreground hover:text-foreground hover:bg-accent flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors",
        className,
      )}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
    </button>
  );
}
