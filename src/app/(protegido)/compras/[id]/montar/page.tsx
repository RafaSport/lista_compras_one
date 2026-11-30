"use client";

import { FormularioMontagem } from "@/components/compras/formulario-montagem";
import { Erro, Esqueleto } from "@/components/states";
import { LinkTexto } from "@/components/ui/link-texto";
import { rotaDaCompra } from "@/domain/situacao-compra";
import { useDadosMontagem } from "@/hooks/use-dados-montagem";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

// Rota da montagem da compra. Só resolve sessão e parâmetros;
// o conteúdo vive em components/compras/formulario-montagem.
export default function PaginaMontarCompra() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const compraId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (status === "unauthenticated" || !usuarioId || !compraId) {
    return (
      <Erro
        titulo="Não foi possível abrir a compra"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoMontagem usuarioId={usuarioId} compraId={compraId} />;
}

function ConteudoMontagem({ usuarioId, compraId }: { usuarioId: string; compraId: string }) {
  const dados = useDadosMontagem(usuarioId, compraId);

  if (dados.carregando) {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (dados.erro) {
    return <Erro descricao={dados.erro} />;
  }

  if (dados.compraNaoEncontrada || !dados.compra) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Compra não encontrada"
          descricao="Ela pode ter sido excluída. Volte para Compras e escolha outra."
        />
        <LinkTexto href="/compras" className="self-center">
          Voltar para Compras
        </LinkTexto>
      </div>
    );
  }

  const { compra } = dados;

  // Uma compra que já saiu da montagem vai para a tela certa, em vez de
  // abrir um formulário que não pode mais salvar.
  if (compra.situacao !== "em_montagem") {
    return <Redirecionar destino={rotaDaCompra(compra.situacao, compra.id)} />;
  }

  return (
    <FormularioMontagem
      usuarioId={usuarioId}
      compra={compra}
      itensLista={dados.itensLista}
      itensCompra={dados.itensCompra}
      produtos={dados.produtos}
      nomeLista={dados.nomeLista}
      nomeMercado={dados.nomeMercado}
    />
  );
}

function Redirecionar({ destino }: { destino: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(destino);
  }, [destino, router]);

  return <Esqueleto variante="linha" quantidade={3} />;
}
