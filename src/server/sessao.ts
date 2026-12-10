import { auth } from "@/auth";
import "server-only";

// Toda rota de API e Server Action passa por aqui.
// Devolve o usuarioId ou null — nunca lança, para o chamador decidir o 401.
export async function usuarioAtual(): Promise<string | null> {
  const sessao = await auth();
  return sessao?.user?.id ?? null;
}
