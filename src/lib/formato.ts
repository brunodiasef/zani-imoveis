const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
const moedaSemCentavos = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat("pt-BR");

/** R$ 1.250.000,00 */
export const formatarReais = (valor: number) => moeda.format(valor);

/** R$ 1.250.000 — usado em títulos grandes */
export const formatarReaisCurto = (valor: number) => moedaSemCentavos.format(valor);

/** Preço compacto para os marcadores do mapa: R$ 1,25 mi · R$ 520 mil · R$ 1.800 */
export function formatarPrecoMarcador(valor: number) {
  if (valor >= 1_000_000) {
    const mi = valor / 1_000_000;
    return `R$ ${mi.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} mi`;
  }
  if (valor >= 10_000) {
    return `R$ ${Math.round(valor / 1000).toLocaleString("pt-BR")} mil`;
  }
  return `R$ ${numero.format(valor)}`;
}

export const formatarNumero = (valor: number) => numero.format(valor);

export const formatarArea = (m2: number) => `${numero.format(m2)} m²`;

/** DD/MM/AAAA */
export function formatarData(data: Date | string) {
  const d = typeof data === "string" ? new Date(data + (data.length === 10 ? "T12:00:00" : "")) : data;
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${d.getFullYear()}`;
}

export const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];
export const DIAS_SEMANA_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

export function formatarDataExtenso(d: Date) {
  return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

export function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Distância em metros entre dois pontos (fórmula de haversine). */
export function distanciaMetros(a: [number, number], b: [number, number]) {
  const R = 6371000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatarDistancia(m: number) {
  if (m < 1000) return `${Math.max(50, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

/** Remove acentos e deixa em minúsculas — para a busca. */
export function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
