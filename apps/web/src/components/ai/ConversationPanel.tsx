"use client";

import { useEffect, useRef, useState } from "react";
import AssistantMessage from "@/components/ai/AssistantMessage";
import type { WorkspaceMessage } from "@/components/ai/types";

const STARTERS = [
  {
    label: "Learn a concept",
    prompt: "Teach me a technical concept with a clear example.",
    icon: "01",
  },
  {
    label: "Build a project",
    prompt: "Help me plan and build a small project, one step at a time.",
    icon: "02",
  },
  {
    label: "Debug my code",
    prompt: "Help me find the root cause of this bug and explain how to fix it.",
    icon: "03",
  },
  {
    label: "Explore an idea",
    prompt: "Help me explore this idea and identify the key questions to ask.",
    icon: "04",
  },
];

interface ConversationPanelProps {
  layout: "simple" | "development" | "learning";
  messages: WorkspaceMessage[];
  input: string;
  setInput: (value: string) => void;
  isSending: boolean;
  error: string | null;
  configured: boolean;
  onSend: () => Promise<void>;
  onStop: () => void;
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function ConversationPanel({
  layout,
  messages,
  input,
  setInput,
  isSending,
  error,
  configured,
  onSend,
  onStop,
}: ConversationPanelProps) {
  const feedRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const shouldStickToBottomRef = useRef(true);
  const lastUserMessageIdRef = useRef<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;

    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (lastUserMessage && lastUserMessage.id !== lastUserMessageIdRef.current) {
      lastUserMessageIdRef.current = lastUserMessage.id;
      shouldStickToBottomRef.current = true;
    } else if (messages.length === 0) {
      lastUserMessageIdRef.current = null;
      shouldStickToBottomRef.current = true;
    }

    if (shouldStickToBottomRef.current) {
      feed.scrollTo({
        top: feed.scrollHeight,
        behavior: isSending ? "auto" : "smooth",
      });
    }
  }, [isSending, messages]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [input]);

  function handleFeedScroll() {
    const feed = feedRef.current;
    if (!feed) return;
    shouldStickToBottomRef.current =
      feed.scrollHeight - feed.scrollTop - feed.clientHeight < 120;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!isSending && input.trim() && configured) {
        void onSend();
      }
    }
  }

  async function copyMessage(message: WorkspaceMessage) {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessageId(message.id);
      window.setTimeout(() => setCopiedMessageId(null), 1600);
    } catch {
      setCopyError("Clipboard access was unavailable. Select and copy the text instead.");
    }
  }

  function chooseStarter(prompt: string) {
    setInput(prompt);
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  }

  return (
    <section
      aria-label={layout === "simple" ? "AI conversation" : "AI assistant"}
      className={`conversation-panel conversation-panel--${layout}`}
    >
      <header className="conversation-panel-header">
        <div>
          <p className="workspace-eyebrow">
            {layout === "simple" ? "Simple mode" : layout === "development" ? "Development assistant" : "Learning assistant"}
          </p>
          <h1>{layout === "simple" ? "Your next idea starts here." : layout === "development" ? "Ready to code?" : "Learn with Infotris AI"}</h1>
        </div>
        {isSending && (
          <span aria-live="polite" className="generation-status">
            <span aria-hidden="true" className="generation-indicator" />
            Generating
          </span>
        )}
      </header>

      {!configured && layout === "simple" && (
        <p className="workspace-notice" role="status">
          The AI service is not connected for this deployment. Configure{" "}
          <code>NEXT_PUBLIC_AI_BACKEND_URL</code> to enable chat.
        </p>
      )}

      <div
        aria-label="Conversation messages"
        className="conversation-feed"
        onScroll={handleFeedScroll}
        ref={feedRef}
        role="log"
        aria-live="off"
      >
        {messages.length === 0 ? (
          <div className={`conversation-welcome${layout === "development" ? " conversation-welcome--compact" : ""}`}>
            {layout === "simple" && (
              <>
                <p className="welcome-supporting-copy">
                  Learn something new, solve a difficult problem, or turn an idea into something real.
                </p>
                <div className="welcome-card-grid">
                  {STARTERS.map((starter) => (
                    <button
                      className="welcome-card"
                      key={starter.label}
                      onClick={() => chooseStarter(starter.prompt)}
                      type="button"
                    >
                      <span className="welcome-card-index">{starter.icon}</span>
                      <span>{starter.label}</span>
                      <span aria-hidden="true" className="welcome-card-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {layout === "development" && (
              <p className="welcome-supporting-copy">
                Ask about the code you choose to include. Infotris does not receive your project files automatically.
              </p>
            )}
            {layout === "learning" && (
              <div className="welcome-card-grid">
                <p className="welcome-supporting-copy">
                  Choose a learning focus below to get started.
                </p>
                <button
                  className="welcome-card"
                  key="learn-concept"
                  onClick={() => chooseStarter("Teach me a technical concept with a clear example.")}
                  type="button"
                >
                  <span className="welcome-card-index">01</span>
                  <span>Concept</span>
                  <span aria-hidden="true" className="welcome-card-arrow">↗</span>
                </button>
                <button
                  className="welcome-card"
                  key="learn-project"
                  onClick={() => chooseStarter("Help me plan and build a small project, one step at a time.")}
                  type="button"
                >
                  <span className="welcome-card-index">02</span>
                  <span>Project</span>
                  <span aria-hidden="true" className="welcome-card-arrow">↗</span>
                </button>
                <button
                  className="welcome-card"
                  key="learn-debug"
                  onClick={() => chooseStarter("Help me find the root cause of this bug and explain how to fix it.")}
                  type="button"
                >
                  <span className="welcome-card-index">03</span>
                  <span>Debug</span>
                  <span aria-hidden="true" className="welcome-card-arrow">↗</span>
                </button>
              </div>
            )}
            {layout === "simple" && (
              <p className="welcome-subtle-copy">
                Quick questions, quick answers. No setup needed.
              </p>
            )}
            {layout === "development" && (
              <p className="welcome-subtle-copy">
                Temporary workspace · nothing is uploaded or saved.
              </p>
            )}
            {layout === "learning" && (
              <p className="welcome-subtle-copy">
                Your learning journey, saved to your account.
              </p>
            )}
          </div>
        ) : (
          <div className="conversation-messages">
            {messages.map((message) => (
              <article
                className={`conversation-message conversation-message--${message.role}`}
                key={message.id}
              >
                <div className="conversation-message-heading">
                  <span>{message.role === "user" ? "You" : "Infotris AI"}</span>
                  <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                </div>
                <div className="conversation-message-body">
                  {message.role === "assistant" ? (
                    message.content ? (
                      <AssistantMessage content={message.content} />
                    ) : message.streaming ? (
                      <span aria-label="Generating response" className="message-thinking">
                        <span /><span /><span />
                      </span>
                    ) : null
                  ) : (
                    <p className="user-message-text">{message.content}</p>
                  )}
                  {message.streaming && message.content && (
                    <span aria-hidden="true" className="streaming-cursor" />
                  )}
                </div>
                <div className="conversation-message-footer">
                  {message.stopped && <span>Generation stopped</span>}
                  {!message.streaming && (
                    <button
                      aria-label={`Copy ${message.role} message`}
                      className="message-action"
                      onClick={() => void copyMessage(message)}
                      type="button"
                    >
                      {copiedMessageId === message.id ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
        <div aria-hidden="true" className="conversation-feed-end" />
      </div>

      {error && <p className="conversation-error" role="alert">{error}</p>}
      {copyError && <p className="conversation-error" role="status">{copyError}</p>}

      <form
        className="conversation-composer"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isSending && input.trim() && configured) void onSend();
        }}
      >
        <label className="visually-hidden" htmlFor={`ai-composer-${layout}`}>
          Message to Infotris AI
        </label>
        <textarea
          autoComplete="off"
          disabled={isSending}
          id={`ai-composer-${layout}`}
          maxLength={32000}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            layout === "simple"
              ? "Ask a question..."
              : layout === "development"
                ? "Describe what you want to build or explain..."
                : "Choose a learning focus or ask a concept question..."
          }
          ref={textareaRef}
          rows={1}
          value={input}
        />
        {isSending ? (
          <button
            aria-label="Stop generating"
            className="composer-send-button composer-stop-button"
            onClick={onStop}
            type="button"
          >
            <span aria-hidden="true">■</span>
            <span className="visually-hidden">Stop generating</span>
          </button>
        ) : (
          <button
            aria-label="Send message"
            className="composer-send-button"
            disabled={!input.trim() || !configured}
            type="submit"
          >
            <span aria-hidden="true">↑</span>
          </button>
        )}
      </form>
      <p className="composer-disclaimer">
        Infotris AI can make mistakes. Verify important information.
      </p>
    </section>
  );
}
