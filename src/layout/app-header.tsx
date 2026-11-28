"use client";

import { Menu } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/context/sidebar-context";
import { useLogoutMutation, useMeQuery } from "@/store/features/auth/authApi";

export function AppHeader() {
  const router = useRouter();
  const { toggleSidebar, toggleMobileSidebar, isMobileOpen } = useSidebar();
  const { data: me } = useMeQuery();
  const [logout] = useLogoutMutation();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-white px-4">
      <button
        type="button"
        className="rounded-md p-2 text-[var(--foreground)] hover:bg-neutral-100"
        aria-label="Toggle sidebar"
        onClick={() => {
          if (typeof window !== "undefined" && window.innerWidth < 1024) {
            toggleMobileSidebar();
          } else {
            toggleSidebar();
          }
        }}
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-[var(--muted)] sm:inline">
          {me?.fullName ?? me?.email}
          {me?.roles?.[0]?.name ? ` · ${me.roles[0].name}` : ""}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await logout();
            router.replace("/login");
          }}
        >
          Đăng xuất
        </Button>
      </div>
      {isMobileOpen ? null : null}
    </header>
  );
}
