"use client";

import { CardTotalCompra } from "@/components/compras/card-total-compra";
import { ItensDaCompra } from "@/components/compras/itens-da-compra";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { CabecalhoTela } from "@/components/ui/cabecalho-tela";
import { LinkTexto } from "@/components/ui/link-texto";
import { Redirecionar } from "@/components/ui/redirecionar";
import { rotaDaCompra } from "@/domain/situacao-compra";
import { useDadosComprar } from "@/hooks/use-dados-comprar";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";

// Compra no mercado. A rota só resolve sessão e parâmetros;
// o conteúdo vive em ConteudoComprar.
export default function PaginaComprar() {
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

  return <ConteudoComprar usuarioId={usuarioId} compraId={compraId} />;
}

function ConteudoComprar({ usuarioId, compraId }: { usuarioId: string; compraId: string }) {
  const dados = useDadosComprar(usuarioId, compraId);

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

  // Compra que já saiu deste estado vai para a tela certa, em vez de abrir
  // uma tela de mercado que não pode mais ser usada.
  if (compra.situacao !== "em_aberto") {
    return <Redirecionar destino={rotaDaCompra(compra.situacao, compra.id)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <CabecalhoTela
        destino="/compras"
        rotuloVoltar="Voltar para Compras"
        titulo={dados.nomeMercado}
        subtitulo={dados.nomeLista}
      />

      <CardTotalCompra resumo={dados.resumo} />

      <ItensDaCompra
        usuarioId={usuarioId}
        itensCompra={dados.itensCompra}
        produtos={dados.produtos}
        acoes={dados.acoes}
      />
      <Link href={`/compras/${compraId}/fechamento`} className="flex">
        <Botao type="button" className="w-full">
          Finalizar compra
        </Botao>
      </Link>
    </div>
  );
}
