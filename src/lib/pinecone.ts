import { Pinecone } from "@pinecone-database/pinecone";

const apiKey = process.env.PINECONE_API_KEY!;
const indexName = process.env.PINECONE_INDEX!;
const namespace = process.env.PINECONE_NAMESPACE || "default";

if (!apiKey) throw new Error("PINECONE_API_KEY is not set");
if (!indexName) throw new Error("PINECONE_INDEX is not set");

const pc = new Pinecone({ apiKey });

// In Pinecone TS client v6, index() returns an index handle.
// Namespace is optional; if provided, use it.
const baseIndex = pc.index(indexName);
export const index: any = (baseIndex as any).namespace
  ? (baseIndex as any).namespace(namespace)
  : baseIndex;

export { pc };
