"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import ConversationPanel from "@/components/ai/ConversationPanel";
import type {
  EditorLanguage,
  ProjectFile,
  WorkspaceMessage,
} from "@/components/ai/types";

const CodeEditor = dynamic(() => import("@/components/ai/CodeEditor"), {
  ssr: false,
  loading: () => (
    <div aria-live="polite" className="editor-loading">
      Loading editor...
    </div>
  ),
});

interface DevelopmentWorkspaceProps {
  files: ProjectFile[];
  setFiles: React.Dispatch<React.SetStateAction<ProjectFile[]>>;
  selectedFileId: string | null;
  setSelectedFileId: React.Dispatch<React.SetStateAction<string | null>>;
  messages: WorkspaceMessage[];
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  isSending: boolean;
  error: string | null;
  configured: boolean;
  onSend: () => Promise<void>;
  onStop: () => void;
}

const LANGUAGES: { value: EditorLanguage; label: string }[] = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "json", label: "JSON" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "markdown", label: "Markdown" },
  { value: "text", label: "Plain text" },
];

function languageFromFilename(filename: string): EditorLanguage {
  const extension = filename.split(".").pop()?.toLowerCase();
  switch (extension) {
    case "js":
    case "mjs":
    case "cjs":
      return "javascript";
    case "jsx":
    case "ts":
    case "tsx":
      return "typescript";
    case "py":
      return "python";
    case "json":
      return "json";
    case "html":
    case "htm":
      return "html";
    case "css":
      return "css";
    case "md":
    case "markdown":
      return "markdown";
    default:
      return "text";
  }
}

