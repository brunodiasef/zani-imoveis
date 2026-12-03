import { useEffect, useRef } from "react";
import { ArrowDownUp, Info, MapPinned, SearchX } from "lucide-react";
import type { Imovel } from "@/data/imoveis";
import { ORDENACOES, type Ordenacao } from "@/lib/filtros";
import { plural } from "@/lib/formato";
import { CartaoImovel } from "./CartaoImovel";

interface Props {
  imoveis: Imovel[];
  totalFiltrados: number;
  finalidade: "venda" | "aluguel";
  limitadoAoMapa: boolean;
  busca: string;
  selecionadoId: string | null;
  ordenacao: Ordenacao;
  setOrdenacao: (o: Ordenacao) => void;
  onSelecionar: (id: string) => void;
  onAbrir: (id: string) => void;
  onRealce: (id: string | null) => void;
  onVerTodos: () => void;
  onLimpar: () => void;
}

export function ListaImoveis(p: Props) {
  const refs = useRef(new Map<string, HTMLElement>());
  const caixa = useRef<HTMLDivElement>(null);

  // Quando um marcador é clicado, rola a lista até o cartão
  useEffect(() => {
    if (!p.selecionadoId) return;
    const el = refs.current.get(p.selecionadoId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [p.selecionadoId]);

  const fora = p.totalFiltrados - p.imoveis.length;

  return (
    <div ref={caixa} className="fino-scroll h-full overflow-y-auto">
      <div className="sticky top-0 z-10 border-b border-white/[0.06] bg-navy-900/92 px-5 pb-4 pt-5 backdrop-blur-xl">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold/80">
              {p.finalidade === "venda" ? "Imóveis à venda" : "Imóveis para alugar"}
            </p>
            <h1 className="mt-1 font-serif text-[28px] font-semibold leading-tight text-cream">
              {p.busca ? (
                <>Resultados para “{p.busca}”</>
              ) : (
                <>São Gabriel da Palha</>
              )}
            </h1>
            <p className="mt-0.5 text-sm text-foreground/55">
              {plural(p.imoveis.length, "imóvel", "imóveis")}
              {p.limitadoAoMapa && " nesta área do mapa"}
              {fora > 0 && p.limitadoAoMapa && (
                <>
                  {" · "}
                  <button type="button" onClick={p.onVerTodos} className="font-medium text-gold-light underline-offset-4 hover:underline">
                    mais {fora} fora da área
                  </button>
                </>
              )}
            </p>
          </div>
          <label className="relative flex shrink-0 items-center">
            <ArrowDownUp className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gold" />
            <span className="sr-only">Ordenar por</span>
            <select
              value={p.ordenacao}
              onChange={(e) => p.setOrdenacao(e.target.value as Ordenacao)}
              className="h-9 appearance-none rounded-full border border-white/10 bg-navy-950/60 pl-8 pr-4 text-xs font-medium text-cream outline-none transition hover:border-gold/40 focus:border-gold/60"
            >
              {ORDENACOES.map((o) => (
                <option key={o.valor} value={o.valor}>{o.rotulo}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start gap-2.5 rounded-xl border border-gold/20 bg-gold/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-foreground/65">
          <Info className="mt-px h-4 w-4 shrink-0 text-gold" />
          <span>
            <strong className="font-semibold text-gold-light">Dados de demonstração.</strong> Ruas e bairros são reais, mas os imóveis, preços e fotos são fictícios e não estão à venda.
          </span>
        </div>

        {p.imoveis.length === 0 ? (
          <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gold/10">
              {fora > 0 ? <MapPinned className="h-6 w-6 text-gold" /> : <SearchX className="h-6 w-6 text-gold" />}
            </span>
            <p className="font-serif text-2xl text-cream">{fora > 0 ? "Nenhum imóvel nesta área" : "Nenhum imóvel encontrado"}</p>
            <p className="max-w-xs text-sm text-foreground/55">
              {fora > 0
                ? `Há ${plural(fora, "imóvel", "imóveis")} com esses filtros em outras partes da cidade.`
                : "Tente remover alguns filtros ou buscar por outro bairro ou rua."}
            </p>
            {fora > 0 ? (
              <button type="button" className="btn-ouro mt-2 h-10 px-5 text-sm" onClick={p.onVerTodos}>
                Mostrar todos no mapa
              </button>
            ) : (
              <button type="button" className="btn-linha mt-2 h-10 px-5 text-sm" onClick={p.onLimpar}>
                Limpar busca e filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 [@media(min-width:1500px)]:grid-cols-2">
            {p.imoveis.map((im, i) => (
              <CartaoImovel
                key={im.id}
                ref={(el) => {
                  if (el) refs.current.set(im.id, el);
                  else refs.current.delete(im.id);
                }}
                imovel={im}
                indice={i}
                selecionado={im.id === p.selecionadoId}
                onSelecionar={() => (im.id === p.selecionadoId ? p.onAbrir(im.id) : p.onSelecionar(im.id))}
                onPassarMouse={(dentro) => p.onRealce(dentro ? im.id : null)}
              />
            ))}
          </div>
        )}

        <footer className="pt-6 text-center text-[11px] leading-relaxed text-foreground/35">
          © {new Date().getFullYear()} Zani Imóveis · São Gabriel da Palha/ES
          <br />
          Mapa: colaboradores do OpenStreetMap · Fotos ilustrativas: Unsplash
        </footer>
      </div>
    </div>
  );
}
