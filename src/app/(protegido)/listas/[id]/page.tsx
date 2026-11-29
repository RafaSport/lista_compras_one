"use client";

import { LinhaItem } from "@/components/listas/linha-item";
import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Dialogo } from "@/components/ui/dialogo";
import { Lista } from "@/components/ui/lista";
import { useItensLista } from "@/hooks/use-itens-lista";
import { useProdutos } from "@/hooks/use-produtos";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { mensagemDeErro } from "@/local-db/erros";
import type { ItemLista } from "@/types/banco-local";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

// Tela de itens padrão de uma lista.
// Cabeçalho no padrão: voltar à esquerda, avatar com nome e contagem ao centro,
// ação de novo item à direita. Cada item traz editar e excluir.
export default function PaginaItensLista() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const tipoListaId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="lista" quantidade={4} />;
  }

  if (status === "unauthenticated" || !usuarioId || !tipoListaId) {
    return (
      <Erro
        titulo="Não foi possível abrir a lista"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoLista usuarioId={usuarioId} tipoListaId={tipoListaId} />;
}

function ConteudoLista({ usuarioId, tipoListaId }: { usuarioId: string; tipoListaId: string }) {
  const { dados: tipos, carregando: carregandoTipos } = useTiposLista(usuarioId);
  const { dados: itens, carregando, erro, excluir } = useItensLista(usuarioId, tipoListaId);
  const { dados: produtos } = useProdutos(usuarioId);

  const [itemParaExcluir, definirItemParaExcluir] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const [excluindo, definirExcluindo] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  const lista = tipos.find((tipo) => tipo.id === tipoListaId);

  // ItemLista guarda apenas produto_id; o nome vem da tabela de produtos.
  const nomesPorProduto = new Map(produtos.map((produto) => [produto.id, produto.nome]));
  const nomeDoProduto = (produtoId: string) =>
    nomesPorProduto.get(produtoId) ?? "Produto removido";

  async function confirmarExclusao() {
    if (!itemParaExcluir) return;

    definirExcluindo(true);
    try {
      await excluir({ id: itemParaExcluir.id });
      definirItemParaExcluir(null);
    } catch (causa) {
      definirItemParaExcluir(null);
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível excluir o item."),
        chave: Date.now(),
      });
    } finally {
      definirExcluindo(false);
    }
  }

  if (carregandoTipos) {
    return <Esqueleto variante="lista" quantidade={4} />;
  }

  if (!lista) {
    return (
      <div className="flex flex-col gap-4">
        <BotaoVoltar destino="/listas" />
        <Erro
          titulo="Lista não encontrada"
          descricao="Ela pode ter sido excluída. Volte para Minhas Listas e escolha outra."
        />
      </div>
    );
  }

  const quantidade = itens.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <BotaoVoltar destino="/listas" rotulo="Voltar para Minhas Listas" />

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
          <AvatarLetra nome={lista.nome} cor={lista.cor ?? "verde"} />
          <div className="min-w-0">
            <p className="text-foreground truncate text-sm font-semibold">{lista.nome}</p>
            <p className="text-muted-foreground text-xs">
              {carregando ? "…" : `${quantidade} ${quantidade === 1 ? "item" : "itens"}`}
            </p>
          </div>
        </div>

        <Link href={`/listas/${tipoListaId}/novo`} aria-label={`Adicionar item em ${lista.nome}`}>
          <Botao tamanho="sm">+ Novo</Botao>
        </Link>
      </div>

      {erro && <Erro descricao={erro} />}

      {!erro && carregando && <Esqueleto variante="cartao" quantidade={3} />}

      {!erro && !carregando && (
        <Lista<ItemLista>
          itens={itens}
          chaveTexto={(item) => nomeDoProduto(item.produto_id)}
          ordenacao="alfabetica"
          classNameItem="border-border bg-card flex items-center gap-1 rounded-lg border p-3"
          vazio={
            <Vazio
              titulo="Nenhum item nesta lista"
              descricao="Toque em Novo para adicionar o primeiro item."
            />
          }
          renderizarItem={(item) => {
            const nome = nomeDoProduto(item.produto_id);
            return (
              <LinhaItem
                nome={nome}
                quantidade={`${item.quantidade_padrao} ${item.unidade_padrao}`}
                detalhe={item.observacao ?? item.marca}
                hrefEdicao={`/listas/${tipoListaId}/novo?id=${item.id}`}
                aoExcluir={() => definirItemParaExcluir({ id: item.id, nome })}
              />
            );
          }}
        />
      )}

      <Dialogo
        aberto={itemParaExcluir !== null}
        aoFechar={() => definirItemParaExcluir(null)}
        titulo="Excluir item"
        descricao={
          itemParaExcluir
            ? `Excluir "${itemParaExcluir.nome}" desta lista?`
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