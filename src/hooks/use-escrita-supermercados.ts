"use client";

/**
 * Operações de escrita de supermercados, sem inscrição reativa.
 * O formulário usa este hook para não ficar inscrito no Dexie durante a navegação.
 */
import { useCallback, useState } from "react";
import { abrirBanco } from "../local-db/abrir-banco";
import { atualizarSupermercado, criarSupermercado } from "../local-db/repositories/supermercados";
import { uuidSchema } from "../schemas/comum";
import type { Atualizacao, DadosSupermercado } from "../types/banco-local";

export function useEscritaSupermercados(usuarioId: string) {
  const [erro, definirErro] = useState<string | null>(null);

  const exigirBanco = useCallback(() => {
    const resultado = uuidSchema.safeParse(usuarioId);
    if (!resultado.success) throw new Error("Identificador de usuário inválido.");
    return abrirBanco(resultado.data);
  }, [usuarioId]);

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
