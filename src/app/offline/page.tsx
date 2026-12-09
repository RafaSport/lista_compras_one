import { CabecalhoPublico } from "@/components/navegacao/cabecalho-publico";

export const metadata = { title: "Sem conexão" };

// Servida pelo service worker quando a rede falha e a rota não está em cache.
export default function PaginaOffline() {
  return (
    <div className="flex flex-col">
      <CabecalhoPublico variante="amplo" subtitulo="Você está sem internet." />

      <div className="px-4 py-6">
        <p className="text-sm">
          O app continua funcionando com o que já está no aparelho. Volte quando a conexão retornar
          para enviar as compras pendentes.
        </p>
      </div>
    </div>
  );
}
