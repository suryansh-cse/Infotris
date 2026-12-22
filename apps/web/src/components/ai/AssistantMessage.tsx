"use client";

import { Children, isValidElement, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

function flattenText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(flattenText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return flattenText(node.props.children);
  }
  return "";
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const codeElement = Children.toArray(children).find((child) =>
    isValidElement<{ className?: string; children?: ReactNode }>(child),
  );

  if (!isValidElement<{ className?: string; children?: ReactNode }>(codeElement)) {
    return <pre className="ai-code-pre">{children}</pre>;
  }

  const { className, children: codeChildren } = codeElement.props;
  const language =
    className?.match(/language-([\w+#.-]+)/)?.[1]?.replaceAll("_", " ") ??
    "code";
  const codeText = flattenText(codeChildren);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1600);
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="ai-code-block">
      <div className="ai-code-toolbar">
        <span>{language}</span>
        <button
          aria-label={`Copy ${language} code`}
          className="ai-copy-button"
          onClick={() => void copyCode()}
          type="button"
        >
          {copyState === "copied"
            ? "Copied"
            : copyState === "failed"
              ? "Copy failed"
              : "Copy code"}
        </button>
      </div>
      <pre className="ai-code-pre">
        <code className={className}>{codeChildren}</code>
      </pre>
    </div>
  );
}

const markdownComponents: Components = {
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
};

export default function AssistantMessage({ content }: { content: string }) {
  return (
    <div className="ai-markdown">
      <ReactMarkdown
        components={markdownComponents}
        rehypePlugins={[rehypeHighlight]}
        remarkPlugins={[remarkGfm]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
