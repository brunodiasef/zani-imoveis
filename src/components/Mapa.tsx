import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import L from "leaflet";
import { Bath, BedDouble, CalendarDays, Car, Check, Heart, Maximize2, Scale, Smartphone, X } from "lucide-react";
import { urlAplicativo } from "@/lib/aplicativo";
import { urlFoto, type Imovel } from "@/data/imoveis";
import { CATEGORIAS_POI, CENTRO_CIDADE, PONTOS, type CategoriaPoi } from "@/data/cidade";
import { formatarArea, formatarPrecoMarcador, formatarReais } from "@/lib/formato";
import { useEstado } from "@/lib/estado";
import { cn } from "@/lib/utils";

export interface MapaRef {
  centralizar: (coord: [number, number], zoom?: number) => void;
  enquadrar: (coords: [number, number][]) => void;
  limites: () => L.LatLngBounds | null;
}

interface Props {
  imoveis: Imovel[];
  selecionadoId: string | null;
  realceId: string | null;
  camadas: CategoriaPoi[];
  onSelecionar: (id: string | null) => void;
  onMover: (limites: L.LatLngBounds, porUsuario: boolean) => void;
  onAbrir: (id: string) => void;
}

const ICONES_POI: Record<CategoriaPoi, string> = {
  escola:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#0a1324" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
  saude:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#0a1324" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  lazer:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#0a1324" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-6"/><path d="M12 3 6 13h12L12 3Z"/></svg>',
  transporte:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#0a1324" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21v-4M16 21v-4"/></svg>',
};

/** O mapa só pode ser movido quando está visível na tela (com largura e altura). */
function visivel(mapa: L.Map, atualizar = false) {
  const el = mapa.getContainer();
  if (el.clientWidth === 0 || el.clientHeight === 0) return false;
  if (atualizar) mapa.invalidateSize({ pan: false });
  return true;
}

