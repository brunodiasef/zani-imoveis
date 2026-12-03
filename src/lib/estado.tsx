import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { imovelPorId } from "@/data/imoveis";

export interface Visita {
  id: string;
  imovelId: string;
  data: string; // AAAA-MM-DD
  hora: string; // HH:MM
  nome: string;
  telefone: string;
  criadaEm: string;
}

function usarArmazenado<T>(chave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const salvo = localStorage.getItem(chave);
      return salvo ? (JSON.parse(salvo) as T) : inicial;
    } catch {
      return inicial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
  }, [chave, valor]);
  return [valor, setValor] as const;
}

export const LIMITE_COMPARACAO = 3;

interface Estado {
  favoritos: string[];
  ehFavorito: (id: string) => boolean;
  alternarFavorito: (id: string) => void;
  comparacao: string[];
  naComparacao: (id: string) => boolean;
  alternarComparacao: (id: string) => void;
  limparComparacao: () => void;
  visitas: Visita[];
  agendarVisita: (v: Omit<Visita, "id" | "criadaEm">) => Visita;
  cancelarVisita: (id: string) => void;
  agendandoId: string | null;
  abrirAgendamento: (id: string) => void;
  fecharAgendamento: () => void;
}

const Contexto = createContext<Estado | null>(null);

export function ProvedorEstado({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = usarArmazenado<string[]>("zani:favoritos", []);
  const [comparacaoSalva, setComparacao] = usarArmazenado<string[]>("zani:comparacao", []);
  // Só imóveis da mesma finalidade (venda com venda, aluguel com aluguel).
  // Corrige também listas antigas, salvas antes desta regra, que misturavam os dois.
  const comparacao = useMemo(() => {
    const validos = comparacaoSalva.filter((id) => imovelPorId(id));
    if (validos.length === 0) return validos;
    // Se uma lista antiga misturava os dois, fica a finalidade que tem mais imóveis
    const vendas = validos.filter((id) => imovelPorId(id)!.finalidade === "venda").length;
    const finalidade = vendas * 2 > validos.length ? "venda" : vendas * 2 < validos.length ? "aluguel" : imovelPorId(validos[0])!.finalidade;
    return validos.filter((id) => imovelPorId(id)!.finalidade === finalidade);
  }, [comparacaoSalva]);
  const [visitas, setVisitas] = usarArmazenado<Visita[]>("zani:visitas", []);
  const [agendandoId, setAgendandoId] = useState<string | null>(null);

  const alternarFavorito = useCallback(
    (id: string) => {
      const im = imovelPorId(id);
      if (favoritos.includes(id)) {
        toast("Removido dos favoritos", { description: im?.titulo });
        setFavoritos(favoritos.filter((x) => x !== id));
      } else {
        toast.success("Salvo nos favoritos", { description: im?.titulo });
        setFavoritos([...favoritos, id]);
      }
    },
    [favoritos, setFavoritos],
  );

  const alternarComparacao = useCallback(
    (id: string) => {
      if (comparacao.includes(id)) {
        setComparacao(comparacao.filter((x) => x !== id));
        return;
      }
      const novo = imovelPorId(id);
      const primeiro = comparacao.length ? imovelPorId(comparacao[0]) : undefined;
      if (novo && primeiro && novo.finalidade !== primeiro.finalidade) {
        const atual = primeiro.finalidade === "venda" ? "à venda" : "para alugar";
        const outro = novo.finalidade === "venda" ? "à venda" : "para alugar";
        toast.error("Compare imóveis do mesmo tipo de negócio", {
          description: `Sua comparação tem imóveis ${atual}. Para comparar este imóvel ${outro}, limpe a comparação primeiro.`,
        });
        return;
      }
      if (comparacao.length >= LIMITE_COMPARACAO) {
        toast.error(`Você pode comparar até ${LIMITE_COMPARACAO} imóveis`, {
          description: "Remova um imóvel da comparação para adicionar outro.",
        });
        return;
      }
      setComparacao([...comparacao, id]);
    },
    [comparacao, setComparacao],
  );

  const agendarVisita = useCallback(
    (v: Omit<Visita, "id" | "criadaEm">) => {
      const nova: Visita = { ...v, id: `v-${Date.now()}`, criadaEm: new Date().toISOString() };
      setVisitas((atual) => [...atual, nova].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)));
      return nova;
    },
    [setVisitas],
  );

  const valor = useMemo<Estado>(
    () => ({
      favoritos,
      ehFavorito: (id) => favoritos.includes(id),
      alternarFavorito,
      comparacao,
      naComparacao: (id) => comparacao.includes(id),
      alternarComparacao,
      limparComparacao: () => setComparacao([]),
      visitas,
      agendarVisita,
      cancelarVisita: (id) => {
        setVisitas((atual) => atual.filter((v) => v.id !== id));
        toast("Visita cancelada");
      },
      agendandoId,
      abrirAgendamento: setAgendandoId,
      fecharAgendamento: () => setAgendandoId(null),
    }),
    [favoritos, alternarFavorito, comparacao, alternarComparacao, setComparacao, visitas, agendarVisita, setVisitas, agendandoId],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useEstado() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useEstado precisa estar dentro de ProvedorEstado");
  return c;
}
