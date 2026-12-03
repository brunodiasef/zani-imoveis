import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type L from "leaflet";
import { Toaster } from "sonner";
import { Layers, List, Map as IconeMapa, Maximize, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BarraTopo } from "@/components/BarraTopo";
import { ListaImoveis } from "@/components/ListaImoveis";
import { Mapa, type MapaRef } from "@/components/Mapa";
import { PaginaImovel } from "@/components/PaginaImovel";
import { DialogoAgendamento } from "@/components/DialogoAgendamento";
import { BarraComparacao, DialogoComparacao } from "@/components/Comparacao";
import { DialogoSobre, GavetaFavoritos, GavetaVisitas } from "@/components/Gavetas";
import { IMOVEIS, imovelPorId } from "@/data/imoveis";
import { BAIRROS, CATEGORIAS_POI, type CategoriaPoi } from "@/data/cidade";
import { ProvedorEstado } from "@/lib/estado";
import { FILTROS_INICIAIS, aplicarFiltros, ordenar, type Filtros, type Ordenacao } from "@/lib/filtros";
import { normalizar } from "@/lib/formato";
import { cn } from "@/lib/utils";

function lerRota() {
  const m = window.location.hash.match(/^#\/imovel\/([\w-]+)/);
  return m ? m[1] : null;
}

function Aplicativo() {
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_INICIAIS);
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("recentes");
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [realceId, setRealceId] = useState<string | null>(null);
  const [areaBusca, setAreaBusca] = useState<L.LatLngBounds | null>(null);
  const [sincronizar, setSincronizar] = useState(true);
  const [moveuSemBuscar, setMoveuSemBuscar] = useState(false);
  const [camadas, setCamadas] = useState<CategoriaPoi[]>([]);
  const [modoMovel, setModoMovel] = useState<"lista" | "mapa">("lista");
  const [rotaId, setRotaId] = useState<string | null>(lerRota);
  const [veioDaLista, setVeioDaLista] = useState(false);
  const [gaveta, setGaveta] = useState<null | "favoritos" | "visitas" | "comparar" | "sobre">(null);
  const mapa = useRef<MapaRef>(null);

  useEffect(() => {
    const aoMudar = () => setRotaId(lerRota());
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);

  const mudar = useCallback((parcial: Partial<Filtros>) => setFiltros((f) => ({ ...f, ...parcial })), []);

  const filtrados = useMemo(() => ordenar(aplicarFiltros(IMOVEIS, filtros), ordenacao), [filtros, ordenacao]);
  const naArea = useMemo(
    () => (areaBusca ? filtrados.filter((i) => areaBusca.contains(i.coord)) : filtrados),
    [filtrados, areaBusca],
  );

  // Se o imóvel selecionado saiu dos filtros, limpa a seleção
  useEffect(() => {
    if (selecionadoId && !filtrados.some((i) => i.id === selecionadoId)) setSelecionadoId(null);
  }, [filtrados, selecionadoId]);

  // Ao mudar a busca ou comprar/alugar, enquadra o mapa nos resultados
  useEffect(() => {
    const alvo = aplicarFiltros(IMOVEIS, filtros);
    const bairro = BAIRROS.find((b) => normalizar(b.nome) === normalizar(filtros.busca));
    if (bairro && alvo.length === 0) mapa.current?.centralizar(bairro.coord, 16);
    else if (alvo.length) mapa.current?.enquadrar(alvo.map((i) => i.coord));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros.busca, filtros.finalidade]);

  const aoMoverMapa = useCallback(
    (limites: L.LatLngBounds, porUsuario: boolean) => {
      if (sincronizar || !porUsuario) {
        setAreaBusca(limites);
        setMoveuSemBuscar(false);
      } else {
        setMoveuSemBuscar(true);
      }
    },
    [sincronizar],
  );

  const selecionar = useCallback((id: string | null) => {
    setSelecionadoId(id);
    if (id) {
      const im = imovelPorId(id);
      if (im) mapa.current?.centralizar(im.coord);
    }
  }, []);

  const abrirImovel = useCallback(
    (id: string) => {
      setVeioDaLista(!rotaId);
      setGaveta(null);
      window.location.hash = `#/imovel/${id}`;
    },
    [rotaId],
  );

  const voltar = () => {
    if (veioDaLista) window.history.back();
    else window.location.hash = "#/";
  };

  const verTodos = () => mapa.current?.enquadrar(filtrados.map((i) => i.coord));
  const limparTudo = () => setFiltros({ ...FILTROS_INICIAIS, finalidade: filtros.finalidade });

  const imovelRota = rotaId ? imovelPorId(rotaId) : undefined;

  return (
    <div className="flex h-full flex-col">
      <BarraTopo
        filtros={filtros}
        mudar={mudar}
        ordenacao={ordenacao}
        setOrdenacao={setOrdenacao}
        total={filtrados.length}
        onEscolherLocal={(coord, zoom) => mapa.current?.centralizar(coord, zoom)}
        onAbrirFavoritos={() => setGaveta("favoritos")}
        onAbrirVisitas={() => setGaveta("visitas")}
        onAbrirComparacao={() => setGaveta("comparar")}
        onSobre={() => setGaveta("sobre")}
      />

      {imovelRota && (
        <main className="min-h-0 flex-1">
          <PaginaImovel imovel={imovelRota} onVoltar={voltar} onAbrirImovel={abrirImovel} />
        </main>
      )}
      {rotaId && !imovelRota && (
        <main className="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p className="font-serif text-4xl text-cream">Imóvel não encontrado</p>
            <p className="mt-2 text-foreground/55">O endereço pode estar incorreto ou o anúncio foi removido.</p>
            <a href="#/" className="btn-ouro mt-6 h-11 px-6 text-sm">Voltar ao início</a>
          </div>
        </main>
      )}

      <main className={cn("relative min-h-0 flex-1", rotaId ? "hidden" : "md:grid md:grid-cols-[minmax(360px,35%)_1fr]")}>
        <section
          aria-label="Lista de imóveis"
          className={cn("h-full min-h-0 border-r border-white/[0.06] bg-navy-900", modoMovel === "mapa" && "max-md:hidden")}
        >
          <ListaImoveis
            imoveis={naArea}
            totalFiltrados={filtrados.length}
            finalidade={filtros.finalidade}
            limitadoAoMapa={!!areaBusca}
            busca={filtros.busca}
            selecionadoId={selecionadoId}
            ordenacao={ordenacao}
            setOrdenacao={setOrdenacao}
            onSelecionar={(id) => selecionar(id)}
            onAbrir={abrirImovel}
            onRealce={setRealceId}
            onVerTodos={verTodos}
            onLimpar={limparTudo}
          />
        </section>

        <section
          aria-label="Mapa"
          className={cn("relative isolate h-full min-h-0", modoMovel === "lista" && "max-md:absolute max-md:inset-0 max-md:-z-10 max-md:opacity-0 max-md:pointer-events-none")}
        >
          <Mapa
            ref={mapa}
            imoveis={filtrados}
            selecionadoId={selecionadoId}
            realceId={realceId}
            camadas={camadas}
            onSelecionar={setSelecionadoId}
            onMover={aoMoverMapa}
            onAbrir={abrirImovel}
          />

          {/* Controles sobre o mapa */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[700] flex items-start justify-between gap-2">
            <div className="pointer-events-auto flex flex-col items-start gap-2">
              <label className="flex cursor-pointer select-none items-center gap-2.5 rounded-full border border-white/10 bg-navy-850/90 py-2 pl-2.5 pr-4 text-xs font-medium text-cream shadow-lg backdrop-blur-xl">
                <span className={cn("relative h-5 w-9 rounded-full transition-colors", sincronizar ? "bg-gold" : "bg-white/15")}>
                  <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-navy-950 transition-all", sincronizar ? "left-[18px]" : "left-0.5")} />
                </span>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={sincronizar}
                  onChange={(e) => {
                    setSincronizar(e.target.checked);
                    if (e.target.checked) {
                      setAreaBusca(mapa.current?.limites() ?? null);
                      setMoveuSemBuscar(false);
                    }
                  }}
                />
                <span className="max-sm:hidden">Atualizar a lista ao mover o mapa</span>
                <span className="sm:hidden">Atualizar ao mover</span>
              </label>
              {!sincronizar && moveuSemBuscar && (
                <button
                  type="button"
                  className="btn-ouro h-10 animate-in fade-in-0 slide-in-from-top-2 px-5 text-sm"
                  onClick={() => {
                    setAreaBusca(mapa.current?.limites() ?? null);
                    setMoveuSemBuscar(false);
                  }}
                >
                  <Search className="h-4 w-4" /> Buscar nesta área
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex gap-2">
              <button
                type="button"
                onClick={verTodos}
                title="Ver todos os resultados"
                className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-navy-850/90 px-3.5 text-xs font-medium text-cream shadow-lg backdrop-blur-xl transition hover:border-gold/50"
              >
                <Maximize className="h-4 w-4 text-gold" /> <span className="max-lg:hidden">Ver todos</span>
              </button>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="flex h-10 items-center gap-2 rounded-full border border-white/10 bg-navy-850/90 px-3.5 text-xs font-medium text-cream shadow-lg backdrop-blur-xl transition hover:border-gold/50"
                  >
                    <Layers className="h-4 w-4 text-gold" /> <span className="max-sm:hidden">Camadas</span>
                    {camadas.length > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-navy-950">{camadas.length}</span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 rounded-2xl border-white/10 bg-navy-850/98 p-2 text-cream backdrop-blur-xl">
                  <p className="px-2.5 pb-2 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/45">Mostrar no mapa</p>
                  {(Object.keys(CATEGORIAS_POI) as CategoriaPoi[]).map((c) => {
                    const ativo = camadas.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => setCamadas((x) => (ativo ? x.filter((y) => y !== c) : [...x, c]))}
                        className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm transition hover:bg-white/[0.05]"
                      >
                        <span className="h-3 w-3 rounded-full" style={{ background: CATEGORIAS_POI[c].cor, boxShadow: `0 0 0 3px ${CATEGORIAS_POI[c].cor}33` }} />
                        <span className="flex-1 text-left">{CATEGORIAS_POI[c].rotulo}</span>
                        <span className={cn("relative h-5 w-9 rounded-full transition-colors", ativo ? "bg-gold" : "bg-white/15")}>
                          <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-navy-950 transition-all", ativo ? "left-[18px]" : "left-0.5")} />
                        </span>
                      </button>
                    );
                  })}
                  <p className="px-2.5 pb-1 pt-2 text-[11px] leading-relaxed text-foreground/40">Locais reais da cidade, segundo o OpenStreetMap.</p>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </section>

        {/* Alternar lista/mapa no celular */}
        <button
          type="button"
          onClick={() => setModoMovel((m) => (m === "lista" ? "mapa" : "lista"))}
          className="btn-ouro fixed bottom-5 left-1/2 z-[800] h-12 -translate-x-1/2 px-6 text-sm md:hidden"
        >
          {modoMovel === "lista" ? (
            <>
              <IconeMapa className="h-4 w-4" /> Ver mapa
            </>
          ) : (
            <>
              <List className="h-4 w-4" /> Ver lista
            </>
          )}
        </button>
      </main>

      <DialogoAgendamento />
      <BarraComparacao onComparar={() => setGaveta("comparar")} />
      <DialogoComparacao aberto={gaveta === "comparar"} onFechar={() => setGaveta(null)} onAbrirImovel={abrirImovel} />
      <GavetaFavoritos aberto={gaveta === "favoritos"} onFechar={() => setGaveta(null)} onAbrirImovel={abrirImovel} />
      <GavetaVisitas aberto={gaveta === "visitas"} onFechar={() => setGaveta(null)} onAbrirImovel={abrirImovel} />
      <DialogoSobre aberto={gaveta === "sobre"} onFechar={() => setGaveta(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ProvedorEstado>
      <Aplicativo />
      <Toaster
        theme="dark"
        position="top-center"
        offset={84}
        toastOptions={{
          style: {
            background: "rgba(13, 24, 45, 0.96)",
            border: "1px solid rgba(212, 180, 106, 0.3)",
            color: "#f3ecdd",
            fontFamily: "Manrope, system-ui, sans-serif",
            backdropFilter: "blur(12px)",
          },
        }}
      />
    </ProvedorEstado>
  );
}
