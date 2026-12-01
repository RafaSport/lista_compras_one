import { BotaoVoltar } from "@/components/ui/botao-voltar";

type Props = {
  destino: string;
  rotuloVoltar: string;
  titulo: string;
  subtitulo?: string;
};

// Cabeçalho de tela interna: voltar à esquerda, título e subtítulo centralizados.
// O espaço vazio da direita tem o mesmo tamanho do botão, para o título ficar
// no centro real da tela em vez de deslocado para a esquerda.
export function CabecalhoTela({ destino, rotuloVoltar, titulo, subtitulo }: Props) {
  return (
    <div className="flex items-center gap-2">
      <BotaoVoltar destino={destino} rotulo={rotuloVoltar} />

      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-foreground truncate text-sm font-semibold">{titulo}</h1>
        {subtitulo && <p className="text-muted-foreground truncate text-xs">{subtitulo}</p>}
      </div>

      <span aria-hidden="true" className="size-11 shrink-0" />
    </div>
  );
}
