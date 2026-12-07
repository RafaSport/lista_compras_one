"use client";

import { Campo } from "@/components/forms/campo";
import { Botao } from "@/components/ui/botao";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta, EtiquetaAcao } from "@/components/ui/etiqueta";
import { rotuloPacote, rotuloQuantidade, type LinhaItemCompra } from "@/domain/comprar-compra";
import { digitosParaCampo } from "@/domain/valor-monetario";

type Props = {
  linha: LinhaItemCompra;
  /** Dígitos do valor digitado, sem separador. */
  valor: string;
  comprando: boolean;
  podeComprar: boolean;
  aoAlterarValor: (texto: string) => void;
  aoEditar: () => void;
  aoComprar: () => void;
  aoExcluir: () => void;
};

// Item pendente. Nome em destaque, quantidade e embalagem em etiquetas
// acionáveis e o valor ao lado do botão, sem texto auxiliar.
export function LinhaPendente({
  linha,
  valor,
  comprando,
  podeComprar,
  aoAlterarValor,
  aoEditar,
  aoComprar,
  aoExcluir,
}: Props) {
  return (
    <Cartao className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-card-foreground min-w-0 flex-1 truncate text-base font-semibold">
          {linha.nome}
        </span>
        {linha.marca && <Etiqueta variante="neutra">{linha.marca}</Etiqueta>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaAcao
          variante="neutra"
          rotuloAcao={`Alterar quantidade e embalagem de ${linha.nome}`}
          onClick={aoEditar}
        >
          {rotuloQuantidade(linha.quantidade)}
        </EtiquetaAcao>

        <EtiquetaAcao
          variante="neutra"
          rotuloAcao={`Alterar embalagem de ${linha.nome}`}
          onClick={aoEditar}
        >
          {rotuloPacote(linha.conteudo, linha.unidade)}
        </EtiquetaAcao>
      </div>

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Campo
            rotulo="Valor"
            inputMode="numeric"
            value={digitosParaCampo(valor)}
            onChange={(evento) => aoAlterarValor(evento.target.value)}
            placeholder="0,00"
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

        <Botao
          type="button"
          variante="fantasma"
          onClick={aoExcluir}
          aria-label={`Excluir ${linha.nome} da compra`}
          className="text-destructive hover:bg-destructive/10 h-11 w-11 shrink-0 px-0"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
        </Botao>
      </div>
    </Cartao>
  );
}
