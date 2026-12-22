"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AIClientError,
  streamMessage,
} from "@/lib/ai-client";
import type { WorkspaceMessage } from "@/components/ai/types";

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export function useAIConversation() {
  const [messages, setMessages] = useState<WorkspaceMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sendingRef = useRef(false);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const send = useCallback(
    async (rawText = input) => {
      const text = rawText.trim();
      if (!text || sendingRef.current) return;

      sendingRef.current = true;
      setInput("");
      setError(null);
      setIsSending(true);

      const userMessage: WorkspaceMessage = {
        id: createId(),
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };
      const assistantId = createId();

      setMessages((current) => [
        ...current,
        userMessage,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          createdAt: new Date().toISOString(),
          streaming: true,
        },
      ]);

      const abortController = new AbortController();
      abortRef.current = abortController;

      try {
        const result = await streamMessage(
          {
            messages: [{ role: "user", content: text }],
            conversation_id: conversationId,
            stream: true,
          },
          (delta) => {
            setMessages((current) =>
              current.map((message) =>
                message.id === assistantId
                  ? { ...message, content: message.content + delta }
                  : message,
              ),
            );
          },
          abortController.signal,
        );

        setConversationId(result.conversation_id);
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? { ...message, streaming: false }
              : message,
          ),
        );
      } catch (requestError: unknown) {
        if (isAbortError(requestError)) {
          setMessages((current) =>
            current.flatMap((message) => {
              if (message.id !== assistantId) return [message];
              return message.content
                ? [{ ...message, streaming: false, stopped: true }]
                : [];
            }),
          );
          return;
        }

        setError(
          requestError instanceof AIClientError
            ? requestError.message
            : "Something went wrong. Please try again.",
        );
        setMessages((current) =>
          current.flatMap((message) => {
            if (message.id !== assistantId) return [message];
            return message.content
              ? [{ ...message, streaming: false }]
              : [];
          }),
        );
      } finally {
        sendingRef.current = false;
        setIsSending(false);
        abortRef.current = null;
      }
    },
    [conversationId, input],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const newChat = useCallback(() => {
    if (sendingRef.current) return;
    setMessages([]);
    setInput("");
    setConversationId(undefined);
    setError(null);
  }, []);

  return {
    messages,
    input,
    setInput,
    isSending,
    error,
    send,
    stop,
    newChat,
  };
}
