"use client";

import { Botao } from "@/components/ui/botao";
import { formatarReaisCompacto } from "@/domain/formato-moeda";
import type { Pendencia } from "@/local-db/repositories/sincronizacao";

type Props = {
  aberto: boolean;
  pendencias: Pendencia[];
  sincronizando: boolean;
  aoFechar: () => void;
  aoSincronizar: () => void;
  aoTentarNovamente: () => void;
};

// Substitui a tela /pendentes: mostra o que falta subir e permite nova tentativa.
export function DialogoPendencias({
  aberto,
  pendencias,
  sincronizando,
  aoFechar,
  aoSincronizar,
  aoTentarNovamente,
}: Props) {
  if (!aberto) return null;

  const travadas = pendencias.filter((pendencia) => pendencia.travada).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="bg-background w-full max-w-md rounded-lg p-4 shadow-lg">
        <h2 className="text-base font-semibold">Compras aguardando envio</h2>
        <p className="text-muted-foreground mt-1 text-xs">
          Elas sobem sozinhas quando a conexão volta.
        </p>

        <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
          {pendencias.map((pendencia) => (
            <li key={pendencia.compraId} className="border-border rounded border p-2">
              <p className="text-sm font-medium">
                {pendencia.supermercado} — {formatarReaisCompacto(pendencia.valorTotal ?? 0)}
              </p>
              <p className="text-muted-foreground text-xs">
                {pendencia.itens} item(ns)
                {pendencia.erro ? ` · ${pendencia.erro}` : " · aguardando envio"}
              </p>
              {pendencia.travada && (
                <p className="text-muted-foreground text-xs">
                  Parou após {pendencia.tentativas} tentativas.
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-2">
          <Botao className="flex-1" carregando={sincronizando} onClick={aoSincronizar}>
            Tentar agora
          </Botao>
          <Botao variante="perigo" onClick={aoFechar}>
            Fechar
          </Botao>
        </div>

        {travadas > 0 && (
          <Botao className="mt-2 w-full" onClick={aoTentarNovamente}>
            Reenfileirar {travadas} travada(s)
          </Botao>
        )}
      </div>
    </div>
  );
}
