"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";

import { Erro, Esqueleto } from "@/components/states";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { BotaoVoltar } from "@/components/ui/botao-voltar";
import { Dialogo } from "@/components/ui/dialogo";
import { Redirecionar } from "@/components/ui/redirecionar";
import { calcularTotalCompra } from "@/domain/calcular-total-compra";
import { formatarReais } from "@/domain/formato-moeda";
import { podeFinalizarCompra } from "@/domain/pode-finalizar-compra";
import { useCompras } from "@/hooks/use-compras";
import { useItensCompra } from "@/hooks/use-itens-compra";
import { mensagemDeErro } from "@/local-db/erros";

// Fechamento da compra: confere o total, bloqueia se faltar item e
// envia a compra para o histórico ao finalizar.
export default function PaginaFechamento() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const compraId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (status === "unauthenticated" || !usuarioId || !compraId) {
    return (
      <Erro
        titulo="Não foi possível abrir o fechamento"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <ConteudoFechamento usuarioId={usuarioId} compraId={compraId} />;
}

function ConteudoFechamento({ usuarioId, compraId }: { usuarioId: string; compraId: string }) {
  const router = useRouter();
  const {
    compra,
    carregando: carregandoCompra,
    erro: erroCompra,
    finalizar,
  } = useCompras(usuarioId, compraId);
  const {
    dados: itens,
    carregando: carregandoItens,
    erro: erroItens,
  } = useItensCompra(usuarioId, compraId);

  const [confirmando, definirConfirmando] = useState(false);
  const [finalizando, definirFinalizando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  if (carregandoCompra || carregandoItens) {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  const erro = erroCompra ?? erroItens;
  if (erro) {
    return <Erro descricao={erro} />;
  }

  if (!compra) {
    return (
      <div className="flex flex-col gap-3">
        <BotaoVoltar destino="/compras" rotulo="Voltar para Compras" />
        <Erro
          titulo="Compra não encontrada"
          descricao="Ela pode ter sido excluída. Volte para Compras e escolha outra."
        />
      </div>
    );
  }

  // Situação fora do fechamento vai para a tela certa, em vez de mostrar
  // um botão que não pode ser usado.
  if (compra.situacao === "finalizada") {
    return <Redirecionar destino={`/historico/${compra.id}`} />;
  }

  if (compra.situacao === "em_montagem") {
    return <Redirecionar destino={`/compras/${compra.id}/montar`} />;
  }

  const total = calcularTotalCompra(
    itens.map((item) => ({
      valorItem: item.valor_item ?? 0,
      comprado: item.situacao === "comprado",
    })),
  );

  const comprados = itens.filter((item) => item.situacao === "comprado").length;
  const podeFinalizar = podeFinalizarCompra(
    itens.map((item) => ({ comprado: item.situacao === "comprado" })),
  );

  async function confirmarFinalizacao() {
    definirFinalizando(true);
    try {
      await finalizar({ compraId });
      // A compra finalizada abre no histórico daquele mercado.
      router.replace(`/historico/${compraId}`);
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
    <div className="flex flex-col gap-4">
      <BotaoVoltar destino={`/compras/${compraId}/comprar`} rotulo="Voltar para a compra" />

      <h1 className="text-foreground text-lg font-semibold">Fechamento da compra</h1>

      <div className="border-border bg-card flex flex-col gap-1 rounded-lg border p-4">
        <span className="text-muted-foreground text-xs">Total</span>
        <span className="text-card-foreground text-2xl font-semibold">{formatarReais(total)}</span>
        <span className="text-muted-foreground text-xs">
          {comprados} de {itens.length} {itens.length === 1 ? "item comprado" : "itens comprados"}
        </span>
      </div>

      {!podeFinalizar && (
        <p className="text-destructive text-sm">
          A compra precisa ter itens e todos precisam estar comprados para ser finalizada.
        </p>
      )}

      <div className="flex gap-2">
        <Link href={`/compras/${compraId}/comprar`} className="flex flex-1">
          <Botao type="button" variante="secundario" className="w-full">
            Voltar
          </Botao>
        </Link>
        <Botao
          type="button"
          disabled={!podeFinalizar}
          className="flex-1"
          onClick={() => definirConfirmando(true)}
        >
          Finalizar compra
        </Botao>
      </div>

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