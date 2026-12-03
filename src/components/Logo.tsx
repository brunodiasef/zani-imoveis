import { cn } from "@/lib/utils";

export function Logo({ compacto = false, className }: { compacto?: boolean; className?: string }) {
  return (
    <a href="#/" className={cn("group flex items-center gap-3 select-none", className)} aria-label="Zani Imóveis — página inicial">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border border-gold/50 bg-gradient-to-br from-navy-700 to-navy-900 shadow-[0_0_0_4px_rgba(212,180,106,.06),0_8px_20px_-8px_rgba(0,0,0,.8)] transition-transform duration-300 group-hover:rotate-[-4deg]">
        <span className="font-serif text-[26px] font-semibold leading-none text-gold-light translate-y-[1px]">Z</span>
        <span className="absolute -bottom-px left-1/2 h-px w-5 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold to-transparent" />
      </span>
      {!compacto && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[23px] font-semibold tracking-tight text-cream">
            Zani <span className="italic text-gold-light">Imóveis</span>
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-foreground/45">
            São Gabriel da Palha · ES
          </span>
        </span>
      )}
    </a>
  );
}
