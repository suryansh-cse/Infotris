"use client";

import { useEffect, useRef } from "react";
import {
  bracketMatching,
  defaultHighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { useResolvedTheme } from "@/components/ThemeProvider";
import type { EditorLanguage } from "@/components/ai/types";

interface CodeEditorProps {
  fileId: string;
  language: EditorLanguage;
  value: string;
  onChange: (value: string) => void;
  onSelectionChange: (selection: string) => void;
}

function languageExtension(language: EditorLanguage) {
  switch (language) {
    case "typescript":
      return javascript({ typescript: true, jsx: true });
    case "javascript":
      return javascript({ jsx: true });
    case "python":
      return python();
    case "json":
      return json();
    case "html":
      return html();
    case "css":
      return css();
    case "markdown":
      return markdown();
    case "text":
      return [];
  }
}

export default function CodeEditor({
  fileId,
  language,
  value,
  onChange,
  onSelectionChange,
}: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const theme = useResolvedTheme();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const view = new EditorView({
      state: EditorState.create({
        doc: "",
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          bracketMatching(),
          drawSelection(),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          languageExtension(language),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          EditorView.lineWrapping,
          EditorView.theme(
            {
              "&": {
                height: "100%",
                color: "var(--ink)",
                backgroundColor: "var(--input-bg)",
                fontSize: "13px",
              },
              ".cm-scroller": {
                overflow: "auto",
                fontFamily: "var(--font-jetbrains-mono), monospace",
              },
              ".cm-gutters": {
                color: "var(--muted)",
                backgroundColor: "var(--surface)",
                border: "none",
              },
              ".cm-activeLine, .cm-activeLineGutter": {
                backgroundColor: "var(--surface-raised)",
              },
              ".cm-cursor, .cm-dropCursor": {
                borderLeftColor: "var(--accent)",
              },
              ".cm-selectionBackground, .cm-content ::selection": {
                backgroundColor: "var(--accent-wash)",
              },
            },
            { dark: theme === "dark" },
          ),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChange(update.state.doc.toString());
            }
            if (update.selectionSet) {
              const selection = update.state.selection.main;
              onSelectionChange(
                update.state.sliceDoc(selection.from, selection.to),
              );
            }
          }),
        ],
      }),
      parent: host,
    });

    viewRef.current = view;
    onSelectionChange("");

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [fileId, language, onChange, onSelectionChange, theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) return;

    view.dispatch({
      changes: {
        from: 0,
        to: view.state.doc.length,
        insert: value,
      },
    });
  }, [value]);

  return <div aria-label="Code editor" className="code-editor" ref={hostRef} />;
}
