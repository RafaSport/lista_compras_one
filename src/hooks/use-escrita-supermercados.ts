"use client";
/**
 * Operações de escrita de supermercados, sem inscrição reativa.
 * O formulário usa este hook para não ficar inscrito no Dexie durante a navegação.
 */
import { useCallback, useState } from "react";
import { atualizarSupermercado, criarSupermercado } from "../local-db/repositories/supermercados";
import type { Atualizacao, DadosSupermercado } from "../types/banco-local";
import { useBancoUsuario } from "./use-banco-usuario";

export function useEscritaSupermercados(usuarioId: string) {
  const { exigirBanco } = useBancoUsuario(usuarioId);
  const [erro, definirErro] = useState<string | null>(null);

  const criar = useCallback(
    async (entrada: DadosSupermercado) => {
      definirErro(null);
      try {
        return await criarSupermercado(exigirBanco(), entrada);
      } catch (causa) {
        definirErro(causa instanceof Error ? causa.message : "Não foi possível salvar o mercado.");
        throw causa;
      }
    },
    [exigirBanco],
  );

  const atualizar = useCallback(
    async (entrada: Atualizacao<DadosSupermercado>) => {
      definirErro(null);
      try {
        return await atualizarSupermercado(exigirBanco(), entrada);
      } catch (causa) {
        definirErro(
          causa instanceof Error ? causa.message : "Não foi possível atualizar o mercado.",
        );
        throw causa;
      }
    },
    [exigirBanco],
  );

  return { criar, atualizar, erro };
}
