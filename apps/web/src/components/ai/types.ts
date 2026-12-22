import type { ChatMessage } from "@/lib/ai-client";

export type WorkspaceMode = "simple" | "development" | "learning";

export interface WorkspaceMessage {
  id: string;
  role: Extract<ChatMessage["role"], "user" | "assistant">;
  content: string;
  createdAt: string;
  streaming?: boolean;
  stopped?: boolean;
}

export type EditorLanguage =
  | "typescript"
  | "javascript"
  | "python"
  | "json"
  | "html"
  | "css"
  | "markdown"
  | "text";

export interface ProjectFile {
  id: string;
  name: string;
  language: EditorLanguage;
  content: string;
  changed: boolean;
}
