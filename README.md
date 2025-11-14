## RAG Chatbot (Next.js 16 + Vercel AI SDK v3 + OpenAI/OpenRouter + Pinecone)

Modern streaming chat UI with Retrieval-Augmented Generation.

### Tech

- Next.js App Router (v16)
- TailwindCSS
- Vercel AI SDK (`ai` v3)
- `@ai-sdk/openai` provider
- OpenAI or OpenRouter (chat + embeddings)
- Pinecone (vector store)

---

## 1) Environment setup

Create a Pinecone index with these settings:

- Type: Dense (serverless)
- Metric: cosine
- Dimensions: 1536 (for `text-embedding-3-small`)

Create `.env.local` (copy the template):

```bash
cp env.example .env.local
```

Fill values in `.env.local` (choose ONE of the following for LLM):

```bash
# Option A: Direct OpenAI
OPENAI_API_KEY=your-openai-key

# Option B: OpenRouter (preferred if using OpenRouter keys)
# Set your OpenRouter key; base URL is auto-set in code when this is present
# OPENROUTER_API_KEY=your-openrouter-key
# Optional override
# OPENAI_BASE_URL=https://openrouter.ai/api/v1

PINECONE_API_KEY=your-pinecone-key
PINECONE_INDEX=your-1536-dim-index
PINECONE_NAMESPACE=default
```

---

## 2) Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 to view the chat UI.

### Troubleshooting
- Port in use: stop other Next.js dev processes or change port.
- Turbopack panic or cache issues: stop dev server and delete `.next/`, then re-run `npm run dev`.
- Env not applied: ensure `.env.local` is saved with no quotes/spaces and restart dev.

---

## 3) Ingest documents

Use the ingestion API to embed and upsert your content to Pinecone.

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "documents": [
      {"text": "Pinecone is a vector database used for semantic search."},
      {"text": "OpenAI text-embedding-3-small has 1536 dimensions."}
    ]
  }'
```

After ingesting, ask the chatbot questions about the content.

---

## 4) Project structure

- `src/app/page.tsx` — Chat UI using `useChat` (streaming)
- `src/app/api/chat/route.ts` — Streams model output with retrieved context
- `src/app/api/ingest/route.ts` — Embeds and upserts docs to Pinecone
- `src/lib/openai.ts` — OpenAI/OpenRouter provider + models (auto-selects OpenRouter when `OPENROUTER_API_KEY` is set)
- `src/lib/pinecone.ts` — Pinecone client + namespaced index
- `src/lib/rag.ts` — Embedding + Pinecone query to build context

---

## 5) Deploy (Vercel)

1. Push to GitHub
2. Import repo in Vercel
3. Add Environment Variables in Vercel Dashboard:
   - `OPENAI_API_KEY` (for direct OpenAI) or `OPENROUTER_API_KEY` (for OpenRouter)
   - `OPENAI_BASE_URL` (optional; set to `https://openrouter.ai/api/v1` if using OpenRouter)
   - `PINECONE_API_KEY`
   - `PINECONE_INDEX`
   - `PINECONE_NAMESPACE`
4. Deploy

---

## Notes

- Ensure Pinecone index dimension matches your embedding model.
- If you change embedding models, recreate the index accordingly.
- The chat uses `gpt-4o-mini` by default (OpenAI). When using OpenRouter, provider-qualified IDs are used (`openai/gpt-4o-mini`, `openai/text-embedding-3-small`).
