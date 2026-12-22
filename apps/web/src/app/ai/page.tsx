"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUserState } from "@/hooks/useUserState";
import { streamMessage, AIClientError, type ChatMessage } from "@/lib/ai-client";
import PageMotion from "@/components/PageMotion";

const AI_BACKEND_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_AI_BACKEND_URL);

interface UIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

function uid() {
  return Math.random().toString(36).slice(2);
}

export default function AIWorkspacePage() {
  const router = useRouter();
  const { user, isLoading } = useUserState();

  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/auth/signin/");
    }
  }, [isLoading, user, router]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;

    setInput("");
    setError(null);

    const userMsg: UIMessage = { id: uid(), role: "user", content: text };
    const assistantId = uid();
    const assistantMsg: UIMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      streaming: true,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setIsSending(true);

    // Build history for the API (exclude the placeholder assistant message)
    const history: ChatMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    history.push({ role: "user", content: text });

    const abort = new AbortController();
    abortRef.current = abort;

    try {
      const meta = await streamMessage(
        {
          messages: history,
          conversation_id: conversationId,
          stream: true,
        },
        (delta) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content + delta }
                : m,
            ),
          );
        },
        abort.signal,
      );

      setConversationId(meta.conversation_id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, streaming: false } : m,
        ),
      );
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      const msg =
        err instanceof AIClientError
          ? err.message
          : "Something went wrong. Please try again.";
      setError(msg);
      // Remove the empty assistant placeholder
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setIsSending(false);
      abortRef.current = null;
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  function handleNewChat() {
    setMessages([]);
    setConversationId(undefined);
    setError(null);
    textareaRef.current?.focus();
  }

  if (isLoading) {
    return (
      <PageMotion variant="dashboard">
        <section aria-live="polite" className="dashboard-shell dashboard-loading">
          <span aria-hidden="true" className="loading-orbit" />
          <p>Loading…</p>
        </section>
      </PageMotion>
    );
  }

  if (!user) return null;

  return (
    <PageMotion variant="dashboard">
      <div className="ai-shell">
        {/* Sidebar */}
        <aside className="ai-sidebar">
          <div className="ai-sidebar-top">
            <p className="eyebrow">AI Workspace</p>
            <h2 className="ai-sidebar-title">Infotris AI</h2>
            <p className="ai-sidebar-sub">
              Ask questions, debug code, explore concepts.
            </p>
          </div>
          <div className="ai-sidebar-actions">
            <button
              className="button button-secondary ai-new-chat"
              onClick={handleNewChat}
              type="button"
            >
              + New chat
            </button>
          </div>
          <div className="ai-sidebar-footer">
            <Link className="ai-back-link" href="/dashboard/" prefetch={false}>
              ← Dashboard
            </Link>
          </div>
        </aside>

        {/* Main chat area */}
        <div className="ai-main">
          {/* Not configured notice */}
          {!AI_BACKEND_CONFIGURED && (
            <div className="ai-notice" role="status">
              <strong>AI workspace is not connected.</strong> Set{" "}
              <code>NEXT_PUBLIC_AI_BACKEND_URL</code> to your backend URL to
              enable this feature.
            </div>
          )}

          {/* Message feed */}
          <div aria-label="Conversation" className="ai-feed" role="log">
            {messages.length === 0 && (
              <div className="ai-empty" data-motion-reveal="focus">
                <div className="ai-empty-icon" aria-hidden="true">✦</div>
                <h3>What do you want to learn today?</h3>
                <p>
                  Ask a programming question, paste code to debug, or explore
                  any engineering concept.
                </p>
                <div className="ai-suggestions">
                  {[
                    "Explain how async/await works in JavaScript",
                    "Debug this Python code for me",
                    "What is the difference between TCP and UDP?",
                    "Help me design a REST API",
                  ].map((s) => (
                    <button
                      className="ai-suggestion"
                      key={s}
                      onClick={() => { setInput(s); textareaRef.current?.focus(); }}
                      type="button"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                className={`ai-message ai-message--${msg.role}`}
                data-motion-reveal="rise"
                key={msg.id}
              >
                <span className="ai-message-role" aria-hidden="true">
                  {msg.role === "user" ? "You" : "Infotris AI"}
                </span>
                <div className="ai-message-content">
                  {msg.content || (msg.streaming ? (
                    <span aria-label="Generating response" className="ai-cursor" />
                  ) : null)}
                  {msg.streaming && msg.content && (
                    <span aria-hidden="true" className="ai-cursor" />
                  )}
                </div>
              </div>
            ))}

            {error && (
              <p className="notice notice-error" role="alert">{error}</p>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input area */}
          <div className="ai-input-area">
            <div className="ai-input-wrap">
              <textarea
                aria-label="Message to Infotris AI"
                className="ai-input"
                disabled={isSending && !abortRef.current}
                maxLength={8000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything… (Enter to send, Shift+Enter for new line)"
                ref={textareaRef}
                rows={1}
                value={input}
              />
              {isSending ? (
                <button
                  aria-label="Stop generating"
                  className="ai-send-btn ai-stop-btn"
                  onClick={handleStop}
                  type="button"
                >
                  ■
                </button>
              ) : (
                <button
                  aria-label="Send message"
                  className="ai-send-btn"
                  disabled={!input.trim() || !AI_BACKEND_CONFIGURED}
                  onClick={() => void handleSend()}
                  type="button"
                >
                  ↑
                </button>
              )}
            </div>
            <p className="ai-input-hint">
              Infotris AI can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </div>
    </PageMotion>
  );
}
