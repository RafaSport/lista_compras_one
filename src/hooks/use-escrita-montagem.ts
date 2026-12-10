"use client";
/** Escrita da montagem, sem inscrição reativa. */
import { useCallback, useState } from "react";
import { salvarMontagem, type LinhaMontagemEntrada } from "../local-db/repositories/montagem";
import { useBancoUsuario } from "./use-banco-usuario";

export function useEscritaMontagem(usuarioId: string) {
  const { exigirBanco } = useBancoUsuario(usuarioId);
  const [erro, definirErro] = useState<string | null>(null);

  const salvar = useCallback(
    async (compraId: string, linhas: LinhaMontagemEntrada[]) => {
      definirErro(null);
      try {
        return await salvarMontagem(exigirBanco(), { compraId, linhas });
      } catch (causa) {
        definirErro(causa instanceof Error ? causa.message : "Não foi possível salvar a montagem.");
        throw causa;
      }
    },
    [exigirBanco],
  );

  return { salvar, erro };
}
