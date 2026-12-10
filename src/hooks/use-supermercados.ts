"use client";
/** Expõe leitura reativa e operações de supermercados pelo repositório local. */
import {
  atualizarSupermercado,
  criarSupermercado,
  excluirSupermercado,
  listarSupermercados,
} from "../local-db/repositories/supermercados";
import type { Atualizacao, DadosSupermercado, Identificador } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useSupermercados(usuarioId: string) {
  const { banco, idValido, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(
    () => (banco ? listarSupermercados(banco) : Promise.resolve([])),
    [banco],
  );

  return {
    ...consulta,
    carregando: idValido ? consulta.carregando : false,
    dados: consulta.dados ?? [],
    criar: (entrada: DadosSupermercado) =>
      consulta.executar(() => criarSupermercado(exigirBanco(), entrada)),
    atualizar: (entrada: Atualizacao<DadosSupermercado>) =>
      consulta.executar(() => atualizarSupermercado(exigirBanco(), entrada)),
    excluir: (entrada: Identificador) =>
      consulta.executar(() => excluirSupermercado(exigirBanco(), entrada)),
  };
}
