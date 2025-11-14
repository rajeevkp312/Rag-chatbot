import { embed } from "ai";
import { embeddingModel } from "@/lib/openai";
import { index } from "@/lib/pinecone";

export type RetrievedChunk = {
  id: string;
  score: number;
  text?: string;
  metadata?: Record<string, any>;
};

export async function retrieveContext(query: string, topK = 5) {
  // 1) Embed the query (OpenAI text-embedding-3-small → 1536 dims)
  const { embedding } = await embed({ model: embeddingModel(), value: query });

  // 2) Query Pinecone
  const results = await index.query({
    vector: embedding,
    topK,
    includeMetadata: true,
  });

  const chunks: RetrievedChunk[] = (results.matches || []).map((m: any) => ({
    id: m.id,
    score: m.score,
    text: (m.metadata && (m.metadata.text || m.metadata.content)) || undefined,
    metadata: m.metadata || {},
  }));

  // 3) Build context string and sources
  const context = chunks
    .filter((c) => !!c.text)
    .map((c, i) => `[[${i + 1}]] ${c.text}`)
    .join("\n\n");

  const sources = chunks.map((c, i) => ({
    ref: `[${i + 1}]`,
    id: c.id,
    metadata: c.metadata || {},
    score: c.score,
  }));

  return { context, sources, chunks };
}
