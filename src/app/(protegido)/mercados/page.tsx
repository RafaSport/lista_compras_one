"use client";

import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { IconeLapis } from "@/components/ui/icone-lapis";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import { Lista } from "@/components/ui/lista";
import { useSupermercados } from "@/hooks/use-supermercados";
import type { Supermercado } from "@/types/banco-local";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

// Tela de mercados cadastrados (supermercados).
// Ordena alfabeticamente e concentra as ações de editar e excluir.
export default function PaginaMercados() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <p className="text-muted-foreground text-sm">Carregando...</p>;
  }
  if (status === "unauthenticated" || !usuarioId) {
    return (
      <p className="text-muted-foreground text-sm">
        Sessão não encontrada. Saia e entre novamente.
      </p>
    );
  }
  return <ConteudoMercados usuarioId={usuarioId} />;
}

function ConteudoMercados({ usuarioId }: { usuarioId: string }) {
  const { dados: mercados, carregando, erro, excluir } = useSupermercados(usuarioId);
  const [mercadoParaExcluir, definirMercadoParaExcluir] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const [excluindo, definirExcluindo] = useState(false);

  async function confirmarExclusao() {
    if (!mercadoParaExcluir) return;
    definirExcluindo(true);
    try {
      await excluir({ id: mercadoParaExcluir.id });
      definirMercadoParaExcluir(null);
    } finally {
      definirExcluindo(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-foreground text-lg font-semibold">Meus Mercados</h1>
          <p className="text-muted-foreground text-xs">
            {carregando ? "Carregando..." : `${mercados.length} mercado(s) cadastrado(s)`}
          </p>
        </div>
        <Link href="/mercados/novo">
          <Botao tamanho="sm">+ Novo</Botao>
        </Link>
      </div>

      {erro && (
        <p role="alert" className="text-destructive text-sm">
          {erro}
        </p>
      )}

      <Lista<Supermercado>
        itens={mercados}
        chaveTexto={(mercado) => mercado.nome}
        ordenacao="alfabetica"
        vazio={
          carregando || erro ? null : (
            <div className="border-border flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center">
              <p className="text-foreground text-sm font-medium">Nenhum mercado criado</p>
              <p className="text-muted-foreground text-xs">
                Toque em Novo para cadastrar seu primeiro mercado.
              </p>
            </div>
          )
        }
        classNameItem="border-border bg-card hover:bg-accent/40 relative flex items-center gap-1 rounded-lg border p-3 transition-colors"
        renderizarItem={(mercado) => (
          <>
            <AvatarLetra nome={mercado.nome} cor={mercado.cor ?? "verde"} />
            <div className="min-w-0 flex-1">
              <p className="text-card-foreground truncate text-sm font-medium">{mercado.nome}</p>
              <p className="text-muted-foreground text-xs">
                Criado em {new Date(mercado.criado_em).toLocaleDateString("pt-BR")}
              </p>
            </div>
            <Link
              href={`/historico/mercado/${mercado.id}`}
              aria-label={`Abrir histórico de ${mercado.nome}`}
              className="absolute inset-0 rounded-lg"
            />
            <Link
              href={`/mercados/novo?id=${mercado.id}`}
              aria-label={`Editar ${mercado.nome}`}
              className="text-muted-foreground hover:text-foreground relative z-10 flex size-11 items-center justify-center rounded-md"
            >
              <IconeLapis />
            </Link>
            <Botao
              variante="fantasma"
              onClick={() => definirMercadoParaExcluir({ id: mercado.id, nome: mercado.nome })}
              aria-label={`Excluir ${mercado.nome}`}
              className="text-muted-foreground hover:text-destructive relative z-10 size-11 p-0"
            >
              <IconeLixeira />
            </Botao>
          </>
        )}
      />

      <Dialogo
        aberto={mercadoParaExcluir !== null}
        aoFechar={() => definirMercadoParaExcluir(null)}
        titulo="Excluir mercado"
        descricao={
          mercadoParaExcluir
            ? `Excluir "${mercadoParaExcluir.nome}"? Se houver compras neste mercado, ele será desativado em vez de apagado.`
            : undefined
        }
        textoConfirmar="Excluir"
        aoConfirmar={confirmarExclusao}
        carregando={excluindo}
        varianteConfirmar="perigo"
      />
    </div>
  );
}
