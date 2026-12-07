"use client";
/** Reúne o que a tela de compra no mercado precisa exibir e alterar. */
import { resumirItens, type ResumoItensCompra } from "../domain/resumo-compras";
import type {
  Atualizacao,
  Compra,
  CompraDeItem,
  DadosItemCompra,
  IdentificadorItemCompra,
  ItemCompra,
  ItemLista,
  NovoItemCompra,
  Produto,
} from "../types/banco-local";
import { useCompras } from "./use-compras";
import { useItensCompra } from "./use-itens-compra";
import { useItensLista } from "./use-itens-lista";
import { useProdutos } from "./use-produtos";
import { useSupermercados } from "./use-supermercados";
import { useTiposLista } from "./use-tipos-lista";

/** Ações de escrita dos itens, expostas para a tela não abrir outra consulta. */
export type AcoesItemCompra = {
  comprar: (entrada: CompraDeItem) => Promise<unknown>;
  atualizar: (entrada: Atualizacao<DadosItemCompra>) => Promise<unknown>;
  desfazer: (entrada: IdentificadorItemCompra) => Promise<unknown>;
  excluir: (entrada: IdentificadorItemCompra) => Promise<unknown>;
  adicionar: (entrada: NovoItemCompra) => Promise<unknown>;
};

export type DadosComprar = {
  carregando: boolean;
  erro: string | null;
  compra: Compra | null;
  compraNaoEncontrada: boolean;
  itensCompra: ItemCompra[];
  itensLista: ItemLista[];
  produtos: Produto[];
  resumo: ResumoItensCompra;
  nomeLista: string;
  nomeMercado: string;
  acoes: AcoesItemCompra;
  finalizar: ReturnType<typeof useCompras>["finalizar"];
};

export function useDadosComprar(usuarioId: string, compraId: string): DadosComprar {
  const compras = useCompras(usuarioId, compraId);
  const compra = compras.compra;

  // Enquanto a compra não chega, o tipo de lista ainda é desconhecido.
  const tipoListaId = compra?.tipo_lista_id ?? "";

  const itensCompra = useItensCompra(usuarioId, compraId);
  const itensLista = useItensLista(usuarioId, tipoListaId);
  const produtos = useProdutos(usuarioId);
  const tipos = useTiposLista(usuarioId);
  const mercados = useSupermercados(usuarioId);

  return {
    carregando:
      compras.carregando ||
      itensCompra.carregando ||
      itensLista.carregando ||
      produtos.carregando ||
      tipos.carregando ||
      mercados.carregando,
    erro: compras.erro ?? itensCompra.erro,
    compra,
    compraNaoEncontrada: !compras.carregando && !compra,
    itensCompra: itensCompra.dados,
    itensLista: itensLista.dados,
    produtos: produtos.dados,
    // Total e progresso saem do agregado que a tela de compras já usa.
    resumo: resumirItens(itensCompra.dados),
    nomeLista:
      tipos.dados.find((tipo) => tipo.id === compra?.tipo_lista_id)?.nome ?? "Lista removida",
    nomeMercado:
      mercados.dados.find((mercado) => mercado.id === compra?.supermercado_id)?.nome ??
      "Supermercado removido",
    finalizar: compras.finalizar,
    acoes: {
      comprar: itensCompra.comprar,
      atualizar: itensCompra.atualizar,
      desfazer: itensCompra.desfazer,
      excluir: itensCompra.excluir,
      adicionar: itensCompra.adicionar,
    },
  };
}
