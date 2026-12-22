/**
 * Infotris AI Backend client.
 *
 * All requests attach the Firebase ID token as a Bearer token.
 * The backend URL is read from NEXT_PUBLIC_AI_BACKEND_URL.
 * If the env var is not set, every call rejects immediately so the
 * frontend can show a graceful "AI workspace not available" state.
 */
import { getIdToken } from "firebase/auth";
import { auth } from "@/lib/firebase-client";

const BASE_URL = process.env.NEXT_PUBLIC_AI_BACKEND_URL ?? "";

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  conversation_id?: string;
  model_preference?: "fast" | "balanced" | "powerful";
  stream?: boolean;
}

export interface ChatResponse {
  conversation_id: string;
  message: ChatMessage;
  model_used: string;
  provider: string;
}

export type StreamChunkType = "delta" | "done" | "error";

export interface StreamChunk {
  type: StreamChunkType;
  content: string;
  conversation_id: string;
  model_used: string;
  provider: string;
}

class AIClientError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "AIClientError";
  }
}

async function getAuthHeader(): Promise<string> {
  if (!auth?.currentUser) {
    throw new AIClientError("Not authenticated. Sign in to use the AI workspace.");
  }
  const token = await getIdToken(auth.currentUser);
  return `Bearer ${token}`;
}

function assertConfigured(): void {
  if (!BASE_URL) {
    throw new AIClientError(
      "AI workspace is not configured for this deployment.",
    );
  }
}

/**
 * Non-streaming chat. Returns the full reply.
 */
export async function sendMessage(request: ChatRequest): Promise<ChatResponse> {
  assertConfigured();
  const authorization = await getAuthHeader();

  const resp = await fetch(`${BASE_URL}/v1/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authorization,
    },
    body: JSON.stringify({ ...request, stream: false }),
  });

  if (!resp.ok) {
    const detail = await resp.json().catch(() => ({}));
    throw new AIClientError(
      (detail as { detail?: string }).detail ?? `Request failed (${resp.status})`,
      resp.status,
    );
  }

  return resp.json() as Promise<ChatResponse>;
}

/**
 * Streaming chat. Calls onDelta for each text chunk, returns the
 * final conversation_id once the stream closes.
 */
export async function streamMessage(
  request: ChatRequest,
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<{ conversation_id: string; model_used: string; provider: string }> {
  assertConfigured();
  const authorization = await getAuthHeader();

  const resp = await fetch(`${BASE_URL}/v1/chat/stream`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authorization,
    },
    body: JSON.stringify({ ...request, stream: true }),
    signal,
  });

  if (!resp.ok) {
    const detail = await resp.json().catch(() => ({}));
    throw new AIClientError(
      (detail as { detail?: string }).detail ?? `Stream failed (${resp.status})`,
      resp.status,
    );
  }

  const reader = resp.body?.getReader();
  if (!reader) throw new AIClientError("No response body.");

  const decoder = new TextDecoder();
  let buffer = "";
  let receivedDone = false;
  let finalMeta = { conversation_id: "", model_used: "", provider: "" };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const json = line.slice(6).trim();
      if (!json) continue;

      let chunk: StreamChunk;
      try {
        chunk = JSON.parse(json) as StreamChunk;
      } catch {
        throw new AIClientError("The AI service returned an invalid streaming response.");
      }

      if (chunk.type === "delta") {
        onDelta(chunk.content);
      } else if (chunk.type === "done") {
        if (!chunk.conversation_id) {
          throw new AIClientError("The AI service ended the response without a conversation ID.");
        }
        receivedDone = true;
        finalMeta = {
          conversation_id: chunk.conversation_id,
          model_used: chunk.model_used,
          provider: chunk.provider,
        };
      } else if (chunk.type === "error") {
        throw new AIClientError(chunk.content || "Stream error.");
      }
    }
  }

  if (!receivedDone) {
    throw new AIClientError("The AI stream ended before the response was complete.");
  }

  return finalMeta;
}

export { AIClientError };
