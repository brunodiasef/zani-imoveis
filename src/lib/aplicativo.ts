import type { Imovel } from "@/data/imoveis";

// Aplicativo da imobiliária. No teste local, o servidor entrega o aplicativo em /app-lucas-zani/.
const LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
const ENDERECO_APLICATIVO = LOCAL ? "/app-lucas-zani/" : "https://brunodiasef.github.io/app-lucas-zani/";

/**
 * Endereço que abre o aplicativo no card de entrada, já com o imóvel de interesse.
 * Os dados do imóvel vão junto para a imobiliária saber o que encaminhar ao corretor.
 */
export function urlAplicativo(imovel: Imovel) {
  const dados = new URLSearchParams({
    imovel: `${imovel.titulo} · ${imovel.rua}, ${imovel.numero}`,
    ref: imovel.id,
    fin: imovel.finalidade,
    preco: String(imovel.preco),
    tipo: imovel.tipo,
    bairro: imovel.bairro,
    q: String(imovel.quartos),
    area: String(imovel.area),
  });
  return `${ENDERECO_APLICATIVO}#interesse?${dados.toString()}`;
}
