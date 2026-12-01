"use client";

import { LinhaCompra } from "@/components/compras/linha-compra";
import type { ResumoItensCompra } from "@/domain/resumo-compras";
import type { GrupoDeCompras } from "@/domain/situacao-compra";
import type { CorLista } from "@/types/banco-local";

type Props = {
  grupo: GrupoDeCompras;
  resumos: Record<string, ResumoItensCompra>;
  nomeDaLista: (tipoListaId: string) => string;
  corDaLista: (tipoListaId: string) => CorLista;
  nomeDoMercado: (supermercadoId: string) => string;
  aoExcluir: (compraId: string, nomeLista: string) => void;
};

// Uma seção por situação de compra, com o título e a contagem do grupo.
export function ListaCompras({
  grupo,
  resumos,
  nomeDaLista,
  corDaLista,
  nomeDoMercado,
  aoExcluir,
}: Props) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-primary text-xs font-semibold tracking-wide uppercase">
        {grupo.rotulo} ({grupo.compras.length})
      </h2>

      <ul role="list" className="flex flex-col gap-2">
        {grupo.compras.map((compra) => {
          const nomeLista = nomeDaLista(compra.tipo_lista_id);

          return (
            <li key={compra.id}>
              <LinhaCompra
                compraId={compra.id}
                nomeLista={nomeLista}
                corLista={corDaLista(compra.tipo_lista_id)}
                nomeSupermercado={nomeDoMercado(compra.supermercado_id)}
                situacao={compra.situacao}
                criadaEm={compra.criada_em}
                resumo={resumos[compra.id]}
                aoExcluir={() => aoExcluir(compra.id, nomeLista)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
