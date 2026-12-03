"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { formatarReais } from "@/domain/formato-moeda";
import { resumirHistoricoPorMercado } from "@/domain/historico-por-mercado";
import { useCompras } from "@/hooks/use-compras";
import { useSupermercados } from "@/hooks/use-supermercados";

export default function PaginaHistorico() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (status === "unauthenticated" || !usuarioId) {
    return (
      <Erro
        titulo="Não foi possível abrir o histórico"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoHistorico usuarioId={usuarioId} />;
}

function ConteudoHistorico({ usuarioId }: { usuarioId: string }) {
  const { dados: compras, carregando, erro } = useCompras(usuarioId);
  const { dados: mercados } = useSupermercados(usuarioId);

  const resumos = resumirHistoricoPorMercado(compras);
  const nomeDoMercado = (id: string) =>
    mercados.find((mercado) => mercado.id === id)?.nome ?? "Supermercado removido";

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-foreground text-lg font-semibold">Histórico</h1>

      {erro && <Erro descricao={erro} />}

      {!erro && carregando && <Esqueleto variante="linha" quantidade={3} />}

      {!erro && !carregando && resumos.length === 0 && (
        <Vazio
          titulo="Nenhuma compra finalizada"
          descricao="Finalize uma compra para ela aparecer aqui, com os gastos por mercado."
        />
      )}

      {!erro &&
        !carregando &&
        resumos.map((resumo) => (
          <Link key={resumo.mercadoId} href={`/historico/mercado/${resumo.mercadoId}`}>
            <Cartao className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-card-foreground truncate text-sm font-medium">
                  {nomeDoMercado(resumo.mercadoId)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Etiqueta variante="neutra">
                    {resumo.quantidade} {resumo.quantidade === 1 ? "compra" : "compras"}
                  </Etiqueta>
                  <Etiqueta variante="neutra">
                    {`Última em ${formatarData(resumo.ultimaCompraEm)}`}
                  </Etiqueta>
                </div>
              </div>
              <span className="text-card-foreground shrink-0 text-sm font-semibold">
                {formatarReais(resumo.total)}
              </span>
            </Cartao>
          </Link>
        ))}
    </div>
  );
}

function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}