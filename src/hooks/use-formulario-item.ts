"use client";
/**
 * Estado e regras do formulário de item padrão da lista, no cadastro e na edição.
 * A tela apenas desenha; quem decide é este hook.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  MINIMO_DESCRICAO,
  OPCOES_UNIDADE,
  VALORES_VAZIOS,
  descricaoSuficiente,
  itemJaEstaNaLista,
  produtoCorrespondente,
  quantidadeOuPadrao,
  unidadeValida,
  valoresIniciaisDoItem,
  type ValoresItem,
} from "../domain/item-lista";
import { tipoMedidaDaUnidade } from "../domain/tipo-medida-da-unidade";
import { ehDuplicidade, mensagemDeErro } from "../local-db/erros";
import { esquemaItemLista } from "../schemas/itens-lista";
import type {
  Atualizacao,
  DadosItemLista,
  DadosProduto,
  ItemLista,
  Produto,
  TipoLista,
} from "../types/banco-local";

/** Dados já carregados que o formulário consome. */
export type DadosFormularioItem = {
  tipoListaId: string;
  lista: TipoLista;
  itens: ItemLista[];
  produtos: Produto[];
  itemAtual?: ItemLista;
  criarProduto: (entrada: DadosProduto) => Promise<Produto>;
  criarItem: (entrada: DadosItemLista) => Promise<ItemLista>;
  atualizarItem: (entrada: Atualizacao<DadosItemLista>) => Promise<ItemLista>;
};

/** Formato consumido pelo AvisoCentral. */
type Aviso = { texto: string; chave: number };

