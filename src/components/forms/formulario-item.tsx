"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Seletor } from "@/components/forms/seletor";
import { Erro, Esqueleto } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { LinkTexto } from "@/components/ui/link-texto";
import { useFormularioItem } from "@/hooks/use-formulario-item";
import { useVoltar } from "@/hooks/use-voltar";

// Formulário de item padrão da lista.
// Só desenha: estado, validação e gravação ficam no useFormularioItem.
export function FormularioItem({
  usuarioId,
  tipoListaId,
}: {
  usuarioId: string;
  tipoListaId: string;
}) {
  const item = useFormularioItem(usuarioId, tipoListaId);
  const voltar = useVoltar(`/listas/${tipoListaId}`);

  if (item.carregando) {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (!item.lista) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Lista não encontrada"
          descricao="Ela pode ter sido excluída. Volte para Minhas Listas e escolha outra."
        />
        <LinkTexto href="/listas" className="self-center">
          Voltar para Minhas Listas
        </LinkTexto>
      </div>
    );
  }

  return (
    <>
      <Formulario onSubmit={item.enviar} className="gap-2">
        <p className="text-foreground text-center text-sm font-medium">
          Novo item em {item.lista.nome}
        </p>

        <Campo
          rotulo="Descrição"
          placeholder="Ex: Arroz, Sabão em pó..."
          value={item.descricao}
          onChange={(evento) => item.definirDescricao(evento.target.value)}
          maxLength={80}
          autoComplete="off"
          obrigatorio
        />

        <div className="grid grid-cols-2 gap-2">
          <Seletor
            rotulo="Unidade"
            opcoes={item.opcoesUnidade}
            value={item.unidade}
            onChange={(evento) => item.alterarUnidade(evento.target.value)}
          />

          <Campo
            rotulo="Qtd. Padrão"
            placeholder="Ex: 10"
            inputMode="decimal"
            value={item.quantidade}
            onChange={(evento) => item.definirQuantidade(evento.target.value)}
            maxLength={6}
            autoComplete="off"
          />
        </div>

        <Campo
          rotulo="Observação"
          placeholder="Ex: Marca X, embalagem grande..."
          value={item.observacao}
          onChange={(evento) => item.definirObservacao(evento.target.value)}
          maxLength={120}
          autoComplete="off"
        />

        <div className="flex gap-2">
          <Botao type="button" variante="secundario" onClick={voltar} className="flex-1">
            Cancelar
          </Botao>

          <Botao type="submit" disabled={!item.podeAdicionar} className="flex-1">
            Adicionar
          </Botao>
        </div>
      </Formulario>

      <Dialogo
        aberto={item.confirmando}
        aoFechar={item.cancelarConfirmacao}
        titulo="Adicionar item?"
        textoConfirmar="Adicionar"
        aoConfirmar={item.adicionar}
        carregando={item.salvando}
      >
        <dl className="flex flex-col gap-1.5">
          <Linha rotulo="Item" valor={item.descricao.trim()} />
          <Linha rotulo="Quantidade" valor={`${item.quantidadePadrao} ${item.unidade}`} />
          {item.observacao.trim() && (
            <Linha rotulo="Observação" valor={item.observacao.trim()} />
          )}
          <Linha rotulo="Lista" valor={item.lista.nome} />
        </dl>
      </Dialogo>

      <AvisoCentral mensagem={item.aviso} aoFechar={item.fecharAviso} />
    </>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground text-xs">{rotulo}</dt>
      <dd className="text-foreground truncate text-right text-sm">{valor}</dd>
    </div>
  );
}