"use client";
/** Reúne compra, itens da lista, itens da compra e cadastros para a montagem. */
import { useCompras } from "./use-compras";
import { useItensCompra } from "./use-itens-compra";
import { useItensLista } from "./use-itens-lista";
import { useProdutos } from "./use-produtos";
import { useSupermercados } from "./use-supermercados";
import { useTiposLista } from "./use-tipos-lista";

export function useDadosMontagem(usuarioId: string, compraId: string) {
  const compras = useCompras(usuarioId, compraId);
  const compra = compras.compra;

  // Enquanto a compra não chega, o tipo de lista ainda é desconhecido.
  const tipoListaId = compra?.tipo_lista_id ?? "";

  const itensLista = useItensLista(usuarioId, tipoListaId);
  const itensCompra = useItensCompra(usuarioId, compraId);
  const produtos = useProdutos(usuarioId);
  const tipos = useTiposLista(usuarioId);
  const mercados = useSupermercados(usuarioId);

  return {
    carregando:
      compras.carregando ||
      itensLista.carregando ||
      itensCompra.carregando ||
      produtos.carregando ||
      tipos.carregando ||
      mercados.carregando,
    erro: compras.erro ?? itensCompra.erro,
    compra,
    compraNaoEncontrada: !compras.carregando && !compra,
    itensLista: itensLista.dados,
    itensCompra: itensCompra.dados,
    produtos: produtos.dados,
    nomeLista:
      tipos.dados.find((tipo) => tipo.id === compra?.tipo_lista_id)?.nome ?? "Lista removida",
    nomeMercado:
      mercados.dados.find((mercado) => mercado.id === compra?.supermercado_id)?.nome ??
      "Supermercado removido",
  };
}
