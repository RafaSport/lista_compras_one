"use client";
/** Escrita da montagem, sem inscrição reativa. */
import { useCallback, useState } from "react";

import { abrirBanco } from "../local-db/abrir-banco";
import { salvarMontagem, type LinhaMontagemEntrada } from "../local-db/repositories/montagem";
import { uuidSchema } from "../schemas/comum";

export function useEscritaMontagem(usuarioId: string) {
  const [erro, definirErro] = useState<string | null>(null);

  const exigirBanco = useCallback(() => {
    const resultado = uuidSchema.safeParse(usuarioId);
    if (!resultado.success) throw new Error("Identificador de usuário inválido.");
    return abrirBanco(resultado.data);
  }, [usuarioId]);

  const salvar = useCallback(
    async (compraId: string, linhas: LinhaMontagemEntrada[]) => {
      definirErro(null);
      try {
        return await salvarMontagem(exigirBanco(), { compraId, linhas });
      } catch (causa) {
        definirErro(
          causa instanceof Error ? causa.message : "Não foi possível salvar a montagem.",
        );
        throw causa;
      }
    },
    [exigirBanco],
  );

  return { salvar, erro };
}