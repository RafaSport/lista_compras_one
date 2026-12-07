"use client";

import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useState } from "react";

import { CardTotalCompra } from "@/components/compras/card-total-compra";
import { ItensDaCompra } from "@/components/compras/itens-da-compra";
import { Erro, Esqueleto } from "@/components/states";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { CabecalhoTela } from "@/components/ui/cabecalho-tela";
import { Dialogo } from "@/components/ui/dialogo";
import { LinkTexto } from "@/components/ui/link-texto";
import { Redirecionar } from "@/components/ui/redirecionar";
import { calcularTotalCompra } from "@/domain/calcular-total-compra";
import { formatarReais } from "@/domain/formato-moeda";
import { podeFinalizarCompra } from "@/domain/pode-finalizar-compra";
import { rotaDaCompra } from "@/domain/situacao-compra";
import { useDadosComprar } from "@/hooks/use-dados-comprar";
import { mensagemDeErro } from "@/local-db/erros";

// Compra no mercado. A rota só resolve sessão e parâmetros;
// o conteúdo vive em ConteudoComprar.
export default function PaginaComprar() {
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

  return <ConteudoComprar usuarioId={usuarioId} compraId={compraId} />;
}

function ConteudoComprar({ usuarioId, compraId }: { usuarioId: string; compraId: string }) {
  const dados = useDadosComprar(usuarioId, compraId);

  // Hooks de estado antes de qualquer return, para não quebrar a ordem.
  const [confirmando, definirConfirmando] = useState(false);
  const [finalizando, definirFinalizando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  if (dados.carregando) {
    return <Esqueleto variante="linha" quantidade={5} />;
  }

  if (dados.erro) {
    return <Erro descricao={dados.erro} />;
  }

  if (dados.compraNaoEncontrada || !dados.compra) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Compra não encontrada"
          descricao="Ela pode ter sido excluída. Volte para Compras e escolha outra."
        />
        <LinkTexto href="/compras" className="self-center">
          Voltar para Compras
        </LinkTexto>
      </div>
    );
  }

  const { compra } = dados;

  // Compra que já saiu deste estado vai para a tela certa. É também o que
  // leva ao histórico logo após a finalização, quando a consulta reativa
  // devolve a compra com situação "finalizada".
  if (compra.situacao !== "em_aberto") {
    return <Redirecionar destino={rotaDaCompra(compra.situacao, compra.id)} />;
  }

  const situacoes = dados.itensCompra.map((item) => ({
    valorItem: item.valor_item ?? 0,
    comprado: item.situacao === "comprado",
  }));

  const total = calcularTotalCompra(situacoes);
  const podeFinalizar = podeFinalizarCompra(situacoes);

  async function confirmarFinalizacao() {
    definirFinalizando(true);
    try {
      await dados.finalizar({ compraId });
      definirConfirmando(false);
    } catch (causa) {
      definirConfirmando(false);
      definirAviso({
        texto: mensagemDeErro(causa, "Não foi possível finalizar a compra."),
        chave: Date.now(),
      });
    } finally {
      definirFinalizando(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <CabecalhoTela
        destino="/compras"
        rotuloVoltar="Voltar para Compras"
        titulo={dados.nomeMercado}
        subtitulo={dados.nomeLista}
      />

      <CardTotalCompra resumo={dados.resumo} />

      <ItensDaCompra
        usuarioId={usuarioId}
        compraId={compraId}
        itensCompra={dados.itensCompra}
        itensLista={dados.itensLista}
        produtos={dados.produtos}
        acoes={dados.acoes}
      />

      {!podeFinalizar && (
        <p className="text-destructive text-sm">
          Todos os itens precisam estar comprados para finalizar a compra.
        </p>
      )}

      <Botao
        type="button"
        className="w-full"
        disabled={!podeFinalizar}
        onClick={() => definirConfirmando(true)}
      >
        Finalizar compra
      </Botao>

      <Dialogo
        aberto={confirmando}
        aoFechar={() => definirConfirmando(false)}
        titulo="Finalizar compra"
        descricao={`Finalizar a compra em ${formatarReais(total)}? Ela vai para o histórico e não poderá mais ser editada.`}
        textoConfirmar="Finalizar"
        aoConfirmar={confirmarFinalizacao}
        carregando={finalizando}
      />

      <AvisoCentral mensagem={aviso} aoFechar={() => definirAviso(null)} />
    </div>
  );
}
