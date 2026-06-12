"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  MapPin,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";

type Unidade = {
  id: number;
  nome: string;
  data_criacao: string;
  descricao: string | null;
  imagem_url: string | null;
  instituicao_id: number | null;
};

type Instituicao = {
  id: number;
  nome: string;
};

type Municipio = {
  id: number;
  nome: string;
};

type Vinculo = {
  unidade_id: number;
  municipio_id: number;
};

type Comunicacao = {
  id: number;
  titulo: string;
  descricao_detalhada: string;
  data_hora_envio: string;
  email_comunicante: string;
  status: number; // 0: em analise, 1: analisada
  unidade_id: number;
};

function UnidadeImagem({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className: string;
}) {
  const [erro, setErro] = useState(false);
  if (!src || erro) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErro(true)}
      className={className}
    />
  );
}

function agruparPorUnidade(itens: Comunicacao[]): Record<number, Comunicacao[]> {
  const grupos: Record<number, Comunicacao[]> = {};
  for (const c of itens) {
    (grupos[c.unidade_id] ??= []).push(c);
  }
  // mais recentes primeiro
  for (const id in grupos) {
    grupos[id].sort(
      (a, b) =>
        new Date(b.data_hora_envio).getTime() -
        new Date(a.data_hora_envio).getTime()
    );
  }
  return grupos;
}

