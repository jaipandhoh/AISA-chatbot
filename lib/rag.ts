import { sql } from "./db";
import { embedText } from "./embeddings";

export interface DocumentChunk {
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export async function retrieveRelevantChunks(
  query: string,
  limit = 5
): Promise<DocumentChunk[]> {
  const embedding = await embedText(query);
  const embeddingStr = `[${embedding.join(",")}]`;

  const result = await sql`
    SELECT content, metadata, 1 - (embedding <=> ${embeddingStr}::vector) AS similarity
    FROM documents
    ORDER BY embedding <=> ${embeddingStr}::vector
    LIMIT ${limit}
  `;

  return result.rows as DocumentChunk[];
}

export function buildSystemPrompt(chunks: DocumentChunk[]): string {
  if (chunks.length === 0) {
    return "You are a helpful assistant. Answer the user's questions as best you can.";
  }

  const context = chunks
    .map((chunk, i) => `[${i + 1}] ${chunk.content}`)
    .join("\n\n");

  return `You are a helpful assistant. Use the following context to answer the user's question. If the context does not contain enough information to answer, say so honestly.

Context:
${context}`;
}
