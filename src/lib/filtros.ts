import type { Finalidade, Imovel, TipoImovel } from "@/data/imoveis";
import { normalizar } from "./formato";

export type Ordenacao = "recentes" | "menor-preco" | "maior-preco" | "maior-area";

export interface Filtros {
  busca: string;
  finalidade: Finalidade;
  precoMin: number | null;
  precoMax: number | null;
  quartos: number; // mínimo (0 = qualquer)
  banheiros: number;
  vagas: number;
  tipos: TipoImovel[];
  areaMin: number | null;
}

export const FILTROS_INICIAIS: Filtros = {
  busca: "",
  finalidade: "venda",
  precoMin: null,
  precoMax: null,
  quartos: 0,
  banheiros: 0,
  vagas: 0,
  tipos: [],
  areaMin: null,
};

export const ORDENACOES: { valor: Ordenacao; rotulo: string }[] = [
  { valor: "recentes", rotulo: "Mais recentes" },
  { valor: "menor-preco", rotulo: "Menor preço" },
  { valor: "maior-preco", rotulo: "Maior preço" },
  { valor: "maior-area", rotulo: "Maior área" },
];

export const FAIXAS_PRECO: Record<Finalidade, number[]> = {
  venda: [200_000, 300_000, 400_000, 500_000, 600_000, 800_000, 1_000_000, 1_500_000, 2_000_000],
  aluguel: [800, 1_000, 1_500, 2_000, 2_500, 3_000, 4_000, 5_000, 6_000],
};

export const AREAS_MINIMAS = [50, 80, 100, 150, 200, 300];

/** Quantos filtros (além da finalidade e da busca) estão ligados. */
export function contarFiltrosAtivos(f: Filtros) {
  return (
    (f.precoMin != null ? 1 : 0) +
    (f.precoMax != null ? 1 : 0) +
    (f.quartos ? 1 : 0) +
    (f.banheiros ? 1 : 0) +
    (f.vagas ? 1 : 0) +
    (f.tipos.length ? 1 : 0) +
    (f.areaMin != null ? 1 : 0)
  );
}

export function correspondeBusca(im: Imovel, busca: string) {
  const termo = normalizar(busca);
  if (!termo) return true;
  const alvo = normalizar(`${im.rua} ${im.numero} ${im.bairro} ${im.titulo} ${im.tipo} ${im.codigo}`);
  return termo.split(/\s+/).every((parte) => alvo.includes(parte));
}

export function aplicarFiltros(lista: Imovel[], f: Filtros) {
  return lista.filter(
    (im) =>
      im.finalidade === f.finalidade &&
      correspondeBusca(im, f.busca) &&
      (f.precoMin == null || im.preco >= f.precoMin) &&
      (f.precoMax == null || im.preco <= f.precoMax) &&
      im.quartos >= f.quartos &&
      im.banheiros >= f.banheiros &&
      im.vagas >= f.vagas &&
      (f.tipos.length === 0 || f.tipos.includes(im.tipo)) &&
      (f.areaMin == null || im.area >= f.areaMin),
  );
}

export function ordenar(lista: Imovel[], o: Ordenacao) {
  const copia = [...lista];
  switch (o) {
    case "menor-preco":
      return copia.sort((a, b) => a.preco - b.preco);
    case "maior-preco":
      return copia.sort((a, b) => b.preco - a.preco);
    case "maior-area":
      return copia.sort((a, b) => b.area - a.area);
    default:
      return copia.sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));
  }
}
