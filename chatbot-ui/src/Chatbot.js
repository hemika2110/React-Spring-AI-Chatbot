// src/Chatbot.js
import React, { useEffect, useRef, useState } from "react";
import "./Chatbot.css";

const API_BASE = "http://localhost:8080/api/v1/chat";

function ChatMessage({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`msg ${isUser ? "msg-user" : "msg-bot"}`}>
      {!isUser && <div className="avatar bot">🤖</div>}
      {isUser && <div className="avatar user">🧑</div>}
      <div className="bubble">{content}</div>
    </div>
  );
}

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! Ask me anything ✨" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a concise, friendly AI assistant."
  );
  const [error, setError] = useState("");
  const scrollerRef = useRef(null);

  useEffect(() => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(e) {
    e?.preventDefault?.();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/completion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, systemPrompt }),
      });

      if (!res.ok) {
        const bad = await res.json().catch(() => ({}));
        throw new Error(bad?.content || bad?.error || `HTTP ${res.status}`);
      }

      const data = await res.json(); // {content, provider, model}
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.content ?? "(no content)" },
      ]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "⚠️ I hit an error. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const quick = [
    "Explain this project in 2 lines",
    "Write a short professional bio",
    "Give me 3 learning resources for Spring + React",
    "Summarize benefits of Docker",
  ];

  return (
    <div className="chat-shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo">AI</span> Chatdesk
        </div>
        <div className="prompt-select">
          <select
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            title="System behavior"
          >
            <option>You are a concise, friendly AI assistant.</option>
            <option>You are a strict technical reviewer. Be brief.</option>
            <option>You are a creative copywriter with humor.</option>
          </select>
        </div>
      </header>

      {error && <div className="toast">{error}</div>}

      <div className="quickbar">
        {quick.map((q) => (
          <button
            key={q}
            className="chip"
            onClick={() => setInput(q)}
            title="Click to fill the input"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="canvas" ref={scrollerRef}>
        {messages.map((m, i) => (
          <ChatMessage key={i} role={m.role} content={m.content} />
        ))}
        {loading && (
          <div className="typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
      </div>

      <form className="composer" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type your message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button disabled={loading || !input.trim()} type="submit">
          {loading ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  );
}