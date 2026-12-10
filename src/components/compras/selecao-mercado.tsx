"use client";

import { cn } from "@/app/lib/utilitarios";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import type { Supermercado } from "@/types/banco-local";

type Props = {
  mercados: Supermercado[];
  mercadoId: string | null;
  aoSelecionar: (id: string) => void;
};

// Comparador alfabético em pt-BR: ignora acentos e maiúsculas.
const colador = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });

// Lista de mercados com um rádio por linha, em ordem alfabética.
// Rádio nativo de propósito: teclado e leitor de tela já funcionam sem código extra.
export function SelecaoMercado({ mercados, mercadoId, aoSelecionar }: Props) {
  const ordenados = [...mercados].sort((a, b) => colador.compare(a.nome, b.nome));

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-muted-foreground mb-1 text-xs font-semibold tracking-wide uppercase">
        Supermercado
      </legend>
      {ordenados.map((mercado) => {
        const selecionado = mercado.id === mercadoId;
        return (
          <label
            key={mercado.id}
            className={cn(
              "border-border bg-card flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
              selecionado && "border-primary bg-accent",
            )}
          >
            <input
              type="radio"
              name="mercado"
              value={mercado.id}
              checked={selecionado}
              onChange={() => aoSelecionar(mercado.id)}
              className="accent-primary size-4 shrink-0"
            />
            <AvatarLetra nome={mercado.nome} cor={mercado.cor ?? "verde"} />
            <span className="text-card-foreground truncate text-sm font-medium">
              {mercado.nome}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
