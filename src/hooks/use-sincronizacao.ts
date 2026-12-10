"use client";
/** Observa a fila local, envia ao servidor e expõe as pendências para a tela. */
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { baixarDoServidor } from "../local-db/repositories/download";
import {
  listarPendencias,
  reiniciarOperacoes,
  type Pendencia,
} from "../local-db/repositories/sincronizacao";
import { sincronizarPendentes, type ResultadoSincronizacao } from "../local-db/sincronizar";
import { useBancoUsuario } from "./use-banco-usuario";

export function useSincronizacao(usuarioId: string) {
  const { banco } = useBancoUsuario(usuarioId);

  const [sincronizando, definirSincronizando] = useState(false);
  const [resultado, definirResultado] = useState<ResultadoSincronizacao | null>(null);
  const emAndamento = useRef(false);
  const jaBaixou = useRef(false);

  const consulta = useLiveQuery(async () => (banco ? listarPendencias(banco) : []), [banco]);

  // useMemo evita array novo a cada render, que invalidaria os useCallback abaixo.
  const pendencias = useMemo<Pendencia[]>(() => consulta ?? [], [consulta]);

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

  // Primeira abertura com internet: traz o histórico do servidor.
  // Roda uma vez por montagem. Falha mantém o que já está no aparelho.
  useEffect(() => {
    if (!banco || jaBaixou.current || !navigator.onLine) return;

    jaBaixou.current = true;
    void baixarDoServidor(banco).catch((erro: unknown) => {
      if (process.env.NODE_ENV !== "production") {
        console.error("Falha ao baixar os dados do servidor.", erro);
      }
    });
  }, [banco]);

  // Fila com pendência: agenda o envio em um timer. Chamar sincronizar direto
  // no corpo do efeito dispararia setState durante a renderização em cascata.
  useEffect(() => {
    if (pendencias.length === 0 || !navigator.onLine) return;

    const timer = setTimeout(() => void sincronizar(), 0);
    return () => clearTimeout(timer);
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
