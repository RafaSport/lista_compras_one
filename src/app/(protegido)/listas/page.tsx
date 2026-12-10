"use client";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { IconeLapis } from "@/components/ui/icone-lapis";
import { IconeLixeira } from "@/components/ui/icone-lixeira";
import { Lista } from "@/components/ui/lista";
import { useContagemItensLista } from "@/hooks/use-contagem-itens-lista";
import { useExclusao } from "@/hooks/use-exclusao";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { mensagemDeErro } from "@/local-db/erros";
import type { TipoLista } from "@/types/banco-local";
import Link from "next/link";
import { useState } from "react";

// Tela de listas criadas (tipos de lista).
// Ordena alfabeticamente, mostra a data, a quantidade de itens e as ações.
export default function PaginaListas() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir as listas"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <ConteudoListas usuarioId={usuarioId} />;
}

function ConteudoListas({ usuarioId }: { usuarioId: string }) {
  const { dados: tiposLista, carregando, erro, excluir } = useTiposLista(usuarioId);
  const { dados: contagens, carregando: carregandoContagem } = useContagemItensLista(usuarioId);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const exclusao = useExclusao({
    executar: (id) => excluir({ id }),
    aoFalhar: (causa) =>
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível excluir a lista."),
        chave: Date.now(),
      }),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-foreground text-lg font-semibold">Minhas Listas</h1>
          <p className="text-muted-foreground text-xs">
            {carregando ? "Carregando..." : `${tiposLista.length} lista(s) cadastrada(s)`}
          </p>
        </div>
        <Link href="/listas/nova">
          <Botao tamanho="sm">+ Nova</Botao>
        </Link>
      </div>

      {carregando ? (
        <Esqueleto variante="cartao" quantidade={3} />
      ) : erro ? (
        <Erro titulo="Não foi possível carregar as listas" descricao={erro} />
      ) : tiposLista.length === 0 ? (
        <Vazio
          titulo="Nenhuma lista criada"
          descricao="Toque em Nova para criar sua primeira lista."
        />
      ) : (
        <Lista<TipoLista>
          itens={tiposLista}
          chaveTexto={(lista) => lista.nome}
          ordenacao="alfabetica"
          classNameItem="border-border bg-card hover:bg-accent/40 relative flex items-center gap-1 rounded-lg border p-3 transition-colors"
          renderizarItem={(lista) => {
            const quantidade = contagens[lista.id] ?? 0;
            return (
              <>
                <AvatarLetra nome={lista.nome} cor={lista.cor ?? "verde"} />
                <div className="min-w-0 flex-1">
                  <p className="text-card-foreground truncate text-sm font-medium">{lista.nome}</p>
                  <p className="text-muted-foreground text-xs">
                    Criada em {new Date(lista.criado_em).toLocaleDateString("pt-BR")}
                  </p>
                  {!carregandoContagem && (
                    <p className="text-muted-foreground text-xs">
                      {quantidade} {quantidade === 1 ? "item" : "itens"}
                    </p>
                  )}
                </div>
                {/* Link esticado: toda a área do cartão abre a lista.
                    Os botões de ação vêm depois no DOM e ficam por cima. */}
                <Link
                  href={`/listas/${lista.id}`}
                  aria-label={`Abrir lista ${lista.nome}`}
                  className="absolute inset-0 rounded-lg"
                />
                <Link
                  href={`/listas/nova?id=${lista.id}`}
                  aria-label={`Editar ${lista.nome}`}
                  className="text-muted-foreground hover:text-foreground relative z-10 flex size-11 items-center justify-center rounded-md"
                >
                  <IconeLapis />
                </Link>
                <Botao
                  variante="fantasma"
                  onClick={() => exclusao.pedir({ id: lista.id, nome: lista.nome })}
                  aria-label={`Excluir ${lista.nome}`}
                  className="text-muted-foreground hover:text-destructive relative z-10 size-11 p-0"
                >
                  <IconeLixeira />
                </Botao>
              </>
            );
          }}
        />
      )}

      <Dialogo
        aberto={exclusao.alvo !== null}
        aoFechar={exclusao.cancelar}
        titulo="Excluir lista"
        descricao={
          exclusao.alvo
            ? `Excluir "${exclusao.alvo.nome}"? Se houver compras com esta lista, ela será desativada em vez de apagada.`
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
