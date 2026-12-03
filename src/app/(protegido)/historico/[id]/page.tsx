"use client";

import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";

import { Erro, Esqueleto, Vazio } from "@/components/states";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Cartao } from "@/components/ui/cartao";
import { Etiqueta } from "@/components/ui/etiqueta";
import { Redirecionar } from "@/components/ui/redirecionar";
import { formatarData, formatarDataHora } from "@/domain/formato-data";
import { formatarReais, formatarReaisOuTraco } from "@/domain/formato-moeda";
import { rotaDaCompra } from "@/domain/situacao-compra";
import { useCompras } from "@/hooks/use-compras";
import { useItensCompra } from "@/hooks/use-itens-compra";
import { useProdutos } from "@/hooks/use-produtos";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";

export default function PaginaDetalheHistorico() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const compraId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (status === "unauthenticated" || !usuarioId || !compraId) {
    return (
      <Erro
        titulo="Não foi possível abrir a compra"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoDetalhe usuarioId={usuarioId} compraId={compraId} />;
}

function ConteudoDetalhe({ usuarioId, compraId }: { usuarioId: string; compraId: string }) {
  const {
    compra,
    carregando: carregandoCompra,
    erro: erroCompra,
  } = useCompras(usuarioId, compraId);
  const { dados: itens, carregando: carregandoItens } = useItensCompra(usuarioId, compraId);
  const { dados: produtos } = useProdutos(usuarioId);
  const { dados: tiposLista } = useTiposLista(usuarioId);
  const { dados: mercados } = useSupermercados(usuarioId);

  if (carregandoCompra || carregandoItens) {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (erroCompra) {
    return <Erro descricao={erroCompra} />;
  }

  if (!compra) {
    return (
      <div className="flex flex-col gap-3">
        <BotaoVoltar destino="/historico" rotulo="Voltar para o Histórico" />
        <Erro
          titulo="Compra não encontrada"
          descricao="Ela pode ter sido excluída. Volte para o Histórico e escolha outra."
        />
      </div>
    );
  }

  // Compra que não está finalizada volta para a tela em que pode ser usada.
  if (compra.situacao !== "finalizada") {
    return <Redirecionar destino={rotaDaCompra(compra.situacao, compra.id)} />;
  }

  const nomeLista =
    tiposLista.find((tipo) => tipo.id === compra.tipo_lista_id)?.nome ?? "Lista removida";
  const nomeMercado =
    mercados.find((mercado) => mercado.id === compra.supermercado_id)?.nome ??
    "Supermercado removido";
  const nomeDoProduto = (produtoId: string) =>
    produtos.find((produto) => produto.id === produtoId)?.nome ?? "Produto removido";

  const itensOrdenados = [...itens].sort((a, b) =>
    nomeDoProduto(a.produto_id).localeCompare(nomeDoProduto(b.produto_id), "pt-BR"),
  );

  return (
    <div className="flex flex-col gap-4">
      <BotaoVoltar
        destino={`/historico/mercado/${compra.supermercado_id}`}
        rotulo="Voltar para o mercado"
      />

      <div className="flex flex-col gap-1">
        <h1 className="text-foreground text-lg font-semibold">{nomeMercado}</h1>
        <p className="text-muted-foreground text-sm">
          {nomeLista} · {formatarDataHora(compra.finalizada_em ?? compra.criada_em)}
        </p>
      </div>

      <Cartao className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs">Total</span>
        <span className="text-card-foreground text-2xl font-semibold">
          {formatarReaisOuTraco(compra.valor_total)}
        </span>
        <span className="text-muted-foreground text-xs">
          {itens.length} {itens.length === 1 ? "item" : "itens"} ·{" "}
          {formatarData(compra.finalizada_em ?? compra.criada_em)}
        </span>
      </Cartao>

      {itensOrdenados.length === 0 && (
        <Vazio
          titulo="Compra sem itens"
          descricao="Esta compra foi finalizada sem itens registrados."
        />
      )}

      {itensOrdenados.map((item) => (
        <Cartao key={item.id} className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-card-foreground truncate text-sm font-medium">
              {nomeDoProduto(item.produto_id)}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <Etiqueta variante="neutra">{`${item.quantidade} ${item.unidade}`}</Etiqueta>
              <Etiqueta variante="info">
                {`${formatarReais(item.valor_unitario ?? 0)}/${item.unidade}`}
              </Etiqueta>
              {item.preco_unidade_base !== null && item.unidade_base !== null && (
                <Etiqueta variante="neutra">
                  {`${formatarReais(item.preco_unidade_base)}/${item.unidade_base}`}
                </Etiqueta>
              )}
            </div>
          </div>

          <span className="text-card-foreground text-sm font-semibold">
            {formatarReaisOuTraco(item.valor_item)}
          </span>
        </Cartao>
      ))}
    </div>
  );
}
