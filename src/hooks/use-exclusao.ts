"use client";
import { useState } from "react";

type Alvo = { id: string; nome: string };

type Opcoes = {
  /** Executa a exclusão no repositório. O retorno é descartado. */
  executar: (id: string) => Promise<unknown>;
  /** Trata a falha. Sem isso, a rejeição sobe para quem chamou. */
  aoFalhar?: (causa: unknown) => void;
};

/**
 * Estado do diálogo de exclusão: qual registro está na mira, se a operação
 * está em curso e as três ações (pedir, cancelar, confirmar).
 * A tela só desenha o diálogo e passa o texto que explica a consequência.
 */
export function useExclusao({ executar, aoFalhar }: Opcoes) {
  const [alvo, definirAlvo] = useState<Alvo | null>(null);
  const [excluindo, definirExcluindo] = useState(false);

  function pedir(registro: Alvo) {
    definirAlvo(registro);
  }

  function cancelar() {
    if (excluindo) return;
    definirAlvo(null);
  }

  async function confirmar() {
    if (!alvo || excluindo) return;

    definirExcluindo(true);
    try {
      await executar(alvo.id);
      definirAlvo(null);
    } catch (causa) {
      if (!aoFalhar) throw causa;
      // Fecha o diálogo: a mensagem assume o lugar da confirmação.
      definirAlvo(null);
      aoFalhar(causa);
    } finally {
      definirExcluindo(false);
    }
  }

  return { alvo, pedir, cancelar, confirmar, excluindo };
}
