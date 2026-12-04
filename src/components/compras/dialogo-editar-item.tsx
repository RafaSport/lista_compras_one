"use client";

import { Campo } from "@/components/forms/campo";
import { Seletor } from "@/components/forms/seletor";
import { Dialogo } from "@/components/ui/dialogo";
import { OPCOES_UNIDADE } from "@/domain/item-lista";
import type { ItemCompra } from "@/types/banco-local";

type Props = {
  aberto: boolean;
  nomeProduto: string;
  quantidade: string;
  conteudo: string;
  unidade: ItemCompra["unidade"];
  salvando: boolean;
  aoFechar: () => void;
  aoAlterarQuantidade: (valor: string) => void;
  aoAlterarConteudo: (valor: string) => void;
  aoAlterarUnidade: (valor: ItemCompra["unidade"]) => void;
  aoConfirmar: () => void;
};

// Diálogo único para qualquer item: quantidade, embalagem e unidade aparecem
// sempre, inclusive quando a unidade é "un".
// As cinco unidades ficam disponíveis porque trocar de medida é permitido:
// o item passa a usar a variante do produto com o tipo de medida equivalente.
export function DialogoEditarItem({
  aberto,
  nomeProduto,
  quantidade,
  conteudo,
  unidade,
  salvando,
  aoFechar,
  aoAlterarQuantidade,
  aoAlterarConteudo,
  aoAlterarUnidade,
  aoConfirmar,
}: Props) {
  return (
    <Dialogo
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Alterar item"
      descricao={nomeProduto}
      textoConfirmar="Confirmar"
      aoConfirmar={aoConfirmar}
      carregando={salvando}
    >
      <div className="flex flex-col gap-3">
        <Campo
          rotulo="Quantidade"
          inputMode="decimal"
          value={quantidade}
          onChange={(evento) => aoAlterarQuantidade(evento.target.value)}
          maxLength={8}
          autoComplete="off"
        />

        <div className="grid grid-cols-2 gap-2">
          <Campo
            rotulo="Embalagem"
            inputMode="decimal"
            value={conteudo}
            onChange={(evento) => aoAlterarConteudo(evento.target.value)}
            maxLength={8}
            autoComplete="off"
          />

          <Seletor
            rotulo="Unidade"
            opcoes={OPCOES_UNIDADE}
            value={unidade}
            onChange={(evento) => aoAlterarUnidade(evento.target.value as ItemCompra["unidade"])}
          />
        </div>
      </div>
    </Dialogo>
  );
}
