"use client";

import { createContext, useContext, useMemo, useState } from "react";

type SidebarContextValue = {
  isExpanded: boolean;
  isMobileOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextValue | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const value = useMemo(
    () => ({
      isExpanded,
      isMobileOpen,
      toggleSidebar: () => setIsExpanded((v) => !v),
      toggleMobileSidebar: () => setIsMobileOpen((v) => !v),
      closeMobileSidebar: () => setIsMobileOpen(false),
    }),
    [isExpanded, isMobileOpen],
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider");
  return ctx;
}
