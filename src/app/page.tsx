"use client";

import { useState, useRef } from "react";
import { Upload, Send, Sparkles, Download, Trash2, FileText, Bot, User } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MODELS = [
  { id: "nvidia/nemotron-3-ultra-550b-a55b:free", label: "Nemotron 3 Ultra 550B (Fast)" },
  { id: "nvidia/nemotron-3.5-lightning:free", label: "Nemotron 3.5 Lightning (Free)" },
  { id: "google/gemma-4-26b-a4b-it:free", label: "Gemma 4 26B (Free)" },
];

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Welcome to XR DocBot! Upload a .txt, .md, .csv, or .json document, ask questions, summarize key points, or export your chat transcript.",
    },
  ]);
  const [input, setInput] = useState("");
  const [docName, setDocName] = useState("");
  const [docText, setDocText] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setDocName(file.name);
    setDocText(text);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: `Loaded "${file.name}" (${text.length.toLocaleString()} chars). Ask anything or click Summarize!`,
      },
    ]);
    e.target.value = "";
  }

  async function sendMessage(mode: "chat" | "summarize" = "chat") {
    if (loading) return;
    if (mode === "chat" && !input.trim()) return;
    if (mode === "summarize" && !docText) return;

    const userText = mode === "summarize" ? `Summarize ${docName}` : input.trim();
    if (mode === "chat") setInput("");

    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          docText,
          docName,
          model,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chat request failed");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply, modelUsed: data.model },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setMessages((prev) => [...prev, { role: "assistant", content: `Error: ${msg}` }]);
    } finally {
      setLoading(false);
    }
  }

  function exportTranscript() {
    const md = messages
      .map((m) => `### ${m.role === "user" ? "You" : "XR DocBot"}\n${m.content}\n`)
      .join("\n---\n\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `xr-docbot-chat-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const docLimitBadge: number = docName ? `Attached: ${docName}` : 0;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="w-6 h-6 text-violet-400" />
            XR DocBot (OpenRouter)
          </h1>
          <p className="text-sm text-zinc-400">
            Document-grounded AI chatbot · Upload, Summarize &amp; Export
            {docLimitBadge ? ` · ${docLimitBadge}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>

          <button
            onClick={exportTranscript}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs hover:bg-zinc-800"
          >
            <Download className="w-3.5 h-3.5" /> Export .md
          </button>

          <button
            onClick={() => setMessages([messages[0]])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs hover:bg-zinc-800"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </header>

      {/* Feature X & Y Bar: Document Upload + Summarizer */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.csv,.json,.log"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-sm font-medium"
          >
            <Upload className="w-4 h-4" /> Upload Document
          </button>
          {docName ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
              <FileText className="w-3.5 h-3.5" />
              {docName} ({docText.length} chars)
            </span>
          ) : (
            <span className="text-xs text-zinc-400">Supports .txt, .md, .csv, .json</span>
          )}
        </div>

        <button
          onClick={() => sendMessage("summarize")}
          disabled={!docText || loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3.5 py-2 text-xs font-medium text-violet-300 hover:bg-violet-500/20 disabled:opacity-40"
        >
          <Sparkles className="w-3.5 h-3.5" /> Summarize Document
        </button>
      </section>

      {/* Chat Area */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-violet-600 text-white"
                    : "bg-zinc-900 border border-zinc-800 text-zinc-200"
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] opacity-60 mb-1">
                  {m.role === "user" ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                  {m.role === "user" ? "You" : "XR DocBot"}
                </div>
                {m.content}
              </div>
            </div>
          ))}
          {loading && <p className="text-xs text-zinc-400 animate-pulse">XR DocBot is thinking...</p>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage("chat");
          }}
          className="border-t border-zinc-800 p-3 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your uploaded document..."
            className="flex-1 rounded-lg bg-zinc-900 border border-zinc-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white text-black font-medium px-4 py-2 text-sm hover:bg-zinc-200 disabled:opacity-40"
          >
            <Send className="w-4 h-4" /> Send
          </button>
        </form>
      </section>
    </main>
  );
}
