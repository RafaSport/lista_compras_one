"use client";

import { FormularioCadastroComCor } from "@/components/forms/formulario-cadastro-com-cor";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { useEscritaSupermercados } from "@/hooks/use-escrita-supermercados";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { supermercadoSchema } from "@/schemas/cadastros";
import type { Supermercado } from "@/types/banco-local";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Tela de criação e edição de mercado.
// Com ?id=<mercadoId> na URL, o formulário entra em modo de edição.
export default function PaginaNovoMercado() {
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
  return <CarregarMercado usuarioId={usuarioId} />;
}

// Resolve o mercado alvo antes de montar o formulário.
// O formulário só nasce com os dados prontos, então o estado inicial é correto.
function CarregarMercado({ usuarioId }: { usuarioId: string }) {
  const parametros = useSearchParams();
  const mercadoId = parametros.get("id");
  const editando = mercadoId !== null;
  const { dados: mercados, carregando } = useSupermercados(usuarioId);
  const mercadoAtual = editando ? (mercados.find((item) => item.id === mercadoId) ?? null) : null;

  if (editando && carregando) {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }
  if (editando && !mercadoAtual) {
    return (
      <div className="flex flex-col gap-3">
        <Erro
          titulo="Mercado não encontrado"
          descricao="O mercado pode ter sido excluído em outro aparelho."
        />
        <Link href="/mercados" className="self-center">
          <Botao variante="secundario" tamanho="sm">
            Voltar para mercados
          </Botao>
        </Link>
      </div>
    );
  }
  // A key garante instância nova por mercado. Sem ela, navegar de ?id=A para ?id=B
  // reaproveita o componente e o estado inicial nunca recalcula.
  return (
    <FormularioMercado key={mercadoId ?? "novo"} usuarioId={usuarioId} mercado={mercadoAtual} />
  );
}

function FormularioMercado({
  usuarioId,
  mercado,
}: {
  usuarioId: string;
  mercado: Supermercado | null;
}) {
  // Escrita sem inscrição reativa: não segura a navegação.
  const { criar, atualizar } = useEscritaSupermercados(usuarioId);

  return (
    <FormularioCadastroComCor
      schema={supermercadoSchema}
      editando={mercado !== null}
      nomeInicial={mercado?.nome}
      corInicial={mercado?.cor}
      rotulos={{
        tituloNovo: "Informações do Mercado Novo",
        tituloEdicao: "Editar Mercado",
        campoNome: "Nome do Mercado",
        placeholderNome: "Ex: Assaí, Pão de Açúcar...",
        campoCor: "Cor do Mercado",
        botaoSalvarNovo: "Salvar Mercado",
      }}
      destinoFallback="/mercados"
      mensagemErroPadrao="Não foi possível salvar o mercado."
      salvar={async (dados, editando) => {
        if (editando && mercado) {
          await atualizar({ id: mercado.id, dados });
          return;
        }
        await criar(dados);
      }}
    />
  );
}
