"use client";
/** Estado e ações para registrar o preço de um item no mercado. */
import { useState } from "react";

import { conteudoNumerico, usaConteudo } from "../domain/comprar-compra";
import { centavosDaDigitacao, mascararValor } from "../domain/valor-monetario";
import { mensagemDeErro } from "../local-db/erros";
import type { ItemCompra } from "../types/banco-local";
import type { AcoesItemCompra } from "./use-dados-comprar";

/** Formato consumido pelo AvisoCentral. */
type Aviso = { texto: string; chave: number };

type Props = {
  acoes: AcoesItemCompra;
  nomeDoProduto: (produtoId: string) => string;
};

export function useComprarCompra({ acoes, nomeDoProduto }: Props) {
  // O valor digitado é guardado como dígitos, e não como texto formatado,
  // para a máscara não depender do cursor do campo.
  const [valores, definirValores] = useState<Record<string, string>>({});
  const [conteudos, definirConteudos] = useState<Record<string, string>>({});
  const [comprandoId, definirComprandoId] = useState<string | null>(null);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  function valorDoItem(itemId: string): string {
    return valores[itemId] ?? "";
  }

  function conteudoDoItem(item: ItemCompra): string {
    return conteudos[item.id] ?? String(item.conteudo);
  }

  function alterarValor(itemId: string, texto: string) {
    definirValores((atuais) => ({ ...atuais, [itemId]: mascararValor(texto) }));
  }

  function alterarConteudo(itemId: string, texto: string) {
    definirConteudos((atuais) => ({ ...atuais, [itemId]: texto.replace(/[^\d,.]/g, "") }));
  }

  function podeComprar(item: ItemCompra): boolean {
    const centavos = centavosDaDigitacao(valorDoItem(item.id));
    if (centavos === null || centavos <= 0) return false;
    if (!usaConteudo(item.unidade)) return true;

    return conteudoNumerico(conteudoDoItem(item)) !== null;
  }

  function limparItem(itemId: string) {
    definirValores((atuais) => {
      const proximos = { ...atuais };
      delete proximos[itemId];
      return proximos;
    });
    definirConteudos((atuais) => {
      const proximos = { ...atuais };
      delete proximos[itemId];
      return proximos;
    });
  }

  async function comprar(item: ItemCompra) {
    const centavos = centavosDaDigitacao(valorDoItem(item.id));
    if (centavos === null || centavos <= 0) {
      definirAviso({
        texto: `Informe o valor pago em ${nomeDoProduto(item.produto_id)}.`,
        chave: Date.now(),
      });
      return;
    }

    definirComprandoId(item.id);

    try {
      if (usaConteudo(item.unidade)) {
        const conteudo = conteudoNumerico(conteudoDoItem(item));
        if (conteudo === null) throw new Error("Informe o conteúdo da embalagem.");

        // O preço por unidade base é calculado a partir do conteúdo já gravado,
        // então ele precisa ser atualizado antes de registrar a compra.
        if (conteudo !== item.conteudo) {
          await acoes.atualizar({
            id: item.id,
            dados: {
              quantidade: item.quantidade,
              unidade: item.unidade,
              embalagem: item.embalagem,
              conteudo,
              marca: item.marca,
              observacao: item.observacao,
            },
          });
        }
      }

      await acoes.comprar({ itemId: item.id, valorUnitario: centavos });
      limparItem(item.id);
    } catch (causa) {
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível registrar o preço do item."),
        chave: Date.now(),
      });
    } finally {
      definirComprandoId(null);
    }
  }

  return {
    valorDoItem,
    conteudoDoItem,
    alterarValor,
    alterarConteudo,
    podeComprar,
    comprar,
    comprandoId,
    aviso,
    fecharAviso: () => definirAviso(null),
  };
}