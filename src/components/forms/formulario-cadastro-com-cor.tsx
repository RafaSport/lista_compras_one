"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Botao } from "@/components/ui/botao";
import { SeletorCor } from "@/components/ui/seletor-cor";
import type { CorLista } from "@/types/banco-local";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Formato mínimo de um schema Zod: só o que este formulário consome. */
type SchemaDeCadastro<T> = {
  safeParse: (
    valor: unknown,
  ) => { success: true; data: T } | { success: false; error: { issues: { message: string }[] } };
};

type Rotulos = {
  tituloNovo: string;
  tituloEdicao: string;
  campoNome: string;
  placeholderNome: string;
  campoCor: string;
  botaoSalvarNovo: string;
};

type Props<T> = {
  schema: SchemaDeCadastro<T>;
  rotulos: Rotulos;
  /** Verdadeiro quando há registro para editar. */
  editando: boolean;
  nomeInicial?: string;
  corInicial?: CorLista | null;
  /** Persiste os dados validados. Recebe se estava editando. */
  salvar: (dados: T, editando: boolean) => Promise<void>;
  /** Rota do botão Cancelar e do retorno quando não há histórico. */
  destinoFallback: string;
  /** Texto exibido quando o erro lançado não é um Error. */
  mensagemErroPadrao: string;
};

/**
 * Cadastro com nome e cor, compartilhado entre lista e mercado.
 * Cuida de estado, validação e retorno de navegação. A gravação chega por
 * `salvar`, então cada tela decide o próprio repositório.
 */
export function FormularioCadastroComCor<T>({
  schema,
  rotulos,
  editando,
  nomeInicial,
  corInicial,
  salvar,
  destinoFallback,
  mensagemErroPadrao,
}: Props<T>) {
  const router = useRouter();
  const [nome, definirNome] = useState(() => nomeInicial ?? "");
  const [cor, definirCor] = useState<CorLista | null>(() => corInicial ?? null);
  const [erro, definirErro] = useState<string | null>(null);
  const [salvando, definirSalvando] = useState(false);

  const validacao = schema.safeParse({ nome, cor: cor ?? undefined });
  const podeSalvar = validacao.success && !salvando;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    if (!validacao.success) {
      definirErro(validacao.error.issues[0]?.message ?? "Dados inválidos.");
      return;
    }

    definirSalvando(true);
    definirErro(null);

    try {
      await salvar(validacao.data, editando);

      if (!editando) {
        definirNome("");
        definirCor(null);
      }

      // Recuar desfaz o push do link que abriu esta tela.
      if (window.history.length > 1) {
        router.back();
      } else {
        router.replace(destinoFallback);
      }
    } catch (causa) {
      definirErro(causa instanceof Error ? causa.message : mensagemErroPadrao);
    } finally {
      // Sempre libera o botão, mesmo quando a navegação não conclui.
      definirSalvando(false);
    }
  }

  return (
    <Formulario onSubmit={enviar} erroGeral={erro} className="gap-3">
      <p className="text-foreground text-center text-sm font-medium">
        {editando ? rotulos.tituloEdicao : rotulos.tituloNovo}
      </p>

      <Campo
        rotulo={rotulos.campoNome}
        value={nome}
        onChange={(evento) => definirNome(evento.target.value)}
        placeholder={rotulos.placeholderNome}
        maxLength={40}
        autoComplete="off"
        obrigatorio
      />

      <SeletorCor valor={cor} aoMudar={definirCor} rotulo={rotulos.campoCor} />

      <div className="flex gap-2">
        <Link href={destinoFallback} className="flex flex-1">
          <Botao type="button" variante="secundario" className="w-full">
            Cancelar
          </Botao>
        </Link>
        <Botao type="submit" disabled={!podeSalvar} carregando={salvando} className="flex-1">
          {editando ? "Salvar Alterações" : rotulos.botaoSalvarNovo}
        </Botao>
      </div>
    </Formulario>
  );
}
