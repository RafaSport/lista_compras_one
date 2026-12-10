"use client";

import { FormularioNovaCompra } from "@/components/compras/formulario-nova-compra";
import { Erro, Esqueleto } from "@/components/states";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";

// Rota de criação de compra. Só resolve a sessão.
export default function PaginaNovaCompra() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir a nova compra"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <FormularioNovaCompra usuarioId={usuarioId} />;
}
