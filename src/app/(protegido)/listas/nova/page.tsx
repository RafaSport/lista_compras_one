"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { SeletorCor } from "@/components/ui/seletor-cor";
import { useEscritaTiposLista } from "@/hooks/use-escrita-tipos-lista";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { tipoListaSchema } from "@/schemas/cadastros";
import type { CorLista, TipoLista } from "@/types/banco-local";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

// Tela de criação e edição de lista.
// Com ?id=<listaId> na URL, o formulário entra em modo de edição.
export default function PaginaNovaLista() {
  const { data: sessao, status } = useSession();
  const usuarioId = sessao?.user?.id ?? "";

  if (status === "loading") {
    return <Esqueleto variante="cartao" quantidade={2} />;
  }
  if (status === "unauthenticated" || !usuarioId) {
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

type Props = {
  usuarioId: string;
  /** Lista em edição, ou null no cadastro novo. */
  lista: TipoLista | null;
};

function FormularioLista({ usuarioId, lista }: Props) {
  const router = useRouter();
  // Escrita sem inscrição reativa: não segura a navegação.
  const { criar, atualizar } = useEscritaTiposLista(usuarioId);

  const editando = lista !== null;

  // Estado inicial derivado do que já está carregado, na própria montagem.
  const [nome, definirNome] = useState(() => lista?.nome ?? "");
  const [cor, definirCor] = useState<CorLista | null>(() => lista?.cor ?? null);
  const [erro, definirErro] = useState<string | null>(null);
  const [salvando, definirSalvando] = useState(false);

  const validacao = tipoListaSchema.safeParse({ nome, cor: cor ?? undefined });
  const podeSalvar = validacao.success && !salvando;

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!validacao.success) {
      definirErro(validacao.error.issues[0]?.message ?? "Dados inválidos.");
      return;
    }
    definirSalvando(true);
    definirErro(null);
    try {
      if (lista) {
        await atualizar({ id: lista.id, dados: validacao.data });
      } else {
        await criar(validacao.data);
      }
      if (!lista) {
        definirNome("");
        definirCor(null);
      }
      // Mesma razão do formulário de item: recuar desfaz o push do link.
      if (window.history.length > 1) {
        router.back();
      } else {
        router.replace("/listas");
      }
    } catch (causa) {
      definirErro(causa instanceof Error ? causa.message : "Não foi possível salvar a lista.");
    } finally {
      // Sempre libera o botão, mesmo quando a navegação não conclui.
      definirSalvando(false);
    }
  }

  return (
    <Formulario onSubmit={salvar} erroGeral={erro} className="gap-3">
      <p className="text-foreground text-center text-sm font-medium">
        {editando ? "Editar Lista" : "Informações da Lista Nova"}
      </p>

      <Campo
        rotulo="Nome da Lista"
        value={nome}
        onChange={(evento) => definirNome(evento.target.value)}
        placeholder="Ex: Alimentos, Limpeza..."
        maxLength={40}
        autoComplete="off"
        obrigatorio
      />

      <SeletorCor valor={cor} aoMudar={definirCor} />

      <div className="flex gap-2">
        <Link href="/listas" className="flex flex-1">
          <Botao type="button" variante="secundario" className="w-full">
            Cancelar
          </Botao>
        </Link>
        <Botao type="submit" disabled={!podeSalvar} carregando={salvando} className="flex-1">
          {editando ? "Salvar Alterações" : "Salvar Lista"}
        </Botao>
      </div>
    </Formulario>
  );
}
