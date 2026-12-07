"use client";

import { cn } from "@/app/lib/utilitarios";
import { Dialogo } from "@/components/ui/dialogo";

export type CandidatoEsquecido = {
  id: string;
  nome: string;
  sugestao: string;
};

type Props = {
  aberto: boolean;
  candidatos: CandidatoEsquecido[];
  selecionados: string[];
  salvando: boolean;
  aoAlternar: (id: string) => void;
  aoFechar: () => void;
  aoAdicionar: () => void;
};

// Lista de conferência: só os itens da lista que ainda não entraram na compra.
export function DialogoAdicionarEsquecido({
  aberto,
  candidatos,
  selecionados,
  salvando,
  aoAlternar,
  aoFechar,
  aoAdicionar,
}: Props) {
  return (
    <Dialogo
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Adicionar Item Esquecido"
      descricao="Selecione os itens que não estavam na lista inicial"
      textoConfirmar="Adicionar"
      aoConfirmar={aoAdicionar}
      carregando={salvando}
      desabilitarConfirmar={selecionados.length === 0}
    >
      <ul className="flex max-h-[50vh] flex-col gap-1 overflow-y-auto">
        {candidatos.map((candidato) => {
          const marcado = selecionados.includes(candidato.id);
          return (
            <li key={candidato.id}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors",
                  marcado ? "bg-accent" : "hover:bg-accent/60",
                )}
              >
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={() => aoAlternar(candidato.id)}
                  className="size-4 shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="text-foreground block truncate text-sm font-medium">
                    {candidato.nome}
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    Sugestão: {candidato.sugestao}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </Dialogo>
  );
}
