/** Marcador local de sessão: permite abrir o app sem internet (RNF01, RNF04). */
import Dexie, { type Table } from "dexie";

export const NOME_BANCO_SESSAO = "lista-de-compras-sessao";
export const DURACAO_SESSAO_DIAS = 50;
const UM_DIA_MS = 24 * 60 * 60 * 1000;

export interface MarcadorSessao {
  usuario_id: string;
  nome: string;
  valido_ate: string;
}

/** Verdadeiro só com data válida e futura. */
export function marcadorValido(marcador: MarcadorSessao | null, agora: Date): boolean {
  if (!marcador) return false;
  const validade = new Date(marcador.valido_ate).getTime();
  if (Number.isNaN(validade)) return false;
  return validade > agora.getTime();
}

class BancoSessao extends Dexie {
  sessao!: Table<MarcadorSessao, string>;

  constructor() {
    super(NOME_BANCO_SESSAO);
    this.version(1).stores({ sessao: "usuario_id" });
  }
}

let bancoSessao: BancoSessao | null = null;

function abrirBancoSessao(): BancoSessao {
  if (!bancoSessao) bancoSessao = new BancoSessao();
  return bancoSessao;
}

/** Grava o marcador após o login com internet e renova a validade. */
export async function gravarMarcadorSessao(entrada: {
  usuarioId: string;
  nome: string;
  agora?: Date;
}): Promise<MarcadorSessao> {
  const agora = entrada.agora ?? new Date();
  const marcador: MarcadorSessao = {
    usuario_id: entrada.usuarioId,
    nome: entrada.nome,
    valido_ate: new Date(agora.getTime() + DURACAO_SESSAO_DIAS * UM_DIA_MS).toISOString(),
  };
  await abrirBancoSessao().sessao.put(marcador);
  return marcador;
}

/** Marcador do usuário, se ainda estiver dentro da validade. */
export async function lerMarcadorSessaoValido(
  usuarioId: string,
  agora: Date = new Date(),
): Promise<MarcadorSessao | null> {
  const marcador = (await abrirBancoSessao().sessao.get(usuarioId)) ?? null;
  return marcadorValido(marcador, agora) ? marcador : null;
}

/** Logout apaga o marcador do aparelho. */
export async function apagarMarcadorSessao(usuarioId: string): Promise<void> {
  await abrirBancoSessao().sessao.delete(usuarioId);
}

/** Marcador do aparelho sem exigir o id: usado quando o servidor não responde. */
export async function lerMarcadorAtual(agora: Date = new Date()): Promise<MarcadorSessao | null> {
  const marcadores = await abrirBancoSessao().sessao.toArray();
  return marcadores.find((marcador) => marcadorValido(marcador, agora)) ?? null;
}

/** Logout apaga o marcador sem precisar do id em mãos. */
export async function apagarMarcadorAtual(): Promise<void> {
  await abrirBancoSessao().sessao.clear();
}
