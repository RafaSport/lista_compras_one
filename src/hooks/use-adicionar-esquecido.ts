"use client";
/**
 * Estado do diálogo "Adicionar item esquecido".
 *
 * Os candidatos são derivados, nunca guardados: todo item da lista cujo produto
 * ainda não entrou nesta compra. Incluir, incluir todos e excluir com a lixeira
 * se refletem sozinhos, sem estado paralelo para sincronizar.
 */
import { useState } from "react";
import { mensagemDeErro } from "../local-db/erros";
import type { ItemCompra, ItemLista } from "../types/banco-local";
import type { AcoesItemCompra } from "./use-dados-comprar";

type Aviso = { texto: string; chave: number };

type Props = {
  compraId: string;
  itensLista: ItemLista[];
  itensCompra: ItemCompra[];
  acoes: AcoesItemCompra;
};

export function useAdicionarEsquecido({ compraId, itensLista, itensCompra, acoes }: Props) {
  const [aberto, definirAberto] = useState(false);
  const [selecionados, definirSelecionados] = useState<string[]>([]);
  const [salvando, definirSalvando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const naCompra = new Set(itensCompra.map((item) => item.produto_id));
  const candidatos = itensLista.filter((item) => !naCompra.has(item.produto_id));

  function abrir() {
    definirSelecionados([]);
    definirAberto(true);
  }

  function fechar() {
    if (salvando) return;
    definirAberto(false);
    definirSelecionados([]);
  }

  function alternar(itemListaId: string) {
    definirSelecionados((atuais) =>
      atuais.includes(itemListaId)
        ? atuais.filter((id) => id !== itemListaId)
        : [...atuais, itemListaId],
    );
  }

  async function adicionar() {
    if (selecionados.length === 0) return;
    const escolhidos = candidatos.filter((item) => selecionados.includes(item.id));
    definirSalvando(true);
    try {
      for (const item of escolhidos) {
        await acoes.adicionar({
          compraId,
          produtoId: item.produto_id,
          quantidade: item.quantidade_padrao,
          unidade: item.unidade_padrao,
          // O item da lista não guarda tamanho de embalagem. Um é o valor que
          // não zera o preço por unidade base; o mercado ajusta na tela.
          conteudo: 1,
          marca: item.marca,
          observacao: item.observacao,
        });
      }
      definirAberto(false);
      definirSelecionados([]);
    } catch (causa) {
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível adicionar os itens."),
        chave: Date.now(),
      });
    } finally {
      definirSalvando(false);
    }
  }

  return {
    aberto,
    abrir,
    fechar,
    candidatos,
    // O botão só abre quando há item da lista fora da compra.
    podeAbrir: candidatos.length > 0,
    selecionados,
    alternar,
    podeAdicionar: selecionados.length > 0,
    adicionar,
    salvando,
    aviso,
    fecharAviso: () => definirAviso(null),
  };
}
