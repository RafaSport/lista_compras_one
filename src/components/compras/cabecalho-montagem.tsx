import { BotaoVoltar } from "@/components/ui/botao-voltar";

type Props = {
  nomeMercado: string;
  nomeLista: string;
};

// Título centralizado com o voltar à esquerda.
// O espaço vazio da direita tem o mesmo tamanho do botão, para o título
// ficar no centro real da tela, e não deslocado.
export function CabecalhoMontagem({ nomeMercado, nomeLista }: Props) {
  return (
    <div className="flex items-center gap-2">
      <BotaoVoltar destino="/compras" rotulo="Voltar para Compras" />

      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-foreground truncate text-sm font-semibold">Montar Compra</h1>
        <p className="text-muted-foreground truncate text-xs">
          {nomeMercado} · {nomeLista}
        </p>
      </div>

      <span aria-hidden="true" className="size-11 shrink-0" />
    </div>
  );
}
