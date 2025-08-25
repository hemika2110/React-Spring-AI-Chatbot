import React, { useState } from "react";

export default function Chatbot() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  async function send() {
    if (!input.trim()) return;

    // show my message
    setMessages((m) => [...m, { role: "user", content: input }]);

    try {
      const res = await fetch("http://localhost:8080/api/v1/chat/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json(); // { content, provider, model }

      setMessages((m) => [...m, { role: "assistant", content: data.content }]);
    } catch (err) {
      console.error("Error fetching AI response", err);
      setMessages((m) => [...m, { role: "assistant", content: "Error talking to server." }]);
    } finally {
      setInput("");
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: "0 auto" }}>
      <h2>ChatBot</h2>
      <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 16, minHeight: 300 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: "8px 0" }}>
            <b>{m.role === "user" ? "You" : "Bot"}:</b> {m.content}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Type your message…"
          style={{ flex: 1, padding: 10 }}
        />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}