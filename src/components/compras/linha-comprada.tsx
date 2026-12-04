"use client";

import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import {
  rotuloPacote,
  rotuloPrecoHistorico,
  rotuloQuantidade,
  type LinhaItemCompra,
} from "@/domain/comprar-compra";
import { formatarReais, formatarReaisOuTraco } from "@/domain/formato-moeda";
import type { ResumoPrecoComMedia } from "@/types/banco-local";

type Props = {
  linha: LinhaItemCompra;
  /** Histórico do produto neste supermercado. Ausente na primeira compra. */
  resumo?: ResumoPrecoComMedia;
  aoDesfazer: () => void;
};

// Item já comprado. O cartão fica mais apagado para separar visualmente
// do que ainda falta pegar.
export function LinhaComprada({ linha, resumo, aoDesfazer }: Props) {
  const precoUnidade =
    linha.precoUnidadeBase === null || linha.unidadeBase === null
      ? null
      : `${formatarReais(linha.precoUnidadeBase)}/${linha.unidadeBase}`;

  return (
    <Cartao className="bg-muted/40 flex items-center justify-between gap-3 opacity-80">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-card-foreground truncate text-sm font-medium">{linha.nome}</span>

        <div className="flex flex-wrap items-center gap-1.5">
          <Etiqueta variante="sucesso">{rotuloQuantidade(linha.quantidade)}</Etiqueta>
          <Etiqueta variante="neutra">{rotuloPacote(linha.conteudo, linha.unidade)}</Etiqueta>
          {precoUnidade && <Etiqueta variante="info">{precoUnidade}</Etiqueta>}

          {resumo && (
            <>
              <Etiqueta variante="neutra">
                {rotuloPrecoHistorico("Últ", resumo.ultimo_valor, resumo.unidade_base)}
              </Etiqueta>
              <Etiqueta variante="neutra">
                {rotuloPrecoHistorico("Méd", resumo.valor_medio, resumo.unidade_base)}
              </Etiqueta>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="text-muted-foreground text-[11px]">Subtotal</span>
        <span className="text-card-foreground text-sm font-semibold">
          {formatarReaisOuTraco(linha.valorItem)}
        </span>
        <Botao
          type="button"
          variante="secundario"
          tamanho="sm"
          onClick={aoDesfazer}
          aria-label={`Desfazer a compra de ${linha.nome}`}
        >
          Desfazer
        </Botao>
      </div>
    </Cartao>
  );
}
