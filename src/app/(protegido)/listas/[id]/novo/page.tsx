"use client";

import { Campo } from "@/components/forms/campo";
import { Formulario } from "@/components/forms/formulario";
import { Seletor } from "@/components/forms/seletor";
import { Erro, Esqueleto } from "@/components/states";
import { Botao } from "@/components/ui/botao";
import { useEstadoInicial } from "@/hooks/use-estado-inicial";
import { useTiposLista } from "@/hooks/use-tipos-lista";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

type Unidade = "L" | "ml" | "kg" | "g" | "un";

// Unidades aceitas pelo modelo. "un" é o padrão, então quem não escolhe nada
// já tem um valor válido — é o que mantém Unidade e Qtd. opcionais na tela.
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
  const lista = tipos.find((tipo) => tipo.id === tipoListaId);

  const [descricao, definirDescricao] = useState("");
  const [unidade, definirUnidade] = useState<Unidade>("un");
  const [quantidade, definirQuantidade] = useState("1");
  const [observacao, definirObservacao] = useState("");

  // Devolve o formulário ao estado inicial ao sair da tela.
  useEstadoInicial(() => {
    definirDescricao("");
    definirUnidade("un");
    definirQuantidade("1");
    definirObservacao("");
  });

  // Regra única de habilitação: só a descrição é obrigatória.
  const podeAdicionar = descricao.trim().length > 0;

  function cancelar() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push(`/listas/${tipoListaId}`);
  }

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    // A confirmação e a gravação do item entram no próximo passo.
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
    <Formulario onSubmit={enviar} className="gap-2">
      <p className="text-foreground text-center text-sm font-medium">Novo item em {lista.nome}</p>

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
  );
}