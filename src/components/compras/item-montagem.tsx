"use client";

import { cn } from "@/app/lib/utilitarios";
import { Campo } from "@/components/forms/campo";

type Props = {
  nome: string;
  unidade: string;
  marcado: boolean;
  quantidade: string;
  aoAlternar: () => void;
  aoAlterarQuantidade: (valor: string) => void;
};

// Uma linha da montagem. Desmarcado mostra só o círculo vazio e o nome;
// marcado revela o campo de quantidade.
export function ItemMontagem({
  nome,
  unidade,
  marcado,
  quantidade,
  aoAlternar,
  aoAlterarQuantidade,
}: Props) {
  return (
    <li
      className={cn(
        "rounded-lg border p-3 transition-colors",
        marcado ? "border-primary/40 bg-card" : "border-border bg-transparent",
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={marcado}
          aria-label={`Selecionar ${nome}`}
          onClick={aoAlternar}
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            marcado
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted-foreground/50 hover:border-muted-foreground",
          )}
        >
          {marcado && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5"
              aria-hidden="true"
            >
              <path d="m5 13 4 4L19 7" />
            </svg>
          )}
        </button>

        <button type="button" onClick={aoAlternar} className="min-w-0 flex-1 text-left">
          <span
            className={cn(
              "block truncate text-sm",
              marcado ? "text-foreground font-medium" : "text-muted-foreground",
            )}
          >
            {nome}
          </span>
        </button>
      </div>

      {marcado && (
        <div className="mt-2 pl-9">
          <Campo
            rotulo="Quantidade"
            inputMode="decimal"
            value={quantidade}
            onChange={(evento) => aoAlterarQuantidade(evento.target.value)}
            maxLength={6}
            autoComplete="off"
            dica={`Unidade: ${unidade}`}
          />
        </div>
      )}
    </li>
  );
}
