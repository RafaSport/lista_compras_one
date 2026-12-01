"use client";
/** Volta para a tela anterior, com destino de reserva quando não há histórico. */
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export function useVoltar(destino: string) {
  const router = useRouter();

  return useCallback(() => {
    // Abrir a tela direto pela URL não deixa histórico: cai no destino conhecido.
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(destino);
  }, [destino, router]);
}