function formatarData(valor: string) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return valor;
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [comunicacoes, setComunicacoes] = useState<Comunicacao[]>([]);
  const [instituicoes, setInstituicoes] = useState<Instituicao[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [expandida, setExpandida] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const respostas = await Promise.all([
        fetch("/api/unidade_conservacao"),
        fetch("/api/comunicacao"),
        fetch("/api/instituicao"),
        fetch("/api/municipio"),
        fetch("/api/unidade_municipio"),
      ]);
      if (respostas.some((r) => !r.ok)) {
        throw new Error("Falha ao carregar os dados");
      }
      const [
        dadosUnidades,
        dadosComunicacoes,
        dadosInstituicoes,
        dadosMunicipios,
        dadosVinculos,
      ] = (await Promise.all(respostas.map((r) => r.json()))) as [
        Unidade[],
        Comunicacao[],
        Instituicao[],
        Municipio[],
        Vinculo[]
      ];
      setUnidades(dadosUnidades);
      setComunicacoes(dadosComunicacoes);
      setInstituicoes(dadosInstituicoes);
      setMunicipios(dadosMunicipios);
      setVinculos(dadosVinculos);
      setExpandida((atual) => atual ?? dadosUnidades[0]?.id ?? null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro inesperado");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const porUnidade = agruparPorUnidade(comunicacoes);

  async function adicionarComunicacao(
    nova: Omit<Comunicacao, "id" | "data_hora_envio" | "status">
  ) {
    const res = await fetch("/api/comunicacao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nova),
    });
    if (!res.ok) {
      const corpo = await res.json().catch(() => null);
      throw new Error(corpo?.error ?? "Erro ao registrar comunicação");
    }
    const criada = (await res.json()) as Comunicacao;
    setComunicacoes((atual) => [criada, ...atual]);
  }

  const unidadeSelecionada =
    unidades.find((u) => u.id === expandida) ?? null;

  const instituicaoNome = unidadeSelecionada
    ? instituicoes.find((i) => i.id === unidadeSelecionada.instituicao_id)
        ?.nome ?? null
    : null;

  const municipiosDaUnidade = unidadeSelecionada
    ? vinculos
        .filter((v) => v.unidade_id === unidadeSelecionada.id)
        .map((v) => municipios.find((m) => m.id === v.municipio_id)?.nome)
        .filter((nome): nome is string => Boolean(nome))
    : [];

  return (
    <div className="flex min-h-full w-full flex-col bg-white text-neutral-900">
      <Header />

      {!carregando && !erro && unidades.length > 0 && (
        <Carrossel
          unidades={unidades}
          selecionada={expandida}
          onSelecionar={setExpandida}
        />
      )}

      <main className="px-6 py-8">
        {carregando && (
          <p className="text-sm text-neutral-500">Carregando unidades…</p>
        )}

        {erro && !carregando && (
          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{erro}</span>
            <button
              type="button"
              onClick={carregar}
              className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-red-700"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && unidades.length === 0 && (
          <p className="text-sm text-neutral-500">
            Nenhuma unidade de conservação cadastrada.
          </p>
        )}

        {unidadeSelecionada && (
          <DetalheUnidade
            unidade={unidadeSelecionada}
            comunicacoes={porUnidade[unidadeSelecionada.id] ?? []}
            instituicaoNome={instituicaoNome}
            municipios={municipiosDaUnidade}
            onNova={adicionarComunicacao}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

function Carrossel({
  unidades,
  selecionada,
  onSelecionar,
}: {
  unidades: Unidade[];
  selecionada: number | null;
  onSelecionar: (id: number) => void;
}) {
  return (
    <nav>
      <div className="px-6 py-4">
        <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {unidades.map((unidade) => {
            const ativa = selecionada === unidade.id;
            return (
              <button
                key={unidade.id}
                type="button"
                onClick={() => onSelecionar(unidade.id)}
                className={`shrink-0 rounded-full border p-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  ativa
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-green-200 bg-white text-green-800 hover:border-green-400 hover:bg-green-50"
                }`}
              >
                {unidade.nome}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function DetalheUnidade({
  unidade,
  comunicacoes,
  instituicaoNome,
  municipios,
  onNova,
}: {
  unidade: Unidade;
  comunicacoes: Comunicacao[];
  instituicaoNome: string | null;
  municipios: string[];
  onNova: (
    nova: Omit<Comunicacao, "id" | "data_hora_envio" | "status">
  ) => Promise<void>;
}) {
  const [sidebarAberta, setSidebarAberta] = useState(false);

  // fecha a sidebar ao trocar de unidade
  useEffect(() => {
    setSidebarAberta(false);
  }, [unidade.id]);

  return (
    <div className="bg-white p-10">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-5xl font-semibold tracking-tight text-neutral-900">
          {unidade.nome}
        </h2>
        <button
          type="button"
          onClick={() => setSidebarAberta(true)}
          className="relative mt-2 flex shrink-0 items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          {comunicacoes.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-900 px-1 text-[11px] font-semibold text-white ring-2 ring-white">
              {comunicacoes.length}
            </span>
          )}
          <MessageSquare className="h-4 w-4" />
          Ver comentários
        </button>
      </div>

      <div className="mt-6 flex items-start gap-8">
        <div className="w-1/3 shrink-0">
          <UnidadeImagem
            src={unidade.imagem_url}
            alt={unidade.nome}
            className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-50 object-contain"
          />
          <p className="mt-3 flex items-center gap-2 text-base text-neutral-500">
            <Calendar className="h-5 w-5 text-green-600" />
            Criada em {formatarData(unidade.data_criacao)}
          </p>
          {instituicaoNome && (
            <p className="mt-2 flex items-center gap-2 text-base text-neutral-500">
              <Building2 className="h-5 w-5 text-green-600" />
              {instituicaoNome}
            </p>
          )}
          {municipios.length > 0 && (
            <p className="mt-2 flex items-start gap-2 text-base text-neutral-500">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              {municipios.join(", ")}
            </p>
          )}
        </div>

        {unidade.descricao && (
          <p className="flex-1 text-xs leading-8 text-neutral-700">
            {unidade.descricao}
          </p>
        )}
      </div>

      <ComentariosSidebar
        aberta={sidebarAberta}
        unidade={unidade}
        comunicacoes={comunicacoes}
        onFechar={() => setSidebarAberta(false)}
        onNova={onNova}
      />
    </div>
  );
}

function ComentariosSidebar({
  aberta,
  unidade,
  comunicacoes,
  onFechar,
  onNova,
}: {
  aberta: boolean;
  unidade: Unidade;
  comunicacoes: Comunicacao[];
  onFechar: () => void;
  onNova: (
    nova: Omit<Comunicacao, "id" | "data_hora_envio" | "status">
  ) => Promise<void>;
}) {
  return (
    <>
      {/* fundo escurecido */}
      <div
        onClick={onFechar}
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity ${
          aberta ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* painel lateral */}
      <aside
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-xl transition-transform ${
          aberta ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-green-100 px-5 py-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
              <MessageSquare className="h-4 w-4 text-green-600" />
              Comentários ({comunicacoes.length})
            </h3>
            <p className="mt-0.5 text-xs text-neutral-400">{unidade.nome}</p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-green-50 hover:text-neutral-700"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {comunicacoes.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Ainda não há comentários para esta unidade. Seja o primeiro a
              comentar.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {comunicacoes.map((c) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-neutral-100 bg-green-50/40 px-4 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-neutral-900">
                      {c.titulo}
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        c.status === 1
                          ? "bg-green-600 text-white"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {c.status === 1 ? "Analisada" : "Em análise"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-neutral-600">
                    {c.descricao_detalhada}
                  </p>
                  <p className="mt-2 text-xs text-neutral-400">
                    {c.email_comunicante} · {formatarData(c.data_hora_envio)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="shrink-0 border-t border-green-100 px-5 py-4">
          <NovaComunicacaoForm unidadeId={unidade.id} onNova={onNova} />
        </div>
      </aside>
    </>
  );
}

function NovaComunicacaoForm({
  unidadeId,
  onNova,
}: {
  unidadeId: number;
  onNova: (
    nova: Omit<Comunicacao, "id" | "data_hora_envio" | "status">
  ) => Promise<void>;
}) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    setFeedback(null);
    try {
      await onNova({
        titulo,
        descricao_detalhada: descricao,
        email_comunicante: email,
        unidade_id: unidadeId,
      });
      setTitulo("");
      setDescricao("");
      setEmail("");
      setFeedback("Comunicação registrada com sucesso!");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Erro ao enviar comunicação");
    } finally {
      setEnviando(false);
    }
  }

  const campo =
    "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-green-500 focus:ring-2 focus:ring-green-100";

  return (
    <form onSubmit={enviar}>
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">
        Nova comunicação
      </h3>
      <div className="flex flex-col gap-3">
        <input
          className={campo}
          placeholder="Título"
          value={titulo}
          onChange={(e) => {
            setTitulo(e.target.value);
            setFeedback(null);
          }}
          required
          maxLength={255}
        />
        <input
          type="email"
          className={campo}
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setFeedback(null);
          }}
          required
          maxLength={255}
        />
        <textarea
          className={`${campo} min-h-24 resize-y`}
          placeholder="Descrição detalhada"
          value={descricao}
          onChange={(e) => {
            setDescricao(e.target.value);
            setFeedback(null);
          }}
          required
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={enviando}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {enviando ? "Enviando…" : "Enviar comunicação"}
          </button>
          {feedback && (
            <span className="text-sm text-green-700">{feedback}</span>
          )}
          {erro && <span className="text-sm text-red-600">{erro}</span>}
        </div>
      </div>
    </form>
  );
}
