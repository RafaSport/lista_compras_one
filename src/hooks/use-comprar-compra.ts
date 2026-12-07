"use client";
/** Estado e ações da compra no mercado: registrar preço, ajustar e desfazer item. */
import { useState } from "react";

import { conteudoNumerico, usaConteudo } from "../domain/comprar-compra";
import { quantidadeNumerica } from "../domain/montar-compra";
import { centavosDaDigitacao, mascararValor } from "../domain/valor-monetario";
import { mensagemDeErro } from "../local-db/erros";
import type { ItemCompra, Produto } from "../types/banco-local";
import type { AcoesItemCompra } from "./use-dados-comprar";

/** Formato consumido pelo AvisoCentral. */
type Aviso = { texto: string; chave: number };

type Props = {
  acoes: AcoesItemCompra;
  produtos: Produto[];
};

export function useComprarCompra({ acoes, produtos }: Props) {
  const produtosPorId = new Map(produtos.map((produto) => [produto.id, produto]));

  const [valores, definirValores] = useState<Record<string, string>>({});
  const [comprandoId, definirComprandoId] = useState<string | null>(null);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  // Item aberto no diálogo de quantidade e embalagem.
  const [editando, definirEditando] = useState<ItemCompra | null>(null);
  const [quantidadeEdicao, definirQuantidadeEdicao] = useState("");
  const [conteudoEdicao, definirConteudoEdicao] = useState("");
  const [unidadeEdicao, definirUnidadeEdicao] = useState<ItemCompra["unidade"]>("un");
  const [salvandoEdicao, definirSalvandoEdicao] = useState(false);

  // Item aguardando confirmação para voltar a pendente.
  const [desfazendo, definirDesfazendo] = useState<ItemCompra | null>(null);

  // Item pendente aguardando confirmação de exclusão.
  const [excluindo, definirExcluindo] = useState<ItemCompra | null>(null);
  const [salvandoExclusao, definirSalvandoExclusao] = useState(false);

  function avisar(texto: string) {
    definirAviso({ texto, chave: Date.now() });
  }

  function nomeDoProduto(produtoId: string): string {
    return produtosPorId.get(produtoId)?.nome ?? "produto removido";
  }

  function tipoMedidaDoProduto(produtoId: string): Produto["tipo_medida"] {
    return produtosPorId.get(produtoId)?.tipo_medida ?? "unidade";
  }

  // O valor digitado é guardado como dígitos, e não como texto formatado,
  // para a máscara não depender da posição do cursor.
  function valorDoItem(itemId: string): string {
    return valores[itemId] ?? "";
  }

  function alterarValor(itemId: string, texto: string) {
    definirValores((atuais) => ({ ...atuais, [itemId]: mascararValor(texto) }));
  }

  function limparValor(itemId: string) {
    definirValores((atuais) => {
      const proximos = { ...atuais };
      delete proximos[itemId];
      return proximos;
    });
  }

  function podeComprar(item: ItemCompra): boolean {
    const centavos = centavosDaDigitacao(valorDoItem(item.id));
    if (centavos === null || centavos <= 0) return false;

    // Com conteúdo zero o preço por unidade base seria divisão por zero.
    return item.conteudo > 0;
  }

  async function comprar(item: ItemCompra) {
    const centavos = centavosDaDigitacao(valorDoItem(item.id));
    if (centavos === null || centavos <= 0) {
      avisar(`Informe o valor pago em ${nomeDoProduto(item.produto_id)}.`);
      return;
    }

    definirComprandoId(item.id);
    try {
      await acoes.comprar({ itemId: item.id, valorUnitario: centavos });
      limparValor(item.id);
    } catch (causa) {
      avisar(mensagemDeErro(causa, "Não foi possível registrar o preço do item."));
    } finally {
      definirComprandoId(null);
    }
  }

  function abrirEdicao(item: ItemCompra) {
    definirEditando(item);
    definirQuantidadeEdicao(String(item.quantidade));
    definirConteudoEdicao(String(item.conteudo));
    definirUnidadeEdicao(item.unidade);
  }

  function fecharEdicao() {
    if (salvandoEdicao) return;
    definirEditando(null);
  }

  async function confirmarEdicao() {
    if (!editando) return;

    const quantidade = quantidadeNumerica(quantidadeEdicao);
    if (quantidade === null) {
      avisar("Informe uma quantidade maior que zero.");
      return;
    }

    const conteudo = usaConteudo(unidadeEdicao) ? conteudoNumerico(conteudoEdicao) : 1;
    if (conteudo === null) {
      avisar("Informe o tamanho da embalagem.");
      return;
    }

    definirSalvandoEdicao(true);
    try {
      await acoes.atualizar({
        id: editando.id,
        dados: {
          quantidade,
          unidade: unidadeEdicao,
          embalagem: editando.embalagem,
          conteudo,
          marca: editando.marca,
          observacao: editando.observacao,
        },
      });
      definirEditando(null);
    } catch (causa) {
      avisar(mensagemDeErro(causa, "Não foi possível alterar o item."));
    } finally {
      definirSalvandoEdicao(false);
    }
  }

  function pedirDesfazer(item: ItemCompra) {
    definirDesfazendo(item);
  }

  function cancelarDesfazer() {
    definirDesfazendo(null);
  }

  async function confirmarDesfazer() {
    if (!desfazendo) return;
    const item = desfazendo;

    definirComprandoId(item.id);
    try {
      await acoes.desfazer({ itemId: item.id });

      // O desfazer limpa valor_item, mas mantém valor_unitario. Aproveitar esse
      // valor no campo evita redigitar o preço caso a compra seja refeita.
      if (item.valor_unitario !== null) {
        definirValores((atuais) => ({ ...atuais, [item.id]: String(item.valor_unitario) }));
      }

      definirDesfazendo(null);
    } catch (causa) {
      avisar(mensagemDeErro(causa, "Não foi possível desfazer a compra do item."));
    } finally {
      definirComprandoId(null);
    }
  }

  function pedirExcluir(item: ItemCompra) {
    definirExcluindo(item);
  }

  function cancelarExcluir() {
    if (salvandoExclusao) return;
    definirExcluindo(null);
  }

  async function confirmarExcluir() {
    if (!excluindo) return;
    const item = excluindo;
    definirSalvandoExclusao(true);
    try {
      await acoes.excluir({ itemId: item.id });
      limparValor(item.id);
      definirExcluindo(null);
    } catch (causa) {
      avisar(mensagemDeErro(causa, "Não foi possível excluir o item."));
    } finally {
      definirSalvandoExclusao(false);
    }
  }

  return {
    valorDoItem,
    alterarValor,
    podeComprar,
    comprar,
    comprandoId,
    abrirEdicao,
    editando,
    tipoMedidaDoProduto,
    quantidadeEdicao,
    conteudoEdicao,
    unidadeEdicao,
    alterarQuantidadeEdicao: definirQuantidadeEdicao,
    alterarConteudoEdicao: definirConteudoEdicao,
    alterarUnidadeEdicao: definirUnidadeEdicao,
    confirmarEdicao,
    fecharEdicao,
    salvandoEdicao,
    pedirDesfazer,
    desfazendo,
    removendo: desfazendo !== null && comprandoId === desfazendo.id,
    confirmarDesfazer,
    cancelarDesfazer,
    aviso,
    pedirExcluir,
    excluindo,
    salvandoExclusao,
    confirmarExcluir,
    cancelarExcluir,
    fecharAviso: () => definirAviso(null),
  };
}
