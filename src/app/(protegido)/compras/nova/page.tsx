"use client";

import { FormularioNovaCompra } from "@/components/compras/formulario-nova-compra";
import { Erro, Esqueleto } from "@/components/states";
import { useSession } from "next-auth/react";

// Rota de criação de compra. Só resolve a sessão.
export default function PaginaNovaCompra() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }

  if (status === "unauthenticated" || !usuarioId) {
    return (
      <Erro
        titulo="Não foi possível abrir a nova compra"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <FormularioNovaCompra usuarioId={usuarioId} />;
}
