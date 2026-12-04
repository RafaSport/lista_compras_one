import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

// O tsconfig inclui a lib DOM, então `self` aqui é Window. O cast acessa
// apenas o campo que o build do Serwist injeta no arquivo final.
const escopo = self as unknown as { __SW_MANIFEST?: (PrecacheEntry | string)[] };

const serwist = new Serwist({
  precacheEntries: escopo.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

serwist.addEventListeners();
