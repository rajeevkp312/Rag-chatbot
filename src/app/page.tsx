"use client";

import { useChat } from "ai/react";
import { useEffect, useRef } from "react";

export default function Home() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, setInput } = useChat({ api: "/api/chat" });
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-black/60">
        <div className="mx-auto flex max-w-3xl items-center">
          <h1 className="text-lg font-semibold">RAG Chatbot (OpenAI)</h1>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-56px)] max-w-3xl flex-col px-4 pb-24 pt-4">
        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          {messages.length === 0 && (
            <div className="text-sm text-zinc-500">Ask anything about your knowledge base. Start typing below.</div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${m.role === "user" ? "bg-blue-600 text-white" : "bg-zinc-100 dark:bg-zinc-900"}`}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] animate-pulse rounded-2xl bg-zinc-100 px-4 py-2 text-sm dark:bg-zinc-900">Thinking…</div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            handleSubmit(e);
            setInput("");
          }}
          className="fixed bottom-4 left-0 right-0 mx-auto flex w-full max-w-3xl items-center gap-2 px-4"
        >
          <input
            value={input}
            onChange={handleInputChange}
            className="flex-1 rounded-full border border-zinc-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-950"
            placeholder="Ask a question..."
          />
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-full bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
