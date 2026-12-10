import { z } from "zod";
import {
  TIPOS_MEDIDA,
  UNIDADE_BASE_POR_TIPO,
  UNIDADES,
  UNIDADES_POR_TIPO,
  type TipoMedida,
  type Unidade,
  type UnidadeBase,
} from "../domain/unidade";

export const unidadeSchema = z.enum(UNIDADES, { error: "Unidade inválida." });

export const tipoMedidaSchema = z.enum(TIPOS_MEDIDA, { error: "Tipo de medida inválido." });

export const unidadeBaseSchema = z.enum(["L", "kg", "un"], {
  error: "Unidade base inválida.",
});

// Correspondência entre tipo de medida e unidades aceitas (doc 03, seção 3).
export function unidadeCompativel(tipoMedida: TipoMedida, unidade: string): boolean {
  return (UNIDADES_POR_TIPO[tipoMedida] as readonly string[]).includes(unidade);
}

export function unidadeBaseDoTipo(tipoMedida: TipoMedida): UnidadeBase {
  return UNIDADE_BASE_POR_TIPO[tipoMedida];
}

/** Unidades aceitas para um tipo de medida, na ordem de exibição. */
export function unidadesDoTipo(tipoMedida: TipoMedida): readonly Unidade[] {
  return UNIDADES_POR_TIPO[tipoMedida];
}
