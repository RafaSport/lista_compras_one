"use client";

import { cn } from "@/app/lib/utilitarios";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import type { TipoLista } from "@/types/banco-local";

type Props = {
  listas: TipoLista[];
  contagens: Record<string, number>;
  tipoListaId: string | null;
  aoSelecionar: (id: string) => void;
};

// Lista de tipos de lista com rádio. A contagem de itens aparece porque
// uma lista vazia gera uma compra vazia, e o usuário precisa saber antes.
export function SelecaoLista({ listas, contagens, tipoListaId, aoSelecionar }: Props) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-muted-foreground mb-1 text-xs font-semibold tracking-wide uppercase">
        Lista de itens
      </legend>

      {listas.map((lista) => {
        const selecionada = lista.id === tipoListaId;
        const quantidade = contagens[lista.id] ?? 0;

        return (
          <label
            key={lista.id}
            className={cn(
              "border-border bg-card flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
              selecionada && "border-primary bg-accent",
            )}
          >
            <input
              type="radio"
              name="lista"
              value={lista.id}
              checked={selecionada}
              onChange={() => aoSelecionar(lista.id)}
              className="accent-primary size-4 shrink-0"
            />

            <AvatarLetra nome={lista.nome} cor={lista.cor ?? "verde"} />

            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-card-foreground truncate text-sm font-medium">
                {lista.nome}
              </span>
              <span className="text-muted-foreground text-xs">
                {quantidade === 0
                  ? "Sem itens"
                  : `${quantidade} ${quantidade === 1 ? "item" : "itens"}`}
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
