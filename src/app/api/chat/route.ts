import { streamText } from "ai";
import { chatModel } from "@/lib/openai";
import { retrieveContext } from "@/lib/rag";

export const runtime = "nodejs"; // Pinecone Node SDK requires Node runtime

export async function POST(req: Request) {
  const body = await req.json();
  const messages = body?.messages || [];

  const lastUser = [...messages].reverse().find((m: any) => m.role === "user");
  const userQuery: string = lastUser?.content ?? "";

  // Retrieve context from Pinecone; ignore failures to keep chat working
  let context = "";
  let sources: any[] = [];
  try {
    const result = await retrieveContext(userQuery, 5);
    context = result.context;
    sources = result.sources;
  } catch (e) {
    // noop
  }

  const SYSTEM = `You are a helpful RAG assistant. If context is provided, rely on it primarily.
If the answer is not in context, say you don't have enough information.`;

  const contextBlock = context ? `\n\nContext:\n${context}` : "";

  const result = await streamText({
    model: chatModel(),
    messages: [
      { role: "system", content: SYSTEM + contextBlock },
      ...messages,
    ],
  });

  return result.toAIStreamResponse();
}
