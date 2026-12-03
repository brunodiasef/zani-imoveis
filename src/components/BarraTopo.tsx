import { useMemo, useRef, useState } from "react";
import { CalendarDays, Heart, Info, MapPin, Navigation, Scale, Search, SlidersHorizontal, UserRound, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "./Logo";
import { PainelFiltros } from "./PainelFiltros";
import { BAIRROS } from "@/data/cidade";
import { IMOVEIS } from "@/data/imoveis";
import { FILTROS_INICIAIS, contarFiltrosAtivos, type Filtros, type Ordenacao } from "@/lib/filtros";
import { normalizar, plural } from "@/lib/formato";
import { useEstado } from "@/lib/estado";
import { cn } from "@/lib/utils";

interface Sugestao {
  tipo: "bairro" | "rua";
  nome: string;
  coord: [number, number];
  qtd: number;
}

interface Props {
  filtros: Filtros;
  mudar: (parcial: Partial<Filtros>) => void;
  ordenacao: Ordenacao;
  setOrdenacao: (o: Ordenacao) => void;
  total: number;
  onEscolherLocal: (coord: [number, number], zoom: number) => void;
  onAbrirFavoritos: () => void;
  onAbrirVisitas: () => void;
  onAbrirComparacao: () => void;
  onSobre: () => void;
}

export function BarraTopo(p: Props) {
  const { filtros, mudar } = p;
  const { favoritos, visitas, comparacao } = useEstado();
  const [texto, setTexto] = useState(filtros.busca);
  const [aberto, setAberto] = useState(false);
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const campoRef = useRef<HTMLInputElement>(null);
  const ativos = contarFiltrosAtivos(filtros);

  // mantém o campo em sincronia quando a busca é limpa por fora
  const [buscaAnterior, setBuscaAnterior] = useState(filtros.busca);
  if (buscaAnterior !== filtros.busca) {
    setBuscaAnterior(filtros.busca);
    setTexto(filtros.busca);
  }

  const sugestoes = useMemo<Sugestao[]>(() => {
    const termo = normalizar(texto);
    const bairros: Sugestao[] = BAIRROS.map((b) => ({
      tipo: "bairro" as const,
      nome: b.nome,
      coord: b.coord,
      qtd: IMOVEIS.filter((i) => i.bairro === b.nome && i.finalidade === filtros.finalidade).length,
    }));
    const ruasMap = new Map<string, Sugestao>();
    for (const i of IMOVEIS) {
      if (!ruasMap.has(i.rua)) ruasMap.set(i.rua, { tipo: "rua", nome: i.rua, coord: i.coord, qtd: 0 });
      if (i.finalidade === filtros.finalidade) ruasMap.get(i.rua)!.qtd++;
    }
    const todas = [...bairros, ...ruasMap.values()];
    if (!termo) return bairros.filter((b) => b.qtd > 0).sort((a, b) => b.qtd - a.qtd).slice(0, 7);
    return todas
      .filter((s) => normalizar(s.nome).includes(termo))
      .sort((a, b) => Number(normalizar(b.nome).startsWith(termo)) - Number(normalizar(a.nome).startsWith(termo)) || b.qtd - a.qtd)
      .slice(0, 8);
  }, [texto, filtros.finalidade]);

  function escolher(s: Sugestao) {
    setTexto(s.nome);
    mudar({ busca: s.nome });
    p.onEscolherLocal(s.coord, s.tipo === "bairro" ? 16 : 17);
    setAberto(false);
    campoRef.current?.blur();
  }

  function aplicarTexto() {
    mudar({ busca: texto });
    setAberto(false);
  }

  return (
    <header className="relative z-[1000] flex h-[72px] shrink-0 items-center gap-3 border-b border-white/[0.07] bg-navy-900/90 px-4 backdrop-blur-xl md:gap-5 md:px-6">
      <Logo className="max-md:hidden" />
      <Logo compacto className="md:hidden" />

      {/* Busca */}
      <div className="relative min-w-0 flex-1 md:max-w-[460px]">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/80" />
        <input
          ref={campoRef}
          type="search"
          value={texto}
          placeholder="Rua, endereço ou bairro"
          aria-label="Buscar por rua, endereço ou bairro"
          aria-autocomplete="list"
          aria-expanded={aberto}
          className="h-11 w-full rounded-full border border-white/10 bg-navy-950/70 pl-11 pr-10 text-sm text-cream outline-none transition placeholder:text-foreground/40 focus:border-gold/60 focus:ring-4 focus:ring-gold/10 [&::-webkit-search-cancel-button]:hidden"
          onFocus={() => {
            setAberto(true);
            setIndiceAtivo(0);
          }}
          onBlur={() => setTimeout(() => setAberto(false), 150)}
          onChange={(e) => {
            setTexto(e.target.value);
            setAberto(true);
            setIndiceAtivo(0);
            if (e.target.value === "") mudar({ busca: "" });
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIndiceAtivo((i) => Math.min(i + 1, sugestoes.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIndiceAtivo((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const s = sugestoes[indiceAtivo];
              if (s && aberto && normalizar(texto) !== "" ) escolher(s);
              else aplicarTexto();
            } else if (e.key === "Escape") {
              setAberto(false);
            }
          }}
        />
        {texto && (
          <button
            type="button"
            aria-label="Limpar busca"
            title="Limpar busca"
            onClick={() => {
              setTexto("");
              mudar({ busca: "" });
              campoRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-foreground/50 transition hover:bg-white/10 hover:text-cream"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {aberto && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] animate-in fade-in-0 slide-in-from-top-1 overflow-hidden rounded-2xl border border-white/10 bg-navy-850/98 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl duration-150">
            <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground/40">
              {texto ? "Sugestões" : "Bairros com imóveis"}
            </p>
            {sugestoes.length === 0 ? (
              <p className="px-3 py-3 text-sm text-foreground/55">
                Nenhum bairro ou rua encontrado. Pressione Enter para buscar “{texto}” mesmo assim.
              </p>
            ) : (
              <ul role="listbox">
                {sugestoes.map((s, i) => (
                  <li key={s.tipo + s.nome} role="option" aria-selected={i === indiceAtivo}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setIndiceAtivo(i)}
                      onClick={() => escolher(s)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                        i === indiceAtivo ? "bg-white/[0.06] text-cream" : "text-foreground/80",
                      )}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/10 text-gold">
                        {s.tipo === "bairro" ? <MapPin className="h-4 w-4" /> : <Navigation className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{s.nome}</span>
                        <span className="block text-xs text-foreground/45">
                          {s.tipo === "bairro" ? "Bairro" : "Rua"} · São Gabriel da Palha
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-foreground/45">
                        {s.qtd > 0 ? plural(s.qtd, "imóvel", "imóveis") : "sem imóveis"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Comprar / Alugar */}
      <div className="hidden shrink-0 rounded-full border border-white/10 bg-navy-950/60 p-1 lg:flex">
        {(["venda", "aluguel"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => mudar({ finalidade: f, precoMin: null, precoMax: null })}
            className={cn(
              "h-9 rounded-full px-5 text-sm font-semibold transition-all duration-300",
              filtros.finalidade === f ? "bg-gold text-navy-950 shadow-[0_4px_14px_-4px_rgba(212,180,106,.7)]" : "text-foreground/65 hover:text-cream",
            )}
          >
            {f === "venda" ? "Comprar" : "Alugar"}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setFiltrosAbertos(true)}
        className="btn-linha relative h-11 shrink-0 px-4 text-sm max-sm:w-11 max-sm:px-0"
        aria-label="Abrir filtros"
      >
        <SlidersHorizontal className="h-4 w-4 text-gold" />
        <span className="max-sm:hidden">Filtros</span>
        {ativos > 0 && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-navy-950">
            {ativos}
          </span>
        )}
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={p.onAbrirFavoritos}
          title="Favoritos"
          aria-label={`Favoritos (${favoritos.length})`}
          className="relative grid h-11 w-11 place-items-center rounded-full text-cream transition hover:bg-white/[0.06]"
        >
          <Heart className={cn("h-5 w-5", favoritos.length > 0 && "fill-[#e0634f]/90 text-[#e0634f]")} />
          {favoritos.length > 0 && (
            <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cream px-1 text-[10px] font-bold text-navy-950">
              {favoritos.length}
            </span>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Menu do usuário"
              className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] pl-1.5 pr-1.5 transition hover:border-gold/40 md:pr-3.5"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark text-navy-950">
                <UserRound className="h-4 w-4" />
              </span>
              <span className="hidden text-sm font-medium text-cream md:block">Visitante</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="z-[1100] w-64 rounded-xl border-white/10 bg-navy-850 p-1.5 text-cream">
            <DropdownMenuLabel className="text-xs font-normal text-foreground/50">
              Olá! Você está navegando como visitante.
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem onSelect={p.onAbrirVisitas} className="gap-2.5 rounded-lg py-2.5 focus:bg-white/[0.06]">
              <CalendarDays className="h-4 w-4 text-gold" /> Minhas visitas
              <span className="ml-auto text-xs text-foreground/50">{visitas.length}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={p.onAbrirFavoritos} className="gap-2.5 rounded-lg py-2.5 focus:bg-white/[0.06]">
              <Heart className="h-4 w-4 text-gold" /> Favoritos
              <span className="ml-auto text-xs text-foreground/50">{favoritos.length}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={p.onAbrirComparacao} className="gap-2.5 rounded-lg py-2.5 focus:bg-white/[0.06]">
              <Scale className="h-4 w-4 text-gold" /> Comparar imóveis
              <span className="ml-auto text-xs text-foreground/50">{comparacao.length}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem onSelect={p.onSobre} className="gap-2.5 rounded-lg py-2.5 focus:bg-white/[0.06]">
              <Info className="h-4 w-4 text-gold" /> Sobre os dados de demonstração
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Sheet open={filtrosAbertos} onOpenChange={setFiltrosAbertos}>
        <SheetContent side="right" className="z-[1200] flex w-full flex-col gap-0 border-white/10 bg-navy-900 p-0 sm:max-w-md">
          <SheetHeader className="border-b border-white/[0.07] px-6 py-5 text-left">
            <SheetTitle className="font-serif text-3xl font-semibold text-cream">Filtros</SheetTitle>
            <SheetDescription className="text-foreground/55">Os resultados no mapa e na lista mudam na hora.</SheetDescription>
          </SheetHeader>
          <div className="fino-scroll flex-1 overflow-y-auto px-6 py-6">
            <PainelFiltros filtros={filtros} mudar={mudar} ordenacao={p.ordenacao} setOrdenacao={p.setOrdenacao} />
          </div>
          <div className="flex items-center gap-3 border-t border-white/[0.07] bg-navy-950/50 px-6 py-4">
            <button
              type="button"
              className="text-sm font-medium text-foreground/70 underline-offset-4 transition hover:text-cream hover:underline disabled:opacity-40"
              disabled={ativos === 0}
              onClick={() =>
                mudar({ ...FILTROS_INICIAIS, finalidade: filtros.finalidade, busca: filtros.busca })
              }
            >
              Limpar filtros
            </button>
            <button type="button" className="btn-ouro ml-auto h-11 px-6 text-sm" onClick={() => setFiltrosAbertos(false)}>
              Ver {plural(p.total, "imóvel", "imóveis")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
