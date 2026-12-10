"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { SeletorCor } from "@/components/ui/seletor-cor";
import { useEscritaSupermercados } from "@/hooks/use-escrita-supermercados";
import { useSupermercados } from "@/hooks/use-supermercados";
import { useUsuarioSessao } from "@/hooks/use-usuario-sessao";
import { supermercadoSchema } from "@/schemas/cadastros";
import type { CorLista, Supermercado } from "@/types/banco-local";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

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

type Props = {
  usuarioId: string;
  /** Mercado em edição, ou null no cadastro novo. */
  mercado: Supermercado | null;
};

function FormularioMercado({ usuarioId, mercado }: Props) {
  const router = useRouter();
  // Escrita sem inscrição reativa: não segura a navegação.
  const { criar, atualizar } = useEscritaSupermercados(usuarioId);
  const editando = mercado !== null;

  // Estado inicial derivado do que já está carregado, na própria montagem.
  const [nome, definirNome] = useState(() => mercado?.nome ?? "");
  const [cor, definirCor] = useState<CorLista | null>(() => mercado?.cor ?? null);
  const [erro, definirErro] = useState<string | null>(null);
  const [salvando, definirSalvando] = useState(false);

  const validacao = supermercadoSchema.safeParse({ nome, cor: cor ?? undefined });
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
      if (mercado) {
        await atualizar({ id: mercado.id, dados: validacao.data });
      } else {
        await criar(validacao.data);
      }
      if (!mercado) {
        definirNome("");
        definirCor(null);
      }
      // Recuar desfaz o push do link que abriu esta tela.
      if (window.history.length > 1) {
        router.back();
      } else {
        router.replace("/mercados");
      }
    } catch (causa) {
      definirErro(causa instanceof Error ? causa.message : "Não foi possível salvar o mercado.");
    } finally {
      // Sempre libera o botão, mesmo quando a navegação não conclui.
      definirSalvando(false);
    }
  }

  return (
    <Formulario onSubmit={salvar} erroGeral={erro} className="gap-3">
      <p className="text-foreground text-center text-sm font-medium">
        {editando ? "Editar Mercado" : "Informações do Mercado Novo"}
      </p>
      <Campo
        rotulo="Nome do Mercado"
        value={nome}
        onChange={(evento) => definirNome(evento.target.value)}
        placeholder="Ex: Assaí, Pão de Açúcar..."
        maxLength={40}
        autoComplete="off"
        obrigatorio
      />
      <SeletorCor valor={cor} aoMudar={definirCor} rotulo="Cor do Mercado" />
      <div className="flex gap-2">
        <Link href="/mercados" className="flex flex-1">
          <Botao type="button" variante="secundario" className="w-full">
            Cancelar
          </Botao>
        </Link>
        <Botao type="submit" disabled={!podeSalvar} carregando={salvando} className="flex-1">
          {editando ? "Salvar Alterações" : "Salvar Mercado"}
        </Botao>
      </div>
    </Formulario>
  );
}
