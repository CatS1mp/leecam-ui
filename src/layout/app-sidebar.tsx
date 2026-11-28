"use client";

import { Calendar, ChevronDown, LayoutGrid, Settings, Users, Video } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";

import { useSidebar } from "@/context/sidebar-context";
import { cn } from "@/lib/utils";
import { useMenuQuery, type MenuItem } from "@/store/features/auth/authApi";

function menuIcon(name?: string | null) {
  switch (name) {
    case "users":
      return <Users className="h-5 w-5" />;
    case "calendar":
      return <Calendar className="h-5 w-5" />;
    case "settings":
      return <Settings className="h-5 w-5" />;
    case "camera":
      return <Video className="h-5 w-5" />;
    default:
      return <LayoutGrid className="h-5 w-5" />;
  }
}

export function AppSidebar() {
  const pathname = usePathname();
  const { isExpanded, isMobileOpen, closeMobileSidebar } = useSidebar();
  const { data: menu = [] } = useMenuQuery();
  const [openCodes, setOpenCodes] = useState<Record<string, boolean>>({});

  const showLabels = isExpanded || isMobileOpen;

  const items = useMemo(() => menu, [menu]);

  function isActive(path: string | null | undefined) {
    if (!path) return false;
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  }

  function groupOpen(item: MenuItem) {
    if (openCodes[item.code] !== undefined) return openCodes[item.code];
    return Boolean(item.children?.some((c) => isActive(c.path)));
  }

  return (
    <>
      {isMobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          aria-label="Đóng menu"
          onClick={closeMobileSidebar}
        />
      ) : null}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 flex h-screen flex-col border-r border-[var(--border)] bg-white transition-all",
          showLabels ? "w-[290px]" : "w-[90px]",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex h-14 items-center border-b border-[var(--border)] px-4">
          <Link href="/" className="font-semibold text-[var(--primary)]" onClick={closeMobileSidebar}>
            {showLabels ? "LEECAM" : "LC"}
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              if (!hasChildren && item.path) {
                return (
                  <li key={item.code}>
                    <Link
                      href={item.path}
                      onClick={closeMobileSidebar}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                        isActive(item.path)
                          ? "bg-[var(--primary)] text-white"
                          : "text-[var(--foreground)] hover:bg-neutral-100",
                        !showLabels && "justify-center",
                      )}
                    >
                      {menuIcon(item.icon)}
                      {showLabels ? <span>{item.name}</span> : null}
                    </Link>
                  </li>
                );
              }

              const open = groupOpen(item);
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-neutral-100",
                      !showLabels && "justify-center",
                    )}
                    onClick={() =>
                      setOpenCodes((prev) => ({ ...prev, [item.code]: !open }))
                    }
                  >
                    {menuIcon(item.icon)}
                    {showLabels ? (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
                        />
                      </>
                    ) : null}
                  </button>
                  {showLabels && open ? (
                    <ul className="mt-1 ml-4 flex flex-col gap-1 border-l border-[var(--border)] pl-2">
                      {item.children?.map((child) => (
                        <li key={child.code}>
                          {child.path ? (
                            <Link
                              href={child.path}
                              onClick={closeMobileSidebar}
                              className={cn(
                                "block rounded-md px-3 py-2 text-sm",
                                isActive(child.path)
                                  ? "bg-[var(--primary)] text-white"
                                  : "text-[var(--foreground)] hover:bg-neutral-100",
                              )}
                            >
                              {child.name}
                            </Link>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
