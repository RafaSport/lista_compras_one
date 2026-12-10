"use client";

import { FormularioItem } from "@/components/forms/formulario-item";
import { Erro, Esqueleto } from "@/components/states";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";

// Rota do formulário de item padrão.
// ?id=<itemId> abre em modo edição; sem o parâmetro, é cadastro novo.
export default function PaginaNovoItem() {
  return (
    // useSearchParams exige limite de Suspense para a rota poder ser pré-renderizada.
    <Suspense fallback={<Esqueleto variante="linha" quantidade={4} />}>
      <ConteudoNovoItem />
    </Suspense>
  );
}

function ConteudoNovoItem() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();
  const parametros = useParams<{ id: string }>();
  const busca = useSearchParams();
  const tipoListaId = typeof parametros?.id === "string" ? parametros.id : "";
  const itemId = busca.get("id") ?? undefined;

  if (carregando) {
    return <Esqueleto variante="linha" quantidade={4} />;
  }
  if (semSessao || !tipoListaId) {
    return (
      <Erro
        titulo="Não foi possível abrir o formulário"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <FormularioItem usuarioId={usuarioId} tipoListaId={tipoListaId} itemId={itemId} />;
}
