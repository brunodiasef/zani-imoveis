import { forwardRef, useState } from "react";
import { Bath, BedDouble, Car, Heart, MapPin, Maximize2, Scale } from "lucide-react";
import { urlFoto, type Imovel } from "@/data/imoveis";
import { formatarArea, formatarReais } from "@/lib/formato";
import { useEstado } from "@/lib/estado";
import { cn } from "@/lib/utils";

interface Props {
  imovel: Imovel;
  selecionado?: boolean;
  onSelecionar?: () => void;
  onPassarMouse?: (dentro: boolean) => void;
  indice?: number;
}

export const CartaoImovel = forwardRef<HTMLElement, Props>(function CartaoImovel(
  { imovel, selecionado, onSelecionar, onPassarMouse, indice = 0 },
  ref,
) {
  const { ehFavorito, alternarFavorito, naComparacao, alternarComparacao } = useEstado();
  const [carregou, setCarregou] = useState(false);
  const fav = ehFavorito(imovel.id);
  const comp = naComparacao(imovel.id);
  const novo = Date.parse(imovel.publicadoEm) > Date.parse("2026-11-15");

  return (
    <article
      ref={ref}
      onClick={onSelecionar}
      onMouseEnter={() => onPassarMouse?.(true)}
      onMouseLeave={() => onPassarMouse?.(false)}
      style={{ animationDelay: `${Math.min(indice, 8) * 45}ms` }}
      className={cn(
        "group relative animate-fade-up cursor-pointer overflow-hidden rounded-2xl border bg-navy-800/70 transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-gold/35 hover:shadow-[0_18px_40px_-18px_rgba(0,0,0,.9)]",
        selecionado
          ? "border-gold/80 shadow-[0_0_0_1px_rgba(212,180,106,.55),0_20px_44px_-18px_rgba(212,180,106,.35)]"
          : "border-white/[0.07]",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-750">
        {!carregou && <div className="esqueleto absolute inset-0" />}
        <img
          src={urlFoto(imovel.fotos[0], 640)}
          alt={`Foto do imóvel: ${imovel.titulo}`}
          loading="lazy"
          onLoad={() => setCarregou(true)}
          className={cn(
            "h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.04]",
            carregou ? "opacity-100" : "opacity-0",
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />

        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-navy-950/75 px-2.5 py-1 text-[11px] font-semibold text-cream backdrop-blur">
            {imovel.tipo}
          </span>
          {imovel.destaque && (
            <span className="rounded-full bg-gold/90 px-2.5 py-1 text-[11px] font-bold text-navy-950">Destaque</span>
          )}
          {novo && (
            <span className="rounded-full border border-gold/50 bg-navy-950/70 px-2.5 py-1 text-[11px] font-semibold text-gold-light backdrop-blur">
              Novo
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex gap-1.5">
          <button
            type="button"
            title={comp ? "Remover da comparação" : "Adicionar à comparação"}
            aria-label={comp ? "Remover da comparação" : "Adicionar à comparação"}
            aria-pressed={comp}
            onClick={(e) => {
              e.stopPropagation();
              alternarComparacao(imovel.id);
            }}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-all duration-200 active:scale-90",
              comp ? "bg-gold text-navy-950" : "bg-navy-950/60 text-cream opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100 hover:bg-navy-950/85",
            )}
          >
            <Scale className="h-4 w-4" />
          </button>
          <button
            type="button"
            title={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
            aria-label={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
            aria-pressed={fav}
            onClick={(e) => {
              e.stopPropagation();
              alternarFavorito(imovel.id);
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-navy-950/60 text-cream backdrop-blur transition-all duration-200 hover:bg-navy-950/85 active:scale-90"
          >
            <Heart className={cn("h-[18px] w-[18px] transition-all duration-300", fav && "scale-110 fill-[#e0634f] text-[#e0634f]")} />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          <p className="font-serif text-[28px] font-semibold leading-none text-cream drop-shadow">
            {formatarReais(imovel.preco)}
            {imovel.finalidade === "aluguel" && <span className="ml-1 font-sans text-xs font-medium text-cream/70">/mês</span>}
          </p>
        </div>
      </div>

      <div className="space-y-2.5 p-4">
        <div>
          <h3 className="line-clamp-1 text-[15px] font-semibold text-cream">{imovel.titulo}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-[13px] text-foreground/55">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold/80" />
            <span className="line-clamp-1">
              {imovel.rua}, {imovel.numero} · {imovel.bairro}
            </span>
          </p>
        </div>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[0.06] pt-2.5 text-[13px] text-foreground/75">
          <li className="flex items-center gap-1.5" title="Quartos">
            <BedDouble className="h-4 w-4 text-gold/70" /> {imovel.quartos} {imovel.quartos === 1 ? "quarto" : "quartos"}
          </li>
          <li className="flex items-center gap-1.5" title="Banheiros">
            <Bath className="h-4 w-4 text-gold/70" /> {imovel.banheiros} {imovel.banheiros === 1 ? "banh." : "banhs."}
          </li>
          <li className="flex items-center gap-1.5" title="Vagas de garagem">
            <Car className="h-4 w-4 text-gold/70" /> {imovel.vagas} {imovel.vagas === 1 ? "vaga" : "vagas"}
          </li>
          <li className="flex items-center gap-1.5" title="Área total">
            <Maximize2 className="h-3.5 w-3.5 text-gold/70" /> {formatarArea(imovel.area)}
          </li>
        </ul>
        {selecionado && (
          <p className="animate-in fade-in-0 slide-in-from-top-1 flex items-center justify-between rounded-lg bg-gold/10 px-3 py-2 text-xs font-semibold text-gold-light duration-300">
            Clique de novo para ver todos os detalhes <span aria-hidden>→</span>
          </p>
        )}
      </div>
    </article>
  );
});
