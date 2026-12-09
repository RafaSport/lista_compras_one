"use client";

import { cn } from "@/app/lib/utilitarios";
import { Botao } from "@/components/ui/botao";
import { IconeSetaVoltar } from "@/components/ui/icone-seta-voltar";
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
    <Botao
      type="button"
      variante="fantasma"
      onClick={voltar}
      aria-label={rotulo}
      className={cn("text-muted-foreground hover:text-foreground size-11 shrink-0 p-0", className)}
    >
      <IconeSetaVoltar />
    </Botao>
  );
}
