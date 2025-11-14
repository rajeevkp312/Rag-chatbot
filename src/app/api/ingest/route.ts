import { NextResponse } from "next/server";
import { embed } from "ai";
import { embeddingModel } from "@/lib/openai";
import { index } from "@/lib/pinecone";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const docs: Array<{ id?: string; text: string; metadata?: Record<string, any> }> = body?.documents || [];

    if (!Array.isArray(docs) || docs.length === 0) {
      return NextResponse.json({ error: "Provide { documents: [{ text, id?, metadata? }, ...] }" }, { status: 400 });
    }

    const vectors: any[] = [];

    for (let i = 0; i < docs.length; i++) {
      const d = docs[i];
      if (!d.text || typeof d.text !== "string") continue;

      const { embedding } = await embed({ model: embeddingModel(), value: d.text });

      vectors.push({
        id: d.id || `doc-${Date.now()}-${i}`,
        values: embedding,
        metadata: { text: d.text, ...(d.metadata || {}) },
      });
    }

    if (vectors.length === 0) {
      return NextResponse.json({ error: "No valid documents to ingest" }, { status: 400 });
    }

    await index.upsert(vectors);

    return NextResponse.json({ ok: true, upserted: vectors.length });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ingest failed" }, { status: 500 });
  }
}
