"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Seletor } from "@/components/forms/seletor";
import { Erro, Esqueleto } from "@/components/states";
import { AvisoCentral, type Aviso } from "@/components/ui/aviso-central";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { normalizarNomeProduto, tipoMedidaDaUnidade } from "@/domain/tipo-medida-da-unidade";
import { useEstadoInicial } from "@/hooks/use-estado-inicial";
import { useItensLista } from "@/hooks/use-itens-lista";
import { useProdutos } from "@/hooks/use-produtos";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { esquemaItemLista } from "@/schemas/itens-lista";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

type Unidade = "L" | "ml" | "kg" | "g" | "un";

const UNIDADES: { valor: Unidade; rotulo: string }[] = [
  { valor: "un", rotulo: "un" },
  { valor: "kg", rotulo: "kg" },
  { valor: "g", rotulo: "g" },
  { valor: "L", rotulo: "L" },
  { valor: "ml", rotulo: "ml" },
];

// Formulário de novo item padrão da lista.
// Minimalista de propósito: 4 campos e os botões lado a lado para caber
// na tela do celular sem rolagem.
export default function PaginaNovoItem() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";
  const parametros = useParams<{ id: string }>();
  const tipoListaId = typeof parametros?.id === "string" ? parametros.id : "";

  if (status === "loading") {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (status === "unauthenticated" || !usuarioId || !tipoListaId) {
    return (
      <Erro
        titulo="Não foi possível abrir o formulário"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }

  return <FormularioNovoItem usuarioId={usuarioId} tipoListaId={tipoListaId} />;
}

function FormularioNovoItem({
  usuarioId,
  tipoListaId,
}: {
  usuarioId: string;
  tipoListaId: string;
}) {
  const router = useRouter();
  const { dados: tipos, carregando } = useTiposLista(usuarioId);
  const { dados: produtos, criar: criarProduto } = useProdutos(usuarioId);
  const { dados: itens, criar: criarItem } = useItensLista(usuarioId, tipoListaId);

  const lista = tipos.find((tipo) => tipo.id === tipoListaId);

  const [descricao, definirDescricao] = useState("");
  const [unidade, definirUnidade] = useState<Unidade>("un");
  const [quantidade, definirQuantidade] = useState("1");
  const [observacao, definirObservacao] = useState("");
  const [confirmando, definirConfirmando] = useState(false);
  const [salvando, definirSalvando] = useState(false);
  const [aviso, definirAviso] = useState<Aviso | null>(null);

  function mostrarAviso(texto: string) {
    definirAviso({ texto, chave: Date.now() });
  }

  function limparFormulario() {
    definirDescricao("");
    definirUnidade("un");
    definirQuantidade("1");
    definirObservacao("");
  }

  // Devolve o formulário ao estado inicial ao sair da tela.
  useEstadoInicial(() => {
    definirDescricao("");
    definirUnidade("un");
    definirQuantidade("1");
    definirObservacao("");
    definirConfirmando(false);
    definirSalvando(false);
    definirAviso(null);
  });

  const numeroInformado = Number(quantidade);
  const quantidadePadrao = numeroInformado > 0 ? numeroInformado : 1;

  const validacao = esquemaItemLista.safeParse({
    descricao,
    observacao,
    unidade,
    quantidade_padrao: quantidade,
  });

  // A descrição vira o nome do produto, e produto exige ao menos 2 caracteres.
  const podeAdicionar = validacao.success && descricao.trim().length >= 2;

  // A lista não aceita o mesmo produto duas vezes (índice único do banco).
  // Descobrimos isso aqui, comparando pelo nome sem acento e sem caixa,
  // para o usuário ver uma frase legível em vez do erro do Dexie.
  function jaEstaNaLista(): boolean {
    const nomeNormalizado = normalizarNomeProduto(descricao);
    return itens.some((item) => {
      const produto = produtos.find((candidato) => candidato.id === item.produto_id);
      return produto ? normalizarNomeProduto(produto.nome) === nomeNormalizado : false;
    });
  }

  function traduzirErro(causa: unknown): string {
    const texto = causa instanceof Error ? causa.message : "";
    if (texto.includes("uniqueness requirements")) {
      return `${descricao.trim() || "Este item"} já está nesta lista.`;
    }
    return texto || "Não foi possível adicionar o item.";
  }

  function cancelar() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(`/listas/${tipoListaId}`);
  }

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    if (!podeAdicionar) {
      mostrarAviso(
        validacao.success
          ? "Use ao menos 2 caracteres na descrição."
          : (validacao.error.issues[0]?.message ?? "Confira os dados do item."),
      );
      return;
    }

    if (jaEstaNaLista()) {
      mostrarAviso(`${descricao.trim()} já está nesta lista.`);
      limparFormulario();
      return;
    }

    definirConfirmando(true);
  }

  async function adicionar() {
    definirSalvando(true);

    try {
      const nome = descricao.trim();
      const tipoMedida = tipoMedidaDaUnidade(unidade);
      const nomeNormalizado = normalizarNomeProduto(nome);

      const existente = produtos.find(
        (produto) =>
          normalizarNomeProduto(produto.nome) === nomeNormalizado &&
          produto.tipo_medida === tipoMedida,
      );

      const produtoId = existente ? existente.id : (await criarProduto({ nome, tipoMedida })).id;

      await criarItem({
        tipoListaId,
        produtoId,
        quantidadePadrao,
        unidadePadrao: unidade,
        observacao: observacao.trim() || undefined,
      });

      definirConfirmando(false);
      router.replace(`/listas/${tipoListaId}`);
    } catch (causa) {
      definirConfirmando(false);
      definirSalvando(false);
      mostrarAviso(traduzirErro(causa));
      // A duplicidade limpa o formulário; falha de rede preserva o que foi digitado.
      if (causa instanceof Error && causa.message.includes("uniqueness requirements")) {
        limparFormulario();
      }
    }
  }

  if (carregando) {
    return <Esqueleto variante="linha" quantidade={4} />;
  }

  if (!lista) {
    return (
      <Erro
        titulo="Lista não encontrada"
        descricao="Ela pode ter sido excluída. Volte para Minhas Listas e escolha outra."
      />
    );
  }

  return (
    <>
      <Formulario onSubmit={enviar} className="gap-2">
        <p className="text-foreground text-center text-sm font-medium">
          Novo item em {lista.nome}
        </p>

        <Campo
          rotulo="Descrição"
          placeholder="Ex: Arroz, Sabão em pó..."
          value={descricao}
          onChange={(e) => definirDescricao(e.target.value)}
          maxLength={80}
          autoComplete="off"
          obrigatorio
        />

        <div className="grid grid-cols-2 gap-2">
          <Seletor
            rotulo="Unidade"
            opcoes={UNIDADES}
            value={unidade}
            onChange={(e) => definirUnidade(e.target.value as Unidade)}
          />

          <Campo
            rotulo="Qtd. Padrão"
            placeholder="Ex: 10"
            inputMode="decimal"
            value={quantidade}
            onChange={(e) => definirQuantidade(e.target.value)}
            maxLength={6}
            autoComplete="off"
          />
        </div>

        <Campo
          rotulo="Observação"
          placeholder="Ex: Marca X, embalagem grande..."
          value={observacao}
          onChange={(e) => definirObservacao(e.target.value)}
          maxLength={120}
          autoComplete="off"
        />

        <div className="flex gap-2">
          <Botao type="button" variante="secundario" onClick={cancelar} className="flex-1">
            Cancelar
          </Botao>

          <Botao type="submit" disabled={!podeAdicionar} className="flex-1">
            Adicionar
          </Botao>
        </div>
      </Formulario>

      <Dialogo
        aberto={confirmando}
        aoFechar={() => definirConfirmando(false)}
        titulo="Adicionar item?"
        textoConfirmar="Adicionar"
        aoConfirmar={adicionar}
        carregando={salvando}
      >
        <dl className="flex flex-col gap-1.5">
          <Linha rotulo="Item" valor={descricao.trim()} />
          <Linha rotulo="Quantidade" valor={`${quantidadePadrao} ${unidade}`} />
          {observacao.trim() && <Linha rotulo="Observação" valor={observacao.trim()} />}
          <Linha rotulo="Lista" valor={lista.nome} />
        </dl>
      </Dialogo>

      <AvisoCentral mensagem={aviso} aoFechar={() => definirAviso(null)} />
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