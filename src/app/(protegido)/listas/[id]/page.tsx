"use client";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Botao } from "@/components/ui/botao";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Lista } from "@/components/ui/lista";
import { useItensLista } from "@/hooks/use-itens-lista";
import { useProdutos } from "@/hooks/use-produtos";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import type { ItemLista } from "@/types/banco-local";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";

// Tela de itens padrão de uma lista.
// Cabeçalho no padrão: voltar à esquerda, avatar com nome e contagem ao centro,
// ação de novo item à direita.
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
  const { dados: itens, carregando, erro } = useItensLista(usuarioId, tipoListaId);
  const { dados: produtos } = useProdutos(usuarioId);

  const lista = tipos.find((tipo) => tipo.id === tipoListaId);

  // ItemLista guarda apenas produto_id; o nome vem da tabela de produtos.
  const nomesPorProduto = new Map(produtos.map((produto) => [produto.id, produto.nome]));
  const nomeDoProduto = (produtoId: string) =>
    nomesPorProduto.get(produtoId) ?? "Produto removido";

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
          classNameItem="border-border bg-card flex items-center gap-3 rounded-lg border p-3"
          vazio={
            <Vazio
              titulo="Nenhum item nesta lista"
              descricao="Toque em Novo para adicionar o primeiro item."
            />
          }
          renderizarItem={(item) => (
            <div className="min-w-0 flex-1">
              <p className="text-card-foreground truncate text-sm font-medium">
                {nomeDoProduto(item.produto_id)}
              </p>
              <p className="text-muted-foreground text-xs">
                {item.quantidade_padrao} {item.unidade_padrao}
                {item.marca ? ` · ${item.marca}` : ""}
              </p>
            </div>
          )}
        />
      )}
    </div>
  );
}