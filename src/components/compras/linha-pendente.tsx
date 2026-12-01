"use client";

import { Campo } from "@/components/forms/campo";
import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import {
  conteudoNumerico,
  dicaConteudo,
  rotuloEmbalagem,
  rotuloQuantidade,
  usaConteudo,
  type LinhaItemCompra,
} from "@/domain/comprar-compra";
import { formatarReaisOuTraco } from "@/domain/formato-moeda";
import { digitosParaCampo } from "@/domain/valor-monetario";

type Props = {
  linha: LinhaItemCompra;
  /** Dígitos do valor digitado, sem separador. */
  valor: string;
  conteudo: string;
  comprando: boolean;
  podeComprar: boolean;
  aoAlterarValor: (texto: string) => void;
  aoAlterarConteudo: (texto: string) => void;
  aoComprar: () => void;
};

// Item pendente com o campo de valor e a ação de comprar.
// O conteúdo da embalagem só aparece quando o produto é medido por peso ou volume,
// porque em unidade avulsa ele é sempre 1 e só ocuparia espaço.
export function LinhaPendente({
  linha,
  valor,
  conteudo,
  comprando,
  podeComprar,
  aoAlterarValor,
  aoAlterarConteudo,
  aoComprar,
}: Props) {
  const conteudoNumero = conteudoNumerico(conteudo);
  const etiquetaEmbalagem =
    conteudoNumero === null ? null : rotuloEmbalagem(conteudoNumero, linha.unidade);

  return (
    <Cartao className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-card-foreground truncate text-sm font-medium">{linha.nome}</span>

          <div className="flex flex-wrap items-center gap-1.5">
            <Etiqueta variante="neutra">{rotuloQuantidade(linha)}</Etiqueta>
            {etiquetaEmbalagem && <Etiqueta variante="neutra">{etiquetaEmbalagem}</Etiqueta>}
            {linha.marca && <Etiqueta variante="neutra">{linha.marca}</Etiqueta>}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end">
          <span className="text-muted-foreground text-[11px]">Subtotal</span>
          <span className="text-card-foreground text-sm font-semibold">
            {formatarReaisOuTraco(linha.valorItem)}
          </span>
        </div>
      </div>

      {usaConteudo(linha.unidade) && (
        <Campo
          rotulo="Conteúdo da embalagem"
          inputMode="decimal"
          value={conteudo}
          onChange={(evento) => aoAlterarConteudo(evento.target.value)}
          dica={dicaConteudo(linha.unidade)}
          maxLength={8}
          autoComplete="off"
        />
      )}

      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Campo
            rotulo="Valor encontrado"
            inputMode="numeric"
            value={digitosParaCampo(valor)}
            onChange={(evento) => aoAlterarValor(evento.target.value)}
            placeholder="0,00"
            dica="Valor pago por unidade"
            maxLength={12}
            autoComplete="off"
          />
        </div>

        <Botao
          type="button"
          onClick={aoComprar}
          disabled={!podeComprar}
          carregando={comprando}
          className="shrink-0"
        >
          Comprar
        </Botao>
      </div>
    </Cartao>
  );
}