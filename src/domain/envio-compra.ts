/** Regras de integridade do payload de sincronização de compra (RN08–RN11). */
import type { EnvioCompraEntrada } from "../schemas/sincronizacao";

/**
 * Confere se o envio é coerente antes de qualquer escrita.
 * Devolve a mensagem do primeiro problema encontrado, ou null quando está íntegro.
 */
export function validarIntegridadeDoEnvio(envio: EnvioCompraEntrada): string | null {
  const { compra, itens } = envio;

  if (compra.situacao !== "finalizada") {
    return "Somente compras finalizadas podem ser sincronizadas.";
  }

  if (compra.valorTotal === null || compra.finalizadaEm === null) {
    return "A compra finalizada precisa ter total e data de finalização.";
  }

  if (itens.some((item) => item.situacao !== "comprado")) {
    return "Todos os itens da compra precisam estar comprados.";
  }

  if (
    itens.some(
      (item) =>
        item.valorUnitario === null ||
        item.valorUnitario <= 0 ||
        item.valorItem === null ||
        item.unidadeBase === null ||
        item.precoUnidadeBase === null ||
        item.compradoEm === null,
    )
  ) {
    return "Cada item comprado precisa ter seus valores e data de compra.";
  }

  if (!envio.supermercados.some(({ id }) => id === compra.supermercadoId)) {
    return "O supermercado da compra não foi enviado.";
  }

  if (!envio.tiposLista.some(({ id }) => id === compra.tipoListaId)) {
    return "O tipo de lista da compra não foi enviado.";
  }

  const idsProdutos = new Set(envio.produtos.map(({ id }) => id));
  if (itens.some(({ produtoId }) => !idsProdutos.has(produtoId))) {
    return "Um ou mais produtos dos itens não foram enviados.";
  }

  if (new Set(itens.map(({ produtoId }) => produtoId)).size !== itens.length) {
    return "Um produto não pode aparecer mais de uma vez na compra.";
  }

  return null;
}
