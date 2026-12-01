"use client";

import { DialogoNovoMercado } from "@/components/compras/dialogo-novo-mercado";
import { SelecaoLista } from "@/components/compras/selecao-lista";
import { SelecaoMercado } from "@/components/compras/selecao-mercado";
import { Erro, Esqueleto, Vazio } from "@/components/states";
import { AvisoCentral } from "@/components/ui/aviso-central";
import { AvatarLetra } from "@/components/ui/avatar-letra";
import { Botao } from "@/components/ui/botao";
import { Dialogo } from "@/components/ui/dialogo";
import { LinkTexto } from "@/components/ui/link-texto";
import { corDoMercado } from "@/domain/nova-compra";
import { useNovaCompra } from "@/hooks/use-nova-compra";
import { useVoltar } from "@/hooks/use-voltar";

// Tela de nova compra em dois passos: mercado e depois lista.
// Só desenha: estado e regras ficam no useNovaCompra.
export function FormularioNovaCompra({ usuarioId }: { usuarioId: string }) {
  const fluxo = useNovaCompra(usuarioId);
  const cancelar = useVoltar("/compras");

  if (fluxo.carregando) {
    return <Esqueleto variante="cartao" quantidade={3} />;
  }

  if (fluxo.erro) {
    return <Erro descricao={fluxo.erro} />;
  }

  const escolhendoMercado = fluxo.passo === "mercado";

  return (
    <>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-foreground text-lg font-semibold">Nova compra</h1>
          <p className="text-muted-foreground text-xs">
            {escolhendoMercado
              ? "Passo 1 de 2: escolha o supermercado"
              : "Passo 2 de 2: escolha a lista de itens"}
          </p>
        </div>

        {escolhendoMercado ? (
          <>
            {fluxo.mercados.length === 0 ? (
              <Vazio
                titulo="Nenhum supermercado"
                descricao="Cadastre um mercado para começar a compra."
              />
            ) : (
              <SelecaoMercado
                mercados={fluxo.mercados}
                mercadoId={fluxo.mercadoId}
                aoSelecionar={fluxo.selecionarMercado}
                aoExcluir={fluxo.pedirExclusao}
              />
            )}

            <Botao variante="secundario" onClick={fluxo.abrirNovoMercado} className="w-full">
              + Novo supermercado
            </Botao>
          </>
        ) : (
          <>
            {fluxo.mercadoSelecionado && (
              <div className="border-primary/30 bg-card flex items-center gap-3 rounded-lg border p-3">
                <AvatarLetra
                  nome={fluxo.mercadoSelecionado.nome}
                  cor={corDoMercado(fluxo.mercadoSelecionado.id)}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-card-foreground truncate text-sm font-medium">
                    {fluxo.mercadoSelecionado.nome}
                  </p>
                  <p className="text-muted-foreground text-xs">Supermercado escolhido</p>
                </div>
              </div>
            )}

            {fluxo.listas.length === 0 ? (
              <Vazio
                titulo="Nenhuma lista criada"
                descricao="Crie uma lista com itens para montar a compra."
              />
            ) : (
              <SelecaoLista
                listas={fluxo.listas}
                contagens={fluxo.contagens}
                tipoListaId={fluxo.tipoListaId}
                aoSelecionar={fluxo.selecionarLista}
              />
            )}

            <LinkTexto href="/listas/nova" className="self-center text-sm">
              Criar nova lista
            </LinkTexto>
          </>
        )}

        <div className="flex gap-2">
          <Botao
            variante="secundario"
            onClick={escolhendoMercado ? cancelar : fluxo.voltarParaMercados}
            className="flex-1"
          >
            {escolhendoMercado ? "Cancelar" : "Trocar mercado"}
          </Botao>

          {escolhendoMercado ? (
            <Botao onClick={fluxo.avancar} disabled={!fluxo.podeAvancar} className="flex-1">
              Escolher a lista
            </Botao>
          ) : (
            <Botao
              onClick={fluxo.criarCompra}
              disabled={!fluxo.podeCriar}
              carregando={fluxo.criando}
              className="flex-1"
            >
              Criar compra
            </Botao>
          )}
        </div>
      </div>

      <DialogoNovoMercado
        aberto={fluxo.novoMercadoAberto}
        nome={fluxo.nomeNovoMercado}
        salvando={fluxo.salvandoMercado}
        aoMudarNome={fluxo.definirNomeNovoMercado}
        aoFechar={fluxo.fecharNovoMercado}
        aoConfirmar={fluxo.adicionarMercado}
      />

      <Dialogo
        aberto={fluxo.mercadoParaExcluir !== null}
        aoFechar={fluxo.cancelarExclusao}
        titulo="Excluir supermercado"
        descricao={
          fluxo.mercadoParaExcluir
            ? `Excluir "${fluxo.mercadoParaExcluir.nome}"? Se já houver compras com este mercado, ele será desativado em vez de apagado.`
            : undefined
        }
        textoConfirmar="Excluir"
        aoConfirmar={fluxo.confirmarExclusao}
        carregando={fluxo.excluindoMercado}
        varianteConfirmar="perigo"
      />

      <AvisoCentral
        mensagem={fluxo.aviso}
        variante={fluxo.varianteAviso}
        aoFechar={fluxo.fecharAviso}
      />
    </>
  );
}
