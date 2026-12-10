"use client";

import { ListaCompras } from "@/components/compras/lista-compras";
import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { agruparComprasAtivas } from "@/domain/situacao-compra";
import { useCompras } from "@/hooks/use-compras";
import { useExclusao } from "@/hooks/use-exclusao";
import { useResumoCompras } from "@/hooks/use-resumo-compras";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { mensagemDeErro } from "@/local-db/erros";
import type { CorLista } from "@/types/banco-local";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Tela de compras em andamento (RF06, RF07).
// Só resolve a sessão: o conteúdo vive em ConteudoCompras.
export default function PaginaCompras() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir as compras"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <ConteudoCompras usuarioId={usuarioId} />;
}

function ConteudoCompras({ usuarioId }: { usuarioId: string }) {
  const router = useRouter();
  const compras = useCompras(usuarioId);
  const tipos = useTiposLista(usuarioId);
  const mercados = useSupermercados(usuarioId);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  // Só compras em montagem e em aberto viram cartão; finalizada vai ao histórico.
  const grupos = agruparComprasAtivas(compras.dados);
  const idsAtivos = grupos.flatMap((grupo) => grupo.compras.map((compra) => compra.id));
  const resumos = useResumoCompras(usuarioId, idsAtivos);

  const exclusao = useExclusao({
    executar: (id) => compras.excluir({ compraId: id }),
    aoFalhar: (causa) =>
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível excluir a compra."),
        chave: Date.now(),
      }),
  });

  const nomesDeLista = new Map(tipos.dados.map((tipo) => [tipo.id, tipo.nome]));
  const coresDeLista = new Map(tipos.dados.map((tipo) => [tipo.id, tipo.cor ?? "verde"]));
  const nomesDeMercado = new Map(mercados.dados.map((mercado) => [mercado.id, mercado.nome]));

  const nomeDaLista = (id: string) => nomesDeLista.get(id) ?? "Lista removida";
  const corDaLista = (id: string): CorLista => coresDeLista.get(id) ?? "verde";
  const nomeDoMercado = (id: string) => nomesDeMercado.get(id) ?? "Supermercado removido";

  const carregando = compras.carregando || tipos.carregando || mercados.carregando;
  const totalAtivas = idsAtivos.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-foreground text-lg font-semibold">Compras</h1>
          <p className="text-muted-foreground text-xs">
            {carregando ? "…" : `${totalAtivas} compra(s) ativa(s)`}
          </p>
        </div>
        <Botao tamanho="sm" onClick={() => router.push("/compras/nova")}>
          + Nova
        </Botao>
      </div>

      {compras.erro && <Erro descricao={compras.erro} />}
      {!compras.erro && carregando && <Esqueleto variante="cartao" quantidade={2} />}
      {!compras.erro && !carregando && grupos.length === 0 && (
        <Vazio titulo="Nenhuma compra ativa" descricao="Toque em Nova para começar uma compra." />
      )}

      {!compras.erro &&
        !carregando &&
        grupos.map((grupo) => (
          <ListaCompras
            key={grupo.situacao}
            grupo={grupo}
            resumos={resumos.dados}
            nomeDaLista={nomeDaLista}
            corDaLista={corDaLista}
            nomeDoMercado={nomeDoMercado}
            aoExcluir={(id, nome) => exclusao.pedir({ id, nome })}
          />
        ))}

      <Dialogo
        aberto={exclusao.alvo !== null}
        aoFechar={exclusao.cancelar}
        titulo="Excluir compra"
        descricao={
          exclusao.alvo
            ? `Excluir a compra de "${exclusao.alvo.nome}"? Os itens já registrados serão perdidos.`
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
