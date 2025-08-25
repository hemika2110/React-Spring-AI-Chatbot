import React, { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setReply("");

    try {
      const res = await fetch("http://localhost:8080/api/v1/chat/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      setReply(data.content || "No reply");
    } catch (err) {
      setReply("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "system-ui, sans-serif" }}>
      <h2 style={{ marginBottom: 8 }}>AI Chatbot</h2>
      <form onSubmit={ask} style={{ display: "flex", gap: 8 }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask something..."
          style={{ flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 8 }}
        />
        <button type="submit" style={{ padding: "10px 16px", borderRadius: 8 }}>
          Ask
        </button>
      </form>
      <div style={{ marginTop: 16, minHeight: 24 }}>
        {loading ? <em>Loading…</em> : <strong>{reply}</strong>}
      </div>
      <small style={{ color: "#666" }}>
        Backend: <code>/api/v1/chat/completion</code>
      </small>
    </div>
  );
}

export default App;