export function useFormularioItem(dados: DadosFormularioItem) {
  const router = useRouter();
  const { tipoListaId, lista, itens, produtos, itemAtual } = dados;

  // Inicialização preguiçosa: o componente só monta com os dados prontos,
  // então na edição o formulário já nasce preenchido.
  const [valores, definirValores] = useState<ValoresItem>(() =>
    valoresIniciaisDoItem(itemAtual, produtos),
  );
  const [confirmando, definirConfirmando] = useState(false);
  const [salvando, definirSalvando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const editando = Boolean(itemAtual);
  const quantidadePadrao = quantidadeOuPadrao(valores.quantidade);

  function alterar(parcial: Partial<ValoresItem>) {
    definirValores((atual) => ({ ...atual, ...parcial }));
  }

  const definirDescricao = (descricao: string) => alterar({ descricao });
  const definirQuantidade = (quantidade: string) => alterar({ quantidade });
  const definirObservacao = (observacao: string) => alterar({ observacao });

  function mostrarAviso(texto: string) {
    definirAviso({ texto, chave: Date.now() });
  }

  // Ressincroniza o formulário quando o item alvo muda de fato.
  // Ajuste durante a renderização, comparando com o id anterior: sem efeito,
  // não há renderização em cascata. Depende só do id, então uma atualização
  // no banco não apaga o que está sendo digitado, e o caso de o item chegar
  // depois da montagem continua coberto.
  const [idDoItemAnterior, definirIdDoItemAnterior] = useState(itemAtual?.id);

  if (itemAtual?.id !== idDoItemAnterior) {
    definirIdDoItemAnterior(itemAtual?.id);
    definirValores(valoresIniciaisDoItem(itemAtual, produtos));
  }

  const validacao = esquemaItemLista.safeParse({
    descricao: valores.descricao,
    observacao: valores.observacao,
    unidade: valores.unidade,
    quantidade_padrao: valores.quantidade,
  });

  const podeSalvar = validacao.success && descricaoSuficiente(valores.descricao);

  function alterarUnidade(valor: string) {
    if (unidadeValida(valor)) alterar({ unidade: valor });
  }

  /**
   * A descrição é o nome do produto. Reaproveita o produto com o mesmo nome e
   * a mesma medida; só cria quando não existe. Nunca renomeia um produto
   * existente, porque ele é compartilhado com as outras listas.
   */
  async function resolverProdutoId(nome: string): Promise<string> {
    const existente = produtoCorrespondente(produtos, nome, valores.unidade);
    if (existente) return existente.id;

    try {
      const criado = await dados.criarProduto({
        nome,
        tipoMedida: tipoMedidaDaUnidade(valores.unidade),
      });
      return criado.id;
    } catch (causa) {
      // Conflito de produto não é item duplicado. Traduzir aqui evita que a
      // tela mande o usuário procurar o problema na lista, onde ele não está.
      if (ehDuplicidade(causa)) {
        throw new Error(
          `Não foi possível cadastrar "${nome}": já existe um produto com esse nome e essa medida.`,
        );
      }
      throw causa;
    }
  }

  /** Valida, barra duplicidade e abre a confirmação. */
  function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    if (!podeSalvar) {
      mostrarAviso(
        validacao.success
          ? `Use ao menos ${MINIMO_DESCRICAO} caracteres na descrição.`
          : (validacao.error.issues[0]?.message ?? "Confira os dados do item."),
      );
      return;
    }

    // Na edição, o próprio item não conta como duplicado.
    // A unidade entra na comparação para não colidir com o mesmo nome em outra medida.
    if (itemJaEstaNaLista(itens, produtos, valores.descricao, itemAtual?.id, valores.unidade)) {
      mostrarAviso(`${valores.descricao.trim()} já está nesta lista.`);
      // Ao criar, limpa para o usuário digitar outro item.
      // Ao editar, preserva o texto para ele corrigir.
      if (!editando) definirValores(VALORES_VAZIOS);
      return;
    }

    definirConfirmando(true);
  }

  /** Grava o item já confirmado pelo usuário. */
  async function salvar() {
    definirSalvando(true);
    try {
      const entrada: DadosItemLista = {
        tipoListaId,
        produtoId: await resolverProdutoId(valores.descricao.trim()),
        quantidadePadrao,
        unidadePadrao: valores.unidade,
        observacao: valores.observacao.trim() || undefined,
      };
      if (itemAtual) {
        await dados.atualizarItem({ id: itemAtual.id, dados: entrada });
      } else {
        await dados.criarItem(entrada);
      }
      definirConfirmando(false);
      // Limpa antes de navegar: se a transição for abortada por um re-render
      // da consulta reativa, o formulário não reabre com o item anterior.
      if (!itemAtual) definirValores(VALORES_VAZIOS);
      // Recuar remove a entrada empilhada pelo link "+ Novo". Trocar por replace
      // deixava uma cópia da lista no histórico a cada item salvo, e o voltar
      // passava a exigir N+1 toques.
      if (window.history.length > 1) {
        router.back();
      } else {
        // URL aberta direto no formulário: não há entrada anterior no app.
        router.replace(`/listas/${tipoListaId}`);
      }
    } catch (causa) {
      definirConfirmando(false);
      // Duas abas podem gravar ao mesmo tempo: o item entrou entre a checagem e a escrita.
      if (ehDuplicidade(causa)) {
        mostrarAviso(`${valores.descricao.trim()} já está nesta lista.`);
        if (!editando) definirValores(VALORES_VAZIOS);
        return;
      }
      mostrarAviso(mensagemDeErro(causa, "Não foi possível salvar o item."));
    } finally {
      // Sempre libera o botão, mesmo quando a navegação não conclui.
      definirSalvando(false);
    }
  }

  return {
    lista,
    editando,
    valores,
    definirDescricao,
    alterarUnidade,
    definirQuantidade,
    definirObservacao,
    opcoesUnidade: OPCOES_UNIDADE,
    podeSalvar,
    quantidadePadrao,
    enviar,
    salvar,
    confirmando,
    cancelarConfirmacao: () => definirConfirmando(false),
    salvando,
    aviso,
    fecharAviso: () => definirAviso(null),
  };
}
