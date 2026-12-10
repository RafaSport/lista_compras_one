import "server-only";
import { uuidSchema } from "@/schemas/comum";

/** Lê o campo `id` do corpo e devolve só quando é UUID válido. */
export function extrairId(corpo: unknown): string | null {
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) return null;
  const resultado = uuidSchema.safeParse((corpo as { id?: unknown }).id);
  return resultado.success ? resultado.data : null;
}