function createFileId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function DevelopmentWorkspace({
  files,
  setFiles,
  selectedFileId,
  setSelectedFileId,
  messages,
  input,
  setInput,
  isSending,
  error,
  configured,
  onSend,
  onStop,
}: DevelopmentWorkspaceProps) {
  const [openFileIds, setOpenFileIds] = useState<string[]>([]);
  const [showNewFileForm, setShowNewFileForm] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [contextNotice, setContextNotice] = useState("");
  const [selectedCode, setSelectedCode] = useState("");
  const [showExplorer, setShowExplorer] = useState(true);
  const [showAssistant, setShowAssistant] = useState(true);

  const activeFile = useMemo(
    () => files.find((file) => file.id === selectedFileId) ?? null,
    [files, selectedFileId],
  );

  const handleEditorChange = useCallback(
    (content: string) => {
      if (!selectedFileId) return;
      setFiles((current) =>
        current.map((file) =>
          file.id === selectedFileId
            ? { ...file, content, changed: true }
            : file,
        ),
      );
    },
    [selectedFileId, setFiles],
  );

  const handleSelectionChange = useCallback((selection: string) => {
    setSelectedCode(selection);
  }, []);

  function selectFile(fileId: string) {
    setSelectedFileId(fileId);
    setSelectedCode("");
    setOpenFileIds((current) =>
      current.includes(fileId) ? current : [...current, fileId],
    );
  }

  function createFile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newFileName.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(name)) {
      setFileError("Use a filename with letters, numbers, dots, dashes, or underscores.");
      return;
    }
    if (files.some((file) => file.name.toLowerCase() === name.toLowerCase())) {
      setFileError("A file with that name already exists.");
      return;
    }

    const file: ProjectFile = {
      id: createFileId(),
      name,
      language: languageFromFilename(name),
      content: "",
      changed: false,
    };
    setFiles((current) => [...current, file]);
    setSelectedFileId(file.id);
    setOpenFileIds((current) => [...current, file.id]);
    setNewFileName("");
    setFileError(null);
    setShowNewFileForm(false);
  }

  function closeTab(fileId: string) {
    const nextTabs = openFileIds.filter((id) => id !== fileId);
    setOpenFileIds(nextTabs);
    if (selectedFileId === fileId) {
      setSelectedFileId(nextTabs[nextTabs.length - 1] ?? null);
    }
    setSelectedCode("");
  }

  function addContext(content: string, label: string) {
    const maxContextLength = 12_000;
    const clipped = content.slice(0, maxContextLength);
    const language = activeFile?.language === "text" ? "" : activeFile?.language;
    const context = [
      `Context from ${label}${content.length > maxContextLength ? " (truncated to 12,000 characters)" : ""}:`,
      "",
      `\`\`\`${language ?? ""}`,
      clipped,
      "```",
    ].join("\n");
    setInput((current: string) => [current.trim(), context].filter(Boolean).join("\n\n"));
    setContextNotice(
      content.length > maxContextLength
        ? "The selected context was limited to 12,000 characters and added to your prompt."
        : "Selected context added to your prompt.",
    );
  }

  function addSelectedCode() {
    if (!activeFile || !selectedCode.trim()) return;
    addContext(selectedCode, `${activeFile.name} selection`);
  }

  function addCurrentFile() {
    if (!activeFile) return;
    addContext(activeFile.content, activeFile.name);
  }

  return (
    <section aria-label="Development workspace" className="development-workspace">
      <div className="development-toolbar">
        <div className="development-panel-toggles">
          <button
            aria-expanded={showExplorer}
            className="development-panel-toggle"
            onClick={() => setShowExplorer((visible) => !visible)}
            type="button"
          >
            Files
          </button>
          <button
            aria-expanded={showAssistant}
            className="development-panel-toggle"
            onClick={() => setShowAssistant((visible) => !visible)}
            type="button"
          >
            AI assistant
          </button>
        </div>
        <p className="development-temporary-note">
          Temporary workspace · not saved to an account
        </p>
      </div>

      <div
        className={`development-grid${showExplorer ? "" : " development-grid--no-explorer"}${showAssistant ? "" : " development-grid--no-assistant"}`}
      >
        <aside
          aria-label="Project file explorer"
          className={`project-explorer${showExplorer ? "" : " project-explorer--hidden"}`}
        >
          <div className="project-explorer-heading">
            <div>
              <p className="workspace-eyebrow">Project</p>
              <h2>Files</h2>
            </div>
            <button
              aria-label="Create file"
              className="icon-button"
              onClick={() => {
                setShowNewFileForm((visible) => !visible);
                setFileError(null);
              }}
              type="button"
            >
              +
            </button>
          </div>
          <p className="project-explorer-note">
            Files exist only in this browser session. They are not uploaded or saved.
          </p>
          {showNewFileForm && (
            <form className="new-file-form" onSubmit={createFile}>
              <label className="visually-hidden" htmlFor="new-project-file">
                Filename
              </label>
              <input
                autoFocus
                id="new-project-file"
                maxLength={80}
                onChange={(event) => setNewFileName(event.target.value)}
                placeholder="example.ts"
                value={newFileName}
              />
              <div>
                <button className="button button-primary" type="submit">Create</button>
                <button
                  className="button button-quiet"
                  onClick={() => setShowNewFileForm(false)}
                  type="button"
                >
                  Cancel
                </button>
              </div>
              {fileError && <p className="workspace-inline-error" role="alert">{fileError}</p>}
            </form>
          )}
          {files.length ? (
            <ul className="project-file-list">
              {files.map((file) => (
                <li key={file.id}>
                  <button
                    aria-current={file.id === selectedFileId ? "page" : undefined}
                    className={`project-file-item${file.id === selectedFileId ? " is-selected" : ""}`}
                    onClick={() => selectFile(file.id)}
                    type="button"
                  >
                    <span aria-hidden="true" className="project-file-icon">◇</span>
                    <span className="project-file-name">{file.name}</span>
                    {file.changed && <span aria-label="Unsaved changes" className="file-changed-dot" />}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="project-file-empty">No project files yet. Create one to begin.</p>
          )}
          <button
            className="project-add-file"
            onClick={() => {
              setShowNewFileForm(true);
              setFileError(null);
            }}
            type="button"
          >
            <span aria-hidden="true">＋</span> New file
          </button>
        </aside>

        <div className="editor-workspace">
          {openFileIds.length > 0 && (
            <div aria-label="Open files" className="editor-tabs" role="tablist">
              {openFileIds.map((fileId) => {
                const file = files.find((candidate) => candidate.id === fileId);
                if (!file) return null;
                return (
                  <div
                    aria-selected={fileId === selectedFileId}
                    className={`editor-tab${fileId === selectedFileId ? " is-active" : ""}`}
                    key={file.id}
                    role="tab"
                  >
                    <button onClick={() => selectFile(file.id)} type="button">
                      {file.name}
                      {file.changed && <span aria-label="Unsaved changes"> •</span>}
                    </button>
                    <button
                      aria-label={`Close ${file.name} tab`}
                      className="editor-tab-close"
                      onClick={() => closeTab(file.id)}
                      type="button"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeFile ? (
            <>
              <div className="editor-toolbar">
                <div className="editor-file-status">
                  <span>{activeFile.name}</span>
                  {activeFile.changed && <span className="editor-unsaved-label">Unsaved</span>}
                </div>
                <div className="editor-language-actions">
                  <label className="visually-hidden" htmlFor="editor-language">
                    Editor language
                  </label>
                  <select
                    id="editor-language"
                    onChange={(event) => {
                      const language = event.target.value as EditorLanguage;
                      setFiles((current) =>
                        current.map((file) =>
                          file.id === activeFile.id ? { ...file, language } : file,
                        ),
                      );
                    }}
                    value={activeFile.language}
                  >
                    {LANGUAGES.map((language) => (
                      <option key={language.value} value={language.value}>
                        {language.label}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={!selectedCode.trim()}
                    onClick={addSelectedCode}
                    type="button"
                  >
                    Add selection to prompt
                  </button>
                </div>
                <button onClick={addCurrentFile} type="button">
                  Add file to prompt
                </button>
              </div>
              <CodeEditor
                fileId={activeFile.id}
                language={activeFile.language}
                onChange={handleEditorChange}
                onSelectionChange={handleSelectionChange}
                value={activeFile.content}
              />
              <p aria-live="polite" className="editor-context-status">
                {contextNotice || "Only the code you explicitly add is included with your next prompt."}
              </p>
            </>
          ) : (
            <div className="editor-empty-state">
              <span aria-hidden="true">&lt;/&gt;</span>
              <h2>Start with a file</h2>
              <p>Create a temporary file to begin editing. Nothing is uploaded or run.</p>
              <button
                className="button button-secondary"
                onClick={() => setShowNewFileForm(true)}
                type="button"
              >
                Create a file
              </button>
            </div>
          )}
        </div>

        <aside
          aria-label="Infotris AI assistant panel"
          className={`development-assistant${showAssistant ? "" : " development-assistant--hidden"}`}
        >
          <ConversationPanel
            configured={configured}
            error={error}
            input={input}
            isSending={isSending}
            layout="development"
            messages={messages}
            onSend={onSend}
            onStop={onStop}
            setInput={setInput}
          />
        </aside>
      </div>
    </section>
  );
}
