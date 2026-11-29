"use client";

import { Botao } from "@/components/ui/botao";
import { IconeLapis } from "@/components/ui/icone-lapis";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import Link from "next/link";

type Props = {
  nome: string;
  /** Quantidade já formatada, ex.: "3 un". */
  quantidade: string;
  /** Marca ou observação do item, quando existir. */
  detalhe?: string;
  hrefEdicao: string;
  aoExcluir: () => void;
};

// Conteúdo de um item dentro da Lista: texto à esquerda, ações à direita.
// O <li> e o cartão vêm do classNameItem da Lista.
export function LinhaItem({ nome, quantidade, detalhe, hrefEdicao, aoExcluir }: Props) {
  return (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-card-foreground truncate text-sm font-medium">{nome}</p>
        <p className="text-muted-foreground text-xs">{quantidade}</p>
        {detalhe && (
          <p className="text-muted-foreground truncate text-xs">{detalhe}</p>
        )}
      </div>

      <Link
        href={hrefEdicao}
        aria-label={`Editar ${nome}`}
        className="text-muted-foreground hover:text-foreground flex size-11 items-center justify-center rounded-md"
      >
        <IconeLapis />
      </Link>

      <Botao
        variante="fantasma"
        onClick={aoExcluir}
        aria-label={`Excluir ${nome}`}
        className="text-muted-foreground hover:text-destructive size-11 p-0"
      >
        <IconeLixeira />
      </Botao>
    </>
  );
}