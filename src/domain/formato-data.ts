/** Formata datas ISO para exibição em pt-BR. */

/** "01/12/2026". Traço quando a data não existe ou é inválida. */
export function formatarData(iso: string | null): string {
  if (!iso) return "-";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "-";
  return data.toLocaleDateString("pt-BR");
}

/** "01/12/2026, 14:30". Para o detalhe da compra. */
export function formatarDataHora(iso: string | null): string {
  if (!iso) return "-";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "-";
  return data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

const MESES_CURTOS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/**
 * "2026-12" → "dez/2026".
 * Sem `Date`, para o rótulo não deslocar de mês por fuso horário.
 */
export function formatarMes(mes: string): string {
  const [ano, numero] = mes.split("-");
  const indice = Number(numero) - 1;
  if (!ano || Number.isNaN(indice) || indice < 0 || indice > 11) return mes;
  return `${MESES_CURTOS[indice]}/${ano}`;
}
