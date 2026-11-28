"use client";

import { AdminSessionGuard } from "@/components/auth/admin-session-guard";
import { SidebarProvider, useSidebar } from "@/context/sidebar-context";
import { AppHeader } from "@/layout/app-header";
import { AppSidebar } from "@/layout/app-sidebar";
import { PageBreadcrumb } from "@/layout/page-breadcrumb";
import { cn } from "@/lib/utils";

function AdminShell({ children }: { children: React.ReactNode }) {
  const { isExpanded, isMobileOpen } = useSidebar();
  const margin = isMobileOpen ? "ml-0" : isExpanded ? "lg:ml-[290px]" : "lg:ml-[90px]";

  return (
    <div className="min-h-screen bg-[var(--page)]">
      <AppSidebar />
      <div className={cn("min-w-0 flex-1 transition-all", margin)}>
        <AppHeader />
        <div className="w-full px-4 py-5 sm:px-6 xl:px-10">
          <PageBreadcrumb />
          {children}
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminSessionGuard>
      <SidebarProvider>
        <AdminShell>{children}</AdminShell>
      </SidebarProvider>
    </AdminSessionGuard>
  );
}
