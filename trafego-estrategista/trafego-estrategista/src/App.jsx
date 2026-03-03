import { useState, useRef } from "react";
import "./index.css";

const platformOptions = ["Meta Ads (Facebook/Instagram)", "Google Ads"];
const objetivoOptions = [
  "Gerar leads",
  "Vender produto/serviço",
  "Aumentar seguidores",
  "Divulgar promoção",
  "Lançar produto",
];

// ─── JSON Repair Utility ─────────────────────────────────────────────────────
function repairJSON(str) {
  let s = str.trim().replace(/,\s*$/, "");
  const quoteCount = (s.match(/(?<!\\)"/g) || []).length;
  if (quoteCount % 2 !== 0) s += '"';
  const opens = [];
  let inStr = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' && s[i - 1] !== "\\") inStr = !inStr;
    if (!inStr) {
      if (c === "{") opens.push("}");
      else if (c === "[") opens.push("]");
      else if (c === "}" || c === "]") opens.pop();
    }
  }
  return s + opens.reverse().join("");
}

// ─── Small UI helpers ────────────────────────────────────────────────────────
function Label({ children }) {
  return <label className="field-label">{children}</label>;
}

function Field({ label, children }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Section({ icon, title, children, className = "" }) {
  return (
    <div className={`section-block ${className}`}>
      <div className="section-title">
        <span>{icon}</span> {title}
      </div>
      {children}
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [form, setForm] = useState({
    nicho: "",
    descricao: "",
    publico: "",
    orcamento: "",
    quemAtende: "",
    objetivo: "",
    plataformas: [],
  });
  const [estrategia, setEstrategia] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState(null);
  const msgInterval = useRef(null);

  const loadingMessages = [
    "Analisando seu nicho...",
    "Calculando distribuição de orçamento...",
    "Montando campanhas personalizadas...",
    "Gerando criativos e cronograma...",
    "Finalizando sua estratégia...",
  ];

  const togglePlataforma = (p) => {
    setForm((prev) => ({
      ...prev,
      plataformas: prev.plataformas.includes(p)
        ? prev.plataformas.filter((x) => x !== p)
        : [...prev.plataformas, p],
    }));
  };

  const isFormValid = () =>
    form.nicho &&
    form.orcamento &&
    form.quemAtende &&
    form.objetivo &&
    form.plataformas.length > 0;

  const gerarEstrategia = async () => {
    setLoading(true);
    setError(null);
    setEstrategia(null);
    let idx = 0;
    setLoadingMsg(loadingMessages[0]);
    msgInterval.current = setInterval(() => {
      idx = (idx + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[idx]);
    }, 1800);

    const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

    const prompt = `Você é especialista em tráfego pago para MEIs e pequenos empreendedores brasileiros.
Retorne APENAS JSON válido, sem markdown, sem texto fora do JSON.
Seja CONCISO: máximo 2 campanhas, 3 métricas, 2 criativos, 4 fases, 2 alertas. Textos curtos.

NICHO: ${form.nicho}
DESCRIÇÃO: ${form.descricao || "Não informado"}
PÚBLICO: ${form.publico || "Não informado"}
ORÇAMENTO: R$ ${form.orcamento}
QUEM ATENDE: ${form.quemAtende}
OBJETIVO: ${form.objetivo}
PLATAFORMAS: ${form.plataformas.join(", ")}

JSON esperado:
{"resumo":"...","campanhas":[{"plataforma":"...","tipoCampanha":"...","objetivo":"...","orcamento":"...","publicoAlvo":"...","resultado_esperado":"..."}],"distribuicaoOrcamento":[{"item":"...","valor":"...","percentual":"..."}],"metricas":[{"metrica":"...","referencia":"...","porque":"..."}],"criativos":[{"tipo":"...","descricao":"...","dica":"..."}],"cronograma":[{"fase":"...","periodo":"...","acao":"..."}],"alertas":["..."]}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          ...(ANTHROPIC_KEY && { "x-api-key": ANTHROPIC_KEY }),
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!res.ok) throw new Error("Erro na requisição: " + res.status);
      const data = await res.json();
      const text = data.content?.find((b) => b.type === "text")?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();

      let parsed;
      try {
        parsed = JSON.parse(clean);
      } catch {
        const repaired = repairJSON(clean);
        parsed = JSON.parse(repaired);
      }
      setEstrategia(parsed);
    } catch (e) {
      setError("Algo deu errado: " + e.message);
    } finally {
      clearInterval(msgInterval.current);
      setLoading(false);
    }
  };

  const reset = () => {
    setEstrategia(null);
    setForm({
      nicho: "",
      descricao: "",
      publico: "",
      orcamento: "",
      quemAtende: "",
      objetivo: "",
      plataformas: [],
    });
  };

  return (
    <div className="app-root">
      {/* Ambient orbs */}
      <div className="glow-orb orb-1" />
      <div className="glow-orb orb-2" />

      <div className="container">
        {/* Header */}
        <header className="header fade-up">
          <div className="ai-badge">
            <span className="ai-dot" />
            <span>IA Ativa</span>
          </div>
          <h1 className="headline">
            Estrategista de<br />
            <span className="headline-accent">Tráfego Pago</span>
          </h1>
          <p className="subheadline">
            Preencha os dados do seu negócio e receba uma estratégia completa
            de anúncios gerada por IA em segundos.
          </p>
        </header>

        {/* Form */}
        {!estrategia && !loading && (
          <div className="form-card">
            <div className="form-grid">
              <div className="col-full fade-up-1">
                <Field label="Nicho do negócio *">
                  <input
                    className="input-field"
                    placeholder="Ex: Salão de beleza, clínica odontológica, loja de roupas..."
                    value={form.nicho}
                    onChange={(e) => setForm((p) => ({ ...p, nicho: e.target.value }))}
                  />
                </Field>
              </div>

              <div className="col-full fade-up-2">
                <Field label="Descrição do produto/serviço (opcional)">
                  <input
                    className="input-field"
                    placeholder="O que você vende, como funciona, seu diferencial..."
                    value={form.descricao}
                    onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value }))}
                  />
                </Field>
              </div>

              <div className="fade-up-3">
                <Field label="Público-alvo (opcional)">
                  <input
                    className="input-field"
                    placeholder="Ex: Mulheres 25–45 anos, SP..."
                    value={form.publico}
                    onChange={(e) => setForm((p) => ({ ...p, publico: e.target.value }))}
                  />
                </Field>
              </div>

              <div className="fade-up-3">
                <Field label="Orçamento mensal (R$) *">
                  <input
                    className="input-field"
                    type="number"
                    placeholder="Ex: 500"
                    value={form.orcamento}
                    onChange={(e) => setForm((p) => ({ ...p, orcamento: e.target.value }))}
                  />
                </Field>
              </div>

              <div className="fade-up-4">
                <Field label="Quem atende os leads? *">
                  <select
                    className="input-field"
                    value={form.quemAtende}
                    onChange={(e) => setForm((p) => ({ ...p, quemAtende: e.target.value }))}
                  >
                    <option value="">Selecione...</option>
                    {["O próprio dono", "Equipe de vendas", "Chatbot", "WhatsApp direto"].map(
                      (o) => <option key={o}>{o}</option>
                    )}
                  </select>
                </Field>
              </div>

              <div className="fade-up-4">
                <Field label="Objetivo da campanha *">
                  <select
                    className="input-field"
                    value={form.objetivo}
                    onChange={(e) => setForm((p) => ({ ...p, objetivo: e.target.value }))}
                  >
                    <option value="">Selecione...</option>
                    {objetivoOptions.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </Field>
              </div>

              <div className="col-full fade-up-5">
                <Field label="Plataformas de anúncio *">
                  <div className="platform-row">
                    {platformOptions.map((p) => (
                      <button
                        key={p}
                        className={`platform-btn ${form.plataformas.includes(p) ? "active" : ""}`}
                        onClick={() => togglePlataforma(p)}
                      >
                        <span>{p === "Meta Ads (Facebook/Instagram)" ? "📘" : "🔍"}</span>
                        {p === "Meta Ads (Facebook/Instagram)" ? "Meta Ads" : "Google Ads"}
                        {form.plataformas.includes(p) && <span>✓</span>}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </div>

            <div className="fade-up-6" style={{ marginTop: "28px" }}>
              <button
                className="btn-primary"
                onClick={gerarEstrategia}
                disabled={!isFormValid()}
                style={{ width: "100%", padding: "15px 0" }}
              >
                {isFormValid() ? "✦ Gerar Estratégia com IA" : "Preencha os campos obrigatórios"}
              </button>

              {error && (
                <div className="error-box">
                  <p>{error}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading-state">
            <div className="spinner-wrap">
              <div className="pulse-ring ring-1" />
              <div className="pulse-ring ring-2" />
              <div className="spinner" />
            </div>
            <p className="loading-title">Gerando sua estratégia</p>
            <p className="loading-msg">{loadingMsg}</p>
          </div>
        )}

        {/* Result */}
        {estrategia && (
          <div>
            {/* Resumo */}
            <div className="resumo-card fade-up">
              <span className="tag tag-violet">Visão geral</span>
              <p className="resumo-text">{estrategia.resumo}</p>
            </div>

            {/* Campanhas */}
            <Section icon="📣" title="Campanhas" className="fade-up-1">
              <div className="campaigns-grid">
                {estrategia.campanhas?.map((c, i) => (
                  <div key={i} className="campaign-card card-hover">
                    <div className="campaign-header">
                      <span className="tag tag-violet">{c.plataforma}</span>
                      <span className="campaign-budget">{c.orcamento}</span>
                    </div>
                    <p className="campaign-name">{c.tipoCampanha}</p>
                    <div className="campaign-details">
                      <p>🎯 <span>{c.objetivo}</span></p>
                      <p>👥 <span>{c.publicoAlvo}</span></p>
                      <p className="campaign-result">📈 <span>{c.resultado_esperado}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Orçamento */}
            <Section icon="💰" title="Distribuição de Orçamento" className="fade-up-2">
              {estrategia.distribuicaoOrcamento?.map((d, i) => (
                <div key={i} className="budget-row">
                  <span className="budget-item">{d.item}</span>
                  <div className="budget-values">
                    <span className="budget-val">{d.valor}</span>
                    <span className="tag tag-emerald">{d.percentual}</span>
                  </div>
                </div>
              ))}
            </Section>

            {/* Métricas */}
            <Section icon="📊" title="Métricas para Acompanhar" className="fade-up-3">
              <div className="metrics-grid">
                {estrategia.metricas?.map((m, i) => (
                  <div key={i} className="metric-card">
                    <p className="metric-name">{m.metrica}</p>
                    <p className="metric-ref">Meta: {m.referencia}</p>
                    <p className="metric-why">{m.porque}</p>
                  </div>
                ))}
              </div>
            </Section>

            {/* Criativos */}
            <Section icon="🎨" title="Sugestões de Criativos" className="fade-up-4">
              {estrategia.criativos?.map((c, i) => (
                <div key={i} className="creative-card card-hover">
                  <span className="tag tag-sky">{c.tipo}</span>
                  <p className="creative-desc">{c.descricao}</p>
                  <div className="creative-tip">
                    <span>💡</span>
                    <p>{c.dica}</p>
                  </div>
                </div>
              ))}
            </Section>

            {/* Cronograma */}
            <Section icon="🗓️" title="Cronograma de Implementação" className="fade-up-5">
              {estrategia.cronograma?.map((f, i) => (
                <div key={i} className="timeline-step">
                  <div className="step-num">{i + 1}</div>
                  <div className="step-content">
                    <div className="step-header">
                      <span className="step-fase">{f.fase}</span>
                      <span className="tag tag-amber">{f.periodo}</span>
                    </div>
                    <p className="step-acao">{f.acao}</p>
                  </div>
                </div>
              ))}
            </Section>

            {/* Alertas */}
            {estrategia.alertas?.length > 0 && (
              <div className="alertas-box fade-up-6">
                <div className="section-title alertas-title">⚠️ Pontos de Atenção</div>
                {estrategia.alertas.map((a, i) => (
                  <div key={i} className="alerta-row">
                    <span className="alerta-arrow">▸</span>
                    <p>{a}</p>
                  </div>
                ))}
              </div>
            )}

            <button className="btn-reset" onClick={reset}>
              ← Nova Estratégia
            </button>
          </div>
        )}

        <footer className="footer">
          <p>ESTRATEGISTA DE TRÁFEGO • POWERED BY CLAUDE AI</p>
        </footer>
      </div>
    </div>
  );
}
