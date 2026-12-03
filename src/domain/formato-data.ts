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