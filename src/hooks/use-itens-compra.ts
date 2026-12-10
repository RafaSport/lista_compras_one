"use client";
/** Expõe itens de uma compra com leitura reativa e escrita pelo repositório. */
import {
  adicionarItemCompra,
  atualizarItemCompra,
  comprarItem,
  desfazerCompraItem,
  excluirItemCompra,
  listarItensCompra,
} from "../local-db/repositories/itens-compra";
import type {
  Atualizacao,
  CompraDeItem,
  DadosItemCompra,
  IdentificadorItemCompra,
  NovoItemCompra,
} from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useItensCompra(usuarioId: string, compraId: string) {
  const { banco, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(
    () => (banco ? listarItensCompra(banco, { compraId }) : Promise.resolve([])),
    [banco, compraId],
  );

  return {
    ...consulta,
    dados: consulta.dados ?? [],
    adicionar: (entrada: NovoItemCompra) =>
      consulta.executar(() => adicionarItemCompra(exigirBanco(), entrada)),
    atualizar: (entrada: Atualizacao<DadosItemCompra>) =>
      consulta.executar(() => atualizarItemCompra(exigirBanco(), entrada)),
    comprar: (entrada: CompraDeItem) =>
      consulta.executar(() => comprarItem(exigirBanco(), entrada)),
    desfazer: (entrada: IdentificadorItemCompra) =>
      consulta.executar(() => desfazerCompraItem(exigirBanco(), entrada)),
    excluir: (entrada: IdentificadorItemCompra) =>
      consulta.executar(() => excluirItemCompra(exigirBanco(), entrada)),
  };
}
