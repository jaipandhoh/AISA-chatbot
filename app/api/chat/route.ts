import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { retrieveRelevantChunks, buildSystemPrompt } from "@/lib/rag";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const lastUserMessage = messages.findLast(
    (m: { role: string }) => m.role === "user"
  );

  const chunks = lastUserMessage
    ? await retrieveRelevantChunks(lastUserMessage.content)
    : [];

  const systemPrompt = buildSystemPrompt(chunks);

  const result = streamText({
    model: google("gemini-2.5-flash-preview-04-17"),
    system: systemPrompt,
    messages,
  });

  return result.toDataStreamResponse();
}
