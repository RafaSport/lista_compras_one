"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Seletor } from "@/components/forms/seletor";
import { Erro, Esqueleto } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { LinkTexto } from "@/components/ui/link-texto";
import { useDadosFormularioItem } from "@/hooks/use-dados-formulario-item";
import { useFormularioItem, type DadosFormularioItem } from "@/hooks/use-formulario-item";
import { useVoltar } from "@/hooks/use-voltar";

type Props = {
  usuarioId: string;
  tipoListaId: string;
  /** Presente em modo edição: o item abre já preenchido. */
  itemId?: string;
};

// Formulário de item padrão da lista, no cadastro e na edição.
// A casca cuida de carregar e dos estados; os campos ficam em CamposItem.
export function FormularioItem({ usuarioId, tipoListaId, itemId }: Props) {
  const dados = useDadosFormularioItem(usuarioId, tipoListaId, itemId);
  const lista = dados.lista;

  // Em modo edição, o formulário não monta antes de o item existir.
  // Sem essa espera, o estado inicial pode ser calculado com o item ausente
  // e o formulário fica em branco até a próxima remontagem.
  const aguardandoItem = Boolean(itemId) && !dados.itemAtual && !dados.itemNaoEncontrado;

  if (dados.carregando || aguardandoItem) {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (!lista) {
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

  if (dados.itemNaoEncontrado) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Item não encontrado"
          descricao="Ele pode ter sido excluído. Volte para a lista e escolha outro."
        />
        <LinkTexto href={`/listas/${tipoListaId}`} className="self-center">
          Voltar para a lista
        </LinkTexto>
      </div>
    );
  }

  // A `key` garante uma instância nova por item. Sem ela, navegar de um item
  // para outro reutiliza o mesmo componente e o estado inicial nunca recalcula.
  return <CamposItem key={itemId ?? "novo"} dados={{ ...dados, lista }} />;
}

function CamposItem({ dados }: { dados: DadosFormularioItem }) {
  const item = useFormularioItem(dados);
  const voltar = useVoltar(`/listas/${dados.tipoListaId}`);

  return (
    <>
      <Formulario onSubmit={item.enviar} className="gap-2">
        <p className="text-foreground text-center text-sm font-medium">
          {item.editando ? `Editar item em ${item.lista.nome}` : `Novo item em ${item.lista.nome}`}
        </p>

        <Campo
          rotulo="Descrição"
          placeholder="Ex: Arroz, Sabão em pó..."
          value={item.valores.descricao}
          onChange={(evento) => item.definirDescricao(evento.target.value)}
          maxLength={80}
          autoComplete="off"
          obrigatorio
        />

        <div className="grid grid-cols-2 gap-2">
          <Seletor
            rotulo="Unidade"
            opcoes={item.opcoesUnidade}
            value={item.valores.unidade}
            onChange={(evento) => item.alterarUnidade(evento.target.value)}
          />

          <Campo
            rotulo="Qtd. Padrão"
            placeholder="Ex: 10"
            inputMode="decimal"
            value={item.valores.quantidade}
            onChange={(evento) => item.definirQuantidade(evento.target.value)}
            maxLength={6}
            autoComplete="off"
          />
        </div>

        <Campo
          rotulo="Observação"
          placeholder="Ex: Marca X, embalagem grande..."
          value={item.valores.observacao}
          onChange={(evento) => item.definirObservacao(evento.target.value)}
          maxLength={120}
          autoComplete="off"
        />

        <div className="flex gap-2">
          <Botao type="button" variante="secundario" onClick={voltar} className="flex-1">
            Cancelar
          </Botao>

          <Botao type="submit" disabled={!item.podeSalvar} className="flex-1">
            {item.editando ? "Salvar" : "Adicionar"}
          </Botao>
        </div>
      </Formulario>

      <Dialogo
        aberto={item.confirmando}
        aoFechar={item.cancelarConfirmacao}
        titulo={item.editando ? "Salvar alterações?" : "Adicionar item?"}
        textoConfirmar={item.editando ? "Salvar" : "Adicionar"}
        aoConfirmar={item.salvar}
        carregando={item.salvando}
      >
        <dl className="flex flex-col gap-1.5">
          <Linha rotulo="Item" valor={item.valores.descricao.trim()} />
          <Linha rotulo="Quantidade" valor={`${item.quantidadePadrao} ${item.valores.unidade}`} />
          {item.valores.observacao.trim() && (
            <Linha rotulo="Observação" valor={item.valores.observacao.trim()} />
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
