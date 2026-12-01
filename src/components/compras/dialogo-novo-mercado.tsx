"use client";

import { Campo } from "@/components/forms/campo";
import { Dialogo } from "@/components/ui/dialogo";
import { MINIMO_NOME_MERCADO, nomeDeMercadoValido } from "@/domain/nova-compra";

type Props = {
  aberto: boolean;
  nome: string;
  salvando: boolean;
  aoMudarNome: (nome: string) => void;
  aoFechar: () => void;
  aoConfirmar: () => void;
};

// Diálogo de cadastro rápido: só o nome, e o confirmar só habilita com o mínimo.
export function DialogoNovoMercado({
  aberto,
  nome,
  salvando,
  aoMudarNome,
  aoFechar,
  aoConfirmar,
}: Props) {
  const podeAdicionar = nomeDeMercadoValido(nome) && !salvando;

  return (
    <Dialogo
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Novo supermercado"
      descricao={`Informe o nome do mercado. Mínimo de ${MINIMO_NOME_MERCADO} letras.`}
      textoConfirmar="Adicionar"
      aoConfirmar={aoConfirmar}
      carregando={salvando}
      desabilitarConfirmar={!podeAdicionar}
    >
      <Campo
        rotulo="Nome"
        placeholder="Ex.: Extra, Pão de Açúcar..."
        value={nome}
        onChange={(evento) => aoMudarNome(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === "Enter" && podeAdicionar) {
            evento.preventDefault();
            aoConfirmar();
          }
        }}
        maxLength={60}
        autoComplete="off"
        autoFocus
        obrigatorio
      />
    </Dialogo>
  );
}
