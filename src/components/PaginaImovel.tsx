import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  ArrowLeft, Bath, BedDouble, Bus, CalendarDays, Car, Check, ChevronLeft, ChevronRight, GraduationCap, Grid3x3,
  Heart, Hospital, Images, MapPin, Maximize2, Scale, Share2, Smartphone, Trees, X, Info, BadgeCheck,
} from "lucide-react";
import { urlAplicativo } from "@/lib/aplicativo";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { IMOVEIS, urlFoto, type Imovel } from "@/data/imoveis";
import type { CategoriaPoi } from "@/data/cidade";
import { useEstado } from "@/lib/estado";
import { formatarArea, formatarData, formatarPrecoMarcador, formatarReais, distanciaMetros } from "@/lib/formato";
import { CartaoImovel } from "./CartaoImovel";
import { cn } from "@/lib/utils";

const ICONE_PROX: Record<CategoriaPoi, typeof Bus> = {
  escola: GraduationCap,
  saude: Hospital,
  lazer: Trees,
  transporte: Bus,
};
const ROTULO_PROX: Record<CategoriaPoi, string> = {
  escola: "Escola mais próxima",
  saude: "Hospital mais próximo",
  lazer: "Praça ou área de lazer",
  transporte: "Rodoviária",
};

function MiniMapa({ imovel }: { imovel: Imovel }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const m = L.map(ref.current, { center: imovel.coord, zoom: 16, scrollWheelZoom: false, zoomControl: false });
    m.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">colaboradores do OpenStreetMap</a>',
    }).addTo(m);
    L.control.zoom({ position: "bottomright", zoomInTitle: "Aproximar", zoomOutTitle: "Afastar" }).addTo(m);
    L.circle(imovel.coord, { radius: 120, color: "#d4b46a", weight: 1, fillColor: "#d4b46a", fillOpacity: 0.08 }).addTo(m);
    const mk = L.marker(imovel.coord, {
      icon: L.divIcon({ className: "marcador-preco selecionado", html: `<div class="pino">${formatarPrecoMarcador(imovel.preco)}</div>`, iconSize: [0, 0] }),
    }).addTo(m);
    mk.getElement()?.classList.add("selecionado");
    return () => {
      m.remove();
    };
  }, [imovel]);
  return <div ref={ref} className="mapa-navy isolate h-72 w-full overflow-hidden rounded-2xl border border-white/10" aria-label="Mapa da localização do imóvel" />;
}

