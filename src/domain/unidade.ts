/** Fonte única de unidades, tipos de medida e fatores de conversão. */

export const UNIDADES = ["L", "ml", "kg", "g", "un"] as const;
export type Unidade = (typeof UNIDADES)[number];

export const TIPOS_MEDIDA = ["volume", "peso", "unidade"] as const;
export type TipoMedida = (typeof TIPOS_MEDIDA)[number];

export type UnidadeBase = "L" | "kg" | "un";

/**
 * Divisor para chegar à unidade base. Divisão em uma etapa só erra menos
 * que multiplicar pelo decimal aproximado (0.001 não é exato em binário).
 */
export const DIVISOR_PARA_BASE: Record<Unidade, number> = {
  L: 1,
  ml: 1000,
  kg: 1,
  g: 1000,
  un: 1,
};

export const TIPO_POR_UNIDADE: Record<Unidade, TipoMedida> = {
  L: "volume",
  ml: "volume",
  kg: "peso",
  g: "peso",
  un: "unidade",
};

export const UNIDADES_POR_TIPO: Record<TipoMedida, readonly Unidade[]> = {
  volume: ["L", "ml"],
  peso: ["kg", "g"],
  unidade: ["un"],
};

export const UNIDADE_BASE_POR_TIPO: Record<TipoMedida, UnidadeBase> = {
  volume: "L",
  peso: "kg",
  unidade: "un",
};
