"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import AppFooter from "@/components/AppFooter";
import AppHeader from "@/components/AppHeader";
import FaviconSwitcher from "@/components/FaviconSwitcher";
import RouteTransition from "@/components/RouteTransition";
import ScrollClass from "@/components/ScrollClass";

export default function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isWorkspace = pathname.replace(/\/+$/, "").endsWith("/ai");

  return (
    <>
      {!isWorkspace && <AppHeader />}
      <ScrollClass />
      <FaviconSwitcher />
      <main className={isWorkspace ? "app-main--workspace" : undefined}>
        <RouteTransition>{children}</RouteTransition>
      </main>
      {!isWorkspace && <AppFooter />}
    </>
  );
}
