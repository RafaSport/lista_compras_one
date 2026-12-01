"use client";

import { cn } from "@/app/lib/utilitarios";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Botao } from "@/components/ui/botao";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import { corDoMercado } from "@/domain/nova-compra";
import type { Supermercado } from "@/types/banco-local";

type Props = {
  mercados: Supermercado[];
  mercadoId: string | null;
  aoSelecionar: (id: string) => void;
  aoExcluir: (mercado: Supermercado) => void;
};

// Lista de supermercados com um rádio por linha.
// Rádio nativo de propósito: teclado e leitor de tela já funcionam sem código extra.
export function SelecaoMercado({ mercados, mercadoId, aoSelecionar, aoExcluir }: Props) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-muted-foreground mb-1 text-xs font-semibold tracking-wide uppercase">
        Supermercado
      </legend>

      {mercados.map((mercado) => {
        const selecionado = mercado.id === mercadoId;

        return (
          <div
            key={mercado.id}
            className={cn(
              "border-border bg-card flex items-center gap-1 rounded-lg border p-2 transition-colors",
              selecionado && "border-primary bg-accent",
            )}
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 p-1">
              <input
                type="radio"
                name="mercado"
                value={mercado.id}
                checked={selecionado}
                onChange={() => aoSelecionar(mercado.id)}
                className="accent-primary size-4 shrink-0"
              />
              <AvatarLetra nome={mercado.nome} cor={corDoMercado(mercado.id)} />
              <span className="text-card-foreground truncate text-sm font-medium">
                {mercado.nome}
              </span>
            </label>

            <Botao
              variante="fantasma"
              onClick={() => aoExcluir(mercado)}
              aria-label={`Excluir ${mercado.nome}`}
              className="text-muted-foreground hover:text-destructive size-11 shrink-0 p-0"
            >
              <IconeLixeira />
            </Botao>
          </div>
        );
      })}
    </fieldset>
  );
}
