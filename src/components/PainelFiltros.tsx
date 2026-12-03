import { Building2, Castle, Home, Trees, Warehouse } from "lucide-react";
import { TIPOS, type TipoImovel } from "@/data/imoveis";
import { AREAS_MINIMAS, FAIXAS_PRECO, ORDENACOES, type Filtros, type Ordenacao } from "@/lib/filtros";
import { formatarPrecoMarcador } from "@/lib/formato";

const ICONES_TIPO: Record<TipoImovel, typeof Home> = {
  Casa: Home,
  Apartamento: Building2,
  Cobertura: Castle,
  Sobrado: Warehouse,
  Chácara: Trees,
};

interface Props {
  filtros: Filtros;
  mudar: (parcial: Partial<Filtros>) => void;
  ordenacao: Ordenacao;
  setOrdenacao: (o: Ordenacao) => void;
}

function Contador({ rotulo, valor, onChange, opcoes = [0, 1, 2, 3, 4] }: { rotulo: string; valor: number; onChange: (n: number) => void; opcoes?: number[] }) {
  return (
    <div>
      <span className="rotulo">{rotulo}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={rotulo}>
        {opcoes.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={valor === n}
            data-ativo={valor === n}
            className="chip"
            onClick={() => onChange(n)}
          >
            {n === 0 ? "Qualquer" : `${n}+`}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PainelFiltros({ filtros, mudar, ordenacao, setOrdenacao }: Props) {
  const faixas = FAIXAS_PRECO[filtros.finalidade];
  const minInvalido = filtros.precoMin != null && filtros.precoMax != null && filtros.precoMin > filtros.precoMax;

  return (
    <div className="space-y-7">
      <div>
        <span className="rotulo">Finalidade</span>
        <div className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-navy-950/60 p-1">
          {(["venda", "aluguel"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => mudar({ finalidade: f, precoMin: null, precoMax: null })}
              className={`h-10 rounded-full text-sm font-semibold transition-all ${
                filtros.finalidade === f ? "bg-gold text-navy-950 shadow" : "text-foreground/70 hover:text-cream"
              }`}
            >
              {f === "venda" ? "Comprar" : "Alugar"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="rotulo">Faixa de preço {filtros.finalidade === "aluguel" && "(por mês)"}</span>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs text-foreground/50">Mínimo</span>
            <select
              className="campo appearance-none"
              value={filtros.precoMin ?? ""}
              onChange={(e) => mudar({ precoMin: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Sem mínimo</option>
              {faixas.map((v) => (
                <option key={v} value={v}>{formatarPrecoMarcador(v)}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-foreground/50">Máximo</span>
            <select
              className="campo appearance-none"
              value={filtros.precoMax ?? ""}
              onChange={(e) => mudar({ precoMax: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Sem máximo</option>
              {faixas.map((v) => (
                <option key={v} value={v}>{formatarPrecoMarcador(v)}</option>
              ))}
            </select>
          </label>
        </div>
        {minInvalido && <p className="mt-2 text-xs text-[#e9897a]">O preço mínimo está maior que o máximo. Ajuste a faixa para ver resultados.</p>}
      </div>

      <div>
        <span className="rotulo">Tipo de imóvel</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TIPOS.map((t) => {
            const Icone = ICONES_TIPO[t];
            const ativo = filtros.tipos.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={ativo}
                onClick={() => mudar({ tipos: ativo ? filtros.tipos.filter((x) => x !== t) : [...filtros.tipos, t] })}
                className={`flex h-[72px] flex-col items-center justify-center gap-1.5 rounded-xl border text-[13px] font-medium transition-all ${
                  ativo
                    ? "border-gold bg-gold/12 text-gold-light shadow-[0_0_0_1px_rgba(212,180,106,.35)_inset]"
                    : "border-white/10 bg-white/[0.02] text-foreground/75 hover:border-gold/45 hover:text-cream"
                }`}
              >
                <Icone className="h-5 w-5" />
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <Contador rotulo="Quartos" valor={filtros.quartos} onChange={(n) => mudar({ quartos: n })} />
      <Contador rotulo="Banheiros" valor={filtros.banheiros} onChange={(n) => mudar({ banheiros: n })} />
      <Contador rotulo="Vagas de garagem" valor={filtros.vagas} onChange={(n) => mudar({ vagas: n })} opcoes={[0, 1, 2, 3]} />

      <div>
        <span className="rotulo">Área mínima</span>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip" data-ativo={filtros.areaMin == null} onClick={() => mudar({ areaMin: null })}>
            Qualquer
          </button>
          {AREAS_MINIMAS.map((a) => (
            <button key={a} type="button" className="chip" data-ativo={filtros.areaMin === a} onClick={() => mudar({ areaMin: a })}>
              {a} m²+
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="rotulo">Ordenar por</span>
        <div className="flex flex-wrap gap-2">
          {ORDENACOES.map((o) => (
            <button key={o.valor} type="button" className="chip" data-ativo={ordenacao === o.valor} onClick={() => setOrdenacao(o.valor)}>
              {o.rotulo}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
