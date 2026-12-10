"use client";
/** Resolve o banco local do usuário e concentra a guarda de identificador. */
import { useCallback } from "react";
import { abrirBanco } from "../local-db/abrir-banco";
import type { BancoLocal } from "../local-db/esquema";
import { uuidSchema } from "../schemas/comum";

export type BancoDoUsuario = {
  /** null enquanto o id da sessão não for um uuid válido. */
  banco: BancoLocal | null;
  idValido: boolean;
  /** Devolve o banco ou lança. Use dentro de consulta.executar. */
  exigirBanco: () => BancoLocal;
};

export function useBancoUsuario(usuarioId: string): BancoDoUsuario {
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

  const exigirBanco = useCallback(() => {
    if (!banco) throw new Error("Sessão ainda não carregada.");
    return banco;
  }, [banco]);

  return { banco, idValido: resultadoId.success, exigirBanco };
}
