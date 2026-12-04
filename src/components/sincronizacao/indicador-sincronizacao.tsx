"use client";

import { useSession } from "next-auth/react";

import { useSincronizacao } from "@/hooks/use-sincronizacao";

// Aviso discreto de compras que ainda não subiram.
export function IndicadorSincronizacao() {
  const { data: sessao } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const { pendentes, sincronizando } = useSincronizacao(usuarioId);

  if (pendentes === 0) return null;

  return (
    <p className="text-muted-foreground px-4 pb-2 text-xs">
      {sincronizando
        ? `Sincronizando ${pendentes} compra(s)...`
        : `${pendentes} compra(s) aguardando envio`}
    </p>
  );
}