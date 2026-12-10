"use client";

/**
 * Estado e regras da tela de nova compra: escolher mercado, escolher lista e criar.
 * A tela apenas desenha. Cadastro e exclusão de mercado ficam na aba Mercados.
 */
import { useRouter } from "next/navigation";
import { useState } from "react";
import { podeCriarCompra, podeEscolherLista, type PassoNovaCompra } from "../domain/nova-compra";
import { mensagemDeErro } from "../local-db/erros";
import { useCompras } from "./use-compras";
import { useContagemItensLista } from "./use-contagem-itens-lista";
import { useEstadoInicial } from "./use-estado-inicial";
import { useSupermercados } from "./use-supermercados";
import { useTiposLista } from "./use-tipos-lista";

type Aviso = { texto: string; chave: number };
type VarianteAviso = "erro" | "sucesso";

export function useNovaCompra(usuarioId: string) {
  const router = useRouter();
  const mercados = useSupermercados(usuarioId);
  const listas = useTiposLista(usuarioId);
  const contagens = useContagemItensLista(usuarioId);
  const compras = useCompras(usuarioId);

  const [passo, definirPasso] = useState<PassoNovaCompra>("mercado");
  const [mercadoId, definirMercadoId] = useState<string | null>(null);
  const [tipoListaId, definirTipoListaId] = useState<string | null>(null);
  const [criando, definirCriando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);
  const [varianteAviso, definirVarianteAviso] = useState<VarianteAviso>("erro");

  const mercadoSelecionado = mercados.dados.find((mercado) => mercado.id === mercadoId);

  // Se o mercado escolhido sumir (excluído em outra aba), o fluxo volta ao passo 1.
  const passoEfetivo: PassoNovaCompra = mercadoSelecionado ? passo : "mercado";

  function mostrarAviso(texto: string, variante: VarianteAviso) {
    definirVarianteAviso(variante);
    definirAviso({ texto, chave: Date.now() });
  }

  // Devolve o formulário ao estado inicial ao sair da tela.
  useEstadoInicial(() => {
    definirPasso("mercado");
    definirMercadoId(null);
    definirTipoListaId(null);
    definirCriando(false);
    definirAviso(null);
  });

  function selecionarMercado(id: string) {
    definirMercadoId(id);
  }

  function selecionarLista(id: string) {
    definirTipoListaId(id);
  }

  function avancar() {
    if (!podeEscolherLista(mercadoId)) return;
    definirPasso("lista");
  }

  function voltarParaMercados() {
    definirPasso("mercado");
  }

  async function criarCompra() {
    if (!podeCriarCompra(mercadoId, tipoListaId) || criando) return;
    if (!mercadoId || !tipoListaId) return;
    definirCriando(true);
    try {
      await compras.criar({ supermercadoId: mercadoId, tipoListaId });
      // A compra nasce em montagem: segue direto para a montagem dos itens.
      router.replace("/compras");
    } catch (causa) {
      definirCriando(false);
      mostrarAviso(mensagemDeErro(causa, "Não foi possível criar a compra."), "erro");
    }
  }

  return {
    passo: passoEfetivo,
    mercadoId,
    tipoListaId,
    mercadoSelecionado,
    mercados: mercados.dados,
    listas: listas.dados,
    contagens: contagens.dados,
    carregando: mercados.carregando || listas.carregando || contagens.carregando,
    erro: mercados.erro ?? listas.erro ?? null,
    podeAvancar: podeEscolherLista(mercadoId),
    podeCriar: podeCriarCompra(mercadoId, tipoListaId) && !criando,
    criando,
    selecionarMercado,
    selecionarLista,
    avancar,
    voltarParaMercados,
    criarCompra,
    aviso,
    varianteAviso,
    fecharAviso: () => definirAviso(null),
  };
}
