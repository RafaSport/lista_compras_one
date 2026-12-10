import "server-only";

import { supermercadoSchema } from "@/schemas/cadastros";
import { prisma } from "@/server/prisma";
import { usuarioAtual } from "@/server/sessao";
import { extrairId } from "@/server/validacao";
import { Prisma } from "@prisma/client";

export async function GET(): Promise<Response> {
  try {
    const usuarioId = await usuarioAtual();

    if (!usuarioId) {
      return Response.json({ erro: "Sessão não autenticada." }, { status: 401 });
    }

    const supermercados = await prisma.supermercado.findMany({
      where: { usuarioId, ativo: true },
      orderBy: { nome: "asc" },
      select: {
        id: true,
        usuarioId: true,
        nome: true,
        cor: true,
        ativo: true,
        criadoEm: true,
        atualizadoEm: true,
      },
    });

    return Response.json(
      supermercados.map((supermercado) => ({
        id: supermercado.id,
        usuario_id: supermercado.usuarioId,
        nome: supermercado.nome,
        cor: supermercado.cor,
        ativo: supermercado.ativo,
        criado_em: supermercado.criadoEm,
        atualizado_em: supermercado.atualizadoEm,
      })),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json({ erro: "Não foi possível listar os supermercados." }, { status: 500 });
  }
}

export async function POST(requisicao: Request): Promise<Response> {
  const usuarioId = await usuarioAtual();
  if (!usuarioId) {
    return Response.json({ erro: "Sessão não autenticada." }, { status: 401 });
  }

  let corpo: unknown;
  try {
    corpo = await requisicao.json();
  } catch {
    return Response.json({ erro: "O corpo precisa ser JSON válido." }, { status: 400 });
  }

  const id = extrairId(corpo);
  const dados = supermercadoSchema.safeParse(corpo);
  if (!id || !dados.success) {
    return Response.json(
      { erro: "Cadastro inválido.", detalhes: dados.success ? undefined : dados.error.issues },
      { status: 400 },
    );
  }

  try {
    const supermercado = await prisma.supermercado.create({
      data: { id, usuarioId, nome: dados.data.nome, cor: dados.data.cor },
      select: { id: true },
    });
    return Response.json(supermercado, { status: 201 });
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002") {
      return Response.json({ erro: "Já existe um supermercado com esse nome." }, { status: 409 });
    }
    return Response.json({ erro: "Não foi possível criar o supermercado." }, { status: 500 });
  }
}
