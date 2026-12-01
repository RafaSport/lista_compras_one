"use client";

import { CabecalhoMontagem } from "@/components/compras/cabecalho-montagem";
import { ListaMontagem } from "@/components/compras/lista-montagem";
import { ResumoSelecao } from "@/components/compras/resumo-selecao";
import { Formulario } from "@/components/forms/formulario";
import { Vazio } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { useMontagemCompra } from "@/hooks/use-montagem-compra";
import type { Compra, ItemCompra, ItemLista, Produto } from "@/types/banco-local";

type Props = {
  usuarioId: string;
  compra: Compra;
  itensLista: ItemLista[];
  itensCompra: ItemCompra[];
  produtos: Produto[];
  nomeLista: string;
  nomeMercado: string;
};

// Tela de montagem: escolher itens e quantidades antes de ir ao mercado.
export function FormularioMontagem({
  usuarioId,
  compra,
  itensLista,
  itensCompra,
  produtos,
  nomeLista,
  nomeMercado,
}: Props) {
  const montagem = useMontagemCompra({
    usuarioId,
    compra,
    itensLista,
    itensCompra,
    produtos,
  });

  return (
    <div className="flex flex-col gap-3">
      <CabecalhoMontagem nomeMercado={nomeMercado} nomeLista={nomeLista} />

      <ResumoSelecao selecionados={montagem.selecionados} total={montagem.total} />

      <Formulario onSubmit={montagem.enviar} className="gap-3">
        {montagem.linhas.length === 0 ? (
          <Vazio
            titulo="Esta lista não tem itens"
            descricao="Adicione itens na lista padrão antes de montar a compra."
          />
        ) : (
          <ListaMontagem
            linhas={montagem.linhas}
            aoAlternar={montagem.alternar}
            aoAlterarQuantidade={montagem.alterarQuantidade}
          />
        )}

        <Botao type="submit" className="w-full" disabled={!montagem.liberado}>
          Salvar e ir ao mercado
        </Botao>
      </Formulario>

      <Dialogo
        aberto={montagem.confirmando}
        aoFechar={montagem.cancelarConfirmacao}
        titulo="Salvar e ir ao mercado?"
        descricao="A compra passa para No mercado e não volta mais para montagem. Confira os itens antes de continuar."
        textoConfirmar="Salvar"
        aoConfirmar={montagem.salvar}
        carregando={montagem.salvando}
      />

      <AvisoCentral mensagem={montagem.aviso} aoFechar={montagem.fecharAviso} />
    </div>
  );
}
