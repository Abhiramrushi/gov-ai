import { useEffect, useRef, useState } from "react";
import { askRagQuestion, fetchRagStatus, fetchCases } from "../lib/api";

/* ─── Chat message bubble ─── */
function ChatMessage({ message, index }) {
  return (
    <div
      className={`rag-message ${message.role}`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="rag-message-header">
        <span className="rag-message-avatar">
          {message.role === "user" ? "👤" : "⚡"}
        </span>
        <span className="rag-message-sender">
          {message.role === "user" ? "You" : "NyayaFlow AI"}
        </span>
        {message.aiGenerated === false && message.role === "assistant" && (
          <span className="rag-badge retrieval">Retrieval only</span>
        )}
        {message.aiGenerated === true && (
          <span className="rag-badge ai">AI-generated</span>
        )}
      </div>
      <div className="rag-message-body">
        {message.text.split("\n").map((line, i) => (
          <p key={i}>{line || "\u00A0"}</p>
        ))}
      </div>
      {message.sources && message.sources.length > 0 && (
        <div className="rag-sources">
          <p className="rag-sources-title">📎 Sources</p>
          {message.sources.map((src) => (
            <div key={`${src.caseId}-${src.index}`} className="rag-source-chip">
              <span className="rag-source-num">[{src.index}]</span>
              <span>{src.caseNumber} · Page {src.page}</span>
              <span className="rag-source-score">{(src.score * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Typing indicator ─── */
function TypingIndicator() {
  return (
    <div className="rag-message assistant">
      <div className="rag-message-header">
        <span className="rag-message-avatar">⚡</span>
        <span className="rag-message-sender">NyayaFlow AI</span>
      </div>
      <div className="rag-typing">
        <span className="rag-typing-dot" />
        <span className="rag-typing-dot" />
        <span className="rag-typing-dot" />
      </div>
    </div>
  );
}

/* ─── Main RAG Panel ─── */
export default function RagPanel() {
  const { language } = useLanguage();
  const t = useTranslations(language);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ragStatus, setRagStatus] = useState(null);
  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchRagStatus().then(setRagStatus).catch(() => {});
    fetchCases().then(setCases).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleSubmit(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || isLoading) return;

    const userMsg = { role: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const result = await askRagQuestion(question, selectedCaseId || null);
      const assistantMsg = {
        role: "assistant",
        text: result.answer,
        sources: result.sources || [],
        aiGenerated: result.aiGenerated,
        model: result.model,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      // Refresh status after each query
      fetchRagStatus().then(setRagStatus).catch(() => {});
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${err.message}`, sources: [] },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  const suggestions = [
    "What directives were issued in this case?",
    "What is the compliance deadline?",
    "Who are the parties involved?",
    "What department is responsible for action?",
    "Summarize the judgment outcome",
  ];

  return (
    <section className="dashboard-view rag-panel-view">
      <div className="dashboard-hero">
        <div>
          <p className="micro-label">{t.ragPowered}</p>
          <h2>{t.aiAssistant}</h2>
          <p>{t.askAboutJudgments}</p>
        </div>
      </div>

      {/* ── Status bar ── */}
      <div className="rag-status-bar">
        <div className="rag-status-item">
          <span className="rag-status-dot active" />
          <span>{t.ragIndex}: {ragStatus ? `${ragStatus.casesIndexed} ${t.allCases} · ${ragStatus.totalChunks} chunks` : "Loading..."}</span>
        </div>
        <div className="rag-case-filter">
          <label htmlFor="rag-case-select">{t.scope}:</label>
          <select
            id="rag-case-select"
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
          >
            <option value="">{t.allCases}</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.caseNumber} — {c.title?.slice(0, 40)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Chat area ── */}
      <div className="rag-chat-area">
        {messages.length === 0 ? (
          <div className="rag-welcome">
            <div className="rag-welcome-icon">🔍</div>
            <h3>{t.askAboutJudgments}</h3>
            <p>The RAG system retrieves relevant passages from indexed court documents and generates grounded answers.</p>
            <div className="rag-suggestions">
              {suggestions.map((s) => (
                <button
                  key={s}
                  className="rag-suggestion-chip"
                  onClick={() => setInput(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rag-messages">
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} index={i} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ── Input bar ── */}
      <form className="rag-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          className="rag-input"
          placeholder={t.askQuestionPlaceholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="rag-send-btn"
          disabled={isLoading || !input.trim()}
        >
          {isLoading ? (
            <span className="rag-spinner" />
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          )}
        </button>
      </form>
    </section>
  );
}
