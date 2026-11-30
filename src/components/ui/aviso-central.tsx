"use client";

import { cn } from "@/app/lib/utilitarios";
import { useEffect, useRef } from "react";

export type Aviso = { texto: string; chave: number };
export type VarianteAviso = "erro" | "sucesso";

type Props = {
  mensagem: Aviso | null;
  aoFechar: () => void;
  duracaoMs?: number;
  /** Muda cor, símbolo e o papel do anúncio no leitor de tela. */
  variante?: VarianteAviso;
};

const ESTILO: Record<VarianteAviso, { caixa: string; circulo: string; simbolo: string }> = {
  erro: {
    caixa: "border-destructive/40 bg-card",
    circulo: "border-destructive text-destructive",
    simbolo: "!",
  },
  sucesso: {
    caixa: "border-success/40 bg-card",
    circulo: "border-success text-success",
    simbolo: "✓",
  },
};

export function AvisoCentral({
  mensagem,
  aoFechar,
  duracaoMs = 3000,
  variante = "erro",
}: Props) {
  const aoFecharRef = useRef(aoFechar);

  // Guarda o callback mais recente. A escrita vai dentro de um efeito porque
  // o render precisa ser puro: escrever em ref durante o render é proibido.
  useEffect(() => {
    aoFecharRef.current = aoFechar;
  }, [aoFechar]);

  useEffect(() => {
    if (!mensagem) return;
    const id = setTimeout(() => aoFecharRef.current(), duracaoMs);
    return () => clearTimeout(id);
  }, [mensagem, duracaoMs]);

  if (!mensagem) return null;

  const estilo = ESTILO[variante];

  return (
    <div
      // fixed ignora o overflow-hidden dos layouts: cobre a viewport inteira
      className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm"
      role={variante === "erro" ? "alert" : "status"}
    >
      <div className={cn("w-full max-w-xs rounded-xl border p-4 text-center", estilo.caixa)}>
        <span
          aria-hidden="true"
          className={cn(
            "mx-auto mb-2 flex size-8 items-center justify-center rounded-full border text-sm font-bold",
            estilo.circulo,
          )}
        >
          {estilo.simbolo}
        </span>
        <p className="text-foreground text-sm">{mensagem.texto}</p>
      </div>
    </div>
  );
}