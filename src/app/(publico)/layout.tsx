import type { ReactNode } from "react";

// Casca das rotas públicas (login e cadastro).
// O cabeçalho mora em cada tela, porque o subtítulo muda entre elas.
export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex h-full flex-col overflow-hidden px-4">
      {/* O my-auto centraliza o bloco quando há espaço sobrando e vira zero
          quando o conteúdo passa da tela, então o topo continua acessível. */}
      <div className="mx-auto flex min-h-0 w-full max-w-sm flex-1 flex-col overflow-y-auto overscroll-contain">
        <div className="my-auto flex w-full flex-col">{children}</div>
      </div>
    </div>
  );
}
