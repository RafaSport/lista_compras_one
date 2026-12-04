"use client";
/** Observa a fila local, envia ao servidor e expõe as pendências para a tela. */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";

import { abrirBanco } from "../local-db/abrir-banco";
import {
  listarPendencias,
  reiniciarOperacoes,
  type Pendencia,
} from "../local-db/repositories/sincronizacao";
import { sincronizarPendentes, type ResultadoSincronizacao } from "../local-db/sincronizar";
import { uuidSchema } from "../schemas/comum";

export function useSincronizacao(usuarioId: string) {
  const resultadoId = uuidSchema.safeParse(usuarioId);
  const banco = resultadoId.success ? abrirBanco(resultadoId.data) : null;

  const [sincronizando, definirSincronizando] = useState(false);
  const [resultado, definirResultado] = useState<ResultadoSincronizacao | null>(null);
  const emAndamento = useRef(false);

  const pendencias: Pendencia[] =
    useLiveQuery(async () => (banco ? listarPendencias(banco) : []), [banco]) ?? [];

  const sincronizar = useCallback(async () => {
    if (!banco || emAndamento.current) return;

    emAndamento.current = true;
    definirSincronizando(true);
    try {
      definirResultado(await sincronizarPendentes(banco));
    } catch {
      // Banco fechado ou sem conexão: a próxima rodada tenta de novo.
    } finally {
      emAndamento.current = false;
      definirSincronizando(false);
    }
  }, [banco]);

  // Dispara quando a fila ganha pendência.
  useEffect(() => {
    if (pendencias.length > 0 && navigator.onLine) void sincronizar();
  }, [pendencias.length, sincronizar]);

  // Reconexão: tenta de novo mesmo com a contagem parada.
  useEffect(() => {
    const aoVoltarOnline = () => void sincronizar();
    window.addEventListener("online", aoVoltarOnline);
    return () => window.removeEventListener("online", aoVoltarOnline);
  }, [sincronizar]);

  /** Devolve as travadas para a fila e envia na sequência. */
  const tentarNovamente = useCallback(async () => {
    if (!banco) return;
    const travadas = pendencias.filter((pendencia) => pendencia.travada);
    await reiniciarOperacoes(
      banco,
      travadas.map((pendencia) => pendencia.compraId),
    );
    await sincronizar();
  }, [banco, pendencias, sincronizar]);

  return { pendencias, sincronizando, resultado, sincronizar, tentarNovamente };
}