"use client";
/**
 * Estado e regras do formulário de item padrão da lista.
 * A tela apenas desenha; quem decide é este hook.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  MINIMO_DESCRICAO,
  OPCOES_UNIDADE,
  descricaoSuficiente,
  itemJaEstaNaLista,
  produtoCorrespondente,
  quantidadeOuPadrao,
  unidadeValida,
  type Unidade,
} from "../domain/item-lista";
import { tipoMedidaDaUnidade } from "../domain/tipo-medida-da-unidade";
import { ehDuplicidade, mensagemDeErro } from "../local-db/erros";
import { esquemaItemLista } from "../schemas/itens-lista";
import { useEstadoInicial } from "./use-estado-inicial";
import { useItensLista } from "./use-itens-lista";
import { useProdutos } from "./use-produtos";
import { useTiposLista } from "./use-tipos-lista";

/** Formato consumido pelo AvisoCentral. */
type Aviso = { texto: string; chave: number };

const UNIDADE_PADRAO: Unidade = "un";
const QUANTIDADE_PADRAO = "1";

export function useFormularioItem(usuarioId: string, tipoListaId: string) {
  const router = useRouter();

  const { dados: tipos, carregando: carregandoTipos } = useTiposLista(usuarioId);
  const { dados: produtos, criar: criarProduto } = useProdutos(usuarioId);
  const { dados: itens, criar: criarItem } = useItensLista(usuarioId, tipoListaId);

  const [descricao, definirDescricao] = useState("");
  const [unidade, definirUnidade] = useState<Unidade>(UNIDADE_PADRAO);
  const [quantidade, definirQuantidade] = useState(QUANTIDADE_PADRAO);
  const [observacao, definirObservacao] = useState("");
  const [confirmando, definirConfirmando] = useState(false);
  const [salvando, definirSalvando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const lista = tipos.find((tipo) => tipo.id === tipoListaId);
  const quantidadePadrao = quantidadeOuPadrao(quantidade);

  function mostrarAviso(texto: string) {
    definirAviso({ texto, chave: Date.now() });
  }

  function limpar() {
    definirDescricao("");
    definirUnidade(UNIDADE_PADRAO);
    definirQuantidade(QUANTIDADE_PADRAO);
    definirObservacao("");
  }

  // Devolve o formulário ao estado inicial ao sair da tela.
  useEstadoInicial(() => {
    limpar();
    definirConfirmando(false);
    definirSalvando(false);
    definirAviso(null);
  });

  const validacao = esquemaItemLista.safeParse({
    descricao,
    observacao,
    unidade,
    quantidade_padrao: quantidade,
  });

  const podeAdicionar = validacao.success && descricaoSuficiente(descricao);

  function alterarUnidade(valor: string) {
    if (unidadeValida(valor)) definirUnidade(valor);
  }

  /** Valida, barra duplicidade e abre a confirmação. */
  function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    if (!podeAdicionar) {
      mostrarAviso(
        validacao.success
          ? `Use ao menos ${MINIMO_DESCRICAO} caracteres na descrição.`
          : (validacao.error.issues[0]?.message ?? "Confira os dados do item."),
      );
      return;
    }

    if (itemJaEstaNaLista(itens, produtos, descricao)) {
      mostrarAviso(`${descricao.trim()} já está nesta lista.`);
      limpar();
      return;
    }

    definirConfirmando(true);
  }

  /** Grava o item já confirmado pelo usuário. */
  async function adicionar() {
    definirSalvando(true);

    try {
      const nome = descricao.trim();
      const existente = produtoCorrespondente(produtos, nome, unidade);
      const produtoId = existente
        ? existente.id
        : (await criarProduto({ nome, tipoMedida: tipoMedidaDaUnidade(unidade) })).id;

      await criarItem({
        tipoListaId,
        produtoId,
        quantidadePadrao,
        unidadePadrao: unidade,
        observacao: observacao.trim() || undefined,
      });

      definirConfirmando(false);
      // replace: o formulário não fica no histórico.
      router.replace(`/listas/${tipoListaId}`);
    } catch (causa) {
      definirConfirmando(false);
      definirSalvando(false);

      // Duas abas podem gravar ao mesmo tempo: o item entrou entre a checagem e a escrita.
      if (ehDuplicidade(causa)) {
        mostrarAviso(`${descricao.trim()} já está nesta lista.`);
        limpar();
        return;
      }

      mostrarAviso(mensagemDeErro(causa, "Não foi possível adicionar o item."));
    }
  }

  return {
    lista,
    carregando: carregandoTipos,
    descricao,
    definirDescricao,
    unidade,
    alterarUnidade,
    quantidade,
    definirQuantidade,
    observacao,
    definirObservacao,
    opcoesUnidade: OPCOES_UNIDADE,
    podeAdicionar,
    quantidadePadrao,
    enviar,
    adicionar,
    confirmando,
    cancelarConfirmacao: () => definirConfirmando(false),
    salvando,
    aviso,
    fecharAviso: () => definirAviso(null),
  };
}