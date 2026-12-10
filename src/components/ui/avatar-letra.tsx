import { cn } from "@/app/lib/utilitarios";
import { CLASSES_COR, corDerivadaDoNome } from "@/components/ui/cores";
import type { CorLista } from "@/types/banco-local";

type Props = {
  nome: string;
  cor?: CorLista;
  className?: string;
};

// Círculo colorido com a primeira letra do nome.
// Usa a cor da lista quando informada; caso contrário, deriva do texto.
export function AvatarLetra({ nome, cor, className }: Props) {
  const letra = nome.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white",
        cor ? CLASSES_COR[cor] : corDerivadaDoNome(nome),
        className,
      )}
    >
      {letra}
    </span>
  );
}
