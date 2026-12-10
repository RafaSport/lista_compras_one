import "server-only";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { cadastroSchema } from "@/schemas/senha";
import { gerarLogin } from "@/domain/gerar-login";

// Cria um usuário. Rota pública (RF21).
export async function POST(requisicao: Request): Promise<Response> {
  const corpo = await requisicao.json().catch(() => null);
  const parsed = cadastroSchema.safeParse(corpo);
  if (!parsed.success) {
    return Response.json({ erro: "Dados inválidos." }, { status: 400 });
  }

  const { nome, sobrenome, senha } = parsed.data;
  const login = gerarLogin(nome, sobrenome);
  if (!login || login === ".") {
    return Response.json({ erro: "Informe nome e sobrenome válidos." }, { status: 400 });
  }

  const existente = await prisma.usuario.findUnique({ where: { login } });
  if (existente) {
    return Response.json({ erro: "Login já existe.", login }, { status: 409 });
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  try {
    await prisma.usuario.create({
      data: { nome, sobrenome, login, senhaHash },
    });
  } catch (erro) {
    // Só violação de unicidade é 409. Qualquer outro erro é falha do servidor
    // e precisa aparecer no log, em vez de virar "login já existe".
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002") {
      return Response.json({ erro: "Login já existe.", login }, { status: 409 });
    }
    console.error("Falha ao criar usuário:", erro);
    return Response.json({ erro: "Não foi possível criar o usuário." }, { status: 500 });
  }

  return Response.json({ login }, { status: 201 });
}
