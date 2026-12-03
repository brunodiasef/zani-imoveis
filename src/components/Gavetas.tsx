import { CalendarDays, Heart, Info, MapPin, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { IMOVEIS, imovelPorId, urlFoto, type Imovel } from "@/data/imoveis";
import { useEstado } from "@/lib/estado";
import { DIAS_SEMANA, formatarData, formatarReais, plural } from "@/lib/formato";

interface PropsGaveta {
  aberto: boolean;
  onFechar: () => void;
  onAbrirImovel: (id: string) => void;
}

export function GavetaFavoritos({ aberto, onFechar, onAbrirImovel }: PropsGaveta) {
  const { favoritos, alternarFavorito } = useEstado();
  const itens = favoritos.map(imovelPorId).filter(Boolean) as Imovel[];

  return (
    <Sheet open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-white/10 bg-navy-900 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-white/[0.07] px-6 py-5 text-left">
          <SheetTitle className="font-serif text-3xl font-semibold text-cream">Favoritos</SheetTitle>
          <SheetDescription className="text-foreground/55">
            {itens.length ? `${plural(itens.length, "imóvel salvo", "imóveis salvos")} neste navegador.` : "Seus imóveis salvos aparecem aqui."}
          </SheetDescription>
        </SheetHeader>
        <div className="fino-scroll flex-1 space-y-3 overflow-y-auto p-5">
          {itens.length === 0 && (
            <div className="grid place-items-center gap-3 px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-gold/10">
                <Heart className="h-7 w-7 text-gold" />
              </span>
              <p className="font-serif text-2xl text-cream">Nenhum favorito ainda</p>
              <p className="text-sm text-foreground/55">Toque no coração de um imóvel para guardá-lo aqui e voltar a ele quando quiser.</p>
            </div>
          )}
          {itens.map((im) => (
            <div key={im.id} className="group flex gap-3 rounded-2xl border border-white/[0.07] bg-navy-800/60 p-2.5 transition hover:border-gold/35">
              <button type="button" onClick={() => onAbrirImovel(im.id)} className="flex min-w-0 flex-1 gap-3 text-left">
                <img src={urlFoto(im.fotos[0], 240)} alt={im.titulo} className="h-20 w-28 shrink-0 rounded-xl object-cover" />
                <span className="min-w-0 py-0.5">
                  <span className="block font-serif text-xl font-semibold leading-tight text-cream">
                    {formatarReais(im.preco)}
                    {im.finalidade === "aluguel" && <span className="font-sans text-xs text-cream/60"> /mês</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-medium text-cream/85">{im.titulo}</span>
                  <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-foreground/50">
                    <MapPin className="h-3 w-3 text-gold/70" /> {im.bairro}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label={`Remover ${im.titulo} dos favoritos`}
                title="Remover dos favoritos"
                onClick={() => alternarFavorito(im.id)}
                className="grid h-9 w-9 shrink-0 place-items-center self-center rounded-full text-foreground/50 transition hover:bg-white/[0.06] hover:text-[#e0634f]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function GavetaVisitas({ aberto, onFechar, onAbrirImovel }: PropsGaveta) {
  const { visitas, cancelarVisita } = useEstado();
  const hoje = new Date().toISOString().slice(0, 10);

  return (
    <Sheet open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-white/10 bg-navy-900 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-white/[0.07] px-6 py-5 text-left">
          <SheetTitle className="font-serif text-3xl font-semibold text-cream">Minhas visitas</SheetTitle>
          <SheetDescription className="text-foreground/55">Agendamentos simulados, salvos neste navegador.</SheetDescription>
        </SheetHeader>
        <div className="fino-scroll flex-1 space-y-3 overflow-y-auto p-5">
          {visitas.length === 0 && (
            <div className="grid place-items-center gap-3 px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-gold/10">
                <CalendarDays className="h-7 w-7 text-gold" />
              </span>
              <p className="font-serif text-2xl text-cream">Nenhuma visita agendada</p>
              <p className="text-sm text-foreground/55">Use o botão “Agendar visita” em qualquer imóvel para marcar um horário.</p>
            </div>
          )}
          {visitas.map((v) => {
            const im = imovelPorId(v.imovelId);
            if (!im) return null;
            const d = new Date(v.data + "T12:00:00");
            const passada = v.data < hoje;
            return (
              <div key={v.id} className={`rounded-2xl border border-white/[0.07] bg-navy-800/60 p-4 ${passada ? "opacity-55" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className="grid w-14 shrink-0 place-items-center rounded-xl border border-gold/35 bg-gold/10 py-2 text-center">
                    <span className="font-serif text-2xl font-semibold leading-none text-gold-light">{d.getDate()}</span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-foreground/55">
                      {formatarData(v.data).slice(3, 5)}/{d.getFullYear().toString().slice(2)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold capitalize text-cream">
                      {DIAS_SEMANA[d.getDay()]}, {formatarData(v.data)} às {v.hora}
                    </p>
                    <button type="button" onClick={() => onAbrirImovel(im.id)} className="mt-0.5 block truncate text-left text-sm text-gold-light/90 hover:underline">
                      {im.titulo}
                    </button>
                    <p className="truncate text-xs text-foreground/50">
                      {im.rua}, {im.numero} · {im.bairro}
                    </p>
                    {passada && <p className="mt-1 text-xs text-foreground/50">Visita já realizada</p>}
                  </div>
                </div>
                {!passada && (
                  <button
                    type="button"
                    onClick={() => cancelarVisita(v.id)}
                    className="mt-3 w-full rounded-xl border border-white/10 py-2 text-xs font-medium text-foreground/70 transition hover:border-[#e0634f]/50 hover:text-[#e9897a]"
                  >
                    Cancelar visita
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function DialogoSobre({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-w-lg border-white/10 bg-navy-900 p-7 sm:rounded-3xl">
        <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-gold/10">
          <Info className="h-5 w-5 text-gold" />
        </span>
        <DialogTitle className="font-serif text-3xl font-semibold text-cream">Dados de demonstração</DialogTitle>
        <DialogDescription asChild>
          <div className="space-y-3 text-sm leading-relaxed text-foreground/65">
            <p>
              Os {IMOVEIS.length} imóveis deste site são <strong className="text-cream">fictícios</strong> e servem apenas para demonstrar a plataforma. Eles não estão à venda nem para alugar.
            </p>
            <p>
              As ruas, os bairros, as escolas, os hospitais e as praças existem de verdade em São Gabriel da Palha (ES) e vêm do OpenStreetMap. Os números das casas, os preços, as descrições e as fotos são ilustrativos.
            </p>
            <p>Favoritos, comparações e visitas ficam salvos só neste navegador. Nenhum dado é enviado.</p>
            <p className="text-xs text-foreground/45">Mapa © colaboradores do OpenStreetMap. Fotos: Unsplash.</p>
          </div>
        </DialogDescription>
        <button type="button" className="btn-ouro mt-2 h-11" onClick={onFechar}>
          Entendi
        </button>
      </DialogContent>
    </Dialog>
  );
}
