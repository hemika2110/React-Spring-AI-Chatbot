import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([]); // {role:'user'|'bot', text:string}
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8080/api/v1/chat/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const botText = data?.content ?? "…";
      setMessages((m) => [...m, { role: "bot", text: botText }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "bot", text: "Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <span className="logo">🤖</span>
        <span className="title">AI Chatdesk</span>
      
      </header>

      <main className="chat">
        {messages.length === 0 && (
          <div className="empty">
            <h2>Start a conversation</h2>
            <p>Ask anything — the model will answer here.</p>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`row ${m.role === "user" ? "right" : "left"}`}>
            <div className={`bubble ${m.role}`}>{m.text}</div>
          </div>
        ))}

        {loading && (
          <div className="row left">
            <div className="bubble bot typing">
              <span className="dot" /><span className="dot" /><span className="dot" />
            </div>
          </div>
        )}
      </main>

      <form className="composer" onSubmit={send}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message…"
        />
        <button disabled={loading} type="submit">Send</button>
      </form>
    </div>
  );
}