"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { formatarReaisOuTraco } from "@/domain/formato-moeda";
import { useCompras } from "@/hooks/use-compras";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";

export default function PaginaHistorico() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <Esqueleto variante="lista" quantidade={4} />;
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
  const { dados: tiposLista } = useTiposLista(usuarioId);
  const { dados: mercados } = useSupermercados(usuarioId);

  const listaPorId = new Map(tiposLista.map((tipo) => [tipo.id, tipo]));
  const mercadoPorId = new Map(mercados.map((mercado) => [mercado.id, mercado]));

  // Só compras finalizadas entram no histórico, da mais recente para a mais antiga.
  const finalizadas = compras
    .filter((compra) => compra.situacao === "finalizada")
    .sort((a, b) => (b.finalizada_em ?? b.criada_em).localeCompare(a.finalizada_em ?? a.criada_em));

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-foreground text-lg font-semibold">Histórico</h1>

      {erro && <Erro descricao={erro} />}

      {!erro && carregando && <Esqueleto variante="cartao" quantidade={3} />}

      {!erro && !carregando && finalizadas.length === 0 && (
        <Vazio
          titulo="Nenhuma compra finalizada"
          descricao="Finalize uma compra para ela aparecer aqui, com os preços por mercado."
        />
      )}

      {!erro &&
        !carregando &&
        finalizadas.map((compra) => {
          const lista = listaPorId.get(compra.tipo_lista_id);
          const mercado = mercadoPorId.get(compra.supermercado_id);

          return (
            <Link key={compra.id} href={`/historico/${compra.id}`}>
              <Cartao className="flex items-center gap-3">
                <AvatarLetra nome={lista?.nome ?? "Lista removida"} cor={lista?.cor ?? "verde"} />

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-card-foreground truncate text-sm font-medium">
                    {lista?.nome ?? "Lista removida"}
                  </span>
                  <span className="text-muted-foreground truncate text-xs">
                    {mercado?.nome ?? "Supermercado removido"} ·{" "}
                    {formatarData(compra.finalizada_em ?? compra.criada_em)}
                  </span>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Etiqueta variante="sucesso">Finalizada</Etiqueta>
                  <span className="text-card-foreground text-sm font-semibold">
                    {formatarReaisOuTraco(compra.valor_total)}
                  </span>
                </div>
              </Cartao>
            </Link>
          );
        })}
    </div>
  );
}

function formatarData(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("pt-BR");
}