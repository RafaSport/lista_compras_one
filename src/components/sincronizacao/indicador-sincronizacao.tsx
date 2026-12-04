"use client";

import { useState } from "react";

import { DialogoPendencias } from "@/components/sincronizacao/dialogo-pendencias";
import { useSincronizacao } from "@/hooks/use-sincronizacao";

// Aviso discreto que abre o diálogo de pendências.
export function IndicadorSincronizacao({ usuarioId }: { usuarioId: string }) {
  const [aberto, definirAberto] = useState(false);
  const { pendencias, sincronizando, sincronizar, tentarNovamente } = useSincronizacao(usuarioId);

  if (pendencias.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => definirAberto(true)}
        className="text-muted-foreground w-full px-4 pb-2 text-left text-xs underline-offset-2 hover:underline"
      >
        {sincronizando
          ? `Sincronizando ${pendencias.length} compra(s)...`
          : `${pendencias.length} compra(s) aguardando envio`}
      </button>

      <DialogoPendencias
        aberto={aberto}
        pendencias={pendencias}
        sincronizando={sincronizando}
        aoFechar={() => definirAberto(false)}
        aoSincronizar={() => void sincronizar()}
        aoTentarNovamente={() => void tentarNovamente()}
      />
    </>
  );
}
