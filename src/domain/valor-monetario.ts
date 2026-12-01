/** Converte a digitação de valor em centavos, sem ambiguidade de separador. */

const LIMITE_DIGITOS = 8;

/** Extrai apenas os dígitos digitados. */
export function apenasDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

/**
 * Normaliza a digitação para o formato do campo.
 * O valor entra pela direita, como nas máquinas de cartão: "369" vira R$ 3,69.
 */
export function mascararValor(texto: string): string {
  const digitos = apenasDigitos(texto).replace(/^0+(?=\d)/, "");
  return digitos.slice(0, LIMITE_DIGITOS);
}

/** Interpreta o texto mascarado como centavos. Vazio devolve null. */
export function centavosDaDigitacao(texto: string): number | null {
  const digitos = mascararValor(texto);
  if (digitos === "") return null;

  const centavos = Number(digitos);
  return Number.isSafeInteger(centavos) ? centavos : null;
}

/** Formata os dígitos para exibição no campo, com vírgula e sem símbolo. */
export function digitosParaCampo(digitos: string): string {
  const normalizado = mascararValor(digitos);
  if (normalizado === "") return "";

  return (Number(normalizado) / 100).toFixed(2).replace(".", ",");
}
