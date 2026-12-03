import { useMemo, useState } from "react";
import { CalendarCheck2, ChevronLeft, ChevronRight, Clock, MapPin, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { imovelPorId, urlFoto } from "@/data/imoveis";
import { useEstado, type Visita } from "@/lib/estado";
import { DIAS_SEMANA_CURTOS, MESES, formatarData, formatarDataExtenso, formatarReais } from "@/lib/formato";
import { cn } from "@/lib/utils";

const HORARIOS = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Horários "já ocupados" simulados, sempre iguais para o mesmo imóvel e dia. */
function ocupado(imovelId: string, data: string, hora: string) {
  let h = 0;
  for (const c of imovelId + data + hora) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 4 === 0;
}

function mascaraTelefone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function Calendario({ valor, onEscolher }: { valor: Date | null; onEscolher: (d: Date) => void }) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const limite = new Date(hoje.getTime() + 60 * 86400000);
  const [mes, setMes] = useState(() => new Date(hoje.getFullYear(), hoje.getMonth(), 1));

  const dias = useMemo(() => {
    const primeiro = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const inicio = new Date(primeiro);
    inicio.setDate(1 - primeiro.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + i);
      return d;
    });
  }, [mes]);

  const podeVoltar = mes > new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const podeAvancar = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) <= limite;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          title="Mês anterior"
          disabled={!podeVoltar}
          onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-cream transition hover:border-gold/50 disabled:opacity-25"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="font-serif text-xl font-semibold text-cream">
          {MESES[mes.getMonth()].charAt(0).toUpperCase() + MESES[mes.getMonth()].slice(1)} de {mes.getFullYear()}
        </p>
        <button
          type="button"
          aria-label="Próximo mês"
          title="Próximo mês"
          disabled={!podeAvancar}
          onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-cream transition hover:border-gold/50 disabled:opacity-25"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {DIAS_SEMANA_CURTOS.map((d) => (
          <span key={d} className="pb-1 text-[11px] font-semibold uppercase tracking-wider text-foreground/40">
            {d}
          </span>
        ))}
        {dias.map((d) => {
          const doMes = d.getMonth() === mes.getMonth();
          const domingo = d.getDay() === 0;
          const desabilitado = d <= hoje || d > limite || domingo;
          const escolhido = valor && iso(valor) === iso(d);
          return (
            <button
              key={d.toISOString()}
              type="button"
              disabled={desabilitado}
              aria-pressed={!!escolhido}
              aria-label={formatarDataExtenso(d)}
              title={domingo ? "Não há visitas aos domingos" : formatarData(d)}
              onClick={() => onEscolher(d)}
              className={cn(
                "aspect-square rounded-xl text-sm font-medium transition-all",
                !doMes && "opacity-35",
                desabilitado ? "cursor-not-allowed text-foreground/25" : "text-cream hover:bg-white/[0.07]",
                escolhido && "bg-gold font-bold text-navy-950 shadow-[0_6px_18px_-6px_rgba(212,180,106,.8)] hover:bg-gold",
              )}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-foreground/45">Visitas de segunda a sábado, com até 60 dias de antecedência.</p>
    </div>
  );
}

export function DialogoAgendamento() {
  const { agendandoId, fecharAgendamento, agendarVisita, visitas } = useEstado();
  const imovel = agendandoId ? imovelPorId(agendandoId) : undefined;
  const [data, setData] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [tentou, setTentou] = useState(false);
  const [confirmada, setConfirmada] = useState<Visita | null>(null);

  function fechar() {
    fecharAgendamento();
    setTimeout(() => {
      setData(null);
      setHora(null);
      setTentou(false);
      setConfirmada(null);
    }, 250);
  }

  const erros = {
    data: !data ? "Escolha um dia no calendário." : "",
    hora: !hora ? "Escolha um horário." : "",
    nome: nome.trim().length < 3 ? "Informe seu nome completo." : "",
    telefone: telefone.replace(/\D/g, "").length < 10 ? "Informe um telefone válido com DDD." : "",
  };
  const valido = !Object.values(erros).some(Boolean);
  const dataIso = data ? iso(data) : "";

  function confirmar() {
    setTentou(true);
    if (!valido || !imovel || !data || !hora) {
      toast.error("Confira os dados do agendamento", { description: Object.values(erros).find(Boolean) });
      return;
    }
    const jaTem = visitas.some((v) => v.imovelId === imovel.id && v.data === dataIso && v.hora === hora);
    if (jaTem) {
      toast.error("Você já tem uma visita neste horário para este imóvel.");
      return;
    }
    const v = agendarVisita({ imovelId: imovel.id, data: dataIso, hora, nome: nome.trim(), telefone });
    setConfirmada(v);
    toast.success("Visita agendada!", { description: `${formatarData(data)} às ${hora}` });
  }

  return (
    <Dialog open={!!imovel} onOpenChange={(o) => !o && fechar()}>
      <DialogContent className="z-[1300] max-h-[92vh] max-w-3xl gap-0 overflow-hidden border-white/10 bg-navy-900 p-0 sm:rounded-3xl">
        {imovel && !confirmada && (
          <div className="fino-scroll grid max-h-[92vh] overflow-y-auto md:grid-cols-[1fr_1.15fr]">
            <aside className="relative hidden min-h-[560px] flex-col justify-end overflow-hidden md:sticky md:top-0 md:flex md:h-[92vh] md:max-h-full md:self-start">
              <img src={urlFoto(imovel.fotos[0], 700)} alt={`Foto do imóvel: ${imovel.titulo}`} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/10" />
              <div className="relative space-y-2 p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-light">Agendar visita</span>
                <p className="font-serif text-3xl font-semibold leading-tight text-cream">{imovel.titulo}</p>
                <p className="flex items-center gap-1.5 text-sm text-cream/70">
                  <MapPin className="h-4 w-4 text-gold" /> {imovel.rua}, {imovel.numero} · {imovel.bairro}
                </p>
                <p className="font-serif text-2xl text-gold-light">
                  {formatarReais(imovel.preco)}
                  {imovel.finalidade === "aluguel" && <span className="font-sans text-sm text-cream/60"> /mês</span>}
                </p>
              </div>
            </aside>

            <div className="space-y-6 p-6 sm:p-7">
              <div>
                <DialogTitle className="font-serif text-3xl font-semibold text-cream">Escolha o melhor dia</DialogTitle>
                <DialogDescription className="mt-1 text-sm text-foreground/55 md:hidden">{imovel.titulo}</DialogDescription>
                <DialogDescription className="mt-1 hidden text-sm text-foreground/55 md:block">
                  Um corretor da Zani Imóveis acompanha você na visita.
                </DialogDescription>
              </div>

              <Calendario
                valor={data}
                onEscolher={(d) => {
                  setData(d);
                  setHora(null);
                }}
              />
              {tentou && erros.data && <p className="-mt-3 text-xs text-[#e9897a]">{erros.data}</p>}

              {data && (
                <div className="animate-fade-up">
                  <span className="rotulo flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Horários para {formatarData(data)}
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {HORARIOS.map((h) => {
                      const indisponivel = ocupado(imovel.id, dataIso, h);
                      return (
                        <button
                          key={h}
                          type="button"
                          disabled={indisponivel}
                          title={indisponivel ? "Horário já reservado" : `Visitar às ${h}`}
                          onClick={() => setHora(h)}
                          className={cn(
                            "h-10 rounded-xl border text-sm font-medium transition-all",
                            indisponivel
                              ? "cursor-not-allowed border-white/5 text-foreground/25 line-through"
                              : hora === h
                                ? "border-gold bg-gold text-navy-950"
                                : "border-white/10 text-cream hover:border-gold/50",
                          )}
                        >
                          {h}
                        </button>
                      );
                    })}
                  </div>
                  {tentou && erros.hora && <p className="mt-2 text-xs text-[#e9897a]">{erros.hora}</p>}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="rotulo">Seu nome</span>
                  <input className="campo" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" autoComplete="name" />
                  {tentou && erros.nome && <span className="mt-1.5 block text-xs text-[#e9897a]">{erros.nome}</span>}
                </label>
                <label className="block">
                  <span className="rotulo">Telefone / WhatsApp</span>
                  <input
                    className="campo"
                    value={telefone}
                    onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                    placeholder="(27) 99999-9999"
                    inputMode="tel"
                    autoComplete="tel"
                  />
                  {tentou && erros.telefone && <span className="mt-1.5 block text-xs text-[#e9897a]">{erros.telefone}</span>}
                </label>
              </div>

              <div className="flex flex-col-reverse items-stretch gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center">
                <p className="flex items-start gap-2 text-xs text-foreground/45 sm:flex-1">
                  <ShieldCheck className="mt-px h-4 w-4 shrink-0 text-gold/70" />
                  Agendamento simulado: nada é enviado, fica salvo apenas neste navegador.
                </p>
                <button type="button" className="btn-ouro h-12 px-7 text-sm" onClick={confirmar}>
                  <CalendarCheck2 className="h-4 w-4" /> Confirmar visita
                </button>
              </div>
            </div>
          </div>
        )}

        {imovel && confirmada && (
          <div className="relative overflow-hidden p-8 text-center sm:p-12">
            <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
            <div className="relative mx-auto grid h-20 w-20 animate-in zoom-in-50 place-items-center rounded-full border border-gold/50 bg-gold/10 duration-500">
              <CalendarCheck2 className="h-9 w-9 text-gold-light" />
            </div>
            <DialogTitle className="relative mt-6 font-serif text-4xl font-semibold text-cream">Visita agendada!</DialogTitle>
            <DialogDescription className="relative mx-auto mt-3 max-w-md text-foreground/65">
              {confirmada.nome.split(" ")[0]}, sua visita ao imóvel <strong className="text-cream">{imovel.titulo}</strong> está marcada para{" "}
              <strong className="text-gold-light">
                {formatarData(confirmada.data)} às {confirmada.hora}
              </strong>
              .
            </DialogDescription>
            <p className="relative mt-2 text-sm text-foreground/50">
              {imovel.rua}, {imovel.numero} · {imovel.bairro} · São Gabriel da Palha/ES
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" className="btn-ouro h-12 px-7 text-sm" onClick={fechar}>
                Concluir
              </button>
            </div>
            <p className="relative mt-6 text-xs text-foreground/40">Você pode ver ou cancelar suas visitas em “Minhas visitas”, no menu do usuário.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
