"use client";
/** Expõe leitura reativa e operações de tipos de lista pelo repositório local. */
import {
  atualizarTipoLista,
  criarTipoLista,
  excluirTipoLista,
  listarTiposLista,
} from "../local-db/repositories/tipos-lista";
import type { Atualizacao, DadosTipoLista, Identificador } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";
import { useConsultaReativa } from "./use-consulta-reativa";

export function useTiposLista(usuarioId: string) {
  const { banco, idValido, exigirBanco } = useBancoUsuario(usuarioId);

  const consulta = useConsultaReativa(
    () => (banco ? listarTiposLista(banco) : Promise.resolve([])),
    [banco],
  );

  return {
    ...consulta,
    carregando: idValido ? consulta.carregando : false,
    dados: consulta.dados ?? [],
    criar: (entrada: DadosTipoLista) =>
      consulta.executar(() => criarTipoLista(exigirBanco(), entrada)),
    atualizar: (entrada: Atualizacao<DadosTipoLista>) =>
      consulta.executar(() => atualizarTipoLista(exigirBanco(), entrada)),
    excluir: (entrada: Identificador) =>
      consulta.executar(() => excluirTipoLista(exigirBanco(), entrada)),
  };
}
