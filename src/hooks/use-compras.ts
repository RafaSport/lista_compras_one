"use client";
/** Expõe compras reativas por usuário e operações do repositório de compras. */
import {
  criarCompra,
  excluirCompra,
  fecharListaCompra,
  finalizarCompra,
  listarCompras,
} from "../local-db/repositories/compras";
import type { IdentificadorCompra, NovaCompraLocal } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useCompras(usuarioId: string, compraId?: string) {
  const { banco, idValido, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(async () => {
    if (!banco) return { compras: [], compra: null };
    const compras = await listarCompras(banco);
    return {
      compras,
      compra: compraId ? (compras.find((item) => item.id === compraId) ?? null) : null,
    };
  }, [banco, compraId]);

  return {
    carregando: idValido ? consulta.carregando : false,
    erro: consulta.erro,
    dados: consulta.dados?.compras ?? [],
    compra: consulta.dados?.compra ?? null,
    criar: (entrada: NovaCompraLocal) =>
      consulta.executar(() => criarCompra(exigirBanco(), entrada)),
    fechar: (entrada: IdentificadorCompra) =>
      consulta.executar(() => fecharListaCompra(exigirBanco(), entrada)),
    finalizar: (entrada: IdentificadorCompra) =>
      consulta.executar(() => finalizarCompra(exigirBanco(), entrada)),
    excluir: (entrada: IdentificadorCompra) =>
      consulta.executar(() => excluirCompra(exigirBanco(), entrada)),
  };
}
