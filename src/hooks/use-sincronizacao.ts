"use client";
/** Observa a fila local e envia ao servidor quando há pendência e conexão. */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { contarPendentes } from "../domain/sincronizacao";
import { abrirBanco } from "../local-db/abrir-banco";
import { sincronizarPendentes, type ResultadoSincronizacao } from "../local-db/sincronizar";
import { uuidSchema } from "../schemas/comum";

export function useSincronizacao(usuarioId: string) {
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

  const [sincronizando, definirSincronizando] = useState(false);
  const [resultado, definirResultado] = useState<ResultadoSincronizacao | null>(null);
  const emAndamento = useRef(false);

  const pendentes =
    useLiveQuery(
      async () => (banco ? contarPendentes(await banco.fila_sincronizacao.toArray()) : 0),
      [banco],
    ) ?? 0;

  const sincronizar = useCallback(async () => {
    if (!banco || emAndamento.current) return;

    emAndamento.current = true;
    definirSincronizando(true);
    try {
      definirResultado(await sincronizarPendentes(banco));
    } catch {
      // Leitura da fila pode falhar com o banco fechado. A próxima rodada tenta de novo.
    } finally {
      emAndamento.current = false;
      definirSincronizando(false);
    }
  }, [banco]);

  // Dispara quando a fila ganha pendência: cobre a finalização da compra.
  useEffect(() => {
    if (pendentes > 0 && navigator.onLine) void sincronizar();
  }, [pendentes, sincronizar]);

  // Reconexão: tenta de novo mesmo com a contagem parada, quando o backoff já venceu.
  useEffect(() => {
    const aoVoltarOnline = () => void sincronizar();
    window.addEventListener("online", aoVoltarOnline);
    return () => window.removeEventListener("online", aoVoltarOnline);
  }, [sincronizar]);

  return { pendentes, sincronizando, resultado, sincronizar };
}