import type { Imovel } from "@/data/imoveis";

// Aplicativo da imobiliária. No teste local, o servidor entrega o aplicativo em /app-lucas-zani/.
const LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
const ENDERECO_APLICATIVO = LOCAL ? "/app-lucas-zani/" : "https://brunodiasef.github.io/app-lucas-zani/";

/** Endereço que abre o aplicativo já na Negociação, com o pré-cadastro deste imóvel. */
export function urlAplicativo(imovel: Imovel) {
  const texto = `${imovel.titulo} · ${imovel.rua}, ${imovel.numero}`;
  return `${ENDERECO_APLICATIVO}#interesse?imovel=${encodeURIComponent(texto)}`;
}
