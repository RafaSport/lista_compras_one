// @ts-check
import { serwist } from "@serwist/next/config";

// Configurator mode: só gera a configuração que o @serwist/cli usa.
// O service worker é compilado num passo separado, depois do next build.
export default serwist({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
});
