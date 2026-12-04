import { ImageResponse } from "next/og";

const TAMANHOS = new Set(["192", "512"]);

// Ícones do PWA gerados em runtime, no tamanho que o manifest declara.
export async function GET(
  _requisicao: Request,
  { params }: { params: Promise<{ tamanho: string }> },
): Promise<Response> {
  const { tamanho } = await params;

  if (!TAMANHOS.has(tamanho)) {
    return new Response("Tamanho não suportado.", { status: 404 });
  }

  const lado = Number(tamanho);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#24c187",
        }}
      >
        <svg
          width={lado * 0.55}
          height={lado * 0.55}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
      </div>
    ),
    { width: lado, height: lado },
  );
}