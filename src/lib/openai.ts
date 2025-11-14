import { createOpenAI } from "@ai-sdk/openai";

// Configure OpenAI provider. If you later want to use OpenRouter, set OPENAI_BASE_URL.
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL;

const apiKey = (OPENROUTER_API_KEY || OPENAI_API_KEY)!;
const baseURL = OPENAI_BASE_URL || (OPENROUTER_API_KEY ? "https://openrouter.ai/api/v1" : undefined);

export const openai = createOpenAI({
  apiKey,
  baseURL,
});

const isOpenRouter = (baseURL || "").includes("openrouter.ai");

// Chat model (fast, cost-effective)
export const chatModel = () => openai(isOpenRouter ? "openai/gpt-4o-mini" : "gpt-4o-mini");

// Embedding model (dimensions: 1536)
export const embeddingModel = () =>
  openai.embedding(isOpenRouter ? "openai/text-embedding-3-small" : "text-embedding-3-small");
