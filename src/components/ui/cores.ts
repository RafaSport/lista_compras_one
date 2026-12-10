import type { CorLista } from "@/types/banco-local";

/** Mapa de cor salva (nome) para a classe Tailwind de fundo. */
export const CLASSES_COR: Record<CorLista, string> = {
  verde: "bg-emerald-500",
  azul: "bg-blue-500",
  laranja: "bg-orange-500",
  roxo: "bg-violet-500",
  vermelho: "bg-red-500",
  amarelo: "bg-amber-400",
  rosa: "bg-pink-500",
};

/** Rótulos exibidos no seletor de cor. */
export const ROTULOS_COR: Record<CorLista, string> = {
  verde: "Verde",
  azul: "Azul",
  laranja: "Laranja",
  roxo: "Roxo",
  vermelho: "Vermelho",
  amarelo: "Amarelo",
  rosa: "Rosa",
};

const PALETA = Object.values(CLASSES_COR);

/** Cor estável derivada do texto, para quem não tem cor salva. */
export function corDerivadaDoNome(nome: string): string {
  let soma = 0;
  for (let i = 0; i < nome.length; i++) soma += nome.charCodeAt(i);
  return PALETA[soma % PALETA.length];
}
