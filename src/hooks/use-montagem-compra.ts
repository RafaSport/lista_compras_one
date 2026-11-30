"use client";
/** Estado e ações da montagem: seleção, quantidade e salvamento. */
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  contarMarcados,
  montarLinhas,
  podeSalvar as podeSalvarLinhas,
  primeiraQuantidadeInvalida,
  quantidadeNumerica,
  type LinhaMontagem,
} from "../domain/montar-compra";
import { mensagemDeErro } from "../local-db/erros";
import type { LinhaMontagemEntrada } from "../local-db/repositories/montagem";
import type { Compra, ItemCompra, ItemLista, Produto } from "../types/banco-local";
import { useEscritaMontagem } from "./use-escrita-montagem";

/** Formato consumido pelo AvisoCentral. */
type Aviso = { texto: string; chave: number };

type Props = {
  usuarioId: string;
  compra: Compra;
  itensLista: ItemLista[];
  itensCompra: ItemCompra[];
  produtos: Produto[];
};

export function useMontagemCompra({
  usuarioId,
  compra,
  itensLista,
  itensCompra,
  produtos,
}: Props) {
  const router = useRouter();
  const escrita = useEscritaMontagem(usuarioId);

  // O componente só monta com os dados prontos, então o estado nasce correto.
  const [linhas, definirLinhas] = useState<LinhaMontagem[]>(() =>
    montarLinhas(itensLista, itensCompra, produtos),
  );
  const [confirmando, definirConfirmando] = useState(false);
  const [salvando, definirSalvando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const selecionados = contarMarcados(linhas);
  const total = linhas.length;
  const liberado = podeSalvarLinhas(linhas) && !salvando;

  function mostrarAviso(texto: string) {
    definirAviso({ texto, chave: Date.now() });
  }

  function alterar(produtoId: string, parcial: Partial<LinhaMontagem>) {
    definirLinhas((atuais) =>
      atuais.map((linha) => (linha.produtoId === produtoId ? { ...linha, ...parcial } : linha)),
    );
  }

  function alternar(produtoId: string) {
    const linha = linhas.find((candidata) => candidata.produtoId === produtoId);
    if (!linha) return;

    alterar(produtoId, {
      marcado: !linha.marcado,
      // Ao marcar, volta à quantidade padrão: um ajuste antigo não deve reaparecer.
      quantidade: linha.marcado ? linha.quantidade : String(linha.quantidadePadrao),
    });
  }

  function alterarQuantidade(produtoId: string, quantidade: string) {
    alterar(produtoId, { quantidade });
  }

  /** Valida e abre a confirmação. */
  function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    const invalida = primeiraQuantidadeInvalida(linhas);
    if (invalida) {
      mostrarAviso(`Informe uma quantidade válida para ${invalida}.`);
      return;
    }

    if (!podeSalvarLinhas(linhas)) {
      mostrarAviso("Selecione ao menos um item para levar ao mercado.");
      return;
    }

    definirConfirmando(true);
  }

  async function salvar() {
    definirSalvando(true);

    try {
      const entradas: LinhaMontagemEntrada[] = linhas.map((linha) => ({
        produtoId: linha.produtoId,
        unidade: linha.unidade,
        quantidade: quantidadeNumerica(linha.quantidade) ?? linha.quantidadePadrao,
        marcado: linha.marcado,
        marca: linha.marca,
        observacao: linha.observacao,
      }));

      await escrita.salvar(compra.id, entradas);
      definirConfirmando(false);
      router.replace("/compras");
    } catch (causa) {
      definirConfirmando(false);
      definirSalvando(false);
      mostrarAviso(mensagemDeErro(causa, "Não foi possível salvar a montagem."));
    }
  }

  return {
    linhas,
    selecionados,
    total,
    liberado,
    alternar,
    alterarQuantidade,
    enviar,
    salvar,
    confirmando,
    cancelarConfirmacao: () => definirConfirmando(false),
    salvando,
    aviso,
    fecharAviso: () => definirAviso(null),
  };
}