"use client";

import { Campo } from "@/components/forms/campo";
import { Seletor } from "@/components/forms/seletor";
import { Dialogo } from "@/components/ui/dialogo";
import { unidadesDoTipo } from "@/schemas/unidade";
import type { ItemCompra, Produto } from "@/types/banco-local";

type Props = {
  aberto: boolean;
  nomeProduto: string;
  tipoMedida: Produto["tipo_medida"];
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
// sempre, inclusive quando a unidade é "un". Nesse caso a embalagem é fixa em 1
// e o hook a força ao confirmar, então o campo serve de referência visual.
export function DialogoEditarItem({
  aberto,
  nomeProduto,
  tipoMedida,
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
  const opcoes = unidadesDoTipo(tipoMedida).map((valor) => ({ valor, rotulo: valor }));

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
            opcoes={opcoes}
            value={unidade}
            onChange={(evento) => aoAlterarUnidade(evento.target.value as ItemCompra["unidade"])}
          />
        </div>
      </div>
    </Dialogo>
  );
}
