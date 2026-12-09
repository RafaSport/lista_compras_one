import "server-only";

import { prisma } from "@/server/prisma";
import { usuarioAtual } from "@/server/sessao";

// Decimal do Prisma vira string no JSON. Converter aqui evita que o schema
// do aparelho reprove o payload inteiro.
function numero(valor: unknown): number | null {
  return valor === null || valor === undefined ? null : Number(valor);
}

function iso(data: Date | null): string | null {
  return data === null ? null : data.toISOString();
}

export async function GET(): Promise<Response> {
  try {
    const usuarioId = await usuarioAtual();
    if (!usuarioId) {
      return Response.json({ erro: "Sessão não autenticada." }, { status: 401 });
    }

    const [supermercados, tiposLista, produtos, compras] = await Promise.all([
      prisma.supermercado.findMany({ where: { usuarioId } }),
      prisma.tipoLista.findMany({ where: { usuarioId } }),
      prisma.produto.findMany({ where: { usuarioId } }),
      prisma.compra.findMany({
        where: { usuarioId, situacao: "finalizada" },
        orderBy: { finalizadaEm: "asc" },
        include: { itens: true },
      }),
    ]);

    const corpo = {
      supermercados: supermercados.map((supermercado) => ({
        id: supermercado.id,
        nome: supermercado.nome,
        cor: supermercado.cor,
        ativo: supermercado.ativo,
        criadoEm: supermercado.criadoEm.toISOString(),
        atualizadoEm: supermercado.atualizadoEm.toISOString(),
      })),
      tiposLista: tiposLista.map((tipoLista) => ({
        id: tipoLista.id,
        nome: tipoLista.nome,
        cor: tipoLista.cor,
        ativo: tipoLista.ativo,
        criadoEm: tipoLista.criadoEm.toISOString(),
        atualizadoEm: tipoLista.atualizadoEm.toISOString(),
      })),
      produtos: produtos.map((produto) => ({
        id: produto.id,
        nome: produto.nome,
        tipoMedida: produto.tipoMedida,
        ativo: produto.ativo,
        criadoEm: produto.criadoEm.toISOString(),
        atualizadoEm: produto.atualizadoEm.toISOString(),
      })),
      compras: compras.map((compra) => ({
        compra: {
          id: compra.id,
          supermercadoId: compra.supermercadoId,
          tipoListaId: compra.tipoListaId,
          situacao: compra.situacao,
          valorTotal: compra.valorTotal,
          criadaEm: compra.criadaEm.toISOString(),
          fechadaEm: iso(compra.fechadaEm),
          finalizadaEm: iso(compra.finalizadaEm),
          salvaEm: iso(compra.salvaEm),
          atualizadoEm: compra.atualizadoEm.toISOString(),
        },
        itens: compra.itens.map((item) => ({
          id: item.id,
          produtoId: item.produtoId,
          situacao: item.situacao,
          quantidade: Number(item.quantidade),
          embalagem: item.embalagem,
          conteudo: Number(item.conteudo),
          unidade: item.unidade,
          marca: item.marca,
          observacao: item.observacao,
          valorUnitario: item.valorUnitario,
          valorItem: item.valorItem,
          unidadeBase: item.unidadeBase,
          precoUnidadeBase: numero(item.precoUnidadeBase),
          compradoEm: iso(item.compradoEm),
        })),
      })),
    };

    // O contrato é validado no aparelho, em baixarDoServidor, com o mesmo schema.
    return Response.json(corpo, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ erro: "Não foi possível baixar os dados." }, { status: 500 });
  }
}
