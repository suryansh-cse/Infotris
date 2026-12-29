"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageMotion from "@/components/PageMotion";
import ConversationPanel from "@/components/ai/ConversationPanel";
import DevelopmentWorkspace from "@/components/ai/DevelopmentWorkspace";
import WorkspaceSidebar from "@/components/ai/WorkspaceSidebar";
import { useAIConversation } from "@/hooks/useAIConversation";
import { useUserState } from "@/hooks/useUserState";
import type { ProjectFile, WorkspaceMode } from "@/components/ai/types";

const AI_BACKEND_CONFIGURED = Boolean(process.env.NEXT_PUBLIC_AI_BACKEND_URL);

export default function WorkspacePageClient() {
  const router = useRouter();
  const { user, isLoading, signOut } = useUserState();
  const conversation = useAIConversation();
  const [mode, setMode] = useState<WorkspaceMode>("simple");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/auth/signin/");
    }
  }, [isLoading, router, user]);

  async function handleSignOut() {
    setSignOutError(null);
    try {
      await signOut();
      router.replace("/auth/signin/");
    } catch {
      setSignOutError("Sign out failed. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <PageMotion variant="workspace">
        <section aria-live="polite" className="workspace-loading">
          <span aria-hidden="true" className="loading-orbit" />
          <p>Loading your workspace...</p>
        </section>
      </PageMotion>
    );
  }

  if (!user) return null;

  const displayName = user.displayName || user.email || "Learner";
  const email = user.email || "Signed-in account";

  const modePanel = mode === "simple"
    ? <ConversationPanel
        configured={AI_BACKEND_CONFIGURED}
        error={conversation.error}
        input={conversation.input}
        isSending={conversation.isSending}
        layout="simple"
        messages={conversation.messages}
        onSend={conversation.send}
        onStop={conversation.stop}
        setInput={conversation.setInput}
      />
    : mode === "learning"
      ? <ConversationPanel
          configured={AI_BACKEND_CONFIGURED}
          error={conversation.error}
          input={conversation.input}
          isSending={conversation.isSending}
          layout="learning"
          messages={conversation.messages}
          onSend={conversation.send}
          onStop={conversation.stop}
          setInput={conversation.setInput}
        />
      : null;

  // Development mode: render both ConversationPanel and DevelopmentWorkspace in split layout
  const developmentPanel = mode === "development" ? (
    <>
      <ConversationPanel
        configured={AI_BACKEND_CONFIGURED}
        error={conversation.error}
        input={conversation.input}
        isSending={conversation.isSending}
        layout="development"
        messages={conversation.messages}
        onSend={conversation.send}
        onStop={conversation.stop}
        setInput={conversation.setInput}
      />
      <DevelopmentWorkspace
        configured={AI_BACKEND_CONFIGURED}
        error={conversation.error}
        files={files}
        input={conversation.input}
        isSending={conversation.isSending}
        messages={conversation.messages}
        onSend={conversation.send}
        onStop={conversation.stop}
        selectedFileId={selectedFileId}
        setFiles={setFiles}
        setInput={conversation.setInput}
        setSelectedFileId={setSelectedFileId}
      />
    </>
  ) : null;

  return (
    <PageMotion variant="workspace">
      <div className="workspace-shell" style={{display: 'flex', flexDirection: 'row', width: '100vw', height: '100vh', overflow: 'hidden'}}>
        <WorkspaceSidebar
          displayName={displayName}
          email={email}
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileSidebarOpen}
          isSending={conversation.isSending}
          mode={mode}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onModeChange={setMode}
          onNewChat={conversation.newChat}
          onSignOut={() => void handleSignOut()}
          onToggleCollapsed={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
          signOutError={signOutError}
        />

        <div className="workspace-main" style={{flex: '1', minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', overflowY: 'auto'}}>
          <header className="workspace-topbar" style={{width: '100%'}}>
            <button
              aria-label="Open workspace navigation"
              className="workspace-mobile-menu"
              onClick={() => setIsMobileSidebarOpen(true)}
              type="button"
            >
              <span aria-hidden="true">?</span>
            </button>
            <div className="workspace-topbar-title">
              <span className="workspace-topbar-kicker">INFOTRIS / WORKSPACE</span>
              <span>{mode === "simple" ? "Simple mode" : mode === "development" ? "Development mode" : "Learning mode"}</span>
            </div>
            <span className="workspace-privacy-label">
              <span aria-hidden="true" /> Private session
            </span>
          </header>

          {mode !== "development" && (
            <div className="max-w-768 mx-auto w-full" style={{width: '100%', margin: '0 auto', padding: '32px 24px'}}>
              {modePanel}
            </div>
          )}
          {developmentPanel}
        </div>
      </div>
    </PageMotion>
  );
}