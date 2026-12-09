type Props = {
  /** Lado do ícone em pixels. */
  size?: number;
  className?: string;
};

// Seta de voltar. Mesmo contrato dos outros ícones: cor pelo contexto,
// tamanho por prop e decorativa para o leitor de tela.
export function IconeSetaVoltar({ size = 20, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </svg>
  );
}
