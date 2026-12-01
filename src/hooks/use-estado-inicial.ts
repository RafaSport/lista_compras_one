"use client";

import { useEffect, useRef } from "react";

/**
 * Executa a limpeza quando a tela é realmente abandonada.
 * Devolve o estado ao valor inicial ao sair.
 *
 * A limpeza é adiada em um ciclo e cancelada se o componente remontar.
 * Sem isso, o Strict Mode em desenvolvimento desmonta e remonta na hora,
 * a limpeza roda e o formulário aparece vazio com os dados já carregados.
 */
export function useEstadoInicial(aoZerar: () => void) {
  const referencia = useRef(aoZerar);
  const limpezaRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Atualiza o ref dentro de um efeito, nunca durante o render.
  useEffect(() => {
    referencia.current = aoZerar;
  }, [aoZerar]);

  useEffect(() => {
    // Remontagem: cancela a limpeza que tinha ficado agendada.
    if (limpezaRef.current !== null) {
      clearTimeout(limpezaRef.current);
      limpezaRef.current = null;
    }

    return () => {
      // setTimeout joga a limpeza para o próximo ciclo. No Strict Mode o
      // componente remonta na mesma tarefa, e o clearTimeout acima cancela.
      limpezaRef.current = setTimeout(() => {
        limpezaRef.current = null;
        referencia.current();
      }, 0);
    };
  }, []);
}
