"use client";

import { cn } from "@/app/lib/utilitarios";
import { coresLista } from "@/schemas/cadastros";
import type { CorLista } from "@/types/banco-local";
import { CLASSES_COR, ROTULOS_COR } from "@/components/ui/cores";

type Props = {
  valor: CorLista | null;
  aoMudar: (cor: CorLista) => void;
  /** Rótulo do grupo. Padrão: "Cor da Lista". */
  rotulo?: string;
  erro?: string;
};

// Sete cores ocupam uma linha, sem gerar rolagem em telas pequenas.
export function SeletorCor({ valor, aoMudar, rotulo = "Cor da Lista", erro }: Props) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-foreground pb-2 text-sm font-medium">{rotulo}</legend>
      <div role="radiogroup" aria-label={rotulo} className="grid grid-cols-7 gap-x-2 gap-y-2">
        {coresLista.map((cor) => {
          const selecionada = valor === cor;
          return (
            <button
              key={cor}
              type="button"
              role="radio"
              aria-checked={selecionada}
              aria-label={ROTULOS_COR[cor]}
              onClick={() => aoMudar(cor)}
              className="flex flex-col items-center gap-1"
            >
              <span
                className={cn(
                  "size-7 rounded-full transition-all",
                  CLASSES_COR[cor],
                  selecionada
                    ? "ring-foreground ring-offset-background ring-2 ring-offset-2"
                    : "opacity-70 hover:opacity-100",
                )}
              />
              <span
                className={cn(
                  "text-[10px] leading-none",
                  selecionada ? "text-foreground font-medium" : "text-muted-foreground",
                )}
              >
                {ROTULOS_COR[cor]}
              </span>
            </button>
          );
        })}
      </div>
      {erro && (
        <p role="alert" className="text-destructive text-xs">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
