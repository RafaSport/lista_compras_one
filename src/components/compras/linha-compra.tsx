"use client";

import { EtiquetaSituacao } from "@/components/compras/etiqueta-situacao";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Botao } from "@/components/ui/botao";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import { formatarReais } from "@/domain/formato-moeda";
import type { ResumoItensCompra } from "@/domain/resumo-compras";
import { rotuloProgresso } from "@/domain/resumo-compras";
import { rotaDaCompra, type SituacaoCompra } from "@/domain/situacao-compra";
import type { CorLista } from "@/types/banco-local";
import Link from "next/link";

type Props = {
  compraId: string;
  nomeLista: string;
  corLista: CorLista;
  nomeSupermercado: string;
  situacao: SituacaoCompra;
  criadaEm: string;
  resumo: ResumoItensCompra | undefined;
  aoExcluir: () => void;
};

// Cartão de uma compra ativa. O cartão inteiro abre a compra; a lixeira
// fica por cima, com z-index maior, para não disparar a navegação.
export function LinhaCompra({
  compraId,
  nomeLista,
  corLista,
  nomeSupermercado,
  situacao,
  criadaEm,
  resumo,
  aoExcluir,
}: Props) {
  const data = new Date(criadaEm).toLocaleDateString("pt-BR");

  return (
    <div className="border-border bg-card relative flex items-center gap-3 rounded-lg border p-3">
      <AvatarLetra nome={nomeLista} cor={corLista} />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-card-foreground truncate text-sm font-medium">{nomeLista}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <EtiquetaSituacao situacao={situacao} />
          <span className="text-muted-foreground truncate text-xs">{nomeSupermercado}</span>
        </div>
        <p className="text-muted-foreground text-xs">{data}</p>
      </div>

      <div className="flex shrink-0 flex-col items-end">
        <span className="text-card-foreground text-sm font-semibold">
          {rotuloProgresso(resumo)}
        </span>
        <span className="text-muted-foreground text-xs">
          {formatarReais(resumo?.valorParcial ?? 0)}
        </span>
      </div>

      <Botao
        variante="fantasma"
        onClick={aoExcluir}
        aria-label={`Excluir compra de ${nomeLista}`}
        className="text-muted-foreground hover:text-destructive relative z-10 size-11 shrink-0 p-0"
      >
        <IconeLixeira />
      </Botao>

      <Link
        href={rotaDaCompra(situacao, compraId)}
        aria-label={`Abrir compra de ${nomeLista}`}
        className="absolute inset-0 rounded-lg"
      />
    </div>
  );
}
