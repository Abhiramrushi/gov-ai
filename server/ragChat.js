/**
 * ragChat.js — RAG-augmented answer generation.
 * Retrieves relevant chunks from the vector store and optionally
 * synthesizes an answer using OpenAI. Falls back to raw chunks
 * when no API key is configured.
 */

import OpenAI from "openai";
import { searchChunks, getIndexStats } from "./ragStore.js";

function buildRagPrompt(question, chunks) {
  const contextBlock = chunks
    .map(
      (chunk, i) =>
        `[Source ${i + 1} — Case ${chunk.caseNumber}, Page ${chunk.page}, Relevance ${(chunk.score * 100).toFixed(0)}%]\n${chunk.text}`,
    )
    .join("\n\n");

  return [
    "You are NyayaFlow AI, a legal compliance assistant for Karnataka High Court judgments.",
    "Answer the user's question using ONLY the retrieved context below.",
    "If the context does not contain enough information, say so clearly.",
    "Always cite your sources using [Source N] notation.",
    "Be precise, factual, and helpful. Format your response with clear structure.",
    "",
    "=== RETRIEVED CONTEXT ===",
    contextBlock,
    "",
    "=== USER QUESTION ===",
    question,
  ].join("\n");
}

export async function askQuestion({ question, caseId = null }) {
  const chunks = searchChunks(question, { topK: 6, caseId });

  const sources = chunks.map((chunk, i) => ({
    index: i + 1,
    caseId: chunk.caseId,
    caseNumber: chunk.caseNumber,
    page: chunk.page,
    score: chunk.score,
    excerpt: chunk.text.slice(0, 200),
  }));

  // If OpenAI is not configured, return raw chunks
  if (!process.env.OPENAI_API_KEY) {
    const fallbackAnswer = chunks.length > 0
      ? `Based on ${chunks.length} relevant passages found:\n\n${chunks
          .map(
            (c, i) =>
              `**[Source ${i + 1}]** (Case ${c.caseNumber}, Page ${c.page}, ${(c.score * 100).toFixed(0)}% match)\n${c.text.slice(0, 300)}...`,
          )
          .join("\n\n")}`
      : "No relevant passages found in the indexed judgments for this query. Try rephrasing your question or uploading more documents.";

    return {
      answer: fallbackAnswer,
      sources,
      chunks: chunks.map((c) => c.text),
      model: null,
      ragEnabled: true,
      aiGenerated: false,
    };
  }

  // Generate answer with OpenAI
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-5.2";

  const prompt = buildRagPrompt(question, chunks);

  const response = await client.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1200,
    temperature: 0.2,
  });

  const answer = response.choices?.[0]?.message?.content
    || "Unable to generate an answer. Please try again.";

  return {
    answer,
    sources,
    chunks: chunks.map((c) => c.text),
    model,
    ragEnabled: true,
    aiGenerated: true,
  };
}

export { getIndexStats };
