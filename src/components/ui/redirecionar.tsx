"use client";

import { Esqueleto } from "@/components/states";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Redireciona uma única vez, mostrando esqueleto no lugar do conteúdo.
// Usado quando a compra está em outra etapa e a tela atual não se aplica.
export function Redirecionar({ destino }: { destino: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(destino);
  }, [destino, router]);

  return <Esqueleto variante="linha" quantidade={3} />;
}
