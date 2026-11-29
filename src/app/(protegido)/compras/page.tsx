"use client";

import { ListaCompras } from "@/components/compras/lista-compras";
import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { agruparComprasAtivas } from "@/domain/situacao-compra";
import { useCompras } from "@/hooks/use-compras";
import { useResumoCompras } from "@/hooks/use-resumo-compras";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { mensagemDeErro } from "@/local-db/erros";
import type { CorLista } from "@/types/banco-local";
import { useSession } from "next-auth/react";
import { useState } from "react";

// Tela de compras em andamento (RF06, RF07).
// Só resolve a sessão: o conteúdo vive em ConteudoCompras.
export default function PaginaCompras() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }

  if (status === "unauthenticated" || !usuarioId) {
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
  const compras = useCompras(usuarioId);
  const tipos = useTiposLista(usuarioId);
  const mercados = useSupermercados(usuarioId);

  // Só compras em montagem e em aberto viram cartão; finalizada vai ao histórico.
  const grupos = agruparComprasAtivas(compras.dados);
  const idsAtivos = grupos.flatMap((grupo) => grupo.compras.map((compra) => compra.id));
  const resumos = useResumoCompras(usuarioId, idsAtivos);

  const [compraParaExcluir, definirCompraParaExcluir] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const [excluindo, definirExcluindo] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const nomesDeLista = new Map(tipos.dados.map((tipo) => [tipo.id, tipo.nome]));
  const coresDeLista = new Map(tipos.dados.map((tipo) => [tipo.id, tipo.cor ?? "verde"]));
  const nomesDeMercado = new Map(mercados.dados.map((mercado) => [mercado.id, mercado.nome]));

  const nomeDaLista = (id: string) => nomesDeLista.get(id) ?? "Lista removida";
  const corDaLista = (id: string): CorLista => coresDeLista.get(id) ?? "verde";
  const nomeDoMercado = (id: string) => nomesDeMercado.get(id) ?? "Supermercado removido";

  const carregando = compras.carregando || tipos.carregando || mercados.carregando;
  const totalAtivas = idsAtivos.length;

  function avisarNovaCompra() {
    // Provisório: confirma que o clique chega. Troca por navegação
    // para /compras/nova quando a criação estiver implementada.
    window.alert("Nova compra: em breve.");
  }

  async function confirmarExclusao() {
    if (!compraParaExcluir) return;

    definirExcluindo(true);
    try {
      await compras.excluir({ compraId: compraParaExcluir.id });
      definirCompraParaExcluir(null);
    } catch (causa) {
      definirCompraParaExcluir(null);
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível excluir a compra."),
        chave: Date.now(),
      });
    } finally {
      definirExcluindo(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-foreground text-lg font-semibold">Compras</h1>
          <p className="text-muted-foreground text-xs">
            {carregando ? "…" : `${totalAtivas} compra(s) ativa(s)`}
          </p>
        </div>

        <Botao tamanho="sm" onClick={avisarNovaCompra}>
          + Nova
        </Botao>
      </div>

      {compras.erro && <Erro descricao={compras.erro} />}

      {!compras.erro && carregando && <Esqueleto variante="cartao" quantidade={2} />}

      {!compras.erro && !carregando && grupos.length === 0 && (
        <Vazio
          titulo="Nenhuma compra ativa"
          descricao="Toque em Nova para começar uma compra."
        />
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
            aoExcluir={(id, nome) => definirCompraParaExcluir({ id, nome })}
          />
        ))}

      <Dialogo
        aberto={compraParaExcluir !== null}
        aoFechar={() => definirCompraParaExcluir(null)}
        titulo="Excluir compra"
        descricao={
          compraParaExcluir
            ? `Excluir a compra de "${compraParaExcluir.nome}"? Os itens já registrados serão perdidos.`
            : undefined
        }
        textoConfirmar="Excluir"
        aoConfirmar={confirmarExclusao}
        carregando={excluindo}
        varianteConfirmar="perigo"
      />

      <AvisoCentral mensagem={aviso} aoFechar={() => definirAviso(null)} />
    </div>
  );
}