function Galeria({ imovel, aberta, inicio, onFechar }: { imovel: Imovel; aberta: boolean; inicio: number; onFechar: () => void }) {
  const [i, setI] = useState(inicio);
  const [inicioAnterior, setInicioAnterior] = useState(inicio);
  if (inicio !== inicioAnterior) {
    setInicioAnterior(inicio);
    setI(inicio);
  }
  const total = imovel.fotos.length;
  const ir = (d: number) => setI((x) => (x + d + total) % total);

  useEffect(() => {
    if (!aberta) return;
    const t = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") ir(1);
      if (e.key === "ArrowLeft") ir(-1);
    };
    window.addEventListener("keydown", t);
    return () => window.removeEventListener("keydown", t);
  });

  return (
    <Dialog open={aberta} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="flex h-[100dvh] max-w-none flex-col gap-0 border-0 bg-navy-950/98 p-0 sm:rounded-none [&>button:last-child]:hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <DialogTitle className="font-serif text-2xl text-cream">{imovel.titulo}</DialogTitle>
            <DialogDescription className="text-sm text-foreground/50">
              Foto {i + 1} de {total}
            </DialogDescription>
          </div>
          <button type="button" onClick={onFechar} aria-label="Fechar galeria" title="Fechar" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-cream transition hover:border-gold/50">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
          <img key={i} src={urlFoto(imovel.fotos[i], 1600)} alt={`${imovel.titulo} — foto ${i + 1}`} className="max-h-full max-w-full animate-in fade-in-0 rounded-xl object-contain duration-300" />
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" title="Foto anterior" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-navy-850/80 text-cream backdrop-blur transition hover:bg-navy-700 sm:left-6">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" title="Próxima foto" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-navy-850/80 text-cream backdrop-blur transition hover:bg-navy-700 sm:right-6">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
        <div className="fino-scroll flex justify-center gap-2 overflow-x-auto px-5 py-4">
          {imovel.fotos.map((f, n) => (
            <button key={f} type="button" onClick={() => setI(n)} aria-label={`Ver foto ${n + 1}`} className={cn("h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition", n === i ? "border-gold" : "border-transparent opacity-50 hover:opacity-90")}>
              <img src={urlFoto(f, 200)} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PaginaImovel({ imovel, onVoltar, onAbrirImovel }: { imovel: Imovel; onVoltar: () => void; onAbrirImovel: (id: string) => void }) {
  const { ehFavorito, alternarFavorito, naComparacao, alternarComparacao, abrirAgendamento } = useEstado();
  const [galeria, setGaleria] = useState<{ aberta: boolean; inicio: number }>({ aberta: false, inicio: 0 });
  const fav = ehFavorito(imovel.id);
  const comp = naComparacao(imovel.id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.getElementById("pagina-imovel")?.scrollTo({ top: 0 });
    document.title = `${imovel.titulo} — Zani Imóveis`;
    return () => {
      document.title = "Zani Imóveis — São Gabriel da Palha";
    };
  }, [imovel]);

  const semelhantes = IMOVEIS.filter((i) => i.id !== imovel.id && i.finalidade === imovel.finalidade)
    .map((i) => ({ i, nota: Math.abs(i.preco - imovel.preco) / imovel.preco + distanciaMetros(i.coord, imovel.coord) / 3000 + (i.tipo === imovel.tipo ? 0 : 0.4) }))
    .sort((a, b) => a.nota - b.nota)
    .slice(0, 3)
    .map((x) => x.i);

  async function compartilhar() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado", { description: "Envie para quem quiser ver este imóvel." });
    } catch {
      toast.error("Não foi possível copiar o link", { description: url });
    }
  }

  const precoM2 = Math.round(imovel.preco / imovel.area);
  const stats = [
    { icone: Maximize2, valor: formatarArea(imovel.area), rotulo: "área útil" },
    { icone: BedDouble, valor: imovel.quartos, rotulo: imovel.quartos === 1 ? "quarto" : "quartos" },
    { icone: Bath, valor: imovel.banheiros, rotulo: imovel.banheiros === 1 ? "banheiro" : "banheiros" },
    { icone: Car, valor: imovel.vagas, rotulo: imovel.vagas === 1 ? "vaga" : "vagas" },
  ];

  return (
    <div id="pagina-imovel" className="fino-scroll h-full overflow-y-auto">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button type="button" onClick={onVoltar} className="btn-linha h-10 px-4 text-sm">
            <ArrowLeft className="h-4 w-4" /> Voltar aos resultados
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={compartilhar} className="btn-linha h-10 px-4 text-sm" title="Copiar link do imóvel">
              <Share2 className="h-4 w-4" /> <span className="max-sm:hidden">Compartilhar</span>
            </button>
            <button type="button" onClick={() => alternarComparacao(imovel.id)} aria-pressed={comp} className={cn("btn-linha h-10 px-4 text-sm", comp && "border-gold/60 text-gold-light")}>
              <Scale className="h-4 w-4" /> <span className="max-sm:hidden">{comp ? "Na comparação" : "Comparar"}</span>
            </button>
            <button type="button" onClick={() => alternarFavorito(imovel.id)} aria-pressed={fav} className={cn("btn-linha h-10 px-4 text-sm", fav && "border-[#e0634f]/50")}>
              <Heart className={cn("h-4 w-4", fav && "fill-[#e0634f] text-[#e0634f]")} /> <span className="max-sm:hidden">{fav ? "Salvo" : "Salvar"}</span>
            </button>
          </div>
        </div>

        {/* Galeria */}
        <div className="grid h-[300px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:h-[460px]">
          {imovel.fotos.slice(0, 5).map((f, n) => (
            <button
              key={f}
              type="button"
              onClick={() => setGaleria({ aberta: true, inicio: n })}
              aria-label={`Abrir foto ${n + 1}`}
              className={cn("group relative overflow-hidden bg-navy-800", n === 0 ? "col-span-4 row-span-2 sm:col-span-2" : "max-sm:hidden")}
            >
              <img src={urlFoto(f, n === 0 ? 1400 : 700)} alt={`${imovel.titulo} — foto ${n + 1}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-navy-950/0 transition group-hover:bg-navy-950/15" />
            </button>
          ))}
        </div>
        <div className="relative">
          <button type="button" onClick={() => setGaleria({ aberta: true, inicio: 0 })} className="absolute -top-16 right-4 inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-navy-950/80 px-4 text-sm font-medium text-cream backdrop-blur transition hover:border-gold/60">
            <Images className="h-4 w-4 text-gold" /> Ver todas as {imovel.fotos.length} fotos
          </button>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0 space-y-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 font-semibold text-gold-light">
                  {imovel.finalidade === "venda" ? "À venda" : "Para alugar"}
                </span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-foreground/70">{imovel.tipo}</span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-foreground/70">Código {imovel.codigo}</span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-foreground/70">Anunciado em {formatarData(imovel.publicadoEm)}</span>
              </div>
              <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.05] text-cream sm:text-5xl">{imovel.titulo}</h1>
              <p className="mt-3 flex items-center gap-2 text-foreground/65">
                <MapPin className="h-4 w-4 text-gold" /> {imovel.rua}, {imovel.numero} · {imovel.bairro} · São Gabriel da Palha/ES
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.rotulo} className="rounded-2xl border border-white/[0.07] bg-navy-800/50 p-4">
                  <s.icone className="h-5 w-5 text-gold" />
                  <p className="mt-3 font-serif text-3xl font-semibold leading-none text-cream">{s.valor}</p>
                  <p className="mt-1 text-xs text-foreground/50">{s.rotulo}</p>
                </div>
              ))}
            </div>

            <section>
              <h2 className="font-serif text-3xl font-semibold text-cream">Sobre o imóvel</h2>
              <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-foreground/75">{imovel.descricao}</p>
              <dl className="mt-6 grid max-w-3xl grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
                <div><dt className="text-foreground/45">Suítes</dt><dd className="font-medium text-cream">{imovel.suites}</dd></div>
                <div><dt className="text-foreground/45">Ano de construção</dt><dd className="font-medium text-cream">{imovel.ano}</dd></div>
                {imovel.areaTerreno && <div><dt className="text-foreground/45">Terreno</dt><dd className="font-medium text-cream">{formatarArea(imovel.areaTerreno)}</dd></div>}
                <div><dt className="text-foreground/45">Preço por m²</dt><dd className="font-medium text-cream">{formatarReais(precoM2)}</dd></div>
                <div><dt className="text-foreground/45">IPTU anual</dt><dd className="font-medium text-cream">{formatarReais(imovel.iptu)}</dd></div>
                <div><dt className="text-foreground/45">Condomínio</dt><dd className="font-medium text-cream">{imovel.condominio ? formatarReais(imovel.condominio) : "Isento"}</dd></div>
              </dl>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-semibold text-cream">Diferenciais</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {imovel.diferenciais.map((d) => (
                  <li key={d} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-sm text-cream/85">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-gold/15"><Check className="h-3.5 w-3.5 text-gold" /></span>
                    {d}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-3xl font-semibold text-cream">Localização e arredores</h2>
              <p className="mt-2 text-sm text-foreground/55">Distâncias em linha reta até pontos reais da cidade.</p>
              <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_1fr]">
                <MiniMapa imovel={imovel} />
                <ul className="space-y-3">
                  {imovel.proximidades.map((p) => {
                    const Icone = ICONE_PROX[p.categoria];
                    return (
                      <li key={p.categoria} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/10"><Icone className="h-5 w-5 text-gold" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] uppercase tracking-wider text-foreground/45">{ROTULO_PROX[p.categoria]}</span>
                          <span className="block truncate text-sm font-medium text-cream">{p.nome}</span>
                        </span>
                        <span className="shrink-0 text-sm font-semibold text-gold-light">{p.distancia}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          </div>

          {/* Coluna de preço */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-3xl border border-gold/25 bg-gradient-to-b from-navy-800 to-navy-850 p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,.9)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/50">{imovel.finalidade === "venda" ? "Valor de venda" : "Aluguel mensal"}</p>
              <p className="mt-2 font-serif text-[44px] font-semibold leading-none text-cream">{formatarReais(imovel.preco)}</p>
              <dl className="mt-5 space-y-2 border-t border-white/[0.07] pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-foreground/55">Condomínio</dt><dd className="text-cream">{imovel.condominio ? `${formatarReais(imovel.condominio)}/mês` : "Isento"}</dd></div>
                <div className="flex justify-between"><dt className="text-foreground/55">IPTU</dt><dd className="text-cream">{formatarReais(imovel.iptu)}/ano</dd></div>
                {imovel.finalidade === "aluguel" && (
                  <div className="flex justify-between border-t border-white/[0.07] pt-2 font-semibold">
                    <dt className="text-foreground/75">Total estimado</dt>
                    <dd className="text-gold-light">{formatarReais(imovel.preco + (imovel.condominio ?? 0) + Math.round(imovel.iptu / 12))}/mês</dd>
                  </div>
                )}
              </dl>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => abrirAgendamento(imovel.id)} className="btn-ouro h-12 gap-1.5 whitespace-nowrap px-2 text-[13px] max-sm:text-xs">
                  <CalendarDays className="h-4 w-4 shrink-0 max-sm:h-3.5 max-sm:w-3.5" /> Agendar visita
                </button>
                <a
                  href={urlAplicativo(imovel)}
                  target="_blank"
                  rel="noopener"
                  title="Abre o aplicativo da imobiliária para você deixar seu nome e telefone"
                  className="btn-linha h-12 gap-1.5 whitespace-nowrap border-gold/45 px-2 text-[13px] font-semibold text-gold-light max-sm:text-xs"
                >
                  <Smartphone className="h-4 w-4 shrink-0 max-sm:h-3.5 max-sm:w-3.5" /> Acessar aplicativo
                </a>
              </div>
              <button
                type="button"
                onClick={() => toast.success("Pedido enviado ao corretor", { description: "Simulação: em um site real, um corretor entraria em contato." })}
                className="btn-linha mt-3 h-12 w-full text-[15px]"
              >
                Falar com um corretor
              </button>
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-foreground/45">
                <BadgeCheck className="mt-px h-4 w-4 shrink-0 text-gold/60" />
                {imovel.finalidade === "venda" ? "Aceita financiamento bancário e FGTS." : "Contrato de 30 meses com garantia por seguro-fiança ou caução."}
              </p>
            </div>
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 text-xs leading-relaxed text-foreground/55">
              <Info className="mt-px h-4 w-4 shrink-0 text-gold/70" />
              Imóvel de demonstração: a rua e o bairro são reais, mas o número, o preço, a descrição e as fotos são fictícios. Este imóvel não está à venda.
            </div>
          </aside>
        </div>

        {semelhantes.length > 0 && (
          <section className="mt-16">
            <div className="mb-5 flex items-end justify-between">
              <h2 className="font-serif text-3xl font-semibold text-cream">Imóveis semelhantes</h2>
              <Grid3x3 className="h-5 w-5 text-gold/50" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {semelhantes.map((s, n) => (
                <CartaoImovel key={s.id} imovel={s} indice={n} onSelecionar={() => onAbrirImovel(s.id)} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Galeria imovel={imovel} aberta={galeria.aberta} inicio={galeria.inicio} onFechar={() => setGaleria((g) => ({ ...g, aberta: false }))} />
    </div>
  );
}
