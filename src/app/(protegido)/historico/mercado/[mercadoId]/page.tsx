"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { formatarReais } from "@/domain/formato-moeda";
import { agruparPorTipoLista } from "@/domain/historico-por-mercado";
import { useCompras } from "@/hooks/use-compras";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";

export default function PaginaMercadoHistorico() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ mercadoId: string }>();
  const mercadoId = typeof parametros?.mercadoId === "string" ? parametros.mercadoId : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (status === "unauthenticated" || !usuarioId || !mercadoId) {
    return (
      <Erro
        titulo="Não foi possível abrir o mercado"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoMercado usuarioId={usuarioId} mercadoId={mercadoId} />;
}

function ConteudoMercado({ usuarioId, mercadoId }: { usuarioId: string; mercadoId: string }) {
  const { dados: compras, carregando, erro } = useCompras(usuarioId);
  const { dados: mercados } = useSupermercados(usuarioId);
  const { dados: tiposLista } = useTiposLista(usuarioId);

  const mercado = mercados.find((item) => item.id === mercadoId);
  const doMercado = compras.filter((compra) => compra.supermercado_id === mercadoId);
  const grupos = agruparPorTipoLista(doMercado);

  // Totais do mercado saem dos próprios grupos, sem segunda passagem pelas compras.
  const quantidade = grupos.reduce((soma, grupo) => soma + grupo.quantidade, 0);
  const totalDoMercado = grupos.reduce((soma, grupo) => soma + grupo.total, 0);

  const nomeDoTipo = (tipoListaId: string) =>
    tiposLista.find((tipo) => tipo.id === tipoListaId)?.nome ?? "Lista removida";

  if (erro) return <Erro descricao={erro} />;
  if (carregando) return <Esqueleto variante="linha" quantidade={5} />;

  if (quantidade === 0) {
    return (
      <div className="flex flex-col gap-3">
        <BotaoVoltar destino="/historico" rotulo="Voltar para o Histórico" />
        <Vazio
          titulo="Nenhuma compra finalizada"
          descricao="Este mercado ainda não tem compras no histórico."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <BotaoVoltar destino="/historico" rotulo="Voltar para o Histórico" />

      <div className="flex flex-col gap-1">
        <h1 className="text-foreground text-lg font-semibold">
          {mercado?.nome ?? "Supermercado removido"}
        </h1>
        <p className="text-muted-foreground text-sm">
          {quantidade} {quantidade === 1 ? "compra" : "compras"} · {formatarReais(totalDoMercado)}
        </p>
      </div>

      {grupos.map((grupo) => (
        <div key={grupo.tipoListaId} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-foreground text-sm font-medium">
              {nomeDoTipo(grupo.tipoListaId)}
            </span>
            <span className="text-muted-foreground text-xs">{formatarReais(grupo.total)}</span>
          </div>

          {grupo.compras.map((compra) => (
            <Link key={compra.id} href={`/historico/${compra.id}`}>
              <Cartao className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2">
                  <Etiqueta variante="sucesso">Finalizada</Etiqueta>
                  <span className="text-muted-foreground truncate text-xs">
                    {formatarData(compra.finalizada_em ?? compra.criada_em)}
                  </span>
                </div>
                <span className="text-card-foreground shrink-0 text-sm font-semibold">
                  {formatarReais(compra.valor_total ?? 0)}
                </span>
              </Cartao>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}