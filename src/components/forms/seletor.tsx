"use client";

import { forwardRef, useId } from "react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/app/lib/utilitarios";
import { Rotulo } from "@/components/ui/rotulo";
import { Mensagem } from "@/components/ui/mensagem";

type Opcao = {
  valor: string;
  rotulo: string;
};

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  rotulo: string;
  opcoes: Opcao[];
  erro?: string;
  dica?: string;
  obrigatorio?: boolean;
};

// Seletor nativo com o mesmo visual e acessibilidade do Campo.
// Usa select de propósito: no celular abre o seletor do sistema, sem rolagem extra.
export const Seletor = forwardRef<HTMLSelectElement, Props>(function Seletor(
  { rotulo, opcoes, erro, dica, obrigatorio, id, className, ...resto },
  ref,
) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;
  const idDica = `${idCampo}-dica`;

  const descritoPor = [erro ? idErro : null, dica ? idDica : null].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-1">
      <Rotulo htmlFor={idCampo} obrigatorio={obrigatorio}>
        {rotulo}
      </Rotulo>

      <select
        ref={ref}
        id={idCampo}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descritoPor || undefined}
        className={cn(
          "bg-background text-foreground h-10 w-full rounded-lg border px-3 text-sm",
          "[@media(max-height:600px)]:h-9",
          "focus-visible:outline-ring transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-60",
          erro ? "border-destructive focus-visible:outline-destructive" : "border-input",
          className,
        )}
        {...resto}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>

      {dica && !erro && (
        <p id={idDica} className="text-muted-foreground text-xs">
          {dica}
        </p>
      )}

      {erro && (
        <span id={idErro}>
          <Mensagem variante="erro" className="px-2 py-1 text-xs">
            {erro}
          </Mensagem>
        </span>
      )}
    </div>
  );
});
