import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { MessageSquare, X, Send, Bot, Sparkles } from "lucide-react";
import api from "../api/axiosClient";

const TypingIndicator = () => (
  <div className="ai-chat-msg ai-msg">
    <div className="ai-chat-bubble ai-bubble typing">
      <span /><span /><span />
    </div>
  </div>
);

export default function AIChatWidget() {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm your AI trading assistant. Ask me anything about stocks, your portfolio, or trading concepts." },
  ]);
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const location              = useLocation();
  const bottomRef             = useRef(null);
  const inputRef              = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: msg }]);
    setLoading(true);
    try {
      const tickerMatch = location.pathname.match(/\/stock\/([^/]+)/);
      const activeTicker = tickerMatch ? tickerMatch[1] : null;

      const { data } = await api.post("/ai/chat", {
        message: msg,
        context: {
          currentPage: location.pathname,
          activeTicker: activeTicker,
        },
      });
      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || "AI unavailable. Check your GROQ_API_KEY in server/.env.";
      setMessages((prev) => [...prev, { role: "ai", text: `⚠️ ${errorMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <>
      {/* Floating button */}
      <button
        className={`ai-chat-fab ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        title="AI Assistant"
      >
        {open
          ? <X size={22} />
          : (
            <>
              <MessageSquare size={22} />
              <span className="ai-chat-fab-badge"><Sparkles size={10} /></span>
            </>
          )
        }
      </button>

      {/* Chat panel */}
      {open && (
        <div className="ai-chat-panel">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-chat-header-info">
              <div className="ai-chat-avatar"><Bot size={16} /></div>
              <div>
                <div className="ai-chat-header-title">AI Assistant</div>
                <div className="ai-chat-header-sub">Powered by Llama 3.3 · Groq</div>
              </div>
            </div>
            <button className="ai-chat-close" onClick={() => setOpen(false)}><X size={18} /></button>
          </div>

          {/* Messages */}
          <div className="ai-chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`ai-chat-msg ${m.role === "user" ? "user-msg" : "ai-msg"}`}>
                <div className={`ai-chat-bubble ${m.role === "user" ? "user-bubble" : "ai-bubble"}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="ai-chat-input-row">
            <input
              ref={inputRef}
              className="ai-chat-input"
              placeholder="Ask about stocks, portfolio…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
            />
            <button
              className={`ai-chat-send ${!input.trim() || loading ? "disabled" : ""}`}
              onClick={send}
              disabled={!input.trim() || loading}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
