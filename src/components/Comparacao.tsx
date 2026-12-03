import { Crown, Scale, Trash2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { imovelPorId, urlFoto, type Imovel } from "@/data/imoveis";
import { useEstado, LIMITE_COMPARACAO } from "@/lib/estado";
import { formatarArea, formatarData, formatarReais } from "@/lib/formato";
import { cn } from "@/lib/utils";

export function BarraComparacao({ onComparar }: { onComparar: () => void }) {
  const { comparacao, alternarComparacao, limparComparacao } = useEstado();
  const itens = comparacao.map(imovelPorId).filter(Boolean) as Imovel[];
  if (itens.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[900] flex justify-center px-3 max-md:bottom-[88px]">
      <div className="pointer-events-auto flex animate-in slide-in-from-bottom-6 fade-in-0 items-center gap-2 rounded-2xl border border-gold/30 bg-navy-850/95 p-2 pl-3 sm:gap-3 sm:p-2.5 sm:pl-4 shadow-[0_24px_60px_-18px_rgba(0,0,0,.95)] backdrop-blur-xl duration-300">
        <Scale className="h-5 w-5 shrink-0 text-gold max-sm:hidden" />
        <div className="flex gap-2">
          {Array.from({ length: LIMITE_COMPARACAO }).map((_, i) => {
            const im = itens[i];
            return im ? (
              <div key={im.id} className="group relative h-10 w-12 overflow-hidden rounded-lg border border-white/10 sm:h-12 sm:w-16">
                <img src={urlFoto(im.fotos[0], 200)} alt={im.titulo} className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remover ${im.titulo} da comparação`}
                  title="Remover"
                  onClick={() => alternarComparacao(im.id)}
                  className="absolute inset-0 grid place-items-center bg-navy-950/70 text-cream opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div key={i} className="hidden h-12 w-16 place-items-center sm:grid rounded-lg border border-dashed border-white/15 text-[10px] text-foreground/35">
                vazio
              </div>
            );
          })}
        </div>
        <button type="button" disabled={itens.length < 2} onClick={onComparar} className="btn-ouro h-10 whitespace-nowrap px-4 text-sm sm:h-11 sm:px-5">
          Comparar ({itens.length})
        </button>
        <button
          type="button"
          onClick={limparComparacao}
          aria-label="Limpar comparação"
          title="Limpar comparação"
          className="grid h-10 w-10 place-items-center rounded-full text-foreground/60 transition hover:bg-white/[0.06] hover:text-cream"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

type Linha = {
  rotulo: string;
  valor: (i: Imovel) => string;
  melhor?: (lista: Imovel[]) => string | null; // id do melhor
};

const menorPor = (f: (i: Imovel) => number) => (l: Imovel[]) => [...l].sort((a, b) => f(a) - f(b))[0]?.id ?? null;
const maiorPor = (f: (i: Imovel) => number) => (l: Imovel[]) => [...l].sort((a, b) => f(b) - f(a))[0]?.id ?? null;

const LINHAS: Linha[] = [
  { rotulo: "Preço", valor: (i) => formatarReais(i.preco) + (i.finalidade === "aluguel" ? " /mês" : ""), melhor: menorPor((i) => i.preco) },
  { rotulo: "Preço por m²", valor: (i) => formatarReais(Math.round(i.preco / i.area)), melhor: menorPor((i) => i.preco / i.area) },
  { rotulo: "Tipo", valor: (i) => i.tipo },
  { rotulo: "Bairro", valor: (i) => i.bairro },
  { rotulo: "Área", valor: (i) => formatarArea(i.area), melhor: maiorPor((i) => i.area) },
  { rotulo: "Terreno", valor: (i) => (i.areaTerreno ? formatarArea(i.areaTerreno) : "—") },
  { rotulo: "Quartos", valor: (i) => String(i.quartos), melhor: maiorPor((i) => i.quartos) },
  { rotulo: "Suítes", valor: (i) => String(i.suites), melhor: maiorPor((i) => i.suites) },
  { rotulo: "Banheiros", valor: (i) => String(i.banheiros), melhor: maiorPor((i) => i.banheiros) },
  { rotulo: "Vagas", valor: (i) => String(i.vagas), melhor: maiorPor((i) => i.vagas) },
  { rotulo: "Condomínio", valor: (i) => (i.condominio ? formatarReais(i.condominio) : "Isento") },
  { rotulo: "IPTU anual", valor: (i) => formatarReais(i.iptu), melhor: menorPor((i) => i.iptu) },
  { rotulo: "Ano de construção", valor: (i) => String(i.ano), melhor: maiorPor((i) => i.ano) },
  { rotulo: "Anunciado em", valor: (i) => formatarData(i.publicadoEm) },
];

export function DialogoComparacao({ aberto, onFechar, onAbrirImovel }: { aberto: boolean; onFechar: () => void; onAbrirImovel: (id: string) => void }) {
  const { comparacao, alternarComparacao } = useEstado();
  const itens = comparacao.map(imovelPorId).filter(Boolean) as Imovel[];
  const misturado = new Set(itens.map((i) => i.finalidade)).size > 1;

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && onFechar()}>
      <DialogContent className="max-h-[92vh] max-w-5xl gap-0 overflow-hidden border-white/10 bg-navy-900 p-0 sm:rounded-3xl">
        <div className="border-b border-white/[0.07] px-6 py-5">
          <DialogTitle className="font-serif text-3xl font-semibold text-cream">Comparar imóveis</DialogTitle>
          <DialogDescription className="text-sm text-foreground/55">
            {itens.length < 2
              ? "Adicione pelo menos dois imóveis à comparação pelo ícone de balança nos cartões."
              : "Os destaques em dourado indicam a melhor opção em cada item."}
            {misturado && " Atenção: você está comparando imóveis para venda e para aluguel."}
          </DialogDescription>
        </div>
        {itens.length > 0 && (
          <div className="fino-scroll max-h-[calc(92vh-100px)] overflow-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 top-0 z-10 w-44 bg-navy-900" />
                  {itens.map((i) => (
                    <th key={i.id} className="sticky top-0 z-[5] bg-navy-900 p-4 text-left align-top font-normal">
                      <div className="group relative overflow-hidden rounded-xl">
                        <img src={urlFoto(i.fotos[0], 480)} alt={i.titulo} className="aspect-[16/10] w-full object-cover" />
                        <button
                          type="button"
                          aria-label="Remover da comparação"
                          title="Remover da comparação"
                          onClick={() => alternarComparacao(i.id)}
                          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-navy-950/75 text-cream backdrop-blur transition hover:bg-navy-950"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <button type="button" onClick={() => onAbrirImovel(i.id)} className="mt-3 line-clamp-2 text-left font-semibold text-cream transition hover:text-gold-light">
                        {i.titulo}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LINHAS.map((l) => {
                  const melhorId = itens.length > 1 && l.melhor ? l.melhor(itens) : null;
                  return (
                    <tr key={l.rotulo} className="border-t border-white/[0.06]">
                      <th className="sticky left-0 bg-navy-900 px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-foreground/45">{l.rotulo}</th>
                      {itens.map((i) => (
                        <td key={i.id} className={cn("px-4 py-3 text-cream/85", melhorId === i.id && "font-semibold text-gold-light")}>
                          <span className="inline-flex items-center gap-1.5">
                            {melhorId === i.id && <Crown className="h-3.5 w-3.5" />}
                            {l.valor(i)}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
                <tr className="border-t border-white/[0.06]">
                  <th className="sticky left-0 bg-navy-900 px-6 py-3 text-left align-top text-xs font-semibold uppercase tracking-wider text-foreground/45">Diferenciais</th>
                  {itens.map((i) => (
                    <td key={i.id} className="px-4 py-3 align-top">
                      <ul className="space-y-1 text-[13px] text-cream/75">
                        {i.diferenciais.map((d) => (
                          <li key={d}>• {d}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
