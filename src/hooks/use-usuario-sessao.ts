"use client";
import { useSession } from "next-auth/react";

/**
 * Resolve o usuário da sessão e os dois estados que bloqueiam a tela.
 * Centraliza a leitura para nenhuma página repetir a mesma sequência.
 */
export function useUsuarioSessao() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  return {
    usuarioId,
    carregando: status === "loading",
    // O id vazio cobre o caso de status resolvido mas sessão sem id.
    semSessao: status === "unauthenticated" || !usuarioId,
  };
}
