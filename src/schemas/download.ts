import { z } from "zod";

import {
  compraSincronizadaSchema,
  itemCompraSincronizadoSchema,
  produtoSincronizadoSchema,
  supermercadoSincronizadoSchema,
  tipoListaSincronizadoSchema,
} from "./sincronizacao";

// Mesmas formas entidade por entidade usadas no envio, agora na direção inversa.
export const compraBaixadaSchema = z.object({
  compra: compraSincronizadaSchema,
  itens: z.array(itemCompraSincronizadoSchema),
});

export const downloadSchema = z.object({
  supermercados: z.array(supermercadoSincronizadoSchema),
  tiposLista: z.array(tipoListaSincronizadoSchema),
  produtos: z.array(produtoSincronizadoSchema),
  compras: z.array(compraBaixadaSchema),
});

export type Download = z.infer<typeof downloadSchema>;
