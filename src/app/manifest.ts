import type { MetadataRoute } from "next";

// Manifest do PWA. O Next serve este arquivo em /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lista de Compras",
    short_name: "Compras",
    description: "Monte a lista em casa e compare preços por litro, quilo e unidade.",
    id: "/inicio",
    start_url: "/inicio",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "pt-BR",
    background_color: "#ffffff",
    theme_color: "#24c187",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