function iconePreco(im: Imovel) {
  return L.divIcon({
    className: "marcador-preco",
    html: `<div class="pino">${formatarPrecoMarcador(im.preco)}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export const Mapa = forwardRef<MapaRef, Props>(function Mapa(
  { imoveis, selecionadoId, realceId, camadas, onSelecionar, onMover, onAbrir },
  ref,
) {
  const caixaRef = useRef<HTMLDivElement>(null);
  const mapaRef = useRef<L.Map | null>(null);
  const marcadoresRef = useRef(new Map<string, L.Marker>());
  const camadasRef = useRef(new Map<CategoriaPoi, L.LayerGroup>());
  const movimentoProgramado = useRef(false);
  const pendente = useRef<(() => void) | null>(null);
  const cbSelecionar = useRef(onSelecionar);
  const cbMover = useRef(onMover);
  cbSelecionar.current = onSelecionar;
  cbMover.current = onMover;

  const [pos, setPos] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const { ehFavorito, alternarFavorito, abrirAgendamento, favoritos, naComparacao, alternarComparacao } = useEstado();
  const selecionado = imoveis.find((i) => i.id === selecionadoId) ?? null;

  // Criação do mapa
  useEffect(() => {
    if (!caixaRef.current) return;
    const mapa = L.map(caixaRef.current, {
      center: CENTRO_CIDADE,
      zoom: 15,
      minZoom: 12,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
      maxBounds: L.latLngBounds([-19.2, -40.75], [-18.85, -40.35]),
    });
    mapa.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">colaboradores do OpenStreetMap</a>',
    }).addTo(mapa);
    L.control.zoom({ position: "bottomright", zoomInTitle: "Aproximar", zoomOutTitle: "Afastar" }).addTo(mapa);

    mapa.on("click", () => cbSelecionar.current(null));
    mapa.on("moveend", () => {
      if (!visivel(mapa)) return;
      const porUsuario = !movimentoProgramado.current;
      movimentoProgramado.current = false;
      cbMover.current(mapa.getBounds(), porUsuario);
    });

    mapaRef.current = mapa;
    // Primeiro aviso de limites
    setTimeout(() => {
      if (mapaRef.current === mapa && visivel(mapa)) cbMover.current(mapa.getBounds(), false);
    }, 0);

    const obs = new ResizeObserver(() => {
      if (mapaRef.current !== mapa || !visivel(mapa, true)) return;
      // o mapa voltou a aparecer: executa o movimento que ficou pendente
      const acao = pendente.current;
      pendente.current = null;
      if (acao) acao();
      else cbMover.current(mapa.getBounds(), false);
    });
    obs.observe(caixaRef.current);

    return () => {
      obs.disconnect();
      mapa.remove();
      mapaRef.current = null;
      marcadoresRef.current.clear();
      camadasRef.current.clear();
    };
  }, []);

  useImperativeHandle(ref, () => {
    // Se o mapa está escondido (ex.: na página de um imóvel), guarda o movimento para depois
    const executar = (acao: (mapa: L.Map, animar: boolean) => void) => {
      const mapa = mapaRef.current;
      if (!mapa) return;
      if (!visivel(mapa)) {
        pendente.current = () => {
          movimentoProgramado.current = true;
          acao(mapa, false);
        };
        return;
      }
      movimentoProgramado.current = true;
      acao(mapa, true);
    };
    return {
      centralizar(coord, zoom) {
        executar((mapa, animar) => {
          const z = zoom ?? Math.max(mapa.getZoom(), 16);
          if (animar) mapa.flyTo(coord, z, { duration: 0.8 });
          else mapa.setView(coord, z);
        });
      },
      enquadrar(coords) {
        if (coords.length === 0) return;
        executar((mapa, animar) => {
          if (coords.length === 1) {
            if (animar) mapa.flyTo(coords[0], 17, { duration: 0.8 });
            else mapa.setView(coords[0], 17);
          } else if (animar) {
            mapa.flyToBounds(L.latLngBounds(coords), { padding: [60, 60], duration: 0.8, maxZoom: 17 });
          } else {
            mapa.fitBounds(L.latLngBounds(coords), { padding: [60, 60], maxZoom: 17 });
          }
        });
      },
      limites: () => {
        const mapa = mapaRef.current;
        return mapa && visivel(mapa) ? mapa.getBounds() : null;
      },
    };
  });

  // Marcadores de preço (adiciona/remove conforme os filtros)
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa) return;
    const atuais = marcadoresRef.current;
    const ids = new Set(imoveis.map((i) => i.id));
    for (const [id, m] of atuais) {
      if (!ids.has(id)) {
        m.remove();
        atuais.delete(id);
      }
    }
    for (const im of imoveis) {
      if (atuais.has(im.id)) continue;
      const m = L.marker(im.coord, { icon: iconePreco(im), riseOnHover: true, keyboard: true, title: im.titulo });
      m.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        cbSelecionar.current(im.id);
        // No celular a prévia fica no topo: desliza o mapa para o marcador aparecer embaixo dela
        const tam = mapa.getSize();
        if (tam.x < 560) {
          const p = mapa.latLngToContainerPoint(im.coord);
          movimentoProgramado.current = true;
          mapa.panBy([p.x - tam.x / 2, p.y - tam.y * 0.68], { animate: true, duration: 0.5 });
        }
      });
      m.addTo(mapa);
      atuais.set(im.id, m);
    }
  }, [imoveis]);

  // Estado visual dos marcadores
  useEffect(() => {
    for (const [id, m] of marcadoresRef.current) {
      const el = m.getElement();
      if (!el) continue;
      el.classList.toggle("selecionado", id === selecionadoId);
      el.classList.toggle("realce", id === realceId);
      el.classList.toggle("favorito", favoritos.includes(id));
      m.setZIndexOffset(id === selecionadoId ? 2000 : id === realceId ? 1000 : 0);
    }
  }, [selecionadoId, realceId, favoritos, imoveis]);

  // Camadas de pontos de interesse
  useEffect(() => {
    const mapa = mapaRef.current;
    if (!mapa) return;
    (Object.keys(CATEGORIAS_POI) as CategoriaPoi[]).forEach((cat) => {
      const ativo = camadas.includes(cat);
      let grupo = camadasRef.current.get(cat);
      if (ativo && !grupo) {
        grupo = L.layerGroup(
          PONTOS.filter((p) => p.categoria === cat).map((p) =>
            L.marker(p.coord, {
              icon: L.divIcon({
                className: "marcador-poi",
                html: `<div class="poi" style="background:${CATEGORIAS_POI[cat].cor}">${ICONES_POI[cat]}</div>`,
                iconSize: [0, 0],
              }),
              zIndexOffset: -500,
            }).bindTooltip(`<strong>${p.nome}</strong><br/><span style="opacity:.6">${CATEGORIAS_POI[cat].singular}</span>`, {
              className: "dica-poi",
              direction: "top",
              offset: [0, -14],
            }),
          ),
        ).addTo(mapa);
        camadasRef.current.set(cat, grupo);
      } else if (!ativo && grupo) {
        grupo.remove();
        camadasRef.current.delete(cat);
      }
    });
  }, [camadas]);

  // Posição da prévia flutuante
  const atualizarPos = useCallback(() => {
    const mapa = mapaRef.current;
    if (!mapa || !selecionado) return setPos(null);
    const p = mapa.latLngToContainerPoint(selecionado.coord);
    const tam = mapa.getSize();
    setPos({ x: p.x, y: p.y, w: tam.x, h: tam.y });
  }, [selecionado]);

  useLayoutEffect(() => {
    atualizarPos();
    const mapa = mapaRef.current;
    if (!mapa) return;
    mapa.on("move zoom resize", atualizarPos);
    return () => {
      mapa.off("move zoom resize", atualizarPos);
    };
  }, [atualizarPos]);

  // Fechar a prévia com Esc
  useEffect(() => {
    if (!selecionadoId) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && cbSelecionar.current(null);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [selecionadoId]);

  const larguraCartao = 320;
  const compacto = pos ? pos.w < 560 : false;
  const previaNaTela = pos && pos.x > -20 && pos.x < pos.w + 20 && pos.y > -20 && pos.y < pos.h + 20;
  let estilo: CSSProperties | undefined;
  let abaixo = false;
  if (pos && !compacto) {
    abaixo = pos.y < 425;
    const x = Math.min(Math.max(pos.x, larguraCartao / 2 + 12), pos.w - larguraCartao / 2 - 12);
    estilo = {
      left: x,
      top: abaixo ? pos.y + 18 : pos.y - 40,
      transform: abaixo ? "translate(-50%, 0)" : "translate(-50%, -100%)",
      width: larguraCartao,
    };
  }

  return (
    <div className="relative h-full w-full">
      <div ref={caixaRef} className="mapa-navy h-full w-full" role="application" aria-label="Mapa de São Gabriel da Palha com os imóveis" />

      {selecionado && previaNaTela && (
        <div
          key={selecionado.id}
          className={cn(
            "z-[600] overflow-hidden rounded-2xl border border-gold/40 bg-navy-850/95 shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)] backdrop-blur-xl",
            "animate-in fade-in-0 zoom-in-95 duration-200",
            compacto ? "absolute left-3 right-3 top-[64px]" : "absolute",
          )}
          style={compacto ? undefined : estilo}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={cn("relative overflow-hidden", compacto ? "aspect-[16/8]" : "aspect-[16/10]")}>
            <img src={urlFoto(selecionado.fotos[0], 640)} alt={`Foto do imóvel: ${selecionado.titulo}`} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/30" />
            <button
              type="button"
              aria-label="Fechar prévia"
              title="Fechar"
              onClick={() => onSelecionar(null)}
              className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-navy-950/70 text-cream backdrop-blur transition hover:bg-navy-950"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={ehFavorito(selecionado.id) ? "Remover dos favoritos" : "Salvar nos favoritos"}
              title={ehFavorito(selecionado.id) ? "Remover dos favoritos" : "Salvar nos favoritos"}
              onClick={() => alternarFavorito(selecionado.id)}
              className="absolute right-12 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-navy-950/70 text-cream backdrop-blur transition hover:bg-navy-950"
            >
              <Heart className={cn("h-4 w-4", ehFavorito(selecionado.id) && "fill-[#e0634f] text-[#e0634f]")} />
            </button>
            <span className="absolute left-2.5 top-2.5 rounded-full bg-navy-950/75 px-2.5 py-1 text-[11px] font-semibold text-cream backdrop-blur">
              {selecionado.tipo} · {selecionado.bairro}
            </span>
            <p className="absolute bottom-2.5 left-3 font-serif text-[26px] font-semibold leading-none text-cream">
              {formatarReais(selecionado.preco)}
              {selecionado.finalidade === "aluguel" && <span className="ml-1 font-sans text-xs text-cream/70">/mês</span>}
            </p>
          </div>
          <div className="space-y-3 p-3.5">
            <div>
              <p className="line-clamp-1 text-sm font-semibold text-cream">{selecionado.titulo}</p>
              <p className="line-clamp-1 text-xs text-foreground/55">
                {selecionado.rua}, {selecionado.numero}
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-foreground/75">
              <span className="flex items-center gap-1"><BedDouble className="h-3.5 w-3.5 text-gold/70" />{selecionado.quartos}</span>
              <span className="flex items-center gap-1"><Bath className="h-3.5 w-3.5 text-gold/70" />{selecionado.banheiros}</span>
              <span className="flex items-center gap-1"><Car className="h-3.5 w-3.5 text-gold/70" />{selecionado.vagas}</span>
              <span className="flex items-center gap-1"><Maximize2 className="h-3 w-3 text-gold/70" />{formatarArea(selecionado.area)}</span>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn-ouro h-10 shrink-0 gap-1.5 whitespace-nowrap px-3 text-xs" onClick={() => abrirAgendamento(selecionado.id)}>
                <CalendarDays className="h-3.5 w-3.5 shrink-0" /> Agendar visita
              </button>
              <a
                href={urlAplicativo(selecionado)}
                target="_blank"
                rel="noopener"
                title="Abre o aplicativo da imobiliária para você deixar seu nome e telefone"
                className="btn-linha h-10 flex-1 gap-1.5 whitespace-nowrap border-gold/45 px-2 text-xs font-semibold text-gold-light"
              >
                <Smartphone className="h-3.5 w-3.5 shrink-0" /> Acessar aplicativo
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-linha h-9 px-2 text-xs" onClick={() => onAbrir(selecionado.id)}>
                Detalhes
              </button>
              <button
                type="button"
                aria-pressed={naComparacao(selecionado.id)}
                title={naComparacao(selecionado.id) ? "Remover da comparação" : "Adicionar à comparação"}
                onClick={() => alternarComparacao(selecionado.id)}
                className={cn(
                  "flex h-9 items-center justify-center gap-1.5 rounded-full border px-2 text-xs font-semibold transition-all duration-200 active:scale-[.98]",
                  naComparacao(selecionado.id)
                    ? "border-gold bg-gold/15 text-gold-light"
                    : "border-white/12 text-cream/85 hover:border-gold/50 hover:text-cream",
                )}
              >
                {naComparacao(selecionado.id) ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5 text-gold" />}
                {naComparacao(selecionado.id) ? "Na comparação" : "Comparar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
