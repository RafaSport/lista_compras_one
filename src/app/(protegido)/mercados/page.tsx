"use client";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { IconeLapis } from "@/components/ui/icone-lapis";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import { Lista } from "@/components/ui/lista";
import { useExclusao } from "@/hooks/use-exclusao";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { mensagemDeErro } from "@/local-db/erros";
import type { Supermercado } from "@/types/banco-local";
import Link from "next/link";
import { useState } from "react";

// Tela de mercados cadastrados (supermercados).
// Ordena alfabeticamente e concentra as ações de editar e excluir.
export default function PaginaMercados() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir os mercados"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <ConteudoMercados usuarioId={usuarioId} />;
}

function ConteudoMercados({ usuarioId }: { usuarioId: string }) {
  const { dados: mercados, carregando, erro, excluir } = useSupermercados(usuarioId);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const exclusao = useExclusao({
    executar: (id) => excluir({ id }),
    aoFalhar: (causa) =>
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível excluir o mercado."),
        chave: Date.now(),
      }),
  });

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

      {carregando ? (
        <Esqueleto variante="cartao" quantidade={3} />
      ) : erro ? (
        <Erro titulo="Não foi possível carregar os mercados" descricao={erro} />
      ) : mercados.length === 0 ? (
        <Vazio
          titulo="Nenhum mercado criado"
          descricao="Toque em Novo para cadastrar seu primeiro mercado."
        />
      ) : (
        <Lista<Supermercado>
          itens={mercados}
          chaveTexto={(mercado) => mercado.nome}
          ordenacao="alfabetica"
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
                onClick={() => exclusao.pedir({ id: mercado.id, nome: mercado.nome })}
                aria-label={`Excluir ${mercado.nome}`}
                className="text-muted-foreground hover:text-destructive relative z-10 size-11 p-0"
              >
                <IconeLixeira />
              </Botao>
            </>
          )}
        />
      )}

      <Dialogo
        aberto={exclusao.alvo !== null}
        aoFechar={exclusao.cancelar}
        titulo="Excluir mercado"
        descricao={
          exclusao.alvo
            ? `Excluir "${exclusao.alvo.nome}"? Se houver compras neste mercado, ele será desativado em vez de apagado.`
            : undefined
        }
        textoConfirmar="Excluir"
        aoConfirmar={exclusao.confirmar}
        carregando={exclusao.excluindo}
        varianteConfirmar="perigo"
      />

      <AvisoCentral mensagem={aviso} aoFechar={() => definirAviso(null)} />
    </div>
  );
}
