"use client";

import { FormularioCadastroComCor } from "@/components/forms/formulario-cadastro-com-cor";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { useEscritaTiposLista } from "@/hooks/use-escrita-tipos-lista";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { tipoListaSchema } from "@/schemas/cadastros";
import type { TipoLista } from "@/types/banco-local";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Tela de criação e edição de lista.
// Com ?id=<listaId> na URL, o formulário entra em modo de edição.
export default function PaginaNovaLista() {
  const { usuarioId, carregando, semSessao } = useUsuarioSessao();

  if (carregando) {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }
  if (semSessao) {
    return (
      <Erro
        titulo="Não foi possível abrir o formulário"
        descricao="Sessão não encontrada. Saia e entre novamente."
      />
    );
  }
  return <CarregarLista usuarioId={usuarioId} />;
}

// Resolve a lista alvo antes de montar o formulário.
// O formulário só nasce com os dados prontos, então o estado inicial é correto.
function CarregarLista({ usuarioId }: { usuarioId: string }) {
  const parametros = useSearchParams();
  const listaId = parametros.get("id");
  const editando = listaId !== null;
  const { dados: tiposLista, carregando } = useTiposLista(usuarioId);
  const listaAtual = editando ? (tiposLista.find((item) => item.id === listaId) ?? null) : null;

  if (editando && carregando) {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }
  if (editando && !listaAtual) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Lista não encontrada"
          descricao="A lista pode ter sido excluída em outro aparelho."
        />
        <Link href="/listas" className="self-center">
          <Botao variante="secundario" tamanho="sm">
            Voltar para listas
          </Botao>
        </Link>
      </div>
    );
  }
  // A key garante instância nova por lista. Sem ela, navegar de ?id=A para ?id=B
  // reaproveita o componente e o estado inicial nunca recalcula.
  return <FormularioLista key={listaId ?? "nova"} usuarioId={usuarioId} lista={listaAtual} />;
}

function FormularioLista({ usuarioId, lista }: { usuarioId: string; lista: TipoLista | null }) {
  // Escrita sem inscrição reativa: não segura a navegação.
  const { criar, atualizar } = useEscritaTiposLista(usuarioId);

  return (
    <FormularioCadastroComCor
      schema={tipoListaSchema}
      editando={lista !== null}
      nomeInicial={lista?.nome}
      corInicial={lista?.cor}
      rotulos={{
        tituloNovo: "Informações da Lista Nova",
        tituloEdicao: "Editar Lista",
        campoNome: "Nome da Lista",
        placeholderNome: "Ex: Alimentos, Limpeza...",
        campoCor: "Cor da Lista",
        botaoSalvarNovo: "Salvar Lista",
      }}
      destinoFallback="/listas"
      mensagemErroPadrao="Não foi possível salvar a lista."
      salvar={async (dados, editando) => {
        if (editando && lista) {
          await atualizar({ id: lista.id, dados });
          return;
        }
        await criar(dados);
      }}
    />
  );
}
