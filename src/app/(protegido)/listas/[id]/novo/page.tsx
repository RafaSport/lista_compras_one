"use client";

import { FormularioItem } from "@/components/forms/formulario-item";
import { Erro, Esqueleto } from "@/components/states";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";

// Rota do formulário de item padrão.
// Só resolve sessão e parâmetros: o formulário vive em components/forms/formulario-item.
export default function PaginaNovoItem() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const tipoListaId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (status === "unauthenticated" || !usuarioId || !tipoListaId) {
    return (
      <Erro
        titulo="Não foi possível abrir o formulário"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <FormularioItem usuarioId={usuarioId} tipoListaId={tipoListaId} />;
}