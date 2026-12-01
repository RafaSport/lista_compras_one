"use client";

import { Campo } from "@/components/forms/campo";
import { Seletor } from "@/components/forms/seletor";
import { Dialogo } from "@/components/ui/dialogo";
import { usaConteudo } from "@/domain/comprar-compra";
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

// Quantidade é a contagem de embalagens; o tamanho vem em conteúdo + unidade.
// O seletor só oferece unidades compatíveis com o tipo de medida do produto.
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
  const temEmbalagem = usaConteudo(unidade);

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

        {temEmbalagem && (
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
        )}
      </div>
    </Dialogo>
  );
}