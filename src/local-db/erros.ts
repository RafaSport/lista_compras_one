/** Traduz falhas do banco local para algo que a tela possa exibir. */

// Índice único [tipo_lista_id+produto_id]: o item já está na lista.
const TEXTO_DUPLICIDADE = "uniqueness requirements";

/** Reconhece a violação de unicidade sem vazar o texto técnico do Dexie. */
export function ehDuplicidade(causa: unknown): boolean {
  return causa instanceof Error && causa.message.includes(TEXTO_DUPLICIDADE);
}

/** Usa a mensagem da falha quando existe texto; caso contrário, o plano B da tela. */
export function mensagemDeErro(causa: unknown, alternativa: string): string {
  if (!(causa instanceof Error)) return alternativa;

  const texto = causa.message.trim();
  return texto.length > 0 ? texto : alternativa;
}
