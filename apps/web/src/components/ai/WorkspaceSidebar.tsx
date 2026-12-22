"use client";

import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import type { WorkspaceMode } from "@/components/ai/types";

interface WorkspaceSidebarProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  onNewChat: () => void;
  onSignOut: () => void;
  isSending: boolean;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
  displayName: string;
  email: string;
  signOutError: string | null;
}

export default function WorkspaceSidebar({
  mode,
  onModeChange,
  onNewChat,
  onSignOut,
  isSending,
  isCollapsed,
  isMobileOpen,
  onToggleCollapsed,
  onCloseMobile,
  displayName,
  email,
  signOutError,
}: WorkspaceSidebarProps) {
  const initials = (displayName || email || "I")
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {isMobileOpen && (
        <button
          aria-label="Close workspace navigation"
          className="workspace-scrim"
          onClick={onCloseMobile}
          type="button"
        />
      )}
      <aside
        aria-label="AI workspace navigation"
        className={`workspace-sidebar${isCollapsed ? " workspace-sidebar--collapsed" : ""}${isMobileOpen ? " workspace-sidebar--mobile-open" : ""}`}
      >
        <div className="workspace-brand-row">
          <Link
            aria-label="Infotris home"
            className="workspace-brand"
            href="/"
            onClick={onCloseMobile}
            prefetch={false}
          >
            <BrandLogo size={36} />
            <span className="workspace-sidebar-label">Infotris</span>
          </Link>
          <button
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="workspace-collapse-button"
            onClick={onToggleCollapsed}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            type="button"
          >
            {isCollapsed ? "›" : "‹"}
          </button>
        </div>

        <button
          className="workspace-new-chat"
          disabled={isSending}
          onClick={onNewChat}
          type="button"
        >
          <span aria-hidden="true">＋</span>
          <span className="workspace-sidebar-label">New chat</span>
        </button>

        <nav aria-label="Workspace modes" className="workspace-mode-nav">
          <button
            aria-current={mode === "simple" ? "page" : undefined}
            className={`workspace-mode-link${mode === "simple" ? " is-active" : ""}`}
            onClick={() => {
              onModeChange("simple");
              onCloseMobile();
            }}
            type="button"
          >
            <span aria-hidden="true" className="workspace-mode-icon">◌</span>
            <span className="workspace-sidebar-label">Simple mode</span>
          </button>
          <button
            aria-current={mode === "development" ? "page" : undefined}
            className={`workspace-mode-link${mode === "development" ? " is-active" : ""}`}
            onClick={() => {
              onModeChange("development");
              onCloseMobile();
            }}
            type="button"
          >
            <span aria-hidden="true" className="workspace-mode-icon">&lt;/&gt;</span>
            <span className="workspace-sidebar-label">Development mode</span>
          </button>
          <button
            aria-current={mode === "learning" ? "page" : undefined}
            className={`workspace-mode-link${mode === "learning" ? " is-active" : ""}`}
            onClick={() => {
              onModeChange("learning");
              onCloseMobile();
            }}
            type="button"
          >
            <span aria-hidden="true" className="workspace-mode-icon">📚</span>
            <span className="workspace-sidebar-label">Learning mode</span>
          </button>
        </nav>

        <div className="workspace-history">
          <p className="workspace-history-title workspace-sidebar-label">History</p>
          <p className="workspace-history-empty workspace-sidebar-label">
            Saved conversations aren&apos;t available yet. Chats are held in backend
            memory and may not survive a restart.
          </p>
        </div>

        <div className="workspace-sidebar-bottom">
          <ThemeToggle />
          <div className="workspace-account">
            <span aria-hidden="true" className="workspace-avatar">{initials}</span>
            <div className="workspace-account-info">
              <span className="workspace-account-name">{displayName}</span>
              <span className="workspace-account-email">{email}</span>
            </div>
          </div>
          <div className="workspace-account-actions">
            <Link
              className="workspace-account-link"
              href="/dashboard/"
              onClick={onCloseMobile}
              prefetch={false}
            >
              Account
            </Link>
            <button
              className="workspace-account-link"
              onClick={onSignOut}
              type="button"
            >
              Sign out
            </button>
          </div>
          {signOutError && (
            <p className="workspace-sidebar-error" role="alert">{signOutError}</p>
          )}
        </div>
      </aside>
    </>
  );
}
