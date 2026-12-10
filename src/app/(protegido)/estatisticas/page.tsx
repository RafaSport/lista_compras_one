"use client";

import { BarraHorizontal } from "@/components/estatisticas/barra-horizontal";
import { GraficoMeses } from "@/components/estatisticas/grafico-meses";
import { Erro, Esqueleto, Vazio } from "@/components/states";
import { Cartao } from "@/components/ui/cartao";
import { calcularEstatisticas } from "@/domain/estatisticas";
import { formatarReais, formatarReaisOuTraco } from "@/domain/formato-moeda";
import { useCompras } from "@/hooks/use-compras";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";

// Tela de Estatísticas: totais gerais, evolução mensal e rankings.
// Toda a conta vem de calcularEstatisticas; aqui só se renderiza.
export default function PaginaEstatisticas() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir as estatísticas"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <ConteudoEstatisticas usuarioId={usuarioId} />;
}

function ConteudoEstatisticas({ usuarioId }: { usuarioId: string }) {
  const { dados: compras, carregando, erro } = useCompras(usuarioId);
  const { dados: mercados } = useSupermercados(usuarioId);
  const { dados: tiposLista } = useTiposLista(usuarioId);

  const estatisticas = calcularEstatisticas(compras);

  const nomeDoMercado = (id: string) =>
    mercados.find((mercado) => mercado.id === id)?.nome ?? "Supermercado removido";
  const nomeDoTipo = (id: string) =>
    tiposLista.find((tipo) => tipo.id === id)?.nome ?? "Lista removida";

  // Doze meses bastam para a leitura no celular; o resto continua no histórico.
  const meses = estatisticas.porMes.slice(-12);
  // "|| 1" cobre total zero, que geraria NaN na largura da barra.
  const maiorMercado = estatisticas.porMercado[0]?.total || 1;
  const maiorLista = estatisticas.porLista[0]?.total || 1;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-foreground text-lg font-semibold">Estatísticas</h1>

      {erro && <Erro descricao={erro} />}
      {!erro && carregando && <Esqueleto variante="cartao" quantidade={3} />}

      {!erro && !carregando && estatisticas.quantidade === 0 && (
        <Vazio
          titulo="Sem dados ainda"
          descricao="Finalize uma compra para ver seus gastos por mês, mercado e lista."
        />
      )}

      {!erro && !carregando && estatisticas.quantidade > 0 && (
        <>
          <Cartao className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-muted-foreground text-xs">Total gasto</span>
              <span className="text-card-foreground text-2xl font-semibold">
                {formatarReais(estatisticas.total)}
              </span>
            </div>

            <div className="flex gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground text-xs">Compras</span>
                <span className="text-card-foreground text-sm font-medium">
                  {estatisticas.quantidade}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground text-xs">Ticket médio</span>
                <span className="text-card-foreground text-sm font-medium">
                  {formatarReaisOuTraco(estatisticas.ticketMedio)}
                </span>
              </div>
            </div>
          </Cartao>

          <Cartao className="flex flex-col gap-2">
            <span className="text-foreground text-sm font-medium">Gastos por mês (R$)</span>
            <GraficoMeses pontos={meses} />
          </Cartao>

          <Cartao className="flex flex-col gap-3">
            <span className="text-foreground text-sm font-medium">Por mercado</span>
            {estatisticas.porMercado.map((item) => (
              <BarraHorizontal
                key={item.mercadoId}
                rotulo={nomeDoMercado(item.mercadoId)}
                valor={formatarReais(item.total)}
                percentual={(item.total / maiorMercado) * 100}
                detalhe={`${item.quantidade} ${item.quantidade === 1 ? "compra" : "compras"}`}
              />
            ))}
          </Cartao>

          <Cartao className="flex flex-col gap-3">
            <span className="text-foreground text-sm font-medium">Por tipo de lista</span>
            {estatisticas.porLista.map((item) => (
              <BarraHorizontal
                key={item.tipoListaId}
                rotulo={nomeDoTipo(item.tipoListaId)}
                valor={formatarReais(item.total)}
                percentual={(item.total / maiorLista) * 100}
                detalhe={`${item.quantidade} ${item.quantidade === 1 ? "compra" : "compras"}`}
              />
            ))}
          </Cartao>
        </>
      )}
    </div>
  );
}
