"use client";
/**
 * Decide se o app pode abrir sem internet.
 * Com sessão do servidor, renova o marcador local.
 * Sem sessão (offline), aceita apenas marcador dentro da validade; senão manda para /login.
 */
import { getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { gravarMarcadorSessao, lerMarcadorAtual } from "@/local-db/sessao-local";

export function GuardaSessao() {
  const router = useRouter();

  useEffect(() => {
    let cancelado = false;

    async function verificar() {
      try {
        const sessao = await getSession();
        if (sessao?.user?.id) {
          await gravarMarcadorSessao({
            usuarioId: sessao.user.id,
            nome: sessao.user.name ?? sessao.user.id,
          });
          if (!cancelado) return;
          return;
        }
      } catch {
        // Sem internet: cai no marcador do aparelho.
      }

      const marcador = await lerMarcadorAtual();
      if (cancelado) return;
      if (!marcador) router.replace("/login");
    }

    void verificar();

    return () => {
      cancelado = true;
    };
  }, [router]);

  return null;
